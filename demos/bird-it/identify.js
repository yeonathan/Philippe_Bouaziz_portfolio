const root='https://raw.githubusercontent.com/georg95/birdnet-web/9fab2092680da09776858d7d7ab3da7cc8ca6808/models/birdnet/'
let network,labels
// Real part of the windowed Fourier transform used by BirdNET V2.4.
function spectrum(x,n,hop){
 let lo=Infinity,hi=-Infinity
 for(const y of x){lo=Math.min(lo,y);hi=Math.max(hi,y)}
 const bins=n/2+1,out=new Float32Array(512*bins),real=new Float64Array(n),imag=new Float64Array(n)
 const cos=real.map((_,i)=>Math.cos(2*Math.PI*i/n)),sin=real.map((_,i)=>Math.sin(2*Math.PI*i/n))
 const rev=real.map((_,i)=>parseInt(i.toString(2).padStart(Math.log2(n),'0').split('').reverse().join(''),2))
 for(let t=0;t<512;t++){
 imag.fill(0)
 for(let i=0;i<n;i++)real[rev[i]]=(((x[t*hop+i]??0)-lo)/(hi-lo+1e-6)-.5)*(1-cos[i])
 for(let w=2;w<=n;w*=2)for(let k=0;k<n;k+=w)for(let j=0;j<w/2;j++){
 const i=k+j,r=i+w/2,p=j*n/w,a=real[r]*cos[p]+imag[r]*sin[p],b=imag[r]*cos[p]-real[r]*sin[p]
 real[r]=real[i]-a;imag[r]=imag[i]-b;real[i]+=a;imag[i]+=b
 }
 out.set(real.subarray(0,bins),t*bins)
 }
 return tf.tensor2d(out,[512,bins])
}
onmessage=async({data})=>{
 try{
 if(!network){
 importScripts('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js')
 await tf.setBackend('cpu')
 class Mel extends tf.layers.Layer{
 static get className(){return 'MelSpecLayerSimple'}
 constructor(p){super(p);this.bank=tf.tensor2d(p.melFilterbank);this.n=p.frameLength;this.hop=p.frameStep}
 build(){this.scale=this.addWeight('magnitude_scaling',[],'float32',tf.initializers.ones());this.built=true}
 computeOutputShape(){return [null,96,512,1]}
 call(inputs){return tf.tidy(()=>spectrum(inputs[0].dataSync(),this.n,this.hop).matMul(this.bank).square().pow(tf.sigmoid(this.scale.read().neg())).reverse(1).transpose().reshape([1,96,512,1]))}
 }
 tf.serialization.registerClass(Mel)
 labels=(await (await fetch(root+'labels/en_us.txt')).text()).trim().split(/\r?\n/)
 network=await tf.loadLayersModel(root+'model.json',{onProgress:p=>postMessage({progress:Math.round(p*100)})})
 }
 const scores=tf.tidy(()=>network.predict(tf.tensor2d(data,[1,144000])).dataSync())
 if(scores.length!==labels.length||!Number.isFinite(scores[0]))throw Error([scores.length,labels.length,scores[0]])
 postMessage({results:Array.from(scores,(v,i)=>[labels[i].replace('_',' · '),v]).sort((a,b)=>b[1]-a[1]).slice(0,3)})
 }catch(e){postMessage({error:String(e)})}
}
