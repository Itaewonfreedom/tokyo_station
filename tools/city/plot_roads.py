import sys; sys.path.insert(0,'/home/user/tokyo_station/tools/city')
import pyarrow.parquet as pq,shapely,numpy as np,json
from frame import *
from PIL import Image,ImageDraw
X0,X1,Z0,Z1=[float(v) for v in sys.argv[2:6]]; W=1400; sc=W/(X1-X0); H=int((Z1-Z0)*sc)
im=Image.new('RGB',(W,H),(236,235,230)); d=ImageDraw.Draw(im,'RGBA'); px=lambda a:[((x-X0)*sc,(z-Z0)*sc) for x,z in a]
for r in pq.read_table('water.parquet').select(['geometry']).to_pylist():
    for q in shapely.get_parts(shapely.from_wkb(r['geometry'])):
        if q.geom_type=='Polygon': d.polygon(px(scene(shapely.get_coordinates(q.exterior))),fill=(120,170,200))
N,E=json.load(open('roads.json')); C={5:(235,120,50),4:(225,170,60),3:(120,180,100),2:(140,160,220),1:(175,185,215)}
for a,b,w,k in E: d.line(px([N[a],N[b]]),fill=C.get(k,(0,0,0)),width=max(1,round(w*sc)))
for b in pq.read_table('building.parquet').select(['geometry']).to_pylist():
    for q in shapely.get_parts(shapely.from_wkb(b['geometry'])): d.polygon(px(scene(shapely.get_coordinates(q.exterior))),fill=(90,90,95,120))
for x,z in N: x,z=px([(x,z)])[0]; d.ellipse([x-2,z-2,x+2,z+2],fill=(200,0,0))
e=np.array(json.load(open('/home/user/tokyo_station/tools/city/corridor.json'))); d.polygon(px([(a,z) for z,a,b in e]+[(b,z) for z,a,b in e[::-1]]),fill=(200,0,0,70))
im.save(sys.argv[1],quality=90)
