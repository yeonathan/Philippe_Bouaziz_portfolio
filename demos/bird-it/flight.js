// North-positive along-axis and east-positive cross-axis. Units m, s.
function track(season,wind,cross,comp){
 const dir=season<2?1:-1, speed=[16,11,16,12][season],path=[]
 let n=0,e=0
 for(let i=0;i<=600;i++){
  const t=i/10,turn=(season%2?0.86:0.065)*Math.sin(t*.14)
  const angle=turn-Math.asin(cross*comp/speed)
  const vn=dir*(speed*Math.cos(angle)+wind),ve=speed*Math.sin(angle)+cross
  path.push({t,n,e,vn,ve,angle,dir})
  n+=vn*.1;e+=ve*.1
 }
 return path
}
function flock(i,t,shape,spread){
 const side=i%2?1:-1,k=Math.ceil(i/2),a=i*2.39996
 let x=-k*1.65,z=k*side*1.48
 if(shape===1){x=-i*1.26;z=1.5*Math.sin(i*.45)}
 if(shape===2){x=-8+2.25*Math.sqrt(i)*Math.cos(a);z=2.15*Math.sqrt(i)*Math.sin(a)}
 return [(x+.38*Math.sin(t*.71+i))*spread,(z+.44*Math.sin(t*.65+i*3))*spread,.44*Math.sin(t*.98+i*4)]
}
