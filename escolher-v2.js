(()=>{
const q=new URLSearchParams(location.search),day=q.get('day'),court=q.get('court'),start=q.get('start')
if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!['Quadra 1','Quadra 2'].includes(court)||!/^\d{2}:\d{2}$/.test(start))return;const clean=()=>history.replaceState(history.state,'','/agendar')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const tip=document.createElement('div')
tip.style='position:fixed;bottom:0;left:0;right:0;background:#15161b;color:white;font:600 14px Arial;padding:12px;text-align:center;z-index:2147483647'
document.body.append(tip)
function message(s){tip.textContent=s+'  ·  ';const a=document.createElement('a');a.href='/';a.style='color:#ff8589';a.textContent='Voltar ao Clube';tip.append(a);setTimeout(()=>tip.remove(),7000)}
message('Conferindo '+court+' às '+start)
async function open(){
const $=s=>document.querySelector(s)
const until=async f=>{for(let i=0;i<200;i++){if(f())return;await wait(125)}throw Error()}
const date=()=>$('input[aria-label="Data do jogo"]')
const target=()=>[...document.querySelectorAll('.rb-courts button')].find(b=>b.querySelector('b')?.textContent===court)
await until(()=>date()&&target()&&!document.body.textContent.includes('Carregando agenda segura'))
if(day!==date().value){
const diff=(Date.parse(day)-Date.parse(date().value))/86400000
if(diff!==1)throw Error()
document.querySelectorAll('.rb-days button')[1].click()
await until(()=>date().value===day)
}
if(target().getAttribute('aria-pressed')!=='true')target().click()
await until(()=>target()?.getAttribute('aria-pressed')==='true'&&date()?.value===day)
const r=await fetch('/api/reservations?day='+day,{cache:'no-store'})
if(!r.ok)throw Error()
const d=await r.json()
if(!d.enabled||d.day!==day||!d.slots.some(x=>x.available&&x.start===start&&x.court===court)){message('Horário indisponível. Escolha outro.');return}
const slot=()=>[...document.querySelectorAll('.rb-slots button:not(:disabled)')].find(b=>b.innerText.trim().startsWith(start))
await until(()=>slot()&&date().value===day&&target()?.getAttribute('aria-pressed')==='true')
slot().click()
await until(()=>$('.rb-modal'))
clean();tip.remove()
}
open().catch(()=>message('Não foi possível validar o horário. Consulte a agenda novamente.'))
})()

