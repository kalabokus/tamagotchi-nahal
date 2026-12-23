export const minute=60000,day=24*60
export const forms=['Малыш','Сэр Нахал','Котофлот','Диванный бандит','Ночной тыгыдык','Барон Сосиска','Граф Порядок','Уличный босс']
export function create(name='Жмых',now=Date.now()){
 return {name,born:now,last:now,age:0,weight:5,food:66,joy:83,energy:92,manners:20,poop:0,due:37,
  sick:0,sleep:false,dark:false,brat:false,callIn:12,neglect:0,mistakes:0,sweets:0,form:0,wins:0,dead:false}
}
// Older saves may lack counters or optional scene data. Only restore values
// with the expected type, and never trust a missing pet or an invalid clock.
export function readSave(raw){
 let data
 try{data=JSON.parse(raw)}catch{return null}
 if(!Array.isArray(data?.players)||!data.players.length)return null
 const players=[]
 for(const saved of data.players){
  if(!saved||!Number.isFinite(saved.born)||!Number.isFinite(saved.last))return null
  const s=create('Жмых',saved.born)
  for(const [key,value] of Object.entries(s)){
   const v=saved[key]
   if(typeof v===typeof value&&(typeof v!=='number'||Number.isFinite(v)))s[key]=v
  }
  for(const key of ['food','joy','energy','manners'])s[key]=clamp(s[key])
  if(!Number.isInteger(s.form)||!forms[s.form])s.form=0
  for(const key of ['caught','tricks','stolen','gaveIn','stoodFirm','backtalk','lectures','rants','curses','gripes','bratUntil']){
   if(Number.isSafeInteger(saved[key])&&saved[key]>=0)s[key]=saved[key]
  }
  if(typeof saved.auto==='boolean')s.auto=saved.auto
  if(saved.boss)s.boss=true
  if(Number.isInteger(saved.wet))s.wet=saved.wet&63
  if(['egg','baby','kitten','teen'].includes(saved.grewFrom))s.grewFrom=saved.grewFrom
  if(isMess(saved.mess))s.mess=saved.mess
  if(Array.isArray(saved.debris))s.debris=saved.debris.filter(isMess)
  if(Array.isArray(saved.prankCycle))s.prankCycle=saved.prankCycle.filter(id=>typeof id==='string')
  players.push(s)
 }
 const index=Number.isInteger(data.index)&&players[data.index]?data.index:0
 return {index,players,sound:data.sound!==false}
}
export const clamp=n=>Math.min(100,Math.max(0,n))
export const stage=s=>s.dead?'Призрак':s.form?forms[s.form]:s.age>=day?'Подросток':s.age>=60?'Котёнок':'Малыш'
export function appearance(s){
 return s.form||(s.age>=day?'teen':s.age>=60?'kitten':'baby')
}
export function growthPath(s){
 if(s.dead||!s.grewFrom)return []
 const order=['egg','baby','kitten','teen',s.form]
 const start=order.indexOf(s.grewFrom),end=order.indexOf(appearance(s))
 return start>=0&&start<end?order.slice(start,end+1):[]
}
export function needs(s){
 if(s.dead)return ['status']
 const a=[]
 if(s.sick)a.push('med')
 if(s.poop||s.mess||s.wet)a.push('clean')
 if(s.sleep){if(!s.dark)a.push('light');return a}
 if(s.brat&&!s.sick)a.push('teach')
 if(s.energy<20)a.push('light')
 if(s.sick||s.brat)return a
 if(s.food<27)a.push('food')
 if(s.joy<27&&s.energy>=10)a.push('game')
 return a
}
function evolve(s){
 if(s.mistakes>=10)return 7
 if(s.mistakes>=5)return 3
 if(s.manners>=80&&s.wins>=4)return 1
 if(s.manners>=80)return 6
 if(s.sweets>=6)return 5
 if(s.wins>=3)return 2
 return 4
}
export function tick(s,now=Date.now()){
 const minutes=Math.floor((now-s.last)/minute)
 if(minutes<=0||s.dead)return false
 const before=appearance(s)
 for(let i=0;i<minutes&&!s.dead;i++){
  s.last+=minute;s.age++
  s.food=clamp(s.food-(s.sleep ? .05 : .18))
  s.joy=clamp(s.joy-(s.sleep ? .03 : .12)-s.poop*.05)
  s.energy=clamp(s.energy+(s.sleep?(s.dark ? .66 : .09):-.115))
  if(s.energy===0&&!s.sleep){s.sleep=true;s.brat=false}
  if(s.sleep&&s.energy>=100){s.sleep=s.dark=false}
  if(!s.sleep&&--s.due<=0){s.poop=Math.min(3,s.poop+1);s.due=148}
  if(!s.sleep&&!s.brat&&--s.callIn<=0){
   s.callIn=90+Math.floor(s.manners*1.6)
   if(!needs(s).length){s.brat=true;s.bratUntil=s.age+60}
  }
  if(s.brat){
   s.bratUntil??=s.age+60
   if(s.age>=s.bratUntil){s.brat=false;s.manners=clamp(s.manners-10);s.mistakes++}
  }
  if(s.poop>=2||s.food===0||s.joy===0||s.sick){
   s.neglect++
   if(s.neglect%90===0)s.mistakes++
   if(s.neglect>=60&&!s.sick)s.sick=2
   if(s.neglect>=day*2){s.dead=true;s.sleep=s.dark=false}
  }else s.neglect=0
  if(s.age===60||s.age===day){s.weight+=3}
  if(s.age===day*3)s.form=evolve(s)
  if(s.age>=day*30)s.dead=true
 }
 if(s.dead){s.sleep=s.dark=s.brat=s.boss=false;delete s.grewFrom}
 else if(before!==appearance(s))s.grewFrom??=before
 return true
}
// Keep a line tied to its trigger, even when the cat starts a scene himself.
export function say(s,wild,sassy,polite){
 const t=tone(s)
 return t==='wild'?wild:t==='polite'?polite:sassy
}
export function act(s,key,rand=Math.random){
 const reply=(mode,...lines)=>({mode,text:lines[Math.floor(rand()*lines.length)]})
 const no=(...lines)=>reply('mad',...lines)
 const line=(...options)=>say(s,...options)
 if(s.dead)return reply('gone','Я уже улетел. Загляни в «Статус».')
 if(key==='light'){
  if(s.dark){
   s.dark=false;s.sleep=false;s.energy=Math.max(2,s.energy)
   return no(line('Ты чё, охренел? Я спал!','Я там почти поймал колбасу…','А можно ещё минуточку?'))
  }
  s.dark=s.sleep=true;s.brat=false
  return reply('sleep',line('Только попробуй меня разбудить.','Будить только к ужину.','Мур… Спокойной ночи.'))
 }
 if(key==='clean'){
  if(s.wet){s.wet=0;return reply('happy',line('В углу ещё мокро.','Вон там развод.','О, теперь тебя видно!'))}
  if(s.mess){
   const lines={
    cup:line('А ручку зачем выкинул? Целая же.','Доставай следующую.','Спасибо. Лапы целы.'),
    sofa:line('А чё, это всё влезало в диван?','Ты это обратно запихнёшь?','А можно мне клочок на подушку?'),
    gas:line('Закрой окно, я старался!','Ну вот, выветрилось.','Фух. Спасибо.')
   }
   const text=lines[s.mess]
   clearMess(s)
   return reply('happy',text)
  }
  if(!s.poop)return no(line('Тут чисто. Насрать тебе, что ли?','Ты что там трёшь?','Тут и так чисто.'))
  s.poop=0;s.joy=clamp(s.joy+8)
  return reply('happy',line('Не уходи. Я, кажется, ещё хочу.','Ой, ты уже убрал? Я не закончил.','Спасибо. Я в следующий раз в лоток.'))
 }
 if(key==='med'){
  if(!s.sick)return no(line('Сам эту дрянь жри!','Я здоров. Сам это пей!','У меня уже ничего не болит.'))
  s.sick--
  if(s.sick)return reply('sick',line('Фу, блядь. Ещё одну?!','А вторую можно в сыр завернуть?','Уже полегче. Давай вторую.'))
  s.neglect=0
  return reply('happy',line('Фу, бля. Больше не давай эту гадость.','Я её проглотил. Честно.','Уже не болит. Спасибо.'))
 }
 if(s.sleep)return reply('sleep',s.dark?'М-м… Потом.':'Выключи свет, я сплю…')
 if(key==='pet')return reply('happy',
  line('Ухо почеши. Другое, блин!','Чуть левее… Вот тут.','Ещё за ушком, пожалуйста.'),
  line('Я разрешал остановиться?','Ладно, ещё разок можно.','Мур-р-р…'), 'Мур. Это между нами.')
 if(key==='teach')return scold(s)
 if(s.sick)return reply('sick','Мне плохо. Дай лекарство.')
 if(s.brat)return no(line('Да отстань ты!','Не хочу. И всё.','Я сейчас не хочу.'))
 if(key==='meal'){
  if(s.food>=98)return no(line('Куда я это, блядь, запихну?','Куда ещё? В карман?','Спасибо, я уже наелся.'))
  s.food=clamp(s.food+34);s.weight++;s.due=Math.min(20,s.due)
  return reply('eat',line('Огурцы сам доешь.','А твой бургер где?','М-м, вкусно!'),line('Чё так долго?','Хрум.','Спасибо! Хрум.'))
 }
 if(key==='cake'){
  s.sweets++;s.weight+=2;s.joy=clamp(s.joy+22);s.food=clamp(s.food+8)
  if(s.sweets%4===0){
   s.sick=2
   return reply('sick',line('Бля. Живот скрутило.','Ой… Надо было на третьем остановиться.','Живот болит. Дай лекарство, пожалуйста.'))
  }
  return reply('eat',line('А второй кусок где?','А можно я крем с остального слижу?','Можно мне ещё крошку?'),line('Тарелку оставь. Я оближу.','А мне с вишенкой!','Я тебе вишенку оставил.'))
 }
 if(key==='game'){
  if(s.energy<10)return no('Я уже засыпаю. Давай потом.')
  return {play:true}
 }
}
export function finishGame(s,score){
 if(score>=3)s.wins++
 s.joy=clamp(s.joy+score*7+2);s.energy=clamp(s.energy-9);s.weight=Math.max(3,s.weight-1)
 return score>=3?say(s,'Да ты подглядывал!','Я тебе поддался.','Ладно, ты выиграл!'):
  say(s,'Ха! Давай ещё, мне понравилось.','Ну что, ещё разок?','Сыграем ещё?')
}
const chatter={
 wild:['Чё уставился?','Подвинься. Я тут лягу.','Я в тапок ничего не делал.','А ты долго ещё тут?','Мяу. Всё, отстань.','А это твоё место было?'],
 sassy:['Я тут полежу. А ты постой.','Слышишь? Это я ничего не ломаю.','Почешешь за ухом? Только не за этим.','Мяу. Нет, ничего.','Не трогай хвост, и мы поладим.','А что там у тебя в руке?'],
 polite:['Мур. Посидишь со мной?','Можно я к тебе на колени?','Погладь меня за ушком.','Ой, я на твоём месте?','Мяу! Просто так.','Мне и тут хорошо.']
}
export function phrase(s){
 const line=(...lines)=>say(s,...lines)
 if(s.dead)return 'Я улетел. Загляни в «Статус».'
 if(s.sick)return s.sick===1?'Осталась одна таблетка…':'Мне плохо. Где лекарство?'
 if(s.sleep)return s.dark?'Хр-р-р… ещё пять минуточек.':'Эй, выключи свет!'
 if(s.wet)return line('Чё смотришь? Вытирай.','За каплями тебя не видно.','Дашь тряпку? Я вытру.')
 if(s.brat)return line('Эй! Сюда иди. Просто так.','Мя-я-яу! Нет, мне ничего не надо.','Я просто хотел, чтобы ты подошёл.')
 if(s.mess)return {
  cup:line('Веник знаешь где?','Кружка там. По частям.','Осторожно, тут осколки.'),
  sofa:line('Чего встал? Собирай.','Ой, из дивана ещё лезет.','Кажется, я порвал диван…'),
  gas:line('Не нравится — не дыши.','А чего ты нос зажал?','Откроешь окно?')
 }[s.mess]
 if(s.poop)return line('Ну да, насрал. Тебе чего?','Я тут кое-что оставил.','Уберёшь за мной, пожалуйста?')
 if(s.energy<20)return line('Свет выруби.','Глаза слипаются…','Выключи свет, пожалуйста.')
 if(s.food<27)return line('Жрать давай!','Ну и где моя еда?','У тебя есть что-нибудь поесть?')
 if(s.joy<27)return line('Эй, развлекай меня!','Скучно. Сыграем?','Давай поиграем?')
 if(s.boss)return line('Сидеть! Я сказал, сидеть!','А ну-ка, дай лапу ещё раз.','Можно ещё разок лапу?')
 const lines=chatter[tone(s)]
 return lines[s.age%lines.length]
}

