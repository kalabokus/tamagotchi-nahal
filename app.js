import {allSpots,drawGlass,localPoint,wipe} from './glass.js'
import {landscape} from './sky.js'
import {icon,character,logo,scene,demandScene,drawGrowth,growthMs} from './art.js'
import {create,readSave,leaveMess,say,stage,appearance,growthPath,forms,needs,tick,act,finishGame,phrase,day,tricks,misbehave,demands,replyToDemand,openingLine,temper,temperNames,trickPlan,prankDelay,canPrank,nextPrank} from './engine.js'
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q))
const dialog=$('dialog'),content=$('#content'),key='nahal-v1'
let data,pet,response,expiry=0,frame=0,game=null,audio,growth=null,preview=null,tipAt=0
let writable=true
function protectSave(){
 writable=false
 $('#warning').textContent='Не удалось прочитать сохранение. Оно осталось нетронутым. После перезагрузки новые изменения пропадут.'
 $('#warning').hidden=false
}
function load(){
 try{
  const raw=localStorage.getItem(key)
  if(raw===null)return null
  const restored=readSave(raw)
  if(!restored)protectSave()
  return restored
 }catch{
  writable=false
  $('#warning').hidden=false
  return null
 }
}
function save(){
 if(!writable)return
 try{
  localStorage.setItem(key,JSON.stringify(data))
  $('#warning').hidden=true
 }catch{$('#warning').hidden=false}
}
data=load()
if(!data){data={index:0,players:[create()],sound:true};save()}
pet=data.players[data.index]
function beep(notes=[550,710]){
 if(!data.sound||!window.AudioContext)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  notes.forEach((f,i)=>{
   const oscillator=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.088
   oscillator.type='square';oscillator.frequency.value=f
   gain.gain.setValueAtTime(.017,t);gain.gain.exponentialRampToValueAtTime(.001,t+.08)
   oscillator.connect(gain);gain.connect(audio.destination)
   oscillator.start(t);oscillator.stop(t+.09)
  })
 }catch{}
}
const controls={food:'Еда',game:'Игра',clean:'Уборка',med:'Лечить',light:'Свет',teach:'Ругать',trick:'Нахал',status:'Статус'}
const meters=[['food','Сытость','leg','#ff9f4f'],['joy','Настроение','heart','#ff7893'],['energy','Энергия','bolt','#ffda43']]
function button(label,fn,cls='choice',pic){
 const b=document.createElement('button');b.className=cls;b.textContent=label
 if(pic)b.prepend(icon(pic))
 b.onclick=fn
 return b
}
for(const [id,title] of Object.entries(controls)){
 const b=button(title,()=>choose(id),'key',id);b.id=id;$('nav').append(b)
}
for(const [id,label,img,color] of meters){
 const m=document.createElement('div')
 m.className='meter';m.style.setProperty('--color',color)
 m.innerHTML='<div>'+label+'<div class="bar" role="meter" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="100">'+'<i></i>'.repeat(6)+'</div></div>'
 m.prepend(icon(img));$('.meters').append(m)
}
logo($('#logo'))
landscape($('#sky'))
window.addEventListener('resize',()=>landscape($('#sky')))
$$('[data-icon]').forEach(x=>x.append(icon(x.dataset.icon)))
$$('.spark').forEach((x,i)=>x.append(icon(i===1||i===2?'plus':'spark')))
$('.speaker').innerHTML='<i></i>'.repeat(6)
const egg=()=>!pet.dead&&pet.age===0&&Date.now()>=pet.born&&Date.now()-pet.born<2200
const speaking=()=>expiry>Date.now()
function soundIcon(){
 $('#sound').replaceChildren(icon(data.sound?'on':'off'))
 $('#sound').ariaLabel=data.sound?'Выключить звук':'Включить звук'
 $('#sound').title=$('#sound').ariaLabel
}
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const growthLines={baby:'Ну привет. Есть чего пожевать?',kitten:'Смотри, у меня клык вырос!',teen:'Я уже большой. Не тискай меня.'}
function animateGrowth(){
 const {path,at}=growth
 const ms=performance.now()-at,index=Math.floor(ms/growthMs)
 if(index>=path.length-1){growth=null;render();return}
 const to=path[index+1]
 const text=ms%growthMs<growthMs*.44?(path[index]==='egg'?'Сейчас вылезу!':'Ой, что это со мной?'):(growthLines[to]||'Теперь я — '+forms[to]+'!')
 if($('.speech').textContent!==text)$('.speech').textContent=text
 drawGrowth($('#pet canvas'),path[index],to,ms%growthMs,reduced())
}
function tryGrowth(){
 if(growth||document.hidden||pet.dead||pet.sleep||pet.sick||dialog.open||stunt||speaking()||egg())return
 const path=growthPath(pet)
 if(!path.length)return
 growth={path,at:performance.now()}
 delete pet.grewFrom
 save();beep([392,523,659,784]);animateGrowth()
}
function draw(){
 if(growth)return animateGrowth()
 const pose=pet.dead?'gone':egg()?'egg':pet.sleep?'sleep':speaking()?response.mode:pet.sick?'sick':pet.brat?'mad':frame%19===17?'blink':'idle'
 character($('#pet canvas'),pose,frame,appearance(pet))
}
function render(){
 const req=needs(pet)
 $('#profile b').textContent=pet.boss?'Босс '+pet.name:pet.name
 const orders=pet.boss?{food:'Подать',clean:'Драить',teach:stunt?'Ругать':'Свергнуть'}:{}
 for(const id of ['food','clean','teach']){
  const b=$('#'+id)
  b.lastChild.textContent=orders[id]||controls[id]
  b.title=controls[id]
 }
 $('#teach').classList.toggle('overthrow',!!pet.boss&&!stunt)
 $('.screen').classList.toggle('night',pet.dark)
 $('time').textContent=new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
 const text=egg()?'Эй, кто там снаружи?':speaking()?response.text:phrase(pet)
 if(!growth&&$('.speech').textContent!==text)$('.speech').textContent=text
 $$('.bar').forEach((b,i)=>{
  const v=pet[meters[i][0]]
  b.setAttribute('aria-valuenow',Math.round(v))
  Array.from(b.children).forEach((e,j)=>e.classList.toggle('filled',j<Math.ceil(v*6/100)))
 })
 $$('.key').forEach(b=>b.classList.toggle('alert',req.includes(b.id)))
 $('#light').title=pet.dark?'Включить свет':'Выключить свет'
 $('#light').setAttribute('aria-pressed',String(pet.dark))
 const prop=$('#prop')
 const dirt=pet.wet?'mark':{cup:'shards',sofa:'fluff',gas:'gas'}[pet.mess]||(pet.poop?'poop':'')
 const item=speaking()&&response.prop?response.prop:pet.dead?'':dirt
 if(item!==prop.dataset.item){
  prop.dataset.item=item
  prop.replaceChildren()
  if(item)prop.append(icon(item))
 }
 draw()
}
function tell(answer,prop){
 response={...answer,prop};expiry=Date.now()+4200
 beep(answer.mode==='mad'||answer.mode==='sick'?[360,244]:answer.mode==='sleep'?[520,390,260]:[587,740,880])
 render()
}
function update(){
 const req=needs(pet).join()
 if(tick(pet)){
  if(stunt&&(pet.dead||pet.sleep||pet.sick))endStunt()
  if(pet.dead||pet.sleep||pet.sick){
   tipAt=0;growth=null;expiry=0
   if(dialog.open&&(pet.dead||game))close()
  }
  if(req!==needs(pet).join()&&needs(pet).length)beep([988,740,988])
  save()
 }
}
function popup(title,html=''){
 tipAt=0;preview=null
 if(growth){growth=null;render()}
 endStunt()
 $('#heading').textContent=title
 content.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function close(){game=null;preview=null;dialog.close()}
$('#close').onclick=close
dialog.addEventListener('cancel',()=>{game=null;preview=null})
dialog.onclick=e=>{if(e.target===dialog)close()}
function choices(...options){
 const group=document.createElement('div');group.className='choices'
 for(const opt of options)group.append(button(opt[0],opt[1],'choice',opt[2]))
 content.append(group)
}
let stunt=null,streak=0,lastPat=0
const countdownMs=5500,replyMs=10000
let idleSeconds=0,jitter=Math.random()
function resetTimer(){
 idleSeconds=0
 jitter=Math.random()
}
function characterLabel(){
 return temperNames[temper(pet)]+' · воспитание '+pet.manners+' %'
}
function troubleMenu(old=false){
 beep()
 popup(old?'Кошачьи пакости':'Кто тут хозяин?', '<div class="trick-list"></div><label class="auto"><input type="checkbox">Самовольные выходки и мат</label><p class="small"></p>')
 for(const [id,t] of Object.entries(old?tricks:demands)){
  if(!t.title)continue
  const b=button(t.title,()=>{close();if(old)beginStunt(id);else beginDemand(id)},'choice',t.pic||id)
  const hint=document.createElement('small');hint.textContent=t.hint;b.append(hint)
  $('.trick-list').append(b)
 }
 const auto=$('.auto input')
 auto.checked=pet.auto!==false
 function explain(){
  const low=prankDelay(pet.manners,0),high=prankDelay(pet.manners,1)
  $('#content p').textContent=old?'У тебя есть 5,5 секунды, чтобы нажать «Лапы прочь!». Если кот успеет напакостить, поможет «Уборка».':
   auto.checked?characterLabel()+'. Пауза между выходками — '+low+'–'+high+' с. Чем хуже манеры, тем грубее ответ.':'Теперь ты сам выбираешь, когда запустить сценку. Без просьбы кот материться не будет.'
 }
 auto.onchange=()=>{pet.auto=auto.checked;resetTimer();save();explain()}
 explain()
 content.append(button(old?'К выходкам нахала':'Кошачьи пакости',()=>troubleMenu(!old),'switch-mode'))
}
function beginDemand(id,{skipIntro=false,automatic=false,afterMeal=false,retort}={}){
 if(pet.dead||pet.sleep||pet.sick||egg()||dialog.open||(id==='cheat'&&!pet.wins))return
 expiry=0;streak=0
 const intro=!skipIntro&&((id==='blame'&&pet.mess!=='cup')||(id==='mark'&&!pet.wet))
 $('#trickStage').classList.toggle('wet',id==='mark')
 stunt={id,demand:true,automatic,phase:intro?'intro':'ask',at:performance.now()}
 $('.stage').hidden=true
 $('#trickStage').hidden=false
 if(pet.boss)render()
 $('#countdown').hidden=intro||!automatic
 $('#verdict').hidden=intro
 const warning=id==='mark'?say(pet,'А ну отойди. Сейчас брызнет.','Я тут помечу, ладно?','Ой, я сейчас не дотерплю…'):
  say(pet,'Смотри, с одного тычка!','Спорим, не разобьётся?','Ой, сейчас упадёт!')
 $('#taunt').textContent=intro?warning:retort||openingLine(pet,id,automatic,afterMeal)
 if(automatic)save()
 $('#catchIt').textContent=id==='tip'&&!afterMeal?'Хватит сладкого':demands[id].refuse
 $('#allowIt').textContent=automatic&&id==='swear'&&(retort||temper(pet)==='wild')?'И что ещё?':demands[id].accept
 beep(id==='swear'?[440,155,466,155]:id==='mark'?[740,824,988,1175]:[659,784,1046])
 drawStunt()
}
function answerDemand(refuse){
 if(stunt.phase!=='ask')return
 if(stunt.id==='mark'){
  stunt.toClean=pet.wet
  stunt.cursor=null
 }
 const text=replyToDemand(pet,stunt.id,!refuse)
 if(!text)return endStunt()
 stunt.phase=refuse?'no':'yes'
 $('#countdown').hidden=true
 stunt.at=performance.now()
 $('#verdict').hidden=true
 $('#taunt').textContent=text
 beep(refuse?[554,415,277]:[523,659,784,1047])
 save();render();drawStunt()
}
function runDemand(elapsed){
 if(stunt.automatic&&stunt.phase==='ask'){
  // Silence is not a reply. The mess stays, the player's prizes stay too.
  if(elapsed>=replyMs)return endStunt()
  $('#countdown i').style.width=(100-elapsed/replyMs*100)+'%'
 }
 if(stunt.id==='mark'){
  if(stunt.phase==='intro'&&elapsed>2150){
   pet.wet=allSpots
   save();render()
   return beginDemand('mark',{skipIntro:true,automatic:stunt.automatic})
  }
  if(stunt.phase==='ask'){
   if(!pet.wet)return endStunt()
   const left=pet.wet.toString(2).split('1').length-1
   const label='Вытереть всё · '+(6-left)+'/6'
   if($('#allowIt').textContent!==label)$('#allowIt').textContent=label
  }
  if(['yes','no'].includes(stunt.phase)&&elapsed>3700)return endStunt()
  return drawGlass($('#scene'),stunt.phase,elapsed,appearance(pet),stunt.phase==='intro'?allSpots:stunt.phase==='ask'?pet.wet:stunt.toClean,stunt.cursor)
 }
 if(stunt.phase==='intro'&&elapsed>=1450){
  leaveMess(pet,'cup');save();render()
  beep([830,554,330,147])
  return beginDemand('blame',{skipIntro:true,automatic:stunt.automatic})
 }
 if(['yes','no'].includes(stunt.phase)&&elapsed>4300)return endStunt()
 demandScene($('#scene'),stunt.id,stunt.phase,elapsed,appearance(pet))
}
function endStunt(){
 if(!stunt)return
 stunt=null
 $('#trickStage').classList.remove('wet')
 $('.stage').hidden=false
 $('#trickStage').hidden=true
 resetTimer()
 render()
}
function beginStunt(id,automatic=false){
 if(pet.dead||pet.sleep||pet.sick||egg()||dialog.open)return
 expiry=0;streak=0
 stunt={id,automatic,phase:'ready',at:performance.now()}
 $('.stage').hidden=true
 $('#trickStage').hidden=false
 if(pet.boss)render()
 $('#taunt').textContent=trickPlan(pet,id)
 $('#catchIt').textContent='Лапы прочь!'
 $('#allowIt').textContent='Давай!'
 $('#verdict').hidden=$('#countdown').hidden=false
 beep([659,784,1046])
 drawStunt()
}
function decide(caught){
 if(stunt?.demand)return answerDemand(caught)
 if(stunt?.phase!=='ready')return
 const answer=misbehave(pet,stunt.id,caught)
 if(!answer)return endStunt()
 save()
 stunt.phase=caught?'catch':'do'
 stunt.at=performance.now()
 $('#taunt').textContent=answer.text
 $('#verdict').hidden=$('#countdown').hidden=true
 beep(caught?[554,415,277]:{gas:[139,123,110,98,87,82,73],cup:[830,554,330,147],sofa:[277,330,277,330,277],sausage:[587,698,880]}[stunt.id])
 render()
 drawStunt()
}
function drawStunt(){
 if(!stunt)return
 const elapsed=performance.now()-stunt.at
 if(stunt.demand)return runDemand(elapsed)
 if(stunt.id==='cup'&&stunt.phase==='do'&&elapsed>=1450)return beginDemand('blame',{skipIntro:true,automatic:stunt.automatic})
 if(stunt.phase==='ready'){
  if(elapsed>=countdownMs)return decide(false)
  $('#countdown i').style.width=(100-elapsed/countdownMs*100)+'%'
 }else if(elapsed>3400)return endStunt()
 scene($('#scene'),stunt.id,stunt.phase,elapsed,appearance(pet))
}
const glass=$('#scene')
function wipeGlass(event){
 if(stunt?.id!=='mark'||stunt.phase!=='ask')return
 if(event.type==='pointerdown'){
  if(!event.isPrimary)return
  glass.setPointerCapture(event.pointerId)
  stunt.pointer=event.pointerId
 }
 if(event.pointerId!==stunt.pointer)return
 const p=localPoint(glass,event)
 const mask=wipe(pet.wet,stunt.cursor||p,p)
 stunt.cursor=p
 if(mask!==pet.wet){
  stunt.at=performance.now()
  pet.wet=mask
  if(!mask)return answerDemand(false)
  save();beep([790])
 }
 drawStunt()
}
glass.addEventListener('pointerdown',wipeGlass)
glass.addEventListener('pointermove',wipeGlass)
glass.addEventListener('lostpointercapture',e=>{
 if(stunt?.pointer===e.pointerId){stunt.cursor=null;stunt.pointer=null}
})
$('#catchIt').onclick=()=>decide(true)
$('#allowIt').onclick=()=>decide(false)
setInterval(()=>{
 if(document.hidden)return
 if(stunt)drawStunt()
 if(growth)animateGrowth()
 if(preview&&dialog.open)animatePreview()
 if(tipAt&&Date.now()>=tipAt){
  tipAt=0
  if(!dialog.open&&!stunt&&canPrank(pet))beginDemand('tip',{automatic:true,afterMeal:true})
 }
},65)
setInterval(()=>{
 if(document.hidden||dialog.open||stunt||growth||speaking()||egg()||!canPrank(pet))return
 if(++idleSeconds<prankDelay(pet.manners,jitter))return
 const id=nextPrank(pet)
 if(tricks[id]){save();beginStunt(id,true)}
 else beginDemand(id,{automatic:true})
},1000)
function choose(id){
 tipAt=0
 if(growth){growth=null;render()}
 update()
 if(stunt&&id==='teach'){
  if(stunt.phase==='intro'){
   if(stunt.id==='mark')pet.wet=allSpots
   else leaveMess(pet,'cup')
   stunt.phase='ask'
  }
  if(stunt.phase==='ready'||stunt.phase==='ask')decide(true)
  return
 }
 endStunt()
 if(id==='status'||pet.dead)return status()
 if(egg())return beep([440])
 if(id==='clean'&&pet.wet&&!pet.sleep&&!pet.sick)return beginDemand('mark',{skipIntro:true})
 if(id==='trick'&&!pet.sleep&&!pet.sick)return troubleMenu()
 if(id==='pet'&&!pet.sleep&&!pet.sick&&pet.auto!==false){
  const now=performance.now()
  streak=now-lastPat<1200?streak+1:1;lastPat=now
  if(streak===4){
   if(temper(pet)==='wild')return beginDemand('swear',{automatic:true,retort:'Да хорош уже тыкать, заебал!'})
   return beginDemand('boss',{automatic:true})
  }
 }
 if(id==='food'&&!pet.sleep&&!pet.sick&&!pet.brat){
  beep();popup('Чем кормим?','<p>«'+say(pet,'Ну, что там у тебя?','Мне вон то. И вот это.','А можно с вишенкой?')+'»</p>')
  choices(['Бургер',()=>choose('meal'),'food'],['Торт',()=>choose('cake'),'cake'])
  content.insertAdjacentHTML('beforeend','<p class="small">Бургер утоляет голод, а торт поднимает настроение. От каждого четвёртого куска у кота болит живот.</p>')
  return
 }
 const a=act(pet,id)
 if(a.play)return start()
 close();save()
 if(pet.auto!==false&&!pet.sleep&&!pet.sick){
  if(id==='meal'&&a.mode==='eat')tipAt=Date.now()+2400
  if(a.dispute){render();return beginDemand(a.dispute,{automatic:true,retort:a.text})}
 }
 if(id==='clean'&&a.mode==='happy')a.mode='clean'
 tell(a,a.mode==='eat'?(id==='cake'?'cake':'food'):id==='med'&&a.mode!=='mad'?'med':undefined)
}
function animatePreview(){
 const {canvas,label,form,at}=preview
 const steps=['egg','baby','kitten','teen',form],time=performance.now()-at
 const i=Math.min(3,Math.floor(time/growthMs))
 const local=time-i*growthMs
 const visible=i+Number(local>=growthMs*.44)
 const caption=['Яйцо','Малыш · с рождения','Котёнок · через час','Подросток · через сутки',forms[form]+' · через трое суток'][visible]
 if(label.textContent!==caption)label.textContent=caption
 drawGrowth(canvas,steps[i],steps[i+1],local,reduced())
 if(time>=growthMs*4)preview=null
}
function showGrowth(){
 popup('Взросление','<canvas id="growthPreview"></canvas><p id="growthLabel"></p><p class="small">Нажми на портрет, чтобы примерить облик. Это не повлияет на взросление кота.</p><div class="looks"></div>')
 const canvas=$('#growthPreview'),label=$('#growthLabel')
 function selectLook(selected){
  dialog.scrollTop=0
  $$('.look').forEach(b=>b.setAttribute('aria-pressed',String(b===selected)))
 }
 function replay(){
  selectLook(null)
  preview={canvas,label,form:pet.form||1,at:performance.now()}
  animatePreview()
 }
 for(let i=1;i<forms.length;i++){
  const b=button(forms[i],()=>{
   preview=null;selectLook(b)
   drawGrowth(canvas,'teen',i,growthMs)
   label.textContent=forms[i]+' · взрослый кот'
  },'look')
  const pic=document.createElement('canvas')
  character(pic,'idle',0,i)
  b.prepend(pic);$('.looks').append(b)
 }
 const again=button('Ещё раз',replay,'look replay')
 const eggPic=document.createElement('canvas')
 character(eggPic,'egg')
 again.prepend(eggPic);$('.looks').append(again)
 content.append(button('К статусу',status,'growth-link back'))

 replay()
}
function status(){
 beep()
 const rows=[
  ['Возраст',Math.floor(pet.age/day)+' дн. '+Math.floor(pet.age%day/60)+' ч. '+pet.age%60+' мин.'],
  ['Вес',pet.weight+' г'],['Воспитание',pet.manners+' %'],['Характер',temperNames[temper(pet)]],['Здоровье',pet.dead?'Улетел':pet.sick?(pet.sick===1?'Нужна ещё одна доза':'Нужны две дозы'):'Здоров'],
  ['Уступки в спорах',pet.gaveIn||0],['Отказы в спорах',pet.stoodFirm||0],
  ['Кубков у кота',pet.stolen||0],
  ['Удачные пакости',pet.tricks||0],['Сорванные пакости',pet.caught||0],
  ['Чистота',pet.wet?'Мокрый экран':tricks[pet.mess]?.mess||(pet.poop?pet.poop+(pet.poop===1?' кучка':' кучки'):'Чисто')],['Победы',pet.wins],['До переедания',(4-pet.sweets%4)+(pet.sweets%4===3?' кусок торта':' куска торта')]
 ]
 popup(stage(pet),rows.map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'<p>«'+(pet.dead?'Я улетел. Заведи ещё одного!':say(pet,'Чё смотришь? Это всё шерсть.','А хвост ты тоже взвесил?','Я подрос, да?'))+'»</p>')
 content.prepend(button('Посмотреть взросление',showGrowth,'growth-link'))
 if(pet.dead)content.append(button('Новое яйцо',()=>{
  data.players[data.index]=pet=create(pet.name);resetTimer();streak=0;expiry=0;save();close();render()
 },'submit'))
}
function start(){
 beep()
 game={round:1,score:0,locked:false}
 popup('Куда я повернусь?','<p id="points"></p><canvas id="match"></canvas><p id="result">«Угадаешь три раза — победа твоя!»</p>')
 character($('#match'),'idle',0,appearance(pet))
 $('#points').textContent='Раунд 1 из 5 · Верных ответов — 0'
 choices(['← Влево',()=>guess(false)],['Вправо →',()=>guess(true)])
}
function guess(right){
 const g=game
 if(!g||g.locked)return
 g.locked=true
 const way=Math.random()<.5,ok=way===right
 if(ok)g.score++
 character($('#match'),way?'right':'left',2,appearance(pet))
 $('#result').textContent=(way?'Вправо! ':'Влево! ')+(ok?say(pet,'Да как ты угадал?!','Повезло!','Угадал!'):say(pet,'Ха! Мимо!','А вот и нет!','Почти!'))
 $('#points').textContent='Раунд '+g.round+' из 5 · Верных ответов — '+g.score
 beep(ok?[523,784]:[392,294])
 $$('.choice').forEach(b=>b.disabled=true)
 if(g.round===5){
  const line=finishGame(pet,g.score);save();render()
  $('#heading').textContent=(g.score>=3?'Победа! ':'Проигрыш! ')+g.score+' из 5'
  $('#result').textContent+=' «'+line+'»'
  $('.choices').remove()
  if(g.score>=3&&pet.auto!==false){
   $('#result').textContent='«'+say(pet,'Эй! А кубок-то мой!','Чур, кубок мне!','А можно мне подержать кубок?')+'»'
   choices(['Поспорить',()=>{close();beginDemand('cheat')}],['Оставить себе',close])
  }else choices(['Ещё раз',()=>choose('game')],['Готово',close])
  return
 }
 setTimeout(()=>{
  if(game!==g)return
  g.round++;g.locked=false
  $('#points').textContent='Раунд '+g.round+' из 5 · Верных ответов — '+g.score
  $('#result').textContent='А теперь куда?'
  character($('#match'),'idle',0,appearance(pet))
  $$('.choice').forEach(b=>b.disabled=false)
 },850)
}
function profiles(){
 beep()
 let changed=false
 for(const player of data.players)if(tick(player))changed=true
 if(changed){save();render()}
 popup('Мои питомцы','<form><input id="name" maxlength="12" required aria-label="Имя питомца" autocomplete="off"><button class="submit">Сохранить имя</button></form><p>Выбрать питомца</p><div class="players"></div>')
 $('#name').value=pet.name
 $('form').onsubmit=e=>{
  e.preventDefault();const n=$('#name').value.trim()
  if(!n)return $('#name').focus()
  pet.name=n;save();close();tell({mode:'happy',text:say(pet,'Сам так называйся.','А если я не откликнусь?','Мур. Мне нравится.')})
 }
 function switchTo(i){
  streak=0;resetTimer();data.index=i;pet=data.players[i];expiry=0;tick(pet);save();close();render()
 }
 data.players.forEach((s,i)=>$('.players').append(button((i===data.index?'✓ ':'')+s.name+' · '+stage(s),()=>switchTo(i),i===data.index?'active':'')))
 content.append(button('+ Новый питомец',()=>{
  popup('Новое яйцо','<p>Остальные питомцы останутся в списке.</p><form><input aria-label="Имя нового питомца" placeholder="Имя питомца" maxlength="12" required autocomplete="off"><button class="submit">Завести питомца</button></form>')
  $('input').focus()
  $('form').onsubmit=e=>{
   e.preventDefault();const name=$('input').value.trim()
   if(name)switchTo(data.players.push(create(name))-1)
  }
 },'submit'))
}
$('#profile').onclick=profiles
$('#sound').onclick=()=>{data.sound=!data.sound;save();soundIcon();beep()}
$('#pet').onclick=()=>choose('pet')
$('#help').onclick=()=>{
 beep()
 popup('Как играть',`<div class="guide">
  <p>Нажми на кота, чтобы его погладить. Значок <b class="notice">!</b> подскажет, какая кнопка сейчас нужна.</p>
  <div class="temper">${characterLabel()}</div>
  <details open>
   <summary>Когда нажимать «Ругать»?</summary>
   <p>Если на кнопке «Ругать» появился значок <b class="notice">!</b>, кот капризничает. Нажми «Ругать», чтобы прибавить 20 пунктов воспитания. Если целый час игнорировать каприз, воспитание снизится на 10 пунктов. За выговор без причины кот потеряет 6 пунктов настроения.</p>
   <p>Когда кот спорит или готовит пакость, нажми <b>«Ругать»</b> или выбери левый ответ. Воспитание вырастет на 8 пунктов, даже если кот огрызнётся.</p>
  </details>
  <details>
   <summary>Как меняется характер?</summary>
   <p><b>0–29 % · Без тормозов.</b> Матерится и может послать тебя в ответ на выговор.</p>
   <p><b>30–69 % · Задира.</b> Ворчит, язвит и передразнивает тебя.</p>
   <p><b>70–100 % · Джентльмен.</b> Хулиганит реже. Если виноват, извинится. Если нет, спокойно возразит.</p>
   <p>Уровень воспитания и характер смотри в меню «Статус». Чем лучше манеры, тем дольше паузы между выходками. Воспитание не может опуститься ниже 0 % или превысить 100 %.</p>
  </details>
  <details>
   <summary>Как остановить выходку?</summary>
   <p><b>Спор.</b> Если кот сам начал спор, у тебя есть 10 секунд на ответ. Левый ответ означает отказ, правый — уступку. Если уступишь, воспитание снизится на 6 пунктов, а настроение улучшится на 12. Если промолчишь, кот отстанет, но грязь останется.</p>
   <p><b>Кошачья пакость.</b> Нажми «Лапы прочь!» в течение 5,5 секунды. Если опоздаешь или нажмёшь «Давай!», кот сделает своё дело и потеряет 5 пунктов воспитания.</p>
   <p><b>Мокрый экран.</b> Нажми «Сам вытирай!», чтобы кот убрал за собой. Если протрёшь капли пальцем или мышью либо нажмёшь «Вытереть всё», кот решит, что ты ему уступил. Нажми «Уборка», чтобы вернуться к стеклу.</p>
  </details>
  <details>
   <summary>Как запустить или отключить сценки?</summary>
   <p>Когда кот здоров и не спит, открой меню <b>«Нахал»</b>. Выбери сценку или зайди в «Кошачьи пакости». В споре, который ты начал сам, время на ответ не ограничено. В «Кошачьих пакостях» таймер работает всегда.</p>
   <p>Если не хочешь, чтобы кот сам хулиганил и матерился, сними галочку <b>«Самовольные выходки и мат»</b>. Настройка действует только для этого питомца. В сценке «Выругаться» кнопка «Ещё крепче!» вызовет мат при любом воспитании.</p>
   <p>Если дашь коту лапу, он станет боссом. Кнопка «Еда» превратится в «Подать», а «Уборка» — в «Драить». Когда сценка закончится, нажми «Свергнуть», чтобы вернуть прежние названия.</p>
  </details>
  <details>
   <summary>Еда, сон, уборка и лечение</summary>
   <p><b>Еда.</b> Бургер утоляет голод. Торт поднимает настроение, но от каждого четвёртого куска болит живот. Торт, который кот выпросил у тебя, тоже считается.</p>
   <p><b>Свет.</b> Выключи свет, чтобы уложить кота спать. Он проснётся сам. Чтобы разбудить его раньше, включи свет.</p>
   <p><b>Уборка.</b> Убирай за котом, пока не исчезнет значок <b class="notice">!</b>. Осколки, клочья и запах убираются по очереди.</p>
   <p><b>Лечение.</b> Когда кот заболеет, дважды нажми «Лечить». Если ты уже дал первую дозу, хватит одного нажатия. Пока кот болен, он не ест и не играет.</p>
  </details>
  <details>
   <summary>Как выиграть кубок?</summary>
   <p>Нажми «Игра» и угадай, куда повернётся кот. Используй кнопки или клавиши ← и →. Для победы нужно угадать хотя бы 3 раза из 5.</p>
   <p>Победа засчитывается сразу. Если включены самовольные выходки, после победы можно нажать «Оставить себе» или «Поспорить». В споре за кубок выбери «Верни кубок!», чтобы сохранить победу. Если нажмёшь «Забирай», победа перейдёт коту.</p>
  </details>
  <details>
   <summary>Взросление и сохранение</summary>
   <p>Нажми на имя, чтобы переименовать кота, завести ещё одного или выбрать другого. Сохранение привязано к этому браузеру и адресу игры. У локальной версии и сайта на GitHub Pages разные сохранения. Время идёт даже при закрытой вкладке.</p>
   <p>Через час малыш станет котёнком, через сутки — подростком, через трое суток — взрослым котом. Каким он станет, зависит от ухода, воспитания, сладостей и побед в игре.</p>
   <p>Открой «Статус» и нажми «Посмотреть взросление», чтобы увидеть все стадии и семь взрослых обликов. Если питомец улетит, выбери «Новое яйцо» в том же меню.</p>
  </details>
 </div>`)
 content.append(button('Понятно',close,'submit'))
}
window.addEventListener('storage',e=>{
 if(e.key!==key&&e.key!==null)return
 if(e.newValue===null){
  writable=false
  $('#warning').textContent='Сохранение удалено в другой вкладке. Обнови страницу, чтобы начать новую игру.'
  $('#warning').hidden=false
  return
 }
 const incoming=readSave(e.newValue)
 if(!incoming)return protectSave()
 writable=true
 $('#warning').hidden=true
 const other=incoming.players[incoming.index]
 const switched=data.index!==incoming.index||other.dead!==pet.dead||other.born!==pet.born
 if(switched||other.auto!==pet.auto)resetTimer()
 if(switched||other.sleep||other.dead||other.sick||other.auto!==pet.auto){growth=null;tipAt=0}
 if(switched)streak=0
 if(dialog.open&&(switched||(game&&(other.sick||other.sleep))))close()
 const changed=['wet','mess','tricks','caught','gaveIn','stoodFirm','curses','wins'].some(k=>other[k]!==pet[k])
 if(stunt&&(switched||changed||other.sleep||other.sick||(stunt.automatic&&other.auto===false)))endStunt()
 data=incoming;pet=data.players[data.index];expiry=0;soundIcon();render()
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&stunt?.phase==='ready')decide(true)
 if(e.key==='Escape'&&stunt?.demand)endStunt()
 if(dialog.open&&game&&!game.locked&&['ArrowLeft','ArrowRight'].includes(e.key))guess(e.key==='ArrowRight')
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){tipAt=0;endStunt()}else{update();render()}})
soundIcon();update();render()
let eggBorn=egg()?pet.born:null
setInterval(()=>{
 frame++
 if(document.hidden)return
 if(egg())eggBorn=pet.born
 else if(eggBorn!==null){
  if(eggBorn===pet.born)pet.grewFrom='egg'
  eggBorn=null
 }
 if(frame%4===0||egg()){update();render()}else draw()
 if(pet.grewFrom)tryGrowth()
},250)
