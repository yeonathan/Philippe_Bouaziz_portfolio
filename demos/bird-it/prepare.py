"""python prepare.py occurrence.txt ne_110m_land.geojson"""
import csv,json,sys,datetime
birds={n:{} for n in ('Roelof','William')}
with open(sys.argv[1]) as f:
 for r in csv.DictReader(f,delimiter='\t'):
  n=r['organismName']
  if r['eventType']!='gps' or n not in birds or not r['eventDate'].startswith('2015-'):continue
  t=datetime.datetime.fromisoformat(r['eventDate'].replace('Z','+00:00'))
  day=t.timetuple().tm_yday-1
  point=[t.strftime('%H:%M:%S'),round(float(r['decimalLatitude']),3),round(float(r['decimalLongitude']),3)]
  if day not in birds[n] or abs(t.hour*3600+t.minute*60+t.second-43200)<birds[n][day][0]:birds[n][day]=(abs(t.hour*3600+t.minute*60+t.second-43200),point)
out={n:[d.get(i,(0,None))[1] for i in range(365)] for n,d in birds.items()}
for n,pts in out.items():
 vals=[v for v in pts if v]
 print(n,len(vals),min(x[2] for x in vals),max(x[2] for x in vals))
land=[]
for feature in json.load(open(sys.argv[2]))['features']:
 ring=feature['geometry']['coordinates'][0]
 if any(-25<x<22 and 2<y<60 for x,y in ring):
  land.append([[round(max(-45,min(45,x)),2),round(max(-20,min(80,y)),2)] for x,y in ring])
with open('tracks.js','w') as f:
 f.write('const gps='+json.dumps(out,separators=(',',':'))+'\nconst coastline='+json.dumps(land,separators=(',',':'))+'\n')
