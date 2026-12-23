import {allSpots,drawGlass,localPoint,wipe} from './glass.js'
import {landscape} from './sky.js'
import {icon,character,logo,scene,demandScene} from './art.js'
import {create,stage,needs,tick,act,finishGame,phrase,day,tricks,misbehave,demands,replyToDemand,openingLine,prankDelay,canPrank,nextPrank} from './engine.js'
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q))
const dialog=$('dialog'),content=$('#content'),key='nahal-v1'
let data,pet,response,expiry=0,frame=0,wasEgg=false,game=null,audio
function load(){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data))}catch{$('#warning').hidden=false}
}
data=load()||{index:0,players:[create()],sound:true}
pet=data.players[data.index]
save()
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
const egg=()=>Date.now()-pet.born<2200
const speaking=()=>expiry>Date.now()
function soundIcon(){
 $('#sound').replaceChildren(icon(data.sound?'on':'off'))
 $('#sound').ariaLabel=data.sound?'Выключить звук':'Включить звук'
 $('#sound').title=$('#sound').ariaLabel
}
function draw(){
 const pose=pet.dead?'gone':egg()?'egg':pet.sleep?'sleep':speaking()?response.mode:pet.sick?'sick':pet.brat?'mad':frame%19===17?'blink':'idle'
 character($('#pet canvas'),pose,frame,pet.form)
}
function render(){
 const req=needs(pet)
 $('#profile b').textContent=pet.boss?'Босс '+pet.name:pet.name
 const orders=pet.boss?{food:'Подать',clean:'Драить',teach:'Свергнуть'}:{}
 for(const id of ['food','clean','teach']){
  const b=$('#'+id)
  b.lastChild.textContent=orders[id]||controls[id]
  b.title=controls[id]
 }
 $('#teach').classList.toggle('overthrow',!!pet.boss)
 $('.screen').classList.toggle('night',pet.dark)
 $('time').textContent=new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
 const text=egg()?'Эй, кто там снаружи?':speaking()?response.text:phrase(pet)
 if($('.speech').textContent!==text)$('.speech').textContent=text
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
  if(pet.dead&&dialog.open)close()
  if(req!==needs(pet).join()&&needs(pet).length)beep([988,740,988])
  save()
 }
}
function popup(title,html=''){
 endStunt()
 $('#heading').textContent=title
 content.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function close(){game=null;dialog.close()}
$('#close').onclick=close
dialog.addEventListener('cancel',()=>game=null)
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
  $('#content p').textContent=old?'У тебя есть 5,5 секунды, чтобы остановить кота. За ним можно убрать кнопкой «Уборка».':
   auto.checked?'Воспитание — '+pet.manners+' %. Между выходками проходит '+low+'–'+high+' с. Чем хуже манеры, тем чаще он хулиганит.':'Теперь выходки запускаешь ты. Дай коту отпор, чтобы улучшить его манеры.'
 }
 auto.onchange=()=>{pet.auto=auto.checked;resetTimer();save();explain()}
 explain()
 content.append(button(old?'К выходкам нахала':'Кошачьи пакости',()=>troubleMenu(!old),'switch-mode'))
}
function beginDemand(id,{skipIntro=false,automatic=false,afterMeal=false}={}){
 if(pet.dead||pet.sleep||pet.sick||egg()||dialog.open)return
 expiry=0;streak=0
 const intro=!skipIntro&&((id==='blame'&&pet.mess!=='cup')||(id==='mark'&&!pet.wet))
 $('#trickStage').classList.toggle('wet',id==='mark')
 stunt={id,demand:true,automatic,phase:intro?'intro':'ask',at:performance.now()}
 $('.stage').hidden=true
 $('#trickStage').hidden=false
 $('#countdown').hidden=intro||!automatic
 $('#verdict').hidden=intro
 $('#taunt').textContent=intro?(id==='mark'?'Сейчас поставлю свой водяной знак!':'Смотри мне в глаза. Видишь кружку?'):openingLine(pet,id,automatic&&!afterMeal)
 if(automatic)save()
 $('#catchIt').textContent=demands[id].refuse
 $('#allowIt').textContent=automatic&&id==='swear'?'И что ещё?':demands[id].accept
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
  return drawGlass($('#scene'),stunt.phase,elapsed,pet.form,stunt.phase==='intro'?allSpots:stunt.phase==='ask'?pet.wet:stunt.toClean,stunt.cursor)
 }
 if(stunt.phase==='intro'&&elapsed>=1450){
  pet.mess='cup';save();render()
  beep([830,554,330,147])
  return beginDemand('blame',{skipIntro:true,automatic:stunt.automatic})
 }
 if(['yes','no'].includes(stunt.phase)&&elapsed>4300)return endStunt()
 demandScene($('#scene'),stunt.id,stunt.phase,elapsed,pet.form)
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
 $('#taunt').textContent=tricks[id].plan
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
 scene($('#scene'),stunt.id,stunt.phase,elapsed,pet.form)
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
 if(!document.hidden&&stunt)drawStunt()
},65)
setInterval(()=>{
 if(document.hidden||dialog.open||stunt||speaking()||egg()||!canPrank(pet))return
 if(++idleSeconds<prankDelay(pet.manners,jitter))return
 const id=nextPrank(pet)
 if(tricks[id]){save();beginStunt(id,true)}
 else beginDemand(id,{automatic:true})
},1000)
function choose(id){
 update()
 if((stunt?.phase==='ready'||stunt?.phase==='ask')&&id==='teach')return decide(true)
 endStunt()
 if(id==='status'||pet.dead)return status()
 if(egg())return beep([440])
 if(id==='clean'&&pet.wet&&!pet.sleep&&!pet.sick)return beginDemand('mark',{skipIntro:true})
 if(id==='trick'&&!pet.sleep&&!pet.sick)return troubleMenu()
 if(id==='pet'&&!pet.sleep&&!pet.sick&&pet.auto!==false){
  const now=performance.now()
  streak=now-lastPat<1200?streak+1:1;lastPat=now
  if(streak===4)return beginDemand('boss',{automatic:true})
 }
 if(id==='food'&&!pet.sleep&&!pet.sick&&!pet.brat){
  beep();popup('Чем кормим?','<p>«Только без этой вашей брокколи»</p>')
  choices(['Бургер',()=>choose('meal'),'food'],['Торт',()=>choose('cake'),'cake'])
  content.insertAdjacentHTML('beforeend','<p class="small">Бургер утоляет голод, а торт поднимает настроение. От каждого четвёртого куска у кота болит живот.</p>')
  return
 }
 const wasBoss=pet.boss
 const a=act(pet,id)
 if(a.play)return start()
 close();save()
 if(pet.auto!==false&&!pet.sleep&&!pet.sick){
  if(id==='meal'&&a.mode==='eat'){render();return beginDemand('tip',{automatic:true,afterMeal:true})}
  if(id==='teach'&&!wasBoss){
   pet.lectures=(pet.lectures||0)+1;save();render()
   return beginDemand(pet.lectures%2?'swear':'mimic',{automatic:true})
  }
 }
 if(id==='clean'&&a.mode==='happy')a.mode='clean'
 tell(a,a.mode==='eat'?(id==='cake'?'cake':'food'):id==='med'&&a.mode!=='mad'?'med':undefined)
}
function status(){
 beep()
 const rows=[
  ['Возраст',Math.floor(pet.age/day)+' дн. '+Math.floor(pet.age%day/60)+' ч. '+pet.age%60+' мин.'],
  ['Вес',pet.weight+' г'],['Воспитание',pet.manners+'%'],['Здоровье',pet.dead?'Улетел':pet.sick?(pet.sick===1?'Нужна ещё одна доза':'Нужны две дозы'):'Здоров'],
  ['Сколько раз ты уступил',pet.gaveIn||0],['Сколько раз дал отпор',pet.stoodFirm||0],
  ['Кубков у кота',pet.stolen||0],
  ['Удачные пакости',pet.tricks||0],['Сорванные пакости',pet.caught||0],
  ['Чистота',pet.wet?'Мокрый экран':tricks[pet.mess]?.mess||(pet.poop?pet.poop+(pet.poop===1?' кучка':' кучки'):'Чисто')],['Победы',pet.wins],['До боли в животе',(4-pet.sweets%4)+(pet.sweets%4===3?' кусок торта':' куска торта')]
 ]
 popup(stage(pet),rows.map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'<p>«'+(pet.dead?'Я улетел. Заведи ещё одного!':'Запиши, что весы врут!')+'»</p>')
 if(pet.dead)content.append(button('Новое яйцо',()=>{
  data.players[data.index]=pet=create(pet.name);resetTimer();expiry=0;save();close();render()
 },'submit'))
}
function start(){
 beep()
 game={round:1,score:0,locked:false}
 popup('Куда я повернусь?','<p id="points"></p><canvas id="match"></canvas><p id="result">«Угадаешь три раза — так и быть, засчитаю тебе победу!»</p>')
 character($('#match'),'idle',0,pet.form)
 $('#points').textContent='Раунд 1 из 5 · Верных ответов — 0'
 choices(['← Влево',()=>guess(false)],['Вправо →',()=>guess(true)])
}
function guess(right){
 const g=game
 if(!g||g.locked)return
 g.locked=true
 const way=Math.random()<.5,ok=way===right
 if(ok)g.score++
 character($('#match'),way?'right':'left',2,pet.form)
 $('#result').textContent=(way?'Вправо! ':'Влево! ')+(ok?'Ну и повезло же тебе!':'Мимо! Ха-ха!')
 $('#points').textContent='Раунд '+g.round+' из 5 · Верных ответов — '+g.score
 beep(ok?[523,784]:[392,294])
 $$('.choice').forEach(b=>b.disabled=true)
 if(g.round===5){
  const line=finishGame(pet,g.score);save();render()
  $('#heading').textContent=(g.score>=3?'Победа! ':'Проигрыш! ')+g.score+' из 5'
  $('#result').textContent+=' «'+line+'»'
  $('.choices').remove()
  if(g.score>=3&&pet.auto!==false){
   $('#result').textContent='«Эй, я ещё не утвердил результаты!»'
   choices(['Забрать кубок',()=>{close();beginDemand('cheat')}],['Готово',close])
  }else choices(['Ещё раз',()=>choose('game')],['Готово',close])
  return
 }
 setTimeout(()=>{
  if(game!==g)return
  g.round++;g.locked=false
  $('#points').textContent='Раунд '+g.round+' из 5 · Верных ответов — '+g.score
  $('#result').textContent='А теперь куда?'
  character($('#match'),'idle',0,pet.form)
  $$('.choice').forEach(b=>b.disabled=false)
 },850)
}
function profiles(){
 beep()
 popup('Мои питомцы','<form><input id="name" maxlength="12" required aria-label="Имя питомца" autocomplete="off"><button class="submit">Сохранить имя</button></form><p>Выбрать питомца</p><div class="players"></div>')
 $('#name').value=pet.name
 $('form').onsubmit=e=>{
  e.preventDefault();const n=$('#name').value.trim()
  if(!n)return $('#name').focus()
  pet.name=n;save();close();tell({mode:'happy',text:'Звучит дорого. Одобряю.'})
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
 popup('Как играть','<div class="guide"><p>Нажми на кота, чтобы его погладить. Значок «!» на кнопке подскажет, чего он хочет.</p><p><b>Еда и игра.</b> Угости кота бургером или кусочком торта. Чтобы выиграть, угадай хотя бы в трёх раундах из пяти, куда повернётся кот. Каждый верный ответ радует кота.</p><p><b>Уборка и лечение.</b> Убирай кучки. Если кот заболел, дай ему две дозы лекарства.</p><p><b>Свет.</b> В темноте кот спит и набирается сил. Включи свет, чтобы его разбудить. Выспавшись, он проснётся сам.</p><p><b>Воспитание.</b> Нажми «Ругать» и приструни кота, когда он зовёт тебя без причины или упрямится. Незаслуженный выговор портит настроение.</p><p><b>Нахал.</b> Подыграй коту или поставь его на место. Если дашь ему лапу, кот объявит себя боссом и переименует кнопки. «Свергнуть» вернёт всё обратно. Если уступишь кубок, одна победа перейдёт коту. Торт, который ты даёшь на чай, тоже идёт в счёт съеденных сладостей.</p><p>В меню «Нахал» есть шесть сценок и раздел «Кошачьи пакости». Чем хуже воспитание, тем чаще кот сам хулиганит и матерится. Пока ты смотришь на него, он может устроить любую из пакостей. В меню можно отключить «Самовольные выходки и мат».</p><p>Если кот сам затеял спор, на ответ есть 10 секунд. Не ответишь — он отстанет, но грязь останется. Нажми «Ругать», чтобы дать отпор. На пакость с коротким таймером отведено 5,5 секунды.</p><p><b>Пометить экран.</b> Проведи пальцем или мышью по каплям. Если отвлечёшься, нажми «Уборка», чтобы вернуться к стеклу. Можно поручить уборку коту.</p><p><b>Выругаться.</b> Если запустить сценку вручную, кот начнёт с ворчания. Нажми «Ещё крепче!», чтобы услышать мат. Сам кот может сразу начать с крепкого словца.</p><p><b>Статус.</b> Через час малыш станет котёнком, через сутки — подростком, а через трое суток примет один из семи взрослых обликов. Без ухода кот может улететь. Тогда в меню «Статус» можно взять новое яйцо.</p><p><b>Сохранение.</b> Время идёт, даже когда игра закрыта. Нажми на имя, чтобы переименовать питомца или создать ещё одного. Список хранится в этом браузере.</p></div>')
}
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue)return
 const incoming=JSON.parse(e.newValue)
 const other=incoming.players[incoming.index]
 const switched=data.index!==incoming.index||other.dead||other.born!==pet.born
 if(switched||other.auto!==pet.auto)resetTimer()
 if(switched&&dialog.open)close()
 const changed=['wet','tricks','caught','gaveIn','stoodFirm','curses'].some(k=>other[k]!==pet[k])
 if(stunt&&(switched||changed||other.sleep||other.sick||(stunt.automatic&&other.auto===false)))endStunt()
 data=incoming;pet=data.players[data.index];expiry=0;soundIcon();render()
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&stunt?.phase==='ready')decide(true)
 if(e.key==='Escape'&&stunt?.demand)endStunt()
 if(dialog.open&&game&&!game.locked&&['ArrowLeft','ArrowRight'].includes(e.key))guess(e.key==='ArrowRight')
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)endStunt();else{update();render()}})
soundIcon();update();render()
setInterval(()=>{
 frame++
 if(document.hidden)return
 if(wasEgg&&!egg())beep([392,523,659,784])
 wasEgg=egg()
 if(frame%4===0||wasEgg){update();render()}else draw()
},250)
