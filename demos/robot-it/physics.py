# OpenCap processing / Moco exampleSquat, Stanford University and authors.
# Adaptation: filtered joint angles, planar retargeting and simulated robot outputs.
# https://www.apache.org/licenses/LICENSE-2.0
import hashlib
import numpy as np,mujoco as mj,json,urllib.request,os
from scipy.ndimage import gaussian_filter1d
src='https://raw.githubusercontent.com/stanfordnmbl/opencap-processing/main/Moco/exampleSquat/squats1_videoAndMocap.mot'
if not os.path.exists('squat.mot'):urllib.request.urlretrieve(src,'squat.mot')
assert hashlib.sha256(open('squat.mot','rb').read()).hexdigest()=='2ac8d4f9e0ea31cef3ff4075e9b4433501055099171feda907fa9f1b21c09257', 'OpenCap input has changed'
raw=np.loadtxt('squat.mot',skiprows=11)
# Right ankle, flexed knee (negative in our frame), absolute trunk inclination from pelvis and lumbar extension.
a,k,h=raw[:,12],raw[:,10],-raw[:,1]-raw[:,23]
angles=np.deg2rad(gaussian_filter1d(np.stack([a,-k,h+k-a],1),3,axis=0))
angles[:,2]=np.minimum(angles[:,2],np.deg2rad(130))
xml="""<mujoco><option timestep=".002" integrator="implicitfast"/><default><geom friction="1 .01 .001" solref=".008 1"/></default>
<worldbody><geom type="plane" size="5 5 .01"/>
<body name="foot" pos="0 0 .04"><joint type="slide" axis="1 0 0"/><joint type="slide" axis="0 0 1"/><joint axis="0 1 0"/>
<geom type="box" pos=".04 0 0" size=".20 .11 .04" mass="4"/>
<body pos="0 0 .04"><joint axis="0 1 0" range="-35 50" damping="2" armature=".1"/>
<geom type="capsule" fromto="0 0 0 0 0 .42" size=".04" mass="7" contype="0" conaffinity="0"/>
<body pos="0 0 .42"><joint axis="0 1 0" range="-125 5" damping="2" armature=".1"/>
<geom type="capsule" fromto="0 0 0 0 0 .42" size=".05" mass="12" contype="0" conaffinity="0"/>
<body pos="0 0 .42"><joint axis="0 1 0" range="-25 140" damping="2" armature=".1"/>
<geom type="capsule" fromto="0 0 0 0 0 .54" size=".085" mass="30" contype="0" conaffinity="0"/>
</body></body></body></body></worldbody></mujoco>"""
M=mj.MjModel.from_xml_string(xml)
def up(q):return np.array([np.interp(np.arange(4001)/5,np.arange(801),col) for col in q.T]).T
q=up(angles)
def simulate(gain,feed,trim,push,end=4000):
 d=mj.MjData(M);ref=mj.MjData(M)
 target=q.copy()
 target[:,0]+=np.deg2rad(trim)*(-target[:,1]/1.4)
 vel=np.gradient(target,.002,axis=0);acc=np.gradient(vel,.002,axis=0)
 d.qpos[3:]=target[0];rows=[];energy=0;ok=True
 for n,t in enumerate(target[:end+1]):
  ref.qpos[3:]=t;ref.qvel[3:]=vel[n];mj.mj_forward(M,ref)
  tau=np.zeros(6);mj.mj_mulM(M,ref,tau,np.r_[np.zeros(3),acc[n]])
  torque=np.clip((t-d.qpos[3:])*gain+(vel[n]-d.qvel[3:])*np.sqrt(gain)*np.array([6,4,2])+(learned[n] if feed==2 else feed*(tau+ref.qfrc_bias-ref.qfrc_passive)[3:]),-230,230)
  d.qfrc_applied[3:]=torque
  d.xfrc_applied[4,0]=push if 1730<=n<1780 else 0
  mj.mj_forward(M,d)
  x=d.subtree_com[1,0]-d.qpos[0]
  tilt=d.qpos[2];margin=min(.24-x,.16+x)
  if abs(tilt)>.45 or d.xpos[4,2]<.38:ok=False
  if n%20==0 or not ok:
   rows.append([n*.002,*np.rad2deg(d.qpos[3:]),*np.rad2deg(q[n]),np.rad2deg(tilt),x,margin,energy,np.max(abs(torque)),d.qfrc_constraint[1],d.qpos[0],d.qpos[1],d.subtree_com[1,2],*np.rad2deg(target[n])])
  if not ok:break
  if n==end:break
  mj.mj_step(M,d);energy+=.002*np.sum(abs(torque*d.qvel[3:]))
 r=np.array(rows);err=np.sqrt(np.mean((r[:,1:4]-r[:,4:7])**2))
 return dict(ok=bool(ok),error=round(float(err),2),work=round(float(energy),1),margin=round(float(min(r[:,9])*1000)),frames=r.round(4).tolist())
# Supervised inverse dynamics. Fit first 4.7 seconds of a single demonstration.
v=np.gradient(q,.002,axis=0);a=np.gradient(v,.002,axis=0)
X=np.c_[np.ones(len(q)),np.sin(q.cumsum(axis=1)),q,v,a]
Y=[]
ref=mj.MjData(M)
for n in range(2351):
 ref.qpos[3:]=q[n];ref.qvel[3:]=v[n];mj.mj_forward(M,ref)
 tau=np.zeros(6);mj.mj_mulM(M,ref,tau,np.r_[np.zeros(3),a[n]])
 Y.append((tau+ref.qfrc_bias-ref.qfrc_passive)[3:])
Z=X[:len(Y)]
learned=X@np.linalg.solve(Z.T@Z+.1*np.eye(X.shape[1]),Z.T@Y)
def cost(r):
 return r['error']/3+r['work']/1800+max(0,120-r['margin'])/120+10*(not r['ok'])
choices=[(cost(simulate(g,1,t,0,2340)),g,t) for g in (1400,1800,2200) for t in (-6,-4,-2,0,2)]
score,g,t=min(choices)
print(g,t)
results=[]
for push in [0,100,150]:
 tests=[]
 for gain,feed,trim in [(1600,0,0),(1600,2,0),(g,1,t)]:
  r=simulate(gain,feed,trim,push)
  print(push,gain,trim,list(r.values())[:4],len(r['frames']))
  tests.append(r)
 results.append(tests)
open('runs.json','w').write(json.dumps(dict(gain=g,trim=t,runs=results),separators=(',',':')))
