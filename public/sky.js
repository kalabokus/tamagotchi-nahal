// Low-resolution scenery, drawn once per viewport size.
export function landscape(canvas){
 const ctx=canvas.getContext('2d'),size=Math.max(2,Math.round(Math.min(innerWidth/420,innerHeight/250)))
 const w=canvas.width=Math.ceil(innerWidth/size),h=canvas.height=Math.ceil(innerHeight/size)
 let seed=127
 const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 function rect(x,y,a,b,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
 function disc(x,y,r,c,sy=1){for(let j=-Math.floor(r*sy);j<=r*sy;j++){let t=Math.round(Math.sqrt(r*r-j*j/(sy*sy)));rect(x-t,y+j,t*2+1,1,c)}}
 function line(x1,y1,x2,y2,c){
  const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1)
  for(let i=0;i<=n;i++)rect(x1+i*(x2-x1)/n,y1+i*(y2-y1)/n,1,1,c)
 }
 const grad=ctx.createLinearGradient(0,0,0,h)
 ;['#ee9aba','#ffacb0','#ffbeaa','#ffd6ab','#ffe6b0','#ffd198','#f59b98'].forEach((v,i)=>grad.addColorStop(i/6,v))
 rect(0,0,w,h,grad)
 const sx=Math.floor(w*.85),sy=Math.floor(h*.55),R=Math.floor(Math.min(w*.069,h*.12))
 const glow=ctx.createRadialGradient(sx,sy,R,sx,sy,3.8*R)
 glow.addColorStop(0,'#fff39488');glow.addColorStop(1,'#ffe68f00')
 rect(0,0,w,h,glow);disc(sx,sy,R,'#fff9c9')
 for(let j=6;j<R;j+=6)rect(sx-R,sy+j,R*2,1,'#ffe1a0')
 function cloud(x,y,r){
  const hills=[[0,.21,.17],[.17,.23,.26],[.46,.32,.41],[.76,.24,.28],[.98,.2,.16],[1.21,.21,.10],[1.39,.14,.06]]
  for(let i=-Math.floor(.26*r);i<1.53*r;i++){
   let height=0
   for(const [a,b,c] of hills)height=Math.max(height,c*r*Math.sqrt(Math.max(0,1-((i/r-a)/b)**2)))
   const q=Math.floor(height*.5)*2
   if(q){rect(x+i,y-q,1,q,'#ffb3aa');rect(x+i,y-q,1,Math.min(q,2+Math.floor(q*.34)),'#ffdcba');rect(x+i,y-q,1,2,'#ffebc6')}
  }
  rect(x-r*.35,y,r*1.93,1,'#ffdeae')
  for(let i=0;i<9;i++)rect(x+r*(rnd(210)-50)/100,y+rnd(7),rnd(r*.36)+2,1,'#ffe2b7')
 }
 cloud(-6,h*.26,Math.round(h*.21));cloud(w*.17,h*.39,h*.08)
 cloud(w*.84,h*.24,h*.135);cloud(w*.68,h*.33,h*.105)
 cloud(-18,h*.6,h*.23);cloud(w*.92,h*.59,h*.13)
 for(let i=0;i<w/3;i++){
  const x=rnd(w),y=rnd(h*.62)
  if(i%6===0){rect(x-1,y,3,1,'#fff5cf');rect(x,y-2,1,5,'#fff4c2')}
  else rect(x,y,rnd(2)+1,1,'#fff4ceae')
 }
 for(let i=0;i<5;i++){
  let x=Math.floor(w*.11)+rnd(44),y=Math.floor(h*.47)+rnd(17)
  line(x,y,x+2,y+2,'#97607b');line(x+2,y+2,x+4,y,'#97607b');rect(x+5,y,1,1,'#97607b')
 }
 function buildings(level,range,colors,light,near){
  let x=-6
  while(x<w){
   const b=7+rnd(near?24:13),y=Math.floor(h*level)-rnd(range)
   const f=colors[rnd(colors.length)]
   rect(x,y,b,h-y,f)
   if(rnd(2))rect(x+2,y-3,Math.max(b-6,2),4,f)
   if(rnd(3)===0){rect(x+4,y-8,1,9,f);rect(x+4,y-8,1,1,light)}
   rect(x,y,b,1,'#ffdeae55');rect(x,y,2,h-y,'#562d6e20')
   for(let j=y+3;j<h;j+=near?5:4)for(let k=x+3;k<x+b-2;k+=near?5:4){
    if(rnd(4))rect(k,j,near?3:2,2,rnd(4)===1?light:'#63366722')
   }
   x+=b+rnd(3)
  }
 }
 buildings(.77,h*.15,['#f5a1a1','#f8aaa0','#ef99a1'],'#ffd498')
 buildings(.87,h*.19,['#d57f98','#d47e9e','#de8b9b'],'#ffd7a3')
 buildings(.96,h*.2,['#9b6091','#ac6792','#aa6899'],'#ffbd91',true)
 buildings(1.05,h*.16,['#704779','#79477c','#654371'],'#ffb080',true)
 function pole(x,y,sign){
  x=Math.floor(x);y=Math.floor(y)
  const c='#583962'
  rect(x-1,y,4,h,c);rect(x-1,y,1,h,'#88507c')
  for(const dy of [4,13]){
   rect(x-10,y+dy,22,2,c)
   for(let p=-8;p<=8;p+=8)rect(x+p,y+dy-3,2,4,c)
   line(x-7,y+dy+2,x,y+dy+8,c);line(x+8,y+dy+2,x,y+dy+8,c)
  }
  for(const [dx,dy,sag] of [[-8,1,19],[8,1,30],[8,10,26],[-8,10,21]]){
   for(let i=-w*.2;i<w*.46;i++){
    let t=i/(w*.46)
    rect(x+dx+sign*i,y+dy+4*sag*t*(1-t)+t*18,1,1,c)
   }
  }
 }
 pole(w*.065,h*.553,1);pole(w*.943,h*.698,-1)
 for(let i=0;i<w;i+=3){
  let m=Math.min(i,w-i)/w
  if(m<.24)disc(i,h*(.93+m*.42)-rnd(5),3+rnd(6),'#52365f')
 }
}
