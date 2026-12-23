import test from 'node:test'
import assert from 'node:assert/strict'
import {create,needs,tick,act,finishGame,minute,day,stage} from './public/engine.js'
const fresh=()=>create('Жмых',0)
const pass=(s,m)=>tick(s,s.last+m*minute)
test('Сытость, отказ от добавки и независимость питомцев',()=>{
 const a=fresh(),b=fresh()
 act(a,'meal');assert.equal(a.food,100);assert.equal(act(a,'meal').mode,'mad');assert.equal(b.food,66)
})
test('Каждый четвёртый торт требует двух доз',()=>{
 const s=fresh()
 for(let i=0;i<4;i++)act(s,'cake')
 assert.equal(s.sick,2);act(s,'med');assert.equal(s.sick,1);act(s,'med');assert.equal(s.sick,0)
})
test('Каприз, дисциплина, уборка',()=>{
 const s=fresh()
 pass(s,12);assert.deepEqual(needs(s),['teach'])
 assert.equal(act(s,'game').mode,'mad');assert.equal(act(s,'meal').mode,'mad')
 act(s,'teach');assert.equal(s.manners,40);assert.ok(act(s,'game').play)
 pass(s,25);assert.equal(s.poop,1);act(s,'clean');assert.equal(s.poop,0)
})
test('Победа от трёх попаданий, игра отнимает силы',()=>{
 const s=fresh();finishGame(s,2);assert.equal(s.wins,0);finishGame(s,3);assert.equal(s.wins,1);assert.equal(s.energy,74)
})
test('Отдых в темноте, пробуждение и самостоятельное засыпание',()=>{
 const s=fresh();s.energy=70;act(s,'light');pass(s,46);assert.equal(s.dark,false);assert.equal(s.energy,100);pass(s,4);assert.ok(s.energy<100)
 s.energy=0;pass(s,1);assert.equal(s.sleep,true);act(s,'light');assert.equal(s.dark,true);act(s,'light');assert.equal(s.sleep,false)
})
test('Перезагрузка и фоновый ход времени дают одинаковый результат',()=>{
 const s=fresh(),b=JSON.parse(JSON.stringify(s))
 for(let i=0;i<960;i++)pass(s,1)
 pass(b,960);assert.deepEqual(s,b)
 tick(s,s.last-50000);assert.deepEqual(s,b)
 pass(s,day*3);assert.equal(s.dead,true)
})
test('Все семь вариантов взросления достижимы',()=>{
 const forms=new Set()
 for(const props of [{mistakes:10},{mistakes:5},{manners:80,wins:4},{manners:80},{sweets:6},{wins:3},{}]){
  const s=Object.assign(fresh(),props,{age:day*3-1})
  pass(s,1);assert.ok(s.form);forms.add(stage(s))
 }
 assert.equal(forms.size,7)
})

import {tricks,misbehave} from './public/engine.js'
test('Пакости, последствия и совместимость со старым сохранением',()=>{
 const s=fresh()
 for(const id of Object.keys(tricks)){
  const p=JSON.parse(JSON.stringify(s))
  misbehave(p,id,false)
  assert.equal(p.tricks,1)
  assert.equal(p.joy,98);assert.equal(p.manners,15)
  if(id==='sausage'){assert.equal(p.food,91);assert.equal(p.weight,6)}
  else{
   assert.ok(needs(p).includes('clean'))
   assert.equal(p.mess,id);act(p,'clean')
   assert.equal(p.mess,null);assert.ok(!needs(p).includes('clean'))
  }
 }
})
test('Если поймать за лапу, сосиска останется на столе',()=>{
 const s=fresh();misbehave(s,'sausage',true)
 assert.equal(s.caught,1);assert.equal(s.manners,28);assert.equal(s.food,66)
 s.sleep=true;assert.equal(misbehave(s,'cup',false),null)
 s.sleep=false;s.sick=1;assert.equal(misbehave(s,'cup',false),null)
 assert.equal(s.tricks,undefined)
})

