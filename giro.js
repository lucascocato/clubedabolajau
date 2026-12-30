(async()=>{
 const get=id=>document.getElementById(id),list=get('gi-list'),all=get('gi-all'),dots=get('gi-nav'),modal=get('gi-dialog'),detail=get('gi-detail');let visible=[];const origin='https://clube-da-bola-gestao.netlify.app';
 const fmt=d=>d.slice(0,10).split('-').reverse().join('/');
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
 const pic=n=>{const im=make('img');im.src=n.image.startsWith('/')?origin+n.image:n.image;im.alt=n.title;return im}
 function offer(n){
 const box=make('div'),h=make('h3','','Reserve aqui'),status=make('p'),items=make('div'),next=make('button','gi-next','Próximas datas →');
 h.id='gi-title';status.setAttribute('role','status');
 box.append(h,make('b','','21h às 22h · R$ 80'),status,items,next);
 detail.replaceChildren(pic(n),box);modal.showModal();modal.scrollTop=0;
 let offset=0;
 async function show(){
 next.disabled=true;items.replaceChildren();status.textContent='Consultando a agenda…';
 const now=new Date().toLocaleString('sv-SE',{timeZone:'America/Sao_Paulo'}),days=[];
 for(let i=0;days.length<offset+3;i++){
 const d=new Date(Date.parse(now.slice(0,10)+'T12:00Z')+i*86400000);
 if([3,4,5].includes(d.getUTCDay())&&(i||now.slice(11,16)<'21:00'))days.push(d.toISOString().slice(0,10))
 }
 const dates=days.slice(offset,offset+3);
 const results=await Promise.allSettled(dates.map(async day=>{
 const r=await fetch('/api/reservations?day='+day,{cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error();
 const data=await r.json();
 if(data.day!==day||!data.enabled||!data.publicCheckout)throw Error();
 return data.slots.filter(s=>s.available===true&&s.start==='21:00'&&s.end==='22:00'&&s.price===8000)
 }));
 results.forEach((result,i)=>{
 if(result.status!=='fulfilled')return;
 const day=dates[i],label=['','','','Qua','Qui','Sex'][new Date(day+'T12:00Z').getUTCDay()];
 for(const s of result.value){
 const a=make('a','gi-cta',label+', '+fmt(day).slice(0,5)+' · '+s.court+' · 21h ↗');
 a.href='/agendar?'+new URLSearchParams({day,court:s.court,start:s.start});items.append(a)
 }
 });
 const failed=results.some(x=>x.status==='rejected');
 status.textContent=(items.childElementCount?'Escolha uma vaga':failed?'Consulta incompleta':'Sem vagas')+' · '+fmt(dates[0]).slice(0,5)+' a '+fmt(dates[2]).slice(0,5);
 next.disabled=false;next.textContent=failed?'Atualizar disponibilidade':offset>=9?'Voltar às primeiras datas':'Próximas datas →';
 next.onclick=()=>{if(!failed)offset=(offset+3)%12;show()}
 }
 show()
 }
 function read(n){
  const box=make('div'),h=make('h3','',n.title);h.id='gi-title';
  box.append(make('div','gi-kicker',n.category),h,make('p','',n.summary),make('p','',n.body));
  if(n.event)box.append(make('b','',(n.id==='super'?'Início previsto em ':'')+fmt(n.event)),make('p','','Clube da Bola · Av. Dudu Ferraz, 1200, Jardim Novo Horizonte, Jaú – SP'));
  function link(title,url,primary){const a=make('a',primary?'gi-cta':'',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener';box.append(a)}
  if(n.category==='Escolinha')link('Encontrar minha turma','/escolinha.html#turmas',true);
  if(n.phone)link('Inscrições pelo WhatsApp','https://wa.me/55'+n.phone,true);
  if(n.event)link('Como chegar','https://www.google.com/maps/dir/?api=1&destination=Av.+Dudu+Ferraz+1200+Jau+SP');
  detail.replaceChildren(pic(n),box);modal.showModal();modal.scrollTop=0
 }
 let expanded=false,previous='';
 function render(force=false){

 const signature=JSON.stringify(visible);if(!force&&previous===signature)return;previous=signature;
 document.querySelector('.go-giro').hidden=get('giro').hidden=!visible.length;all.textContent=expanded?'Voltar aos destaques ↑':'Ver todas as notícias →';all.setAttribute('aria-expanded',expanded);
 list.classList.toggle('expanded',expanded);list.replaceChildren();dots.replaceChildren();
 for(const [i,n] of (expanded?visible:visible.slice(0,3)).entries()){
 const card=make('button','gi-card'),cover=make('span','gi-cover'),im=pic(n),copy=make('span','gi-text'),meta=make('span','gi-meta'),more=make('span','gi-more','Ler mais');
 im.alt='';im.style.objectPosition=n.image==='/banda.png'?'50% 0%':n.image==='/copa.png'?'50% 19%':'50% 46%';cover.append(im);
 if(n.event){const date=make('span','gi-date',n.event.slice(-2));date.append(make('small','',['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'][Number(n.event.slice(5,7))-1]));cover.append(date)}
 meta.append(make('b','',n.category),make('span','','·  '+fmt(n.start)));more.append(make('i','','↗'));
 copy.append(meta,make('strong','',n.title),make('span','gi-sub',n.summary),more);card.append(cover,copy);if(n.id==='db2ea1e4-738d-4e65-9965-ba21fc41cddb'){
 card.classList.add('gi-promo');im.alt=n.title+'. '+n.summary;
 card.replaceChildren(cover,make('span','gi-book','Reserve aqui'));card.onclick=()=>offer(n)
 }else card.onclick=()=>read(n);list.append(card);
 const dot=make('button');dot.setAttribute('aria-label','Mostrar '+n.title);dot.setAttribute('aria-pressed',i===0);dot.onclick=()=>list.scrollTo({left:card.offsetLeft-list.firstChild.offsetLeft,behavior:'smooth'});dots.append(dot)
 }
 if(expanded){const filters=get('gi-filters');filters.replaceChildren();for(const cat of ['Todas',...new Set(visible.map(n=>n.category))]){const b=make('button','',cat);b.setAttribute('aria-pressed',cat==='Todas');b.onclick=()=>{Array.from(list.children).forEach((c,i)=>c.style.display=cat==='Todas'||visible[i].category===cat?'':'none');for(const btn of filters.children)btn.setAttribute('aria-pressed',btn===b)};filters.append(b)}}else get('gi-filters').replaceChildren()
 }
 list.onscroll=()=>{Array.from(dots.children).forEach((b,i)=>b.setAttribute('aria-pressed',Math.round(list.scrollLeft/(list.firstChild.offsetWidth+14))===i))};
 all.onclick=()=>{expanded=!expanded;render(true);get('giro').scrollIntoView()};
 get('gi-close').onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()};
 let busy=false;
 async function refresh(){
 if(busy||document.hidden)return;
 busy=true;
 try{const r=await fetch(origin+'/api/giro',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error();visible=await r.json();render()}
 catch{if(!previous){get('giro').hidden=true;document.querySelector('.go-giro').hidden=true}}
 finally{busy=false}}
 window.addEventListener('focus',refresh);setInterval(refresh,60000);refresh()
})()