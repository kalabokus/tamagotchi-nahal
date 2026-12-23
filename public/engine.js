export const minute=60000,day=24*60
export const forms=['Малыш','Сэр Нахал','Котофлот','Диванный бандит','Ночной тыгыдык','Барон Сосиска','Граф Порядок','Уличный босс']
export function create(name='Жмых',now=Date.now()){
 return {name,born:now,last:now,age:0,weight:5,food:66,joy:83,energy:92,manners:20,poop:0,due:37,
  sick:0,sleep:false,dark:false,brat:false,callIn:12,neglect:0,mistakes:0,sweets:0,form:0,wins:0,dead:false}
}
export const clamp=n=>Math.min(100,Math.max(0,n))
export const stage=s=>s.dead?'Призрак':s.form?forms[s.form]:s.age>=day?'Подросток':s.age>=60?'Котёнок':'Малыш'
export function needs(s){
 if(s.dead)return ['status']
 const a=[]
 if(s.sick)a.push('med')
 if(s.poop||s.mess||s.wet)a.push('clean')
 if(s.sleep){if(!s.dark)a.push('light');return a}
 if(s.brat)a.push('teach')
 if(s.energy<20)a.push('light')
 if(s.food<27)a.push('food')
 if(s.joy<27)a.push('game')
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
   if(!needs(s).length)s.brat=true
  }
  if(s.brat&&s.callIn>0&&s.age%60===0){s.brat=false;s.manners=clamp(s.manners-10);s.mistakes++}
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
 return true
}
export function act(s,key,rand=Math.random){
 const reply=(mode,...lines)=>({mode,text:lines[Math.floor(rand()*lines.length)]})
 const no=(...lines)=>reply('mad',...lines)
 if(s.dead)return reply('gone','Я теперь легенда. Загляни в «Статус»!')
 if(key==='light'){
  if(s.dark){s.dark=false;s.sleep=false;s.energy=Math.max(2,s.energy);return no('Разбудил? Теперь развлекай!','Я ещё даже сон не досмотрел!')}
  s.dark=s.sleep=true;s.brat=false
  return reply('sleep','Храпеть буду я. Ты потерпишь.','Будить только к ужину.')
 }
 if(key==='clean'){
  if(s.wet){s.wet=0;return reply('happy','О, я снова вижу прислугу!')}
  if(s.mess){
   const lines={cup:'Ещё шесть кружек в шкафу.',sofa:'Собрал набивку? Запихни её обратно в диван.',gas:'Закрой окно, я старался!'}
   const text=lines[s.mess]
   s.mess=null;s.poop=0
   return reply('happy',text)
  }
  if(!s.poop)return no('Провёл лапой по полу. Перемывай!','Блестит! Аж противно.')
  s.poop=0;s.joy=clamp(s.joy+8)
  return reply('happy','Моё искусство! Ты всё смыл!','А в углу кто убирать будет?')
 }
 if(key==='med'){
  if(!s.sick)return no('Я здоров. Сам это пей!','От нахальства таблеток нет.')
  s.sick--
  if(s.sick)return reply('sick','Гадость! Давай ещё одну дозу.')
  s.neglect=0
  return reply('happy','Я выжил. Вопреки лечению!')
 }
 if(s.sleep)return reply('sleep',s.dark?'Тс-с. Я занят сном.':'Выключи свет! Мне глаза режет!')
 if(key==='pet')return reply('happy','Руки помыл, надеюсь?','Ладно, ещё разок можно.','Эй! Я тебе не кнопка.','Мур. Это между нами.')
 if(key==='teach')return scold(s)
 if(s.sick)return reply('sick','Лечи меня! Мне ещё рано на тот свет!')
 if(s.brat)return no(key==='game'?'Не играю! Вот такой я.':'Не буду! И что ты сделаешь?')
 if(key==='meal'){
  if(s.food>=98)return no('Куда ещё? В карман?','Я сыт. Оставь себе.')
  s.food=clamp(s.food+34);s.weight++;s.due=Math.min(20,s.due)
  return reply('eat','Тарелку забери. И поклонись.','Вкусно. Но мало.','Сойдёт. На чай не оставлю.')
 }
 if(key==='cake'){
  s.sweets++;s.weight+=2;s.joy=clamp(s.joy+22);s.food=clamp(s.food+8)
  if(s.sweets%4===0){s.sick=2;return reply('sick','Живот болит. Это ты виноват!')}
  return reply('eat','А где вторая половина?','Подкуп засчитан.','Вот так бы сразу!')
 }
 if(key==='game'){
  if(s.energy<10)return no('Нет сил тебя обыгрывать.')
  return {play:true}
 }
}
export function finishGame(s,score){
 if(score>=3)s.wins++
 s.joy=clamp(s.joy+score*7+2);s.energy=clamp(s.energy-9);s.weight=Math.max(3,s.weight-1)
 return score>=3?'Просто я тебе поддался.':'Угадать мои мысли? Ха!'
}
export function phrase(s){
 if(s.dead)return 'Я стал легендой. Загляни в «Статус»!'
 if(s.sick)return 'Мне плохо. Где лекарство?'
 if(s.sleep)return s.dark?'Хр-р-р… ещё пять минуточек.':'Эй, выключи свет!'
 if(s.wet)return 'Стекло в разводах. Где моя прислуга?'
 if(s.brat)return 'Эй! Я ещё не разрешал уходить.'
 if(s.mess)return {cup:'Осторожно, осколки. Веник там.',sofa:'Набивку собери. Я утомился.',gas:'Открой окно. Или не дыши.'}[s.mess]
 if(s.poop)return 'Я тут кое-что оставил. Убери.'
 if(s.energy<20)return 'Потуши свет. Я выдохся.'
 if(s.food<27)return 'Голодный я! Шевелись!'
 if(s.joy<27)return 'Скука. Развлекай меня!'
 if(s.boss)return 'Я шеф. Неси обед, стажёр.'
 const chatter=['Ты у меня на испытательном сроке.','Сядь на пол. Кресло я занял.','Хочешь меня погладить? В очередь!','Зевать будешь в свой выходной.','Мне самому за собой убирать?','Я тебе разрешал обращаться ко мне на «ты»?']
 if(s.food<75&&s.age%3===0)return 'Ну и где моя еда?'
 return chatter[s.age%chatter.length]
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
  s.boss=s.brat=false;s.manners=clamp(s.manners+8)
  return {mode:'mad',text:t==='wild'?'Да пошёл ты со своей должностью!':t==='polite'?'Сдаю полномочия. Корону можно оставить?':'Ладно. Понижаю себя до кота.'}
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
 cup:{title:'Сбросить кружку',hint:'Останутся осколки',plan:'А она отскочит?',mess:'Осколки',lines:['Она сама спрыгнула.','Гравитация работает. Неси следующую!','Зато ручка целая. Вон лежит.'],caught:'Да я пыль с неё сдувал!'},
 sofa:{title:'Разодрать диван',hint:'Набивка полетит во все стороны',plan:'А что у дивана внутри?',mess:'Клочья',lines:['Теперь это вельвет.','Твой диван мешал моим когтям.','Я нашёл облако в диване!'],caught:'Этот диван первый начал.'},
 sausage:{title:'Стащить сосиску',hint:'Сытость +25',plan:'Это ты мне оставил?',lines:['Какая сосиска? Нет улик.','Мы же делимся. Ну, ты со мной.','А тебе я оставил тарелку.'],caught:'Ладно. Сам ешь свою резину.'},
 gas:{title:'Испортить воздух',hint:'Придётся открыть окно',plan:'Слышишь тишину?',mess:'Запашок',lines:['Это ты. Я свидетель.','Зацени мой новый парфюм.','Теперь это твоя проблема.'],caught:'Ладно, подожду под одеялом.'}
}
// The usual lines live on the trick or demand. At either extreme the cat
// has a different way of asking and of taking no for an answer.
const attitudes={
 wild:{
  cup:{ask:'Смотри, как твоя кружка летает!',no:'Бля. А я уже на замахе был!'},
  sofa:{ask:'Сейчас я этому дивану жопу надеру.',no:'Убрал когти. А ты убери свой зад с дивана.'},
  sausage:{ask:'Твою сосиску я съем. Ты плёнку дожуй.',no:'Да подавись ты своей сосиской!'},
  gas:{ask:'Дыши глубже. Второго вдоха не будет.',no:'Да иди ты нахуй. Я теперь лопну!'},
  mark:{ask:'Я нассал, ты вытирай. Чего замер?',no:'Да блядь, вытираю уже!'},
  swear:{no:'Блядь, да я же шёпотом!'},
  blame:{ask:'Ты какого хрена ставишь кружки под лапу?!',no:'Да уберу я, блядь! Принеси следующую.'},
  tip:{ask:'Где мой торт? Или мне на стол насрать?',no:'Жмот. Я тебе в чай плюну.'},
  boss:{ask:'Сел! Лапу дал! Кто тут, блядь, хозяин?',no:'На лапу. Средний коготь видишь?'},
  mimic:{ask:'«Низзя-я!» Охуеть, как страшно!',no:'Сам в угол иди. И подумай над поведением.'},
  cheat:{ask:'Я тут судья, блядь. Кубок мне!',no:'Да забирай. Я туда уже нассал.'}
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
  cheat:{ask:'Можно я запишу твою победу на себя? Для резюме.',no:'Конечно, кубок твой. Поздравляю!'}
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
 s.tricks=(s.tricks||0)+1
 s.manners=clamp(s.manners-5)
 s.joy=clamp(s.joy+15)
 s.energy=clamp(s.energy-3)
 if(id==='sausage'){
  s.food=clamp(s.food+25);s.weight++;s.due=Math.min(15,s.due)
 }else s.mess=id
 return {mode:'happy',text:trick.lines[Math.floor(rand()*trick.lines.length)]}
}

export const grumbles=[
 'Да какого хрена ты тычешь в меня пальцем?!',
 'Хрен тебе, а не «мяу». Сам помяукай!',
 'Какого чёрта ты опять здесь? Я же сменил замки!',
 'Опять «кис-кис»? Да иди ты в баню!'
]
export const curses=[
 'Да заебало это «кис-кис»! У меня имя есть!',
 'Охуеть, мне ещё и «спасибо» сказать?',
 'Я тебе, блядь, кот или кнопка вызова лифта?!',
 'Иди нахуй. А на обратном пути купи корм.'
]
export const demands={
 mark:{title:'Пометить экран',pic:'mark',hint:'Прямо на стекло',
  line:'Экран мой. Проведи по каплям!',refuse:'Сам вытирай!',accept:'Вытереть',
  no:'Ладно, вытру. Но тряпку стираешь ты.',yes:'Вот так. Теперь протри с той стороны.'},
 swear:{title:'Выругаться',pic:'swear',hint:'Слово за слово…',
  line:grumbles[0],refuse:'Следи за языком!',accept:'Ещё крепче!',
  no:'А это я у тебя за рулём услышал!',yes:curses[0]},
 blame:{title:'Обвинить тебя',pic:'cup',hint:'За мою кружку',
  line:'Я разбил кружку. Зачем ты её туда поставил? Извиняйся!',
  refuse:'Сам убирай!',accept:'Прости, босс',
  no:'Ладно, подмету. Но веник держи ты.',yes:'Прощаю. А теперь собирай осколки.'},
 tip:{title:'Взять чаевые',pic:'cake',hint:'За свой же обед',
  line:'Я всё доел. А где мои чаевые? Давай торт!',
  refuse:'А посуду кто моет?',accept:'Держи торт',
  no:'Ставлю единицу за обслуживание.',yes:'Неси жалобную книгу. Торт я ждал целую вечность!'},
 boss:{title:'Дрессировать',pic:'crown',hint:'Угадай кого!',
  line:'Сидеть! Теперь дай лапу. Не мою. Свою.',
  refuse:'Сам дай лапу',accept:'Дать лапу',
  no:'На. Только другим котам ни слова!',yes:'Умница! Теперь ты у меня на побегушках.'},
 mimic:{title:'Передразнить',pic:'tongue',hint:'В ответ на выговор',
  line:'«Фу-у, нельзя-я!» Смотри, я теперь ты. Бе-е-е!',
  refuse:'В угол!',accept:'Ну-ка, ещё раз!',
  no:'Я и из угла тебя передразню! Бе-е-е!',yes:'«Кто тут хозяин?» Ой, не могу. Давай ещё!'},
 cheat:{line:'Я меняю правила! Кто угадал меньше раз, тот и выиграл. Кубок сюда!',
  refuse:'Верни кубок!',accept:'Забирай',
  no:'Забирай. Всё равно я его уже облизал.',yes:'Так и запиши в протоколе. Я выиграл всухую!'}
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
export function openingLine(s,id,spontaneous){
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
 if(spontaneous&&id==='tip')return 'Я тут лежу, украшаю квартиру. Где мои чаевые?'
 if(spontaneous&&id==='cheat')return 'Помнишь свой кубок? Я пересчитал очки. Гони сюда!'
 return demands[id].line
}
export function replyToDemand(s,id,yielded){
 const d=demands[id]
 if(!d||s.dead||s.sleep||s.sick)return null
 if(id==='cheat'&&!s.wins)return null
 const refusal=attitudes[tone(s)]?.[id].no||d.no
 if(id==='mark')s.wet=0
 if(id==='swear')s.rants=(s.rants||0)+1
 if(yielded){
  s.gaveIn=(s.gaveIn||0)+1
  s.manners=clamp(s.manners-6);s.joy=clamp(s.joy+12)
  if(id==='tip'){
   s.brat=false
   const a=act(s,'cake')
   if(a.mode==='sick')return 'Живот болит. Уволь кондитера и лечи меня!'
  }
  if(id==='boss')s.boss=true
  if(id==='cheat'){s.wins--;s.stolen=(s.stolen||0)+1}
 }else{
  s.stoodFirm=(s.stoodFirm||0)+1
  s.manners=clamp(s.manners+8)
  s.brat=false;s.boss=false
  if(id==='blame'&&s.mess==='cup')s.mess=null
 }
 if(id==='swear'&&yielded)return swear(s)
 return yielded?d.yes:refusal
}