export function temper(s){
 return s.manners<30?'wild':s.manners<70?'sassy':'polite'
}
export const temperNames={wild:'Без тормозов',sassy:'Задира',polite:'Джентльмен'}

// Disabling automatic antics also silences unsolicited profanity.
function tone(s){
 const t=temper(s)
 return t==='wild'&&s.auto===false?'sassy':t
}
function scold(s){
 const t=tone(s),justified=s.brat
 if(s.boss){
  s.boss=s.brat=false;s.manners=clamp(s.manners+(justified?20:8))
  return {mode:'mad',text:t==='wild'?'Ну и командуй тут сам!':t==='polite'?'А корону можно оставить?':'Ладно. Теперь ты дай команду.'}
 }
 if(justified){s.brat=false;s.manners=clamp(s.manners+20)}
 else s.joy=clamp(s.joy-6)
 if(t==='polite')return justified?
  {mode:'happy',text:'Прости, я просто хотел, чтобы ты подошёл.'}:
  {mode:'mad',text:'А за что? Я даже лапы со стола убрал.'}
 if(s.auto===false||s.sick)return {mode:'mad',text:justified?'Ладно, покричал — и хватит.':'А я-то что сделал?!'}
 const lines=t==='wild'?[
  justified?'Да иди ты нахуй! Я ещё не доорал.':'Иди нахуй. Я вообще-то тихо сидел!',
  'Ну давай, повоспитывай меня. Я пока посру.',
  'Ещё раз скажешь «нельзя» — нассу в тапки.',
  'Да заебал ты со своими манерами. Мяу, блядь!'
 ]:[
  '«Фу, нельзя!» У меня уже получается как у тебя?',
  'Подожди, я лягу на другое ухо. Это уже устало.',
  'Ты пока поругай. Я к концу подойду.'
 ]
 const count=t==='wild'?'backtalk':'lectures'
 const text=lines[(s[count]||0)%lines.length]
 s[count]=(s[count]||0)+1
 return {mode:'mad',dispute:t==='wild'?'swear':'mimic',text}
}

