"""python benchmark.py > results.json   (numpy, wfdb==4.2.0)"""
from pathlib import Path
import urllib.request,json,numpy as np,wfdb
results={}
for db,fs,records in [('mitdb',360,'100 101 102 103 104 105'),('nsrdb',128,'16265 16272 16273 16420 16483 16539')]:
    rows={}
    for rec in records.split():
        if not Path(rec+'.atr').exists():
            urllib.request.urlretrieve(f'https://physionet.org/files/{db}/1.0.0/{rec}.atr',rec+'.atr')
        a=wfdb.rdann(rec,'atr')
        beats=a.sample[np.isin(a.symbol,list('NLRBAaJSVrFejnE/fQ'))]
        rr=np.diff(beats[:1801])*1000/fs
        assert len(rr)==1800
        x=np.lib.stride_tricks.sliding_window_view(rr,9)
        X,y=x[:,:8],x[:,8]
        m=1252
        center=X[:m].mean(0)
        w=np.linalg.solve((X[:m]-center).T@(X[:m]-center)+1e4*np.eye(8),(X[:m]-center).T@(y[:m]-y[:m].mean()))
        preds=np.array([X[m:,-1],np.median(X[m:],1),(X[m:]-center)@w+y[:m].mean()])
        errors=preds-y[m:]
        rows[rec]=np.array([np.mean(abs(errors),1),np.sqrt(np.mean(errors**2,1))]).round(4).tolist()
    results[db]=rows
print(json.dumps(results))
