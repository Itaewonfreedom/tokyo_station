#!/bin/bash
# syntax check of the module inside index.html (a second, before any browser run)
D=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d); python3 -c "
import re,sys
s=open('$D/../index.html').read(); m=re.findall(r'<script type=\"module\">(.*?)</script>',s,re.S); open('$T/m.mjs','w').write(m[-1])"
node --check "$T/m.mjs" && echo "syntax ok"; rm -rf "$T"
