"""Lista "id endereço" de cada foto da coleção FIA."""
import json,glob,re,sys
v=set()
for f in sorted(glob.glob(sys.argv[1]+'/por*.json')):
    for a in json.load(open(f)):
        if a['content_id'] not in v: v.add(a['content_id']); print(a['content_id'],re.search("src='([^']+)",a['content']).group(1))
