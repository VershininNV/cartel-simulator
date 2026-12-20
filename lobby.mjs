import {configure} from './world.mjs'
const el=id=>document.getElementById(id)
const button=document.querySelector('section button'),status=el('status')
const token=sessionStorage.getItem('seat')||''
export const socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/?resume='+encodeURIComponent(token))
export let id,start,origin
let ready=false,end=0
function timer(){
 if(!end)return
 const seconds=Math.max(0,Math.ceil((end-performance.now())/1000))
 const label=seconds?'До старта · '+seconds+' с':'Подготовка карты…'
 if(status.textContent!==label)status.textContent=label
}
const clock=setInterval(timer,100)
button.onclick=()=>{
 if(socket.readyState!==1)return
 button.disabled=true
 socket.send(JSON.stringify({ready:!ready}))
}
socket.onmessage=async e=>{
 const msg=JSON.parse(e.data)
 if(msg.id){id=msg.id;sessionStorage.setItem('seat',msg.token);return}
 if(msg.start){
  start=msg;origin=msg.serverTime-performance.now()
  clearInterval(clock);button.disabled=true;status.textContent='Создаём карту…'
  configure(msg.ids)
  try{await import('./game.mjs')}
  catch(error){console.error(error);socket.close(4010,'Load error')}
  return
 }
 if(!msg.roster)return
 const rows=msg.roster
 el('count').textContent=rows.length+' / 10'
 el('roster').replaceChildren(...rows.map(p=>{
  const row=document.createElement('div'),b=document.createElement('b')
  row.textContent='Игрок '+p.id+(p.id===id?' · Вы':'')
  b.textContent=p.ready?'✓ Готов':'Ожидает';b.className=p.ready?'yes':''
  row.append(b);return row
 }))
 ready=rows.find(p=>p.id===id).ready
 button.disabled=false;button.textContent=ready?'Отменить готовность':'Готов'
 button.setAttribute('aria-pressed',String(ready))
 end=msg.deadline?performance.now()+msg.deadline-msg.serverTime:0
 status.textContent='Готовы '+rows.filter(p=>p.ready).length+' из '+rows.length+' · Старт через 30 с после готовности всех'
 timer()
}
socket.onclose=e=>{
 if(e.code===4011){sessionStorage.removeItem('seat');location.reload();return}
 clearInterval(clock)
 status.textContent=({4001:'Лобби заполнено',4002:'Матч уже идёт. Дождитесь окончания партии.',4010:'Ошибка загрузки карты'})[e.code]||'Связь прервана'
 button.disabled=false;button.textContent='Подключиться снова';button.onclick=()=>location.reload()
}