import {replyToDemand} from './public/engine.js'
test('Кто уберёт осколки, решает игрок',()=>{
 const s=fresh();s.mess='cup'
 replyToDemand(s,'blame',true);assert.equal(s.mess,'cup')
 replyToDemand(s,'blame',false);assert.equal(s.mess,null)
 assert.equal(s.gaveIn,1);assert.equal(s.stoodFirm,1)
})
test('Хозяин может свергнуть кота, даже если тот капризничает',()=>{
 const s=fresh()
 replyToDemand(s,'boss',true);assert.equal(s.boss,true)
 s.brat=true;act(s,'teach');assert.equal(s.boss,false);assert.equal(s.brat,false)
})
test('Чаевые идут в общий счёт сладкого',()=>{
 const s=fresh();s.sweets=3
 replyToDemand(s,'tip',false);assert.equal(s.sweets,3)
 replyToDemand(s,'tip',true);assert.equal(s.sweets,4);assert.equal(s.sick,2)
})
test('Кубок можно отдать только с согласия победителя',()=>{
 const s=fresh();finishGame(s,4)
 replyToDemand(s,'cheat',false);assert.equal(s.wins,1)
 replyToDemand(s,'cheat',true);assert.equal(s.wins,0);assert.equal(s.stolen,1)
 assert.equal(replyToDemand(s,'cheat',true),null)
})

import {allSpots,spots,wipe,localPoint} from './public/glass.js'
import {curses,prankDelay,nextPrank,demands,openingLine} from './public/engine.js'
test('Влажное стекло сохраняется, уборка не затрагивает остальную комнату',()=>{
 const s=Object.assign(fresh(),{wet:allSpots,mess:'cup'})
 s.wet=wipe(s.wet,{x:2,y:13},{x:30,y:13})
 assert.equal(s.wet,62)
 const b=JSON.parse(JSON.stringify(s))
 assert.ok(needs(b).includes('clean'))
 replyToDemand(b,'mark',false)
 assert.equal(b.wet,0);assert.equal(b.mess,'cup')
 assert.equal(s.wet,62)
})
test('Каждое пятно можно убрать касанием или одним движением по нескольким',()=>{
 let m=allSpots
 for(const [x,y] of spots)m=wipe(m,{x,y},{x,y})
 assert.equal(m,0)
 m=wipe(allSpots,{x:0,y:13},{x:142,y:13})
 assert.equal(wipe(m,{x:0,y:32},{x:142,y:32}),0)
 const canvas={getBoundingClientRect:()=>({width:284,height:140,left:2,top:15})}
 assert.deepEqual(localPoint(canvas,{clientX:34,clientY:63}),{x:16,y:13})
})
test('В ручной перепалке крепкие реплики чередуются после «Ещё крепче!»',()=>{
 const s=fresh()
 const clean=replyToDemand(s,'swear',false)
 assert.ok(!curses.includes(clean));assert.equal(s.curses,undefined)
 for(const line of curses)assert.equal(replyToDemand(s,'swear',true),line)
 assert.equal(replyToDemand(s,'swear',true),curses[0])
})
test('Воспитание удлиняет паузу при любом разбросе таймера',()=>{
 for(const jitter of [0,.5,1]){
  let prev=0
  for(let n=0;n<=100;n++){
   const delay=prankDelay(n,jitter)
   assert.ok(delay>=prev)
   prev=delay
  }
  assert.deepEqual([0,50,100].map(n=>prankDelay(n,jitter)),[20,60,180].map(t=>t*(1+jitter/2)))
 }
})
test('Все выходки доступны при любом воспитании, без повторов за круг',()=>{
 const ids=[...Object.keys(tricks),...Object.keys(demands)]
 for(const manners of [0,20,50,100]){
  const s={...fresh(),manners,wins:1}
  const played=ids.map(()=>nextPrank(s,()=>.35))
  assert.deepEqual(played.sort(),[...ids].sort())
  const last=s.prankCycle.at(-1)
  assert.notEqual(nextPrank(s,()=>0),last)
  assert.equal(s.wins,1)
 }
})
test('Грязь и каприз не останавливают выходки, новая грязь не затирает старую',()=>{
 const s={...fresh(),wet:allSpots,mess:'sofa',poop:2,brat:true,food:4}
 const played=new Set(Array.from({length:25},()=>nextPrank(s)))
 assert.deepEqual(played,new Set(['swear','tip','boss','mimic','sausage']))
 assert.equal(s.wet,allSpots)
 assert.equal(s.mess,'sofa')
})
test('Отключение, сон и болезнь ставят выходки на паузу только у этого кота',()=>{
 for(const state of [{auto:false},{sick:1},{sleep:true},{dead:true}]){
  const s={...fresh(),...state}
  assert.equal(nextPrank(s),null)
  assert.equal(s.prankCycle,undefined)
 }
 const s=fresh()
 assert.equal(nextPrank(s,()=>0),'mark')
 const restored=JSON.parse(JSON.stringify(s))
 assert.notEqual(nextPrank(restored,()=>0),'mark')
 assert.equal(nextPrank(fresh(),()=>.99),'swear')
})
test('Кот сам матерится с первой фразы, не дожидаясь ответа',()=>{
 const s=fresh()
 assert.ok(!curses.includes(openingLine(s,'swear',false)))
 for(const line of curses)assert.equal(openingLine(s,'swear',true),line)
 assert.equal(s.gaveIn,undefined)
 assert.equal(s.stoodFirm,undefined)
 assert.equal(replyToDemand(s,'swear',true),curses[0])
})

