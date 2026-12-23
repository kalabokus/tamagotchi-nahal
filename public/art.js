const ink='#36223f',white='#fffdf0',gold='#ffcc42',pink='#ff7188'
export function kit(canvas,w,h){
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 function r(x,y,a,b,color=ink){c.fillStyle=color;c.fillRect(x,y,a,b)}
 function o(x,y,a,b,col=ink,cut=1){r(x+cut,y,a-cut*2,b,col);r(x,y+cut,a,b-cut*2,col)}
 function path(points,col=ink,t=1){
  for(let i=2;i<points.length;i+=2){
   const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y,n=Math.max(1,Math.abs(dx),Math.abs(dy))
   for(let j=0;j<=n;j++)r(x+Math.round(j*dx/n),y+Math.round(j*dy/n),t,t,col)
  }
 }
 function stamp(x,y,rows,palette={}){
  rows.forEach((s,j)=>[...s].forEach((p,i)=>{if(p!=='.')r(x+i,y+j,1,1,palette[p]||ink)}))
 }
 return {r,o,path,stamp,c}
}
const star=['....#....','...#y#...','...#y#...','.##ywy##.','#yywwwyy#','.##ywy##.','...#y#...','...#y#...','....#....']
export function logo(el){
 const {r,stamp}=kit(el,116,32)
 const letters={
  Т:['11111','00100','00100','00100','00100'],А:['01110','10001','11111','10001','10001'],
  М:['10001','11011','10101','10001','10001'],Г:['1111','1000','1000','1000','1000'],
  О:['01110','10001','10001','10001','01110'],Ч:['10001','10001','01111','00001','00001'],И:['10001','10011','10101','11001','10001']
 }
 let start=31
 for(const l of 'ТАМАГОЧИ'){let a=letters[l];stamp(start,0,a.map(s=>s.replaceAll('0','.')));start+=a[0].length+2}
 for(let i=0;i<2;i++){
  let x=i?88:14
  r(x,2,13,1);r(x+(i?0:4),4,9,1)
  stamp(i?103:4,13,star,{w:white,y:gold})
  r(i?112:3,8,1,3,white);r(i?111:2,9,3,1,white)
  r(i?101:14,25,1,5,white);r(i?100:13,27,3,1,white)
 }
 const blocks = {
  Н:[[0,0,5,17],[10,0,5,17],[5,6,5,5]],
  А:[[0,4,5,13],[10,4,5,13],[2,2,11,3],[4,0,7,3],[5,9,5,4]],
  Х:[[0,0,5,4],[10,0,5,4],[2,4,5,3],[8,4,5,3],[4,6,7,5],[2,10,5,3],[8,10,5,3],[0,13,5,4],[10,13,5,4]],
  Л:[[0,13,5,4],[2,10,5,5],[3,0,5,12],[7,0,8,5],[10,0,5,17]]
 }
 for(let [d,t,color] of [[3,2,ink],[0,2,ink],[3,0,'#995490'],[0,0,'#ffbed1']]){
  ;[...'НАХАЛ'].forEach((l,i)=>blocks[l].forEach(([x,y,a,b])=>{
   r(15+i*18+x-t,10+y+d-t,a+2*t,b+2*t,color)
   if(!t&&!d&&y<14)r(15+i*18+x,10+y,a,Math.min(14-y,b),white)
  }))
 }
}
export function icon(name,el=document.createElement('canvas')){
 const {r,o,path,stamp,c}=kit(el,20,20)
 const p={w:white,y:gold,p:pink,b:'#8bdcff',r:'#f65360',s:'#c4abc9',a:'#ff923c',g:'#82d158',v:'#a583ec',t:'#ab5782'}
 switch(name){
 case 'mark':
  stamp(2,0,['.......##.......','......#yy#......','......#yy#......','.....#yyyy#.....','....#yyyyyy#....','....#yyyyyy#....','...#yywyyyyy#...','..#yywyyyyyyy#..','..#ywwyyyyyyya#.','.#ywwyyyyyyyya#.','.#ywwyyyyyyyya#.','.#ywwyyyyyyyya#.','.#ywyyyyyyyyya#.','.#ywwyyyyyyyaa#.','..#yyyyyyyyaa#..','...#yyyyyyaa#...','....#aaaaaa#....','.....######.....'],p);break
 case 'swear':
  o(0,1,20,15,ink,2);o(1,2,18,13,p.r,2)
  path([3,14,3,18,8,14],ink,2);path([4,13,4,17,8,13],p.r)
  stamp(2,5,['.w.w..w.w.w..ww','wwwww..www...ww','.w.w..wwwww..ww','wwwww..www.....','.w.w..w.w.w..ww'],p);break
 case 'crown':
  stamp(0,1,['.........##.........','........#yy#........','.#......#yy#......#.','#y#....#yyyy#....#y#','#yy#...#yyyy#...#yy#','#yyy#.#yywwyy#.#yyy#','. #yyy#yywwwwyy#yyy#.','. #yyyyyyywwyyyyyyy#.','. #yywwyyyyyyyywwyy#.','..#yyyyy####yyyyy#..','..#yyyy#rwwr#yyyy#..','..#aaaa#rrrr#aaaa#..','..#aaaaa####aaaaa#..','..################..','..#ywyyyyyyyyyyya#..','..#aaaaaaaaaaaaaa#..','..################..'].map(s=>s.replace(' ','')),p);break
 case 'tongue':
  o(1,2,18,16,ink,3);o(2,3,16,14,gold,2)
  path([4,5,7,7,4,9]);path([15,5,12,7,15,9])
  o(5,10,10,4);o(8,11,7,9);o(9,12,5,7,p.p);r(11,12,1,4,p.r);break
 case 'trophy':
  o(1,3,18,8);o(2,4,16,6,gold);c.clearRect(3,5,14,4)
  o(4,1,12,12,ink,2);o(5,2,10,10,gold);r(6,3,2,6,white)
  r(8,12,4,4);r(9,12,2,4,gold);o(4,15,12,5);r(6,16,8,2,p.a);break
 case 'trick':
  stamp(0,1,['##................##','#v##............##v#','#vpv############vpv#','#vppvvvvvvvvvvvvppv#','. #vvvvvvvvvvvvvvvv#.','. #v###vvvvvvvv###v#.','#vvw#####vv#####wvv#','#vvwwww##vv##wwwwvv#','#vvwwwwwwvvwwwwwwvv#','#vpvvvvvvvvvvvvvvpv#','#vppv#vvvvvvvv#vppv#','. #vvv##vvvvvv##vvv#.','. #vvvv########vvvv#.','..#vvvv#w##w#vvvv#..','...##vvv####vvv##...','.....##vvvvvv##.....','.......######.......'].map(s=>s.replace(' ','')),p)
  break
 case 'cup':
  o(0,3,15,16);o(12,5,8,10);o(1,4,13,14,'#5bb1de');r(2,5,10,10,p.b);r(1,4,13,2,white);r(3,7,2,6,white)
  r(15,6,4,8,p.b);c.clearRect(16,7,2,6);r(15,7,1,6)
  stamp(6,8,['rr.rr','rrrrr','.rrr.','..r..'],p);break
 case 'sofa':
  o(2,4,16,11,ink,2);o(3,5,14,9,'#bf426b');o(4,5,5,6,p.p);o(10,5,6,6,p.p)
  r(2,15,3,4);r(15,15,3,4);o(0,9,20,8);o(1,10,18,6,'#b44366')
  o(1,10,3,4,p.p);o(16,10,3,4,p.p);r(5,12,10,2,p.p);r(5,12,10,1,'#ffb0ac');break
 case 'sausage':
  stamp(0,4,['.#...............#..','.#r#...######...#r#.','.#rr###rrrrrr###rr#.','.#r#rrrwwwwrrrr#rr#.','..#rrwwrrrrrrprr#r#.','. #rrwrrrrrprrrrrr#..','. #rrrrrprrrrrrrrr#..','..#rrrrrrrrrrrtt#...','...##ttttttttt##....','.....#########......'].map(s=>s.replace(' ','')),p);break
 case 'gas':
  stamp(0,1,['.....####...........','....#wwgg#...###....','...#wwgggg###wgg#...','...#wgggggggwggg#...','.##ggggggggggggg#...','#wwgggggggggggggg##.','#wggggggggggggggggg#','#gggggggggggggggggg#','.##ggggggggggggggg#.','...#ggggggggggg###..','....##gggggggg#.....','......########......','....###.............','...#wgg#............','....###.............','.#..................'],{...p,g:'#a8d75d'});break
 case 'shards':
  path([1,17,5,10,8,16,1,17]);path([4,15,5,13,6,15],p.b)
  path([10,16,14,8,18,8,15,16,10,16]);path([12,15,15,9,17,9,14,15],p.b);r(12,15,3,1,p.b);r(1,8,2,1);r(9,11,1,1);break
 case 'fluff':
  for(const [x,y] of [[1,8],[6,12],[12,7],[3,1]]){
   o(x,y,7,6,ink,2);o(x+1,y+1,5,4,white);r(x+2,y+4,3,1,p.s)
  }break
 case 'spark': kit(el,9,9).stamp(0,0,star,p);break
 case 'plus':r(9,3,2,14,'#dc9c53');r(4,9,12,2,'#dc9c53');break
 case 'heart':stamp(1,2,['..#####....#####..','. #rrrrr#..#rrrrr#.','#rpppppr##rpppppr#','#ppwwppprrppppppr#','#pwwppppppppppppr#','#pwpppppppppppppr#','#pppppppppppppppr#','. #pppppppppppppr#.','..#pppppppppppr#..','...#pppppppppr#...','....#pppppppr#....','.....#pppppr#.....','......#pppr#......','.......#rr#.......','........##........'].map(s=>s.replace(' ','')),p);break
 case 'bolt':stamp(3,0,['........####.','.......#yy#.','......#yw#..','.....#ywy#..','....#ywy#...','...#ywy#....','..#ywy#.....','.#ywy######.','#yyyyyyyyya#','#aaaaayyaa#.','######yaa#..','....#yaa#...','....#ya#....','...#ya#.....','...#a#......','..#a#.......','..##........','..#.........'],p);break
 case 'leg':stamp(1,1,['........######...','......##yyyyya#..','.....#aywwyaaay#.','....#aywwyaaaay#.', '....#ayyaaaaaaa#.', '...#ayaaaaaaaaa#.','...#aaaaaaaaaaa#.','...#aaaaaaaattt#.','...#aaaaaaattt#..','....#aaaattt##...','....##tttt##.....','...#ww####.......','.##wws#..........','#wwws#...........','#wwws#...........','.##ws#...........','..#ws#...........','...##............'],p);break
 case 'food':stamp(0,1,['......########......','....##yyyyyyyy##....','...#yywyyyywyyya#...','..#ywyyyywwyyywya#..','..#yyyywyyyyyyyya#..','.#ayyyyyyyyyyyyyaa#.','.#aaaaaaaaaaaaaaaa#.','..################..','.#ggg##gggggg##ggg#.','..###rr##gg##rr###..','.#rrr##rr##rr##rrr#.','..###yyyyyyyyyy###..','.#ttt###yy###ttttt#.','.#tttttt##tttttttt#.','..################..','.#yyyyyyyyyyyyyyya#.','..#aaaaaaaaaaaaaa#..','...##############...'],p);break
 case 'cake':stamp(1,0,['.........##.......','........#rr#......','........#rr#......','.......#####......','......#wwwww#.....','....##wwwwwww#....','..##wwpppwwwww#...','.#wwppppppppwww#..','#wwwwwwwwwwwwwww#.','##################','#yyyyyyyyyyyyyyya#','#wwwwwwwwwwwwwwws#','#pppppppppppppppr#','#yyyyyyyyyyyyyyya#','#yyyyyyyyyyyyyyya#','##################'],p);break
 case 'game':stamp(0,2,['.......######.......','.......#............','...#####....#####...','..#sssss####sssss#..','.#swwwwwwwwwwwwwws#.','.#wwwwwwwwwwwwwwws#.','.#www##wwwwwwwwpws#.','#wwww##wwwwwwwpppws#','#ww######wwwbwwpwws#','#ww######wwbbbwwwws#','#wwww##wwwwwbwwwwws#','#swww##wwsswwwwwwss#','#sswwww######wwwsss#','#vssww#......#wsssv#','.#vvv#........#vvv#.','..###..........###..'],p);break
 case 'clean':stamp(1,0,['..............###.','.............#ya#.', '............#ya#..','..#........#ya#...','. #w#......#ya#....','..#......#ya#....','........#ya#.....','.......#ya#......','......####.......','.....#bbww#......','....#bbbbb#......','...##bbbbb#......','..#yy##bb#.......','.#yyyyy##........','#ayyyyyy#........','.#ayyaay#........','..#ayay#.........','...#aa#..........','....##...........'].map(s=>s.replace(' ','')),p);break
 case 'med':stamp(1,1,['..........#####...','.........#ppppr#..','........#pwwpppr#.','.......#pwwppppr#.', '......#pwwpppppr#.', '.....#rppppppprr#.', '....#w#pppppprr#..','...#www#pppprr#...','..#wwwww#pprr#....','.#wwwwwww#rr#.....','#wwwwwwwww##......','#wwwwwwwws#.......','#wwwwwwws#........','#swwwwws#.........','.#sssss#..........','..#####...........'],p);break
 case 'light':stamp(1,0,['.......####......','.....##yyyy##....','....#yyyyyyyy#...','...#yywwyyyyya#..','...#ywwyyyyyya#..','...#ywyyyyyyya#..','...#yyyyyyyyya#..','...#yyyaayaaay#..','...#yyayyyayya#..','....#yayyyaya#...','.....#ayyyay#....','.....#aaaaaa#....','.....########....','.....#wwwwss#....','.....########....','.....#sssssv#....','......######.....','.......####......'],p);break
 case 'teach':stamp(0,0,['...........#......#.', '..........#p#....#y#','.........#pp#.....#.','........#ppp#.......','.......#pppp#.......','......#pppwp#.......','....##pppwwp#.......','..##ss#ppwwp#.......','.#wsss#ppwwp#..##...','.#wsss#ppwwp#.......','.#wsss#ppwwp#.......','..##ss#ppwwp#.......','...####pppwp#.......','...#v#.#pppp#.......','...#vv#.#ppp#....#..','....#v#..#pp#...#y#.','....#vv#..#p#....#..','.....##....#........'],p);break
 case 'status':o(2,2,16,17);r(3,3,14,15,'#68b8d7');r(4,4,12,13,white);o(6,0,8,6);r(7,2,6,3,gold);r(9,1,2,2,white);r(6,12,2,3,pink);r(9,10,2,5,'#a084db');r(12,8,2,7,'#77c974');break
 case 'clock':o(3,0,14,20);o(0,3,20,14);o(2,2,16,16);c.clearRect(5,2,10,16);c.clearRect(2,5,16,10);c.clearRect(4,4,12,12);path([9,4,9,10,13,10],ink,2);break
 case 'pencil':path([1,18,3,12,14,1,18,5,7,16,1,18,5,14],ink,2);path([11,5,14,8],ink,2);break
 case 'on':case 'off':
 r(1,7,5,7);for(let i=0;i<6;i++)r(5+i,7-i,1,7+i*2)
 if(name==='on'){path([13,7,14,8,14,11,13,12],ink,2);path([15,4,18,7,18,12,15,15],ink,2)}
 else{path([13,7,18,12],ink,2);path([18,7,13,12],ink,2)}break
 case 'help':stamp(4,1,['..########..','.##########.','############','###......###','###......###','........####','.......####.','.....#####..','....####....','....###.....','....###.....','............','............','....###.....','....###.....','....###.....']);break
 case 'cross':path([2,2,15,15],ink,3);path([2,15,15,2],ink,3);break
 case 'poop':stamp(1,2,['.......##........','.......#a#.......','......#aaa#......','.....#awaas#.....','....#awaaaas#....','.....#######.....','...##aaaaaaa##...','..#awwwaaaaaas#..','...###########...','.##aaaaaaaaaaa##.','#aawwaaaaaaaaaas#','#aaaaaaaaaaaaaas#','.###############.'],{a:'#b87751',s:'#854456',w:'#ffcf7e'});break
 }
 el.setAttribute('aria-hidden','true')
 return el
}

