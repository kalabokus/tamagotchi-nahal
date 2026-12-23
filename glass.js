import {character,kit} from './art.js'

// Coordinates stay in the same pixel space at any viewport width.
const width=142,height=48
export const spots=[[16,13],[37,32],[56,12],[86,27],[106,11],[126,31]]
export const allSpots=(1<<spots.length)-1
let actor
export function wipe(mask,a,b){
 const dx=b.x-a.x,dy=b.y-a.y
 for(const [i,[x,y]] of spots.entries()){
  const ratio=((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)
  const t=Math.max(0,Math.min(1,ratio))
  if(Math.hypot(x-a.x-t*dx,y-a.y-t*dy)<=11)mask&=~(1<<i)
 }
 return mask
}
export function localPoint(el,event){
 const box=el.getBoundingClientRect()
 const scale=Math.min(box.width/width,box.height/height)
 return {x:(event.clientX-box.left-box.width/2)/scale+width/2,
         y:(event.clientY-box.top-box.height/2)/scale+height/2}
}
export function drawGlass(el,phase,elapsed,form,mask,cursor){
 const {r,o,c}=kit(el,width,height)
 const round=Math.round,frame=Math.floor(elapsed/110)
 const pouring=phase==='intro',done=phase==='yes'||phase==='no'
 const tip=Math.min(1,elapsed/1350)
 c.imageSmoothingEnabled=false
 actor??=document.createElement('canvas')
 character(actor,done?phase==='no'?'mad':'happy':pouring?'mark':'idle',frame,form)
 c.drawImage(actor,42,6)
 // A short, arcing stream hits the inside of the glass, then the drops run down.
 if(pouring&&elapsed<2050){
  const sweep=Math.max(0,(elapsed-150)/295)
  const index=Math.min(5,Math.floor(sweep))
  const [x,y]=spots[index],p=Math.min(1,(sweep-index)*1.6)
  const prev=spots[Math.max(0,index-1)]
  const ex=prev[0]+(x-prev[0])*p,ey=prev[1]+(y-prev[1])*p
  if(elapsed>=150){
   for(let j=0;j<54;j++){
    const t=j/54
    const sx=round(70+(ex-70)*t),sy=round(39+(ey-39)*t-45*t*(1-t))
    r(sx,sy,2,2,'#eea12d')
    if((j+frame)%5<3)r(sx,sy,1,1,'#ffee64')
   }
  }
 }
 for(const [i,[x,y]] of spots.entries()){
  if(!done&&!(mask&(1<<i)))continue
  if(done&&(!(mask&(1<<i))||x<tip*165-8))continue
  const age=pouring?elapsed-i*295-330:3000
  if(age<0)continue
  const run=Math.min(11,height-y-7,round(2+age/210))
  c.save();c.translate(x,y)
  c.globalAlpha=.87
  const base='#ea991c',mid='#ffcb1e',light='#fff9ab'
  for(const [a,b,size] of [[-2,-1,6],[4,2,4],[-6,2,4],[2,-4,4]]){
   o(a-size,b-size,size*2+1,size*2+1,base,2)
  }
  o(-8,-5,15,11,mid,2);o(-9,0,17,5,mid)
  o(-1,-7,7,9,mid)
  r(-4,4,4,run,base);r(-3,4,2,run,mid)
  o(-5,run+2,6,4,base);o(-4,run+1,4,4,mid)
  r(4,4,2,round(run*.55),base)
  r(-5,-4,4,2,light);r(-6,-2,2,2,light);r(1,-6,2,1,light)
  for(const [dx,dy] of [[-12,-6],[10,-5],[11,4],[-9,9]])o(dx,dy,3,3,base)
  c.restore()
 }
 if((done&&tip<1)||cursor){
  const x=done?round(tip*165-10):round(cursor.x)
  const y=done?round(22+10*Math.sin(tip*25)):round(cursor.y)
  o(x-9,y-6,19,13,'#36223f',2);o(x-8,y-5,17,11,'#57b3d4')
  o(x-8,y-5,17,7,'#ffe475');r(x-5,y-3,3,2,'#e99a39');r(x+3,y-1,2,1,'#e99a39')
  for(const [a,b] of [[-4,-9],[4,-7],[10,-2]])o(x+a,y+b,4,4,'#fff')
 }
}
