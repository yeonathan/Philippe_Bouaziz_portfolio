"""Rebuild observations.js using Python 3 and NumPy. Only derived summaries are published."""
import csv,json,hashlib,urllib.request
from pathlib import Path
import numpy as np
url='https://storage.googleapis.com/download.tensorflow.org/data/pose_classification/yoga_{}_data.csv'
def load(split):
 p=Path(split+'.csv')
 if not p.exists():urllib.request.urlretrieve(url.format(split),p)
 print(split,hashlib.sha256(p.read_bytes()).hexdigest())
 rows=list(csv.reader(p.open()))[1:]
 pts=np.array([r[1:-2] for r in rows],float).reshape(-1,17,3)[:,[0,*range(5,17)],:2]
 pts-=pts[:,[7,8]].mean(axis=1,keepdims=True)
 pts/=np.linalg.norm(pts,axis=2).max(axis=1)[:,None,None]
 return pts,np.array([r[-1] for r in rows])
def features(x):
 a,b=np.triu_indices(13,1)
 return np.linalg.norm(x[:,a]-x[:,b],axis=-1)
train,y=load('train');test,z=load('test')
labels=sorted(set(y));X=features(train);V=features(test)
# Nearest five by Euclidean distance. Distance order breaks tied votes.
def predict(v):
 nearest=y[np.argsort(((X-v)**2).sum(axis=1),kind='stable')[:5]].tolist()
 return max(nearest,key=nearest.count)
pred=np.array([predict(v) for v in V])
print(labels,(pred==z).sum(),len(z))
out=[]
for k in labels:
 idx=np.where(y==k)[0]
 # Medoid with squared distance to all feature vectors in the class
 m=idx[np.argmin(((X[idx]-X[idx].mean(axis=0))**2).sum(axis=1))]
 out.append(dict(id=k,n=len(idx),row=int(m+1),xy=train[m].round(5).tolist(),counts=[int(((z==k)&(pred==j)).sum()) for j in labels]))
 print(k,out[-1]['counts'])
Path('observations.js').write_text('const observed='+json.dumps(out)+'\n')