export function character(canvas,mode='idle',frame=0,style=0){
 const {r,o,path,stamp,c}=kit(canvas,58,40)
 const line='#231831',fur=['#443758','#644386','#33536b','#5b3654','#4b417e','#744347','#35575a','#352e47'][style],gloss=['#756189','#9767b1','#5188a2','#915279','#776bb2','#b96b5c','#59878c','#685684'][style],shade='#32253f'
 const sleep=mode==='sleep',left=mode==='left',happy=['happy','eat','play'].includes(mode),sad=['mad','sick','tired'].includes(mode)
 r(14,35,30,1,'#a6785540');r(10,36,38,2,'#a6785540');r(15,38,28,1,'#a6785530');r(15,36,26,2,'#70504540')
 if(mode==='egg'){
  for(let i=0;i<24;i++){
   let x=Math.round(Math.sqrt(1-((i-12)/12)**2)*10)+1
   r(29-x,i+12,x*2,1,line)
   if(i>1&&i<22)r(31-x,i+12,x*2-4,1,'#ffecbb')
  }
  path([21,21,24,24,28,20,32,24,36,20],line,2);o(24,28,4,4,pink);o(31,15,3,3,pink);return
 }
 if(mode==='gone'){stamp(20,12,['.....########.....','...##wwwwwwww##...','..#wwwwwwwwwwww#..','.#wwwwwwwwwwwwww#.','#wwwwwwwwwwwwwwww#','#wwww##wwww##wwww#','#wwww##wwww##wwww#','#wwww##wwww##wwww#','#wwwwwwwwwwwwwwww#','#wwwwww####wwwwww#','#wwwwwwwwwwwwwwww#','#wwwwwwwwwwwwwwww#','#wwwwwwwwwwwwwwww#','#www##wwwwww##www#','#ww#..#wwww#..#ww#','.##....####....##.'],{w:white});return}
 if(mode==='left'||mode==='right'){
  c.save()
  if(left){c.translate(58,0);c.scale(-1,1)}
  path([46,8,55,8,51,4,55,8,51,12],ink,2)
  c.restore()
 }
 if(left){c.translate(58,0);c.scale(-1,1)}
 if(happy&&frame%2===0)c.translate(0,-2)
 // Cord-like tail and a little spade tip
 const t=frame%4<2?0:1
 path([36,32,43,32,47,29,48,25+t,48,22+t],line,5)
 path([37,33,43,33,48,29,49,23+t],fur,3)
 stamp(45,15+t,['....##....','...####...','...#gg##..','..##ggf#..','.##gfff##.','.#gfffff#.','##ffffff##','####ff####','...#ff#...'],{f:fur,g:gloss,'#':line})
 // Feet, belly and paws
 o(16,23,24,13,line,3);o(18,24,20,11,fur,2)
 o(22,28,12,7,gloss,2);r(24,31,8,4,fur)
 for(const x of [15,32]){
  const lift=mode==='mark'&&x===15?4:0
  o(x-lift,32-lift,9,6,line,1);o(x+1-lift,33-lift,7,3,fur,1);r(x+2-lift,34-lift,2,1,gloss)
 }
 for(const x of [14,35]){o(x,26,7,7,line,1);o(x+1,27,5,4,fur);r(x+1,28,1,2,gloss)}
 if(frame%4<2||sleep)c.translate(0,1)
 if(mode==='right'||left)c.translate(2,0)
 if(sleep)c.translate(0,2)
 // Each row describes a symmetrical head, with separate ears above the brow.
 const bounds=[[12,14],[11,16],[11,17],[11,19],[11,20],[11,22],[11,24],[11,27],[11,27],[11,27],[10,27],[10,27],[9,27],[9,27],[9,27],[8,27],[8,27],[8,27],[8,27],[9,27],[8,27],[9,27],[10,27],[12,27],[14,27],[17,27],[21,27]]
 for(let side=0;side<2;side++){
  c.save();if(side){c.translate(56,0);c.scale(-1,1)}
  bounds.forEach(([a,b],j)=>r(a,j+2,b-a+1,1,line))
  for(let j=2;j<25;j++){
   let a=bounds[j][0]+2,b=j<9?bounds[j-2][1]-1:27
   if(b>=a)r(a,j+2,b-a+1,1,j>=22?shade:fur)
  }
  stamp(14,6,['p......','pp.....','pppp...','pssp...','pssss..','pss....','p......'],{p:'#ff9ab3',s:'#c86a92'})
  path([13,15,14,13,16,12,18,11,21,11],gloss,1)
  r(11,17,1,3,gloss)
  c.restore()
 }
 r(22,10,12,2,fur);r(23,11,7,1,gloss)
 // Tuft
 path([23,10,23,6,25,7,27,7,30,4,31,8,35,7,33,10],line,2)
 path([24,10,25,8,28,9,30,7,30,10,32,9],fur,2)
 r(26,9,3,1,gloss)
 for(const right of [false,true]){
  c.save();if(right){c.translate(56,0);c.scale(-1,1)}
  r(12,21,5,2,'#f082a3');r(13,21,1,1,'#ffb3bb');r(16,21,1,1,'#ffb3bb')
  if(sleep||mode==='blink'||happy){
   const y=happy?19:17,d=happy?-2:2
   path([15,y,17,y+d,21,y+d,23,y],line,2)
   if(happy)r(18,18,4,1,white)
  }else if(mode==='sick'){
   path([16,15,22,18,16,20],line,2)
  }else{
   o(14,15,12,7,line,2);o(15,16,10,5,white,1)
   const pupil=mode==='left'||mode==='right'?(right?16:21):19
   r(pupil,16,4,4,line)
   if(sad)path([14,15,19,15,23,13],line,2)
   else path([13,13,16,14,20,15,24,16],line,2)
  }
  c.restore()
 }
 if(sleep){o(26,22,4,3,line);stamp(40,1,['#####....###','...#......#.','..#......###','.#..........','#####.......'],{'#':'#be93ec'})}
 else if(happy){o(23,20,10,6,line,1);r(25,23,6,2,pink);r(26,22,4,1,pink);r(24,20,2,2,white)}
 else if(sad)path([24,24,26,22,29,22,31,24],line,2)
 else{
  // Lopsided smile, sharp milk tooth
  path([23,22,25,23,27,23,29,21,31,22,33,22,36,20],line,2)
  r(31,24,4,2,line);r(32,23,2,2,white);r(34,23,1,1,white)
 }
 if(mode==='clean') {
  for(const [x,y] of [[4,15],[9,9],[45,5]]){
   const h=y+frame%5
   o(x,h,5,5,'#4e8daf');o(x+1,h+1,3,3,'#9bdeff');r(x+1,h+1,1,1,white)
  }
 }
 if(mode==='mad'){
  const dx=frame%3===0?1:0
  for(const x of [44,49])for(const y of [2,7]){
   r(x+dx,y===2?4:7,3,1,'#e65549');r((x===44?46:49)+dx,y,1,3,'#e65549')
  }
 }
 if(mode==='eat'&&frame%2)r(24,22,8,2,white)
 if(style===1||style===5)stamp(21,0,['y.....y.....y','yy...yyy...yy','yyyyyyyyyyyyy','yasayyryyasay','aaaaaaaaaaaaa'],{y:gold,r:pink,a:'#e08b36',s:white})
 if(style===2||style===4)r(25,29,6,2,gold)
 if(mode==='sick'){o(24,8,10,4,white);r(28,8,2,4,pink);r(27,9,4,2,pink)}
 if(happy)stamp(2,6,['.pp.pp.','ppppppp','ppppppp','.ppppp.','..ppp..','...p...'],{p:pink})
}

