
tour.onclose=()=>film.pause();
const groups=[[2019,2021,"Sub-8 · Segunda e quarta, 17h às 18h · Campo 1"],[2015,2018,"Sub-12 · Segunda e quarta, 17h às 18h · Campo 2"],[2014,2015,"Sub-13 · Terça e quinta, 17h às 18h · Campo 1"],[2012,2013,"Sub-15 · Terça e quinta, 17h às 18h · Campo 2"],[2022,2022,"Sub-5 · Terça, 18h às 19h · Campo 1"],[2020,2021,"Sub-7 · Terça, 18h às 19h · Campo 2"],[2018,2019,"Sub-9 · Quarta, 18h às 19h · Campo 1"],[2016,2017,"Sub-11 · Quarta, 18h às 19h · Campo 2"],[2014,2015,"Sub-13 · Quinta, 18h às 19h · Campo 1"],[2015,2016,"Sub-12 · Sábado, 8h às 9h · Campo 1"],[2013,2014,"Sub-14 · Sábado, 8h às 9h · Campo 2"],[2019,2021,"Sub-8 · Sábado, 9h às 10h · Campo 1"],[2017,2018,"Sub-10 · Sábado, 9h às 10h · Campo 2"]];
for(let n=2012;n<=2022;n++)year.add(new Option(n,n));
year.onchange=()=>{let y=+year.value;result.replaceChildren();for(let [a,b,c] of groups)if(y>=a&&y<=b){let line=document.createElement('div');line.textContent=c;result.append(line)}ask.href='https://wa.me/5514996695565?text='+encodeURIComponent('Olá! Gostaria de consultar vagas na Escolinha em 2027'+(y?' para nascidos em '+y:'')+'.')};
for(const a of document.links)if(a.origin!==location.origin&&a.href.startsWith('https:')){a.target='_blank';a.rel='noopener'}

document.querySelector('[href="#grade"]').onclick=()=>document.querySelector('#grade').hidden=false;
for(const [a,b,c] of groups){let el=document.createElement('div');el.textContent=c+' · '+a+(b===a?'':' a '+b);document.getElementById('all').append(el)}
let pics=[...document.querySelectorAll('.album img')],index=0;
pics.forEach((img,i)=>{if(img.dataset.from)img.src=document.getElementById(img.dataset.from).src;img.parentNode.onclick=()=>{index=i;slide(0);zoom.showModal()}});
function slide(n){index=(index+n+pics.length)%pics.length;big.src=pics[index].src;big.alt=caption.textContent=pics[index].alt;num.textContent=(index+1)+' / '+pics.length}
zoom.onkeydown=e=>{if(e.key==='ArrowLeft')slide(-1);if(e.key==='ArrowRight')slide(1)};
let touch;big.ontouchstart=e=>touch=e.touches[0].clientX;big.ontouchend=e=>{let dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)>45)slide(dx<0?1:-1)}

const el=id=>document.getElementById(id),nav=document.querySelector('nav');
document.querySelectorAll('[data-copy]').forEach(img=>img.src=el(img.dataset.copy).src)
el('menu').onclick=()=>el('menu').setAttribute('aria-expanded',nav.classList.toggle('open'))
function route(){
const key=location.hash.slice(1)||document.body.dataset.page,target=el(key==='escolinha'?'escola':key),page=target?.closest('article')?.dataset.page||(['locacao','clube','escola','festas','replays'].includes(key)?key:key==='local'?document.querySelector('article:not([hidden])')?.dataset.page||'principal':'principal');
document.querySelectorAll('article').forEach(a=>a.hidden=a.dataset.page!==page);
nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.dataset.tab===page))
nav.classList.remove('open');el('menu').setAttribute('aria-expanded','false')
if(key==='grade')el('grade').hidden=false;
if(target&&key!==page)target.scrollIntoView({behavior:'instant'});else window.scrollTo({top:0,behavior:'instant'})
}
window.onhashchange=route;document.addEventListener('click',e=>{let a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash)route()});route()
el('park').onchange=()=>{let yes=el('park').checked;el('total').textContent=yes?'R$ 750':'R$ 650';el('partyAsk').href='https://wa.me/5514996695565?text='+encodeURIComponent('Olá! Gostaria de consultar datas para um aniversário '+(yes?'com':'sem')+' parquinho no Clube da Bola.')};el('park').onchange()
document.querySelectorAll('.copycode').forEach(b=>b.onclick=async()=>{let c=b.previousElementSibling;try{await navigator.clipboard.writeText(c.textContent);el('statusCopy').textContent='Código '+c.textContent+' copiado. Cole no Replay Sports.'}catch{let r=document.createRange();r.selectNodeContents(c);getSelection().removeAllRanges();getSelection().addRange(r);el('statusCopy').textContent='Código selecionado. Copie ou digite '+c.textContent+' no Replay Sports.'}})

let offset=0,pending,clock;
const board=el('schedule'),stamp=el('fresh'),zona={timeZone:'America/Sao_Paulo'};
function active(){return !document.hidden&&!document.querySelector('[data-page="principal"]').hidden}
async function refresh(){
clearTimeout(clock);pending?.abort();if(!active())return;
const ctrl=pending=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
el('sync').disabled=true;stamp.className='';stamp.textContent='Consultando a agenda…';
try{
const today=new Date().toLocaleDateString('sv-SE',zona)
const selected=new Date(Date.parse(today)+offset*86400000).toISOString().slice(0,10)
const r=await fetch('/api/reservations?day='+selected,{signal:ctrl.signal,cache:'no-store'});if(!r.ok)throw Error();
const d=await r.json();if(ctrl!==pending)return;
board.replaceChildren();
const now=new Date(),time=now.toLocaleTimeString('en-GB',{...zona,hour:'2-digit',minute:'2-digit'});
if(!d.enabled||!d.publicCheckout||d.day!==selected)board.textContent='Agenda online indisponível no momento.';
else for(const court of ['Quadra 1','Quadra 2']){
const row=document.createElement('div');row.className='court';const name=document.createElement('b');name.textContent=court;row.append(name);
const slots=d.slots.filter(x=>x.court===court&&x.available===true&&(d.day>d.today||x.start>time)).sort((a,b)=>a.start.localeCompare(b.start));
for(const x of slots){const tile=document.createElement('a'),price=document.createElement('small');tile.className='pick';tile.href='/agendar?'+new URLSearchParams({day:d.day,court,start:x.start});tile.setAttribute('aria-label',court+' às '+x.start+' em '+d.day.split('-').reverse().join('/'));tile.textContent=x.start;price.textContent=(x.price/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:0});tile.append(price);row.append(tile)}
if(!slots.length)row.append('Sem horários livres');board.append(row)}
stamp.textContent=d.day.slice(5).split('-').reverse().join('/')+' · Atualizado às '+now.toLocaleTimeString('pt-BR',zona)+' · A cada 30 s';stamp.className='ok';
}catch{if(ctrl===pending){board.textContent='Não foi possível consultar os horários. Confira na agenda oficial.';stamp.textContent='Sem conexão com a agenda';}}
finally{clearTimeout(timer);if(ctrl===pending){el('sync').disabled=false;if(active())clock=setTimeout(refresh,30000)}}
}
for(const [n,id] of ['todayBtn','nextBtn'].entries())el(id).onclick=()=>{offset=n;board.replaceChildren();el('todayBtn').setAttribute('aria-pressed',n===0);el('nextBtn').setAttribute('aria-pressed',n===1);refresh()};
el('sync').onclick=refresh;document.addEventListener('visibilitychange',refresh);window.addEventListener('hashchange',refresh);refresh()