export const tricks={
 cup:{title:'Сбросить кружку',hint:'Останутся осколки',plan:'А она отскочит?',mess:'Осколки',lines:['Она сама спрыгнула.','Ой. А ты её любил?','Зато ручка целая. Вон лежит.'],caught:'Да я пыль с неё сдувал!'},
 sofa:{title:'Разодрать диван',hint:'Набивка полетит во все стороны',plan:'А что у дивана внутри?',mess:'Клочья',lines:['А чё? Тут уже так было.','А нитку я только потянул…','О, внутри ещё какая-то хрень!'],caught:'Этот диван первый начал.'},
 sausage:{title:'Стащить сосиску',hint:'Сытость +25',plan:'Это ты мне оставил?',lines:['Какая сосиска?','Я только с краешку… Ой.','А тебе я оставил тарелку.'],caught:'Ладно. Сам ешь свою резину.'},
 gas:{title:'Испортить воздух',hint:'Проветри через «Уборку»',plan:'Слышишь тишину?',mess:'Запашок',lines:['Это ты. Я свидетель.','А ты носом не дыши.','У тебя окно открывается?'],caught:'Ладно, подожду под одеялом.'}
}
const isMess=id=>typeof id==='string'&&!!tricks[id]?.mess
export function leaveMess(s,id){
 if(!isMess(id)||s.mess===id)return
 const rest=(s.debris||[]).filter(other=>other!==id)
 if(s.mess)rest.unshift(s.mess)
 s.debris=rest
 s.mess=id
}
function clearMess(s){
 s.mess=s.debris?.shift()||null
}
// The usual lines live on the trick or demand. At either extreme the cat
// has a different way of asking and of taking no for an answer.
const attitudes={
 wild:{
  cup:{ask:'Смотри, как твоя кружка летает!',no:'Бля. А я уже на замахе был!'},
  sofa:{ask:'А если вот тут когтем…',no:'Убрал когти. А ты убери свой зад с дивана.'},
  sausage:{ask:'Ты пока за хлебом сходи.',no:'Да подавись ты своей сосиской!'},
  gas:{ask:'А ну-ка, нюхни.',no:'Да иди ты нахуй. Я теперь лопну!'},
  mark:{ask:'Я нассал, ты вытирай. Чего замер?',no:'Да блядь, вытираю уже!'},
  swear:{no:'Блядь, да я же шёпотом!'},
  blame:{ask:'Ты какого хрена ставишь кружки под лапу?!',no:'Да уберу я, блядь! Принеси следующую.'},
  tip:{ask:'Где мой торт? Или мне на стол насрать?',no:'Ну и жри свой торт сам.'},
  boss:{ask:'Сел! Лапу дал! Кто тут, блядь, хозяин?',no:'На лапу. Средний коготь видишь?'},
  mimic:{ask:'«Низзя-я!» Охуеть, как страшно!',no:'Сам в угол иди. И подумай над поведением.'},
  cheat:{ask:'Какой ещё твой кубок? Мой, блядь!',no:'Да забирай. Я туда уже нассал.'}
 },
 polite:{
  cup:{ask:'Можно я её чуть-чуть пододвину?',no:'Отхожу. Обе лапы на виду.'},
  sofa:{ask:'А если я только одну ниточку потяну?',no:'Понял. Когтеточка вон там.'},
  sausage:{ask:'Ты ведь оставишь мне кончик?',no:'Хорошо. Просто понюхаю.'},
  gas:{ask:'Ты не мог бы приоткрыть окно?',no:'Потерплю. Из вежливости.'},
  mark:{ask:'Кажется, я перестарался. Дашь тряпку?',no:'Прости. Сейчас всё вытру.'},
  swear:{ask:'Ёлки-палки! Прости за мой французский.',no:'Виноват. Дальше только «мяу».'},
  blame:{ask:'Я разбил кружку. Давай считать, что мы оба виноваты?',no:'Прости. Сейчас подмету.'},
  tip:{ask:'А чаевые у вас принято оставлять тортом?',no:'Справедливо. Сладкое подождёт.'},
  boss:{ask:'Будь добр, дай лапу. Для порядка.',no:'Изволь. Даже когти убрал.'},
  mimic:{ask:'«Так нельзя!» Похоже? Я репетирую.',no:'Извини. Увлёкся.'},
  cheat:{ask:'Можно мне кубок? Я только подержу.',no:'Конечно, кубок твой. Поздравляю!'}
 }
}
export function trickPlan(s,id){
 return attitudes[tone(s)]?.[id].ask||tricks[id].plan
}
export function misbehave(s,id,caught,rand=Math.random){
 const trick=tricks[id]
 if(!trick||s.dead||s.sleep||s.sick)return null
 if(caught){
  const text=attitudes[tone(s)]?.[id].no||trick.caught
  s.caught=(s.caught||0)+1
  s.manners=clamp(s.manners+8)
  s.brat=false
  return {mode:'mad',text}
 }
 const gentle=tone(s)==='polite'
 s.tricks=(s.tricks||0)+1
 s.manners=clamp(s.manners-5)
 s.joy=clamp(s.joy+15)
 s.energy=clamp(s.energy-3)
 if(id==='sausage'){
  s.food=clamp(s.food+25);s.weight++;s.due=Math.min(15,s.due)
 }else leaveMess(s,id)
 if(gentle)return {mode:'happy',text:{cup:'Ой… Я её задел.',sofa:'Я только за ниточку потянул…',gas:'Ой. Извини.',sausage:'А я думал, это мне…'}[id]}
 return {mode:'happy',text:trick.lines[Math.floor(rand()*trick.lines.length)]}
}