// A small stage with the character and the objects drawn on independent layers.
const props=new Map()
let actor
export function scene(el,id,phase,elapsed,form){
 const {r,o,path,c}=kit(el,104,43)
 c.imageSmoothingEnabled=false
 const frame=Math.floor(elapsed/125),moving=phase==='do',caught=phase==='catch'
 const progress=moving?Math.min(elapsed/1250,1):0
 const px=Math.round
 function sprite(name,x,y,width,angle=0){
  if(!props.has(name))props.set(name,icon(name))
  c.save();c.translate(px(x+width/2),px(y+width/2));c.rotate(angle)
  c.drawImage(props.get(name),-Math.floor(width/2),-Math.floor(width/2),width,width);c.restore()
 }
 const catX=id==='gas'?1:46
 const x=catX-(moving?px(Math.sin(progress*Math.PI)*6):0)
 const y=2-(caught&&elapsed<350?2:0)
 actor??=document.createElement('canvas')
 character(actor,caught?'mad':progress>.66?id==='sausage'?'eat':'happy':'idle',frame>>1,form)
 c.drawImage(actor,x,y)
 const dark='#271932'
 if(id==='gas'){
  if(moving){
   for(let j=0;j<3;j++){
    const a=progress-j*.24
    if(a<=0)continue
    sprite('gas',51+14*a,19-16*a+Math.sin(j*4+elapsed/230)*3,px(7+30*a))
   }
  }else if(!caught){
   for(let i=0;i<3;i++)path([58,22,63,22,67,22+(i-1)*6],dark)
   sprite('gas',69,6,21)
  }
  return
 }
 const reach=!caught&&progress<.69
 if(id==='sofa'){
  sprite('sofa',2,-3,47)
  if(moving){
   for(let n=0;n<3;n++){
    const p=Math.min(1,Math.max(0,progress*3-n))
    if(p===0)continue
    const a=26+5*n
    path([a,13,a-px(7*p),13+px(11*p)],dark,2)
    path([a+1,14,a+1-px(7*p),14+px(11*p)],white)
    sprite('fluff',a-16*p,15+17*p-16*Math.sin(Math.PI*p),11)
   }
  }
 }else{
  r(27,25,30,4);r(28,26,28,2,'#de925e');r(31,29,5,11);r(32,29,3,10,'#b26c50')
  r(49,29,5,11);r(50,29,3,10,'#b26c50')
  if(id==='cup'){
   if(progress<.7){
    const t=Math.max(0,(progress-.23)/.47)
    sprite('cup',30-34*Math.min(progress,.23)-18*t,10+16*t*t,16,-2.4*t)
   }else{
    sprite('shards',2,19,24)
    if(progress<.9)for(let i=0;i<4;i++)r(3+6*i,25-px(7*Math.sin((progress-.7)*15)),2,2,'#5ba1d6')
   }
  }else{
   o(30,22,24,3);r(31,23,22,1,white)
   if(progress<.78){
    const t=Math.max(0,(progress-.2)/.58)
    sprite('sausage',31+35*t,10+8*t-6*Math.sin(t*Math.PI),px(20-9*t),t*.6)
   }
  }
 }
 if(reach){
  const swing=progress>0?Math.sin(progress*3*Math.PI):0
  const dx=id==='sofa'?37-7*swing:id==='cup'?49-progress*29:49+Math.max(0,progress-.2)*28
  const dy=id==='sofa'?18+6*swing:18-3*swing
  const pawX=px(dx),pawY=px(dy)+(frame%4<2?1:0)
  path([x+17,y+27,pawX,pawY],dark,6)
  path([x+18,y+28,pawX+1,pawY+1],'#443758',4)
  o(pawX-1,pawY,7,7,dark);o(pawX,pawY+1,5,5,'#4c3b64')
  r(pawX,pawY+2,1,1,white);r(pawX,pawY+4,1,1,white)
 }
}

