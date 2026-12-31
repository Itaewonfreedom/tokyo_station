import sys,time,pyarrow.dataset as ds,pyarrow.compute as pc,pyarrow.fs as fs,pyarrow.parquet as pq,os
from urllib.parse import urlparse
theme,typ=sys.argv[1:3]; B=(139.740,35.655,139.795,35.710)
p=urlparse(os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy') or '')
kw={}
if p.hostname: kw['proxy_options']={'scheme':p.scheme or 'http','host':p.hostname,'port':p.port,**({'username':p.username,'password':p.password} if p.username else {})}
S=fs.S3FileSystem(anonymous=True,region='us-west-2',**kw); t=time.time()
d=ds.dataset(f'overturemaps-us-west-2/release/2026-12-16.0/theme={theme}/type={typ}/',filesystem=S,format='parquet')
print(len(d.files),'files',round(time.time()-t,1),flush=True)
f=(pc.field('bbox','xmin')<B[2])&(pc.field('bbox','xmax')>B[0])&(pc.field('bbox','ymin')<B[3])&(pc.field('bbox','ymax')>B[1])
T=d.to_table(filter=f); print(T.num_rows,round(time.time()-t,1)); pq.write_table(T,f'{typ}.parquet')