import {temper,trickPlan} from './public/engine.js'
test('Выговор за каприз зависит от характера до прибавки воспитания',()=>{
 for(const [manners,personality,dispute,line] of [
  [0,'wild','swear',/нахуй/],[29,'wild','swear',/нахуй/],
  [30,'sassy','mimic',/Фу, нельзя/],[69,'sassy','mimic',/Фу, нельзя/],
  [70,'polite',undefined,/Прости/],[100,'polite',undefined,/Прости/]
 ]){
  const s={...fresh(),manners,brat:true}
  assert.equal(temper(s),personality)
  const a=act(s,'teach')
  assert.match(a.text,line)
  assert.equal(a.dispute,dispute)
  assert.equal(s.manners,Math.min(manners+20,100))
  assert.equal(s.brat,false)
 }
})
test('Незаслуженный выговор снижает настроение, грубые ответы чередуются и сохраняются',()=>{
 const s=fresh(),a=act(s,'teach')
 assert.match(a.text,/нахуй/)
 assert.equal(s.joy,77)
 assert.equal(s.manners,20)
 assert.notEqual(act(JSON.parse(JSON.stringify(s)),'teach').text,a.text)
 const polite={...fresh(),manners:80}
 const response=act(polite,'teach')
 assert.match(response.text,/А за что/)
 assert.equal(response.dispute,undefined)
 assert.equal(polite.joy,77)
})
test('Характер меняет первую реплику и реакцию на отказ во всех сценках',()=>{
 const levels=[20,50,80]
 for(const id of [...Object.keys(tricks),...Object.keys(demands)]){
  const plans=new Set(),answers=new Set()
  for(const manners of levels){
   const s={...fresh(),manners,wins:1}
   plans.add(tricks[id]?trickPlan(s,id):openingLine(s,id,true))
   answers.add(tricks[id]?misbehave(s,id,true).text:replyToDemand(s,id,false))
   assert.equal(s.manners,manners+8)
  }
  assert.equal(plans.size,3,id)
  assert.equal(answers.size,3,id)
 }
})
test('Мат без запроса звучит только у невоспитанного кота с включёнными выходками',()=>{
 for(const opts of [{manners:30},{manners:70},{manners:100},{auto:false}]){
  const s={...fresh(),...opts}
  const unsolicited=[act(s,'teach').text]
  for(const id of Object.keys(demands)){
   const p={...s,wins:1}
   unsolicited.push(openingLine(p,id,true),replyToDemand(p,id,false))
  }
  for(const id of Object.keys(tricks))unsolicited.push(trickPlan(s,id),misbehave({...s},id,true).text)
  assert.doesNotMatch(unsolicited.join(' '),/бля|нахуй|заеб|охуе/i)
  assert.equal(replyToDemand(s,'swear',true),curses[0])
 }
})

import {appearance,growthPath,phrase} from './public/engine.js'
test('Внешность меняется в час, сутки и трое суток без замены сохранения',()=>{
 const s=fresh()
 assert.equal(appearance(s),'baby')
 for(const [age,before,after] of [[60,'baby','kitten'],[day,'kitten','teen'],[day*3,'teen',4]]){
  Object.assign(s,{age:age-1,form:0})
  assert.equal(appearance(s),before)
  pass(s,1)
  assert.equal(appearance(s),after)
  assert.deepEqual(growthPath(JSON.parse(JSON.stringify(s))),[before,after])
  delete s.grewFrom
  assert.deepEqual(growthPath(s),[])
 }
})
test('Если кот подрос без игрока, доступны все пропущенные переходы по порядку',()=>{
 const s=fresh()
 pass(s,day+2)
 assert.deepEqual(growthPath(s),['baby','kitten','teen'])
 const old={...fresh(),age:day+30,weight:19}
 assert.equal(appearance(old),'teen')
 assert.deepEqual(growthPath(old),[])
 assert.equal(old.weight,19)
 for(let form=1;form<=7;form++)assert.equal(appearance({...old,form,age:day*4}),form)
 assert.deepEqual(growthPath({...s,dead:true}),[])
})
test('Торт, сытость и ругань соответствуют происходящему',()=>{
 for(const manners of [0,55,100]){
  const s={...fresh(),manners,food:100}
  for(let i=0;i<8;i++){
   s.age=i
   assert.doesNotMatch(phrase(s),/жрать|голод|обед|еда/i)
   assert.doesNotMatch(openingLine(s,'swear',true),/тыка|тыч|пальц|кис-кис/i)
  }
  assert.doesNotMatch(openingLine(s,'tip',true),/чаев|обед|доел|на чай/i)
  assert.notEqual(openingLine(s,'tip',true),openingLine(s,'tip',true,true))
 }
})
test('Обычные действия и уступки учитывают характер до изменения показателей',()=>{
 for(const id of ['pet','meal','cake','clean','med','light']){
  const responses=[0,50,100].map(manners=>act({...fresh(),manners},id,()=>0).text)
  assert.equal(new Set(responses).size,3,id)
 }
 const polite={...fresh(),manners:70,wins:1}
 assert.match(replyToDemand(polite,'cheat',true),/Спасибо/)
 assert.equal(polite.manners,64)
})

