const DISHES=[
 {id:'jollof',name:'Jollof & grilled chicken',desc:'Smoky party jollof, quarter chicken, peppers.',price:6500,img:'jollof',w:52},
 {id:'stew',name:'Red stew & efo riro',desc:'Assorted meat in pepper stew, spinach on the side.',price:5000,img:'stew',w:46},
 {id:'rice',name:'Fried rice with beef',desc:'Mixed veg, liver, boiled egg.',price:5500,img:'jollofegg',w:50},
 {id:'dodo',name:'Dodo',desc:'Ripe plantain, fried to order.',price:2000,img:'dodo',w:34},
 {id:'suya',name:'Suya sticks',desc:'Three sticks of spiced beef from Mallam Sani.',price:3500,img:'suya',w:26},
 {id:'semo',name:'Semo',desc:'Soft swallow, made to go with the stew.',price:1500,img:'semo',w:26},
 {id:'puff',name:'Puff-puff (6)',desc:'Light, sweet, still warm.',price:1500,img:'puff',w:30},
 {id:'akara',name:'Akara & pap',desc:'Bean fritters, custard pap, a slice of bread.',price:2500,img:'akara',w:42},
 {id:'zobo',name:'Zobo',desc:'Hibiscus, ginger and pineapple. Served cold.',price:1200,img:'zobo',drink:true}
];
const SLOTS=[[40,42],[66,40],[60,67],[35,67],[52,24],[75,58],[27,52]];
const plateCount=()=>[...order.keys()].filter(k=>!DISHES.find(d=>d.id===k).drink).length;
const scale=()=>{const n=plateCount();return n<=3?1:n<=5?.84:.72};
const DELIVERY=800;
const fmt=n=>'₦'+n.toLocaleString('en-NG');
const $=s=>document.querySelector(s);
const order=new Map();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const list=$('#dishes');
list.innerHTML=DISHES.map(d=>`<li class="dish" data-id="${d.id}">
 <span class="in" aria-hidden="true"></span>
 <div class="pic"><img src="/img/${d.img}.webp" alt="${d.name}" loading="lazy"></div>
 <h3>${d.name}</h3><p>${d.desc}</p>
 <div class="row"><span class="price">${fmt(d.price)}</span><button class="add" type="button" aria-label="Add ${d.name} to plate">Add</button></div></li>`).join('');

