from prepare import *
from sklearn.ensemble import RandomForestClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score,balanced_accuracy_score
metrics=[]
for name,model in [('KNN',None),('Random Forest',RandomForestClassifier(n_estimators=200,random_state=11)),('MLP',make_pipeline(StandardScaler(),MLPClassifier((64,32),max_iter=400,random_state=11)))]:
 p=pred if model is None else model.fit(X,y).predict(V)
 metrics.append([name,int((z==p).sum()),round(100*balanced_accuracy_score(z,p),1),[int(((z==k)&(p==k)).sum()) for k in labels]])
print(metrics)
Path('benchmark.json').write_text(json.dumps(metrics))