import {readSave,leaveMess} from './public/engine.js'
test('Каприз в начале часа не влечёт немедленного штрафа',()=>{
 const s={...fresh(),age:59,callIn:1}
 pass(s,1)
 assert.equal(s.brat,true)
 assert.equal(s.manners,20)
 pass(s,59)
 assert.equal(s.brat,true)
 const later=readSave(JSON.stringify({index:0,players:[s]})).players[0]
 pass(later,1)
 assert.equal(later.brat,false)
 assert.equal(later.manners,10)
 assert.equal(later.mistakes,1)
 act(s,'teach')
 pass(s,1)
 assert.equal(s.manners,40)
 assert.equal(s.mistakes,0)
})
test('Уборка мусора после нескольких пакостей не стирает другие последствия',()=>{
 const s={...fresh(),poop:2}
 misbehave(s,'sofa',false)
 misbehave(s,'gas',false)
 leaveMess(s,'cup')
 const restored=readSave(JSON.stringify({index:0,players:[s]})).players[0]
 replyToDemand(restored,'blame',false)
 assert.equal(restored.mess,'gas')
 act(restored,'clean')
 assert.equal(restored.mess,'sofa')
 act(restored,'clean')
 assert.equal(restored.poop,2)
 assert.deepEqual(needs(restored),['clean'])
 act(restored,'clean')
 assert.deepEqual(needs(restored),[])
})
test('Подсказки учитывают доступность еды и игры',()=>{
 const s={...fresh(),food:2,joy:1,sick:2}
 assert.deepEqual(needs(s),['med'])
 act(s,'med');act(s,'med')
 assert.deepEqual(needs(s),['food','game'])
 s.energy=5
 assert.deepEqual(needs(s),['light','food'])
 s.brat=true
 assert.deepEqual(needs(s),['teach','light'])
})
test('Отказ в торте не лишает кота короны, а выговор за каприз даёт 20 пунктов',()=>{
 const s={...fresh(),boss:true}
 replyToDemand(s,'tip',false)
 assert.equal(s.boss,true)
 s.brat=true
 act(s,'teach')
 assert.equal(s.boss,false)
 assert.equal(s.manners,48)
})
test('В конце жизни кот выходит из ночного режима',()=>{
 const s={...fresh(),age:30*day-1,sleep:true,dark:true,boss:true}
 pass(s,1)
 assert.equal(s.dead,true)
 assert.equal(s.dark,false)
 assert.equal(s.sleep,false)
 assert.equal(s.boss,false)
 assert.deepEqual(needs(s),['status'])
})
test('Сохранения без новых полей, неверный индекс и повреждённые данные',()=>{
 for(const bad of ['{','null','{}','[]','{"players":[]}','{"players":[null]}','{"players":[{}]}'])assert.equal(readSave(bad),null)
 const a={...fresh(),form:75,prankCycle:3,manners:180,wet:255}
 const restored=readSave(JSON.stringify({index:4,players:[a]}))
 assert.equal(restored.index,0)
 assert.equal(restored.players[0].form,0)
 assert.equal(restored.players[0].manners,100)
 assert.equal(restored.players[0].wet,63)
 assert.ok(nextPrank(restored.players[0]))
})
test('Настройки и прогресс двух питомцев сохраняются раздельно',()=>{
 const a={...fresh(),boss:true,auto:false,wet:7,wins:2,age:99,backtalk:2}
 const b={...create('Гром',8),form:5,age:day*4,auto:true,prankCycle:['mark','gas']}
 leaveMess(a,'sofa');leaveMess(a,'cup')
 const data={index:1,sound:false,players:[a,b]}
 const restored=readSave(JSON.stringify(data))
 assert.deepEqual(restored,data)
 act(restored.players[1],'cake')
 assert.equal(restored.players[0].sweets,0)
})