function place(plate,d,slot,qty,animate){
  let el=plate.querySelector(`[data-id="${d.id}"]`);
  if(!el){
    el=document.createElement('img');el.src=`/img/${d.img}.webp`;el.alt=d.name;el.className='food';el.dataset.id=d.id;
    el.style.left=slot[0]+'%';el.style.top=slot[1]+'%';plate.appendChild(el);
  }
  el.style.width=d.w*(plate.id==='plate'?scale():1)+'%';
  if(animate&&!reduce){el.classList.remove('land');void el.offsetWidth;el.classList.add('land')}
  let q=plate.querySelector(`.qty[data-for="${d.id}"]`);
  if(qty>1){if(!q){q=document.createElement('span');q.className='qty';q.dataset.for=d.id;plate.appendChild(q)}
    q.textContent='×'+qty;q.style.left=(slot[0]+d.w*(plate.id==='plate'?scale():1)/2-6)+'%';q.style.top=(slot[1]-8)+'%'}
  else if(q)q.remove();
  return el;
}
function fly(fromImg,toEl,done){
  if(reduce||!fromImg||!toEl){done();return}
  const a=fromImg.getBoundingClientRect(),b=toEl.getBoundingClientRect();
  const f=fromImg.cloneNode();f.className='flyer';Object.assign(f.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
  document.body.appendChild(f);
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2),s=Math.max(.25,Math.min(1.4,b.width/a.width));
  f.animate([{transform:'translate(0,0) scale(1) rotate(0)'},{transform:`translate(${dx*.5}px,${dy*.5-120}px) scale(${(1+s)/2}) rotate(-12deg)`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(${s}) rotate(0)`}],{duration:700,easing:'cubic-bezier(.45,0,.3,1)'}).onfinish=()=>{f.remove();done()};
}
const plate=$('#plate'),cup=$('#cup'),tray=$('#tray');
function slotFor(id){const ids=[...order.keys()].filter(k=>!DISHES.find(d=>d.id===k).drink);return SLOTS[ids.indexOf(id)]}
function add(id,btn){
  const d=DISHES.find(x=>x.id===id);const plates=[...order.keys()].filter(k=>!DISHES.find(x=>x.id===k).drink);
  if(!d.drink&&!order.has(id)&&plates.length>=SLOTS.length){toast('That plate is full. Order it, then start another.');return}
  order.set(id,(order.get(id)||0)+1);
  const src=btn.closest('.dish').querySelector('.pic img');
  const mobile=matchMedia('(max-width:820px)').matches&&!tray.classList.contains('open');
  let target;
  if(d.drink){cup.innerHTML=`<img src="/img/${d.img}.webp" alt="${d.name}">`;target=mobile?$('.mini-plate'):cup}
  else{target=place(plate,d,slotFor(id),order.get(id),false);target.style.opacity=0;if(mobile)target=$('.mini-plate')}
  render();
  if(mobile)target=$('.mini-plate');
  fly(src,target,()=>{ if(!d.drink){const el=place(plate,d,slotFor(id),order.get(id),true);el.style.opacity=1;relayout()} render();
    if(mobile&&!reduce)$('.mini-plate').animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:350}) });
  render();
}
function remove(id){
  const d=DISHES.find(x=>x.id===id);const n=(order.get(id)||0)-1;
  if(n>0){order.set(id,n);place(plate,d,slotFor(id),n,true)}
  else{const el=plate.querySelector(`[data-id="${id}"]`);order.delete(id);
    if(d.drink)cup.innerHTML='';
    if(el){el.classList.add('out');setTimeout(()=>{el.remove();plate.querySelector(`.qty[data-for="${id}"]`)?.remove();relayout()},340)}}
  render();
}
function relayout(){for(const [id,q] of order){const d=DISHES.find(x=>x.id===id);if(d.drink)continue;const s=slotFor(id),el=plate.querySelector(`[data-id="${id}"]`);if(el){el.style.left=s[0]+'%';el.style.top=s[1]+'%'}place(plate,d,s,q,false)}}
plate.addEventListener('click',e=>{const f=e.target.closest('.food');if(f)remove(f.dataset.id)});
cup.addEventListener('click',()=>order.has('zobo')&&remove('zobo'));
list.addEventListener('click',e=>{const b=e.target.closest('.add');if(b)add(b.closest('.dish').dataset.id,b)});
function render(){
  let sub=0,count=0;const lines=[];
  for(const [id,q] of order){const d=DISHES.find(x=>x.id===id);sub+=d.price*q;count+=q;lines.push(`<li><span>${q} × ${d.name}</span><span>${fmt(d.price*q)}</span></li>`)}
  $('#receipt').innerHTML=lines.join('')+(count?`<li><span>Delivery to Yaba</span><span>${fmt(DELIVERY)}</span></li>`:'');
  const total=count?sub+DELIVERY:0;
  $('#total').textContent=fmt(total);$('#miniTotal').textContent=fmt(total);
  $('#countLabel').textContent=count?`${count} item${count>1?'s':''} on your plate`:'Your plate is empty';
  plate.querySelector('.empty').style.opacity=[...order.keys()].some(k=>k!=='zobo')?0:1;
  document.querySelectorAll('.dish').forEach(li=>{const q=order.get(li.dataset.id);const s=li.querySelector('.in');s.textContent=q?`${q} on plate`:'';s.classList.toggle('on',!!q)});
  tray.classList.toggle('has',count>0);
  $('.mini-plate').innerHTML=[...order.keys()].slice(0,4).map((id,i)=>`<img src="/img/${DISHES.find(d=>d.id===id).img}.webp" alt="" style="left:${[6,40,6,40][i]}%;top:${[10,10,40,40][i]}%">`).join('');
  const send=$('#send');send.classList.toggle('disabled',!count);
  const msg='Hello Ofada House, I would like:\n'+[...order].map(([id,q])=>`${q} x ${DISHES.find(d=>d.id===id).name}`).join('\n')+`\nTotal: ${fmt(total)}`;
  send.href=count?'https://wa.me/?text='+encodeURIComponent(msg):'#';
}
$('#trayToggle').addEventListener('click',()=>{const o=tray.classList.toggle('open');$('#trayToggle').setAttribute('aria-expanded',o)});
let tt;function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),2600)}

const demo=$('#demoPlate');
const DEMO=[['jollof',[40,44]],['dodo',[68,40]],['suya',[60,70]]];
function runDemo(){demo.innerHTML='';DEMO.forEach(([id,s],i)=>setTimeout(()=>{const d=DISHES.find(x=>x.id===id);const el=place(demo,d,s,1,false);
  if(!reduce)el.animate([{transform:'translate(-50%,-160%) scale(1.15)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:650,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'both'})},reduce?0:500+i*550))}
runDemo();
render();
