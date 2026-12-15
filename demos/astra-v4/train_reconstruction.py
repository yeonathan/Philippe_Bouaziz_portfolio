"""Run with NumPy and scikit-learn. Output weights for ASTRA Ocean."""
import json
import numpy as np
from sklearn.neural_network import MLPRegressor
rng=np.random.default_rng(42)
def examples(n):
    t=np.arange(9)/8000
    f=rng.uniform(60,1100,(n,1))
    a=rng.uniform(.01,.28,(n,1))
    x=a*np.sin(2*np.pi*t*f+rng.uniform(0,2*np.pi,(n,1)))
    x+=.23*a*np.sin(4*np.pi*t*f+rng.uniform(0,2*np.pi,(n,1)))
    noise=rng.normal(size=x.shape)*rng.uniform(.002,.055,(n,1))
    return x+noise,x
y,x=examples(50000)
model=MLPRegressor(hidden_layer_sizes=(5,),activation='tanh',max_iter=80,
                    random_state=42,learning_rate_init=.004,tol=1e-7)
model.fit(y,x)
test,truth=examples(5000)
for arr in [test,model.predict(test)]:
    print('RMSE', np.mean((arr-truth)**2)**.5)
w,b=model.coefs_,model.intercepts_
print(json.dumps([m.round(9).tolist() for m in [w[0],b[0],w[1],b[1]]]))