export function demandScene(el,id,phase,elapsed,form){
 if(id==='blame'&&phase==='intro')return scene(el,'cup','do',elapsed,form)
 const {r,o,path,c,stamp}=kit(el,104,43)
 c.imageSmoothingEnabled=false
 const frame=Math.floor(elapsed/135),wave=frame%4<2?1:0
 const yes=phase==='yes',no=phase==='no',wait=phase==='ask'
 const t=wait?0:Math.min(1,elapsed/950)
 function item(name,x,y,width){
  if(!props.has(name))props.set(name,icon(name))
  c.drawImage(props.get(name),Math.round(x),Math.round(y),width,width)
 }
 const x=id==='mimic'?(no?46:23):40
 const y=2
 const pose=id==='mimic'?'idle':no?'mad':yes&&t>.6?id==='tip'?'eat':'happy':'idle'
 actor??=document.createElement('canvas')
 character(actor,pose,frame,form)
 c.drawImage(actor,x,y)
 const dark='#271932'
 function paw(px,py){
  px=Math.round(px);py=Math.round(py)
  path([x+17,y+27,px,py],dark,6)
  path([x+18,y+28,px+1,py+1],'#443758',4)
  o(px-1,py,8,7,dark);o(px,py+1,6,5,'#62496e');r(px+1,py+2,3,2,'#ffb0ac')
 }
 if(id==='swear'){
  if(no){
   for(let j=0;j<4;j++){
    const py=32-(frame+j*6)%26
    o(15+j*6,py,7,7,'#5678ab',2);o(16+j*6,py+1,5,5,'#b3edff');r(17+j*6,py+2,2,1,white)
   }
  }else{
   item('swear',yes?3:12,5+wave,yes?38:29)
   if(wave){o(x+22,23,12,6,dark);r(x+25,26,6,2,pink);r(x+24,23,2,2,white)}
   for(let i=0;i<3;i++)path([87,15+i*5,93+wave*3,11+i*9],'#de385a',2)
  }
 }else if(id==='mimic'){
  // He pulls faces and sticks out his tongue even after a scolding.
  const v=frame%4<2?1:0
  o(x+22,23+v,13,5,dark)
  const length=(yes?10:6)+wave*2
  o(x+25,24+v,8,length,dark);o(x+26,25+v,6,length-2,pink)
  r(x+29,25+v,1,3,'#c94068')
  if(no){r(97,2,2,40,'#b59269');r(65,41,34,2,'#b59269')}
  else{
   for(let j=0;j<3;j++){
    const a=5+wave
    path([x+4,18+j*4,x+4-a,18+j*4+(j-1)*3],dark,2)
    path([x+51,18+j*4,x+51+a,18+j*4+(j-1)*3],dark,2)
   }
  }
 }else if(id==='blame'){
  if(!no||t<.9)item('shards',17-22*t*Number(no),15,29)
  if(no){
   const b=17-21*t
   paw(b+15,20+wave)
   item('clean',b,13,29)
  }else if(wait)paw(35,21+wave)
 }else if(id==='tip'){
  if(yes){
   if(t<.96)item('cake',7+t*54,11+8*t,26-12*t)
  }else{
   // Receipt with the cake charged as a tip.
   o(11,2,27,37);o(12,3,25,35,white)
   r(15,6,19,2);r(15,10,11,1);r(30,10,4,1);r(15,13,19,1)
   item('cake',15,15,18)
   if(no){path([10,6,36,33],'#e24b61',3);path([36,6,10,33],'#e24b61',3)}
  }
  if(wait)paw(37,18+wave*2)
 }else if(id==='boss'){
  if(!no)item('crown',57,0,20)
  if(no)paw(54-30*t,24-wave)
  else{
   paw(36,15+wave*2)
   const top=yes?Math.round(31-t*16):30
   stamp(20,top,['....##.......','...#ww###....','...#ww#ww##..','...#ww#ww#w#.','.###ww#ww#w##','#ww#ww#ww#w#w#','#ww#wwwwww#ww#','.#wwwwwwwwwww#','.#wwwwwwwwwws#','..#wwwwwwwwss#','...#wwwwwwss#.','...#########.','...#vvvvvvv#.','...#vvvvvvv#.'],{w:white,s:'#c5aade',v:'#926cd2','#':dark})
  }
 }else if(id==='cheat'){
  item('trophy',yes?13+24*t:no?13-12*t:13,10+wave,28)
  if(!no)paw(37,20+wave)
 }
}