export const grumbles=[
 'Да чтоб тебя… Где мой хвост?',
 'Какого хрена хвост сам дёргается?',
 'Вот же зараза. Хвост отсидел.',
 'Чёрт. Опять шерсть во рту.'
]
export const curses=[
 'Заебало мяукать. Буду материться.',
 'Тьфу, блядь. Опять шерсть на языке.',
 'Я, блядь, сам себе на хвост наступил.',
 'Иди нахуй. А на обратном пути купи корм.'
]
export const demands={
 mark:{title:'Пометить экран',pic:'mark',hint:'Прямо на стекло',
  line:'Ну что, у кого из нас есть тряпка?',refuse:'Сам вытирай!',accept:'Вытереть',
  no:'Ладно, вытру. Но тряпку стираешь ты.',yes:'Вот так. Теперь протри с той стороны.'},
 swear:{title:'Выругаться',pic:'swear',hint:'Слово за слово…',
  line:grumbles[0],refuse:'Следи за языком!',accept:'Ещё крепче!',
  no:'А это я у тебя за рулём услышал!',yes:curses[0]},
 blame:{title:'Обвинить тебя',pic:'cup',hint:'Из-за кружки',
  line:'Я разбил кружку. Зачем ты её туда поставил? Извиняйся!',
  refuse:'Сам убирай!',accept:'Прости, босс',
  no:'Ладно, подмету. Но веник держи ты.',yes:'Прощаю. А теперь собирай осколки.'},
 tip:{title:'Клянчить',pic:'cake',hint:'Дай кусок торта',
  line:'А на чай? Можно тортом.',
  refuse:'А посуду кто моет?',accept:'Держи торт',
  no:'Ну и ладно. Я обиделся.',yes:'А второй кусок где?'},
 boss:{title:'Дрессировать',pic:'crown',hint:'Угадай кого!',
  line:'Сидеть! Теперь дай лапу. Не мою. Свою.',
  refuse:'Сам дай лапу',accept:'Дать лапу',
  no:'На. Только другим котам ни слова!',yes:'Умница! Теперь ты у меня на побегушках.'},
 mimic:{title:'Передразнить',pic:'tongue',hint:'В ответ на выговор',
  line:'«Фу-у, нельзя-я!» Смотри, я теперь ты. Бе-е-е!',
  refuse:'В угол!',accept:'Ну-ка, ещё раз!',
  no:'Я и из угла тебя передразню! Бе-е-е!',yes:'«Кто тут хозяин?» Ой, не могу. Давай ещё!'},
 cheat:{line:'Дай подержать кубок. Да верну я, верну!',
  refuse:'Верни кубок!',accept:'Забирай',
  no:'Забирай. Всё равно я его уже облизал.',yes:'Всё, я выиграл. Не ной.'}
}
// Seconds of active play between spontaneous scenes.
export function prankDelay(manners,jitter=Math.random()){
 return Math.round((20+160*(clamp(manners)/100)**2)*(1+jitter/2))
}
export function canPrank(s){
 return s.auto!==false&&!s.dead&&!s.sleep&&!s.sick
}
export function nextPrank(s,rand=Math.random){
 if(!canPrank(s))return null
 const available=[...Object.keys(tricks),...Object.keys(demands)].filter(id=>{
  if(id==='cheat')return s.wins>0
  if(id==='mark')return !s.wet
  if(id==='blame')return !s.mess||s.mess==='cup'
  if(tricks[id]?.mess)return !s.mess
  return true
 })
 // Keep a separate rotation per pet. Never overwrite an unfinished cleanup.
 let seen=s.prankCycle||[]
 let pool=available.filter(id=>!seen.includes(id))
 if(!seen.length){
  if(temper(s)==='wild')pool=pool.filter(id=>id==='mark'||id==='swear')
  if(temper(s)==='polite')pool=pool.filter(id=>['tip','sausage','mimic','boss'].includes(id))
 }
 if(!pool.length){
  pool=available.filter(id=>id!==seen.at(-1))
  seen=[]
 }
 const id=pool[Math.floor(rand()*pool.length)]
 s.prankCycle=[...seen,id]
 return id
}
function swear(s){
 const line=curses[(s.curses||0)%curses.length]
 s.curses=(s.curses||0)+1
 return line
}
export function openingLine(s,id,spontaneous,afterMeal=false){
 if(id==='tip'&&!afterMeal)return say(s,'Торт видел. Доставай.','Кусочек торта дашь?','А крошек от торта не осталось?')
 if(id==='swear'&&!spontaneous)return grumbles[(s.rants||0)%grumbles.length]
 const t=tone(s)
 if(id==='swear'&&t==='wild')return swear(s)
 const line=attitudes[t]?.[id].ask
 if(line)return line
 if(id==='swear'){
  const grumble=grumbles[(s.gripes||0)%grumbles.length]
  s.gripes=(s.gripes||0)+1
  return grumble
 }
 if(spontaneous&&id==='cheat')return 'Помнишь свой кубок? Я пересчитал очки. Гони сюда!'
 return demands[id].line
}
export function replyToDemand(s,id,yielded){
 const d=demands[id]
 if(!d||s.dead||s.sleep||s.sick)return null
 if(id==='cheat'&&!s.wins)return null
 const t=tone(s)
 const refusal=attitudes[t]?.[id].no||d.no
 if(id==='mark')s.wet=0
 if(id==='swear')s.rants=(s.rants||0)+1
 if(yielded){
  s.gaveIn=(s.gaveIn||0)+1
  s.manners=clamp(s.manners-6);s.joy=clamp(s.joy+12)
  if(id==='tip'){
   s.brat=false
   const a=act(s,'cake')
   if(a.mode==='sick')return 'Ой, живот… Кажется, я объелся.'
  }
  if(id==='boss')s.boss=true
  if(id==='cheat'){s.wins--;s.stolen=(s.stolen||0)+1}
 }else{
  s.stoodFirm=(s.stoodFirm||0)+1
  s.manners=clamp(s.manners+8)
  s.brat=false
  if(id==='boss')s.boss=false
  if(id==='blame'&&s.mess==='cup')clearMess(s)
 }
 if(id==='swear'&&yielded)return swear(s)
 if(yielded&&t==='polite')return {
  mark:'Спасибо. Я в следующий раз сам.',blame:'Спасибо. Давай веник подержу?',tip:'Мур. Спасибо за торт!',
  boss:'Хорошая лапа. А теперь я главный?',mimic:'«Мяу!» Ой, это уже я.',cheat:'Правда мне? Спасибо!'
 }[id]
 return yielded?d.yes:refusal
}
