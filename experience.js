(()=>{
const q=s=>document.querySelector(s),list=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=false;
try{paused=localStorage.getItem('quiet')==='yes'}catch{}
const still=()=>paused||reduced.matches;
function motion(){
 document.body.classList.toggle('paused',paused);
 q('.motion').textContent=paused?'Play motion':'Pause motion';
 q('.motion').hidden=reduced.matches;
}
motion();reduced.addEventListener('change',motion);
q('.motion').onclick=()=>{paused=!paused;motion();try{localStorage.setItem('quiet',paused?'yes':'no')}catch{}};
function tween(el,frames,ms=400){if(el&&!still())el.animate(frames,{duration:ms,easing:'cubic-bezier(.18,.8,.27,1)'})}
function rise(el){tween(el,[{transform:'translateY(12px)',opacity:.35},{transform:'none',opacity:1}])}
function scroll(){document.body.style.setProperty('--scroll',scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))}
scroll();addEventListener('scroll',scroll,{passive:true});
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){if(!still())e.target.classList.add('revealed');observer.unobserve(e.target)}}));
 list('.spot>div,.grid article,.project,details').forEach(e=>observer.observe(e))
}
if(q('#surface')){
 const sun=q('#sky').parentElement.parentElement.querySelector('circle');
 const svg=q('#surface').closest('svg');
 const shade=()=>{
 const v=Number(q('#sun').value)/100;
 svg.style.filter='brightness('+(.62+.42*v)+') saturate('+(.85+.2*v)+')';
 sun.setAttribute('cy',210-v*130);
 q('#sky stop').setAttribute('stop-color','hsl('+(230-v*25)+' 32% '+(25+v*35)+'%)');
 q('#sky stop:last-child').setAttribute('stop-color','hsl('+(14+v*27)+' 89% '+(63+v*24)+'%)');
 svg.querySelectorAll('path[fill="#263b44"]').forEach(x=>x.style.fill=v<.38?'#ffd685':'#263b44')
 };
 if(q('#sun')){
 q('#sun').oninput=shade;shade();
 list('#tones button').forEach((b,i)=>b.style.setProperty('--swatch',colors[i]));
 list('#tones button,#materials button').forEach(b=>b.addEventListener('click',()=>{rise(q('#quote'));tween(q('#grain'),[{opacity:0},{opacity:1}])}))
 }
}
function flourish(el){
 if(still())return;
 const rect=el.getBoundingClientRect();
 for(let i=0;i<6;i++){
 const star=document.createElement('i');star.className='spark';star.textContent='✦';star.setAttribute('aria-hidden','true');
 star.style.left=rect.left+rect.width/2+'px';star.style.top=rect.top+'px';document.body.append(star);
 star.animate([{transform:'scale(.4)'},{transform:'translate('+(i*18-45)+'px,'+(-25-Math.random()*55)+'px) rotate(100deg)',opacity:0}],{duration:650}).onfinish=()=>star.remove()
 }
}
if(q('#tasks')){
 const update=()=>q('.clean .stage article').style.setProperty('--done',state.tasks.length/12);
 q('#tasks').addEventListener('change',e=>{update();if(e.target.checked)flourish(e.target)});
 list('#rooms button,#all,#clear').forEach(b=>b.addEventListener('click',()=>{update();rise(q('#tasks'));if(b.id==='all')flourish(b)}));update()
}
function leaf(v,i){
 const petals=Array.from({length:7},(_,j)=>'<ellipse cx="30" cy="15" rx="7" ry="12" fill="'+(i%2?'#fa9967':'#ffe3af')+'" transform="rotate('+j*360/7+' 30 30)"/>').join('');
 const glyphs=[
 '<path d="M5 14L30 7 50 16 53 39 34 53 8 44Z" fill="#cebfa2" stroke="#fbefd6" stroke-width="3"/>',
 '<rect width="60" height="60" fill="#afc982"/><path d="M30 52Q4 44 8 18Q31 22 30 52M30 52Q26 16 54 9Q58 43 30 52" fill="#4b823f"/><path d="M30 52L45 24M30 52L16 30" stroke="#c6de7b" stroke-width="2"/>',
 '<rect width="60" height="60" fill="#89a75e"/>'+petals+'<circle cx="30" cy="30" r="10" fill="#a25723"/><circle cx="28" cy="27" r="6" fill="#ffe178"/>',
 '<rect width="60" height="60" fill="#85a360"/><circle cx="32" cy="34" r="26" fill="#1d4938"/><circle cx="26" cy="25" r="23" fill="#37694c"/><circle cx="21" cy="19" r="14" fill="#52895b"/><path d="M30 54V19M30 35L43 23M30 42L15 30" fill="none" stroke="#d5df93" stroke-width="2"/>'
 ];return '<svg aria-hidden="true" viewBox="0 0 60 60">'+glyphs[v]+'</svg>'
}
function botanical(){
 list('.plot .tile').forEach((b,i)=>{const old=b.dataset.was;b.innerHTML=leaf(+b.dataset.v,i);if(old!==undefined&&old!==b.dataset.v)tween(b.firstChild,[{transform:'scale(.25) rotate(-35deg)'},{transform:'scale(1.08)'},{transform:'none'}],480);b.dataset.was=b.dataset.v})
}
if(q('#plot')){
 const original=render;render=()=>{original();botanical()};
}
if(q('.preview')&&q('#share')){
 const map=document.createElement('div');map.className='plot';map.setAttribute('aria-label','Garden layout');
 state.plot.forEach(v=>{const tile=document.createElement('span');tile.className='tile';tile.dataset.v=v;map.append(tile)});q('.preview').append(map)
}
botanical();
if(q('.preview #surface')){
 q('#surface').setAttribute('fill',['#394451','#b85834','#315f7d'][state.tint]);
 q('#grain').setAttribute('fill','url(#m'+q('#service').selectedIndex+')')
}
if(q('#plan')){
 q('#form').addEventListener('input',()=>{rise(q('#total'));if(q('.preview #grain'))q('#grain').setAttribute('fill','url(#m'+q('#service').selectedIndex+')')})
}
if(q('#receipt')){
 const finish=()=>{
 const receipt=q('#receipt'),lines=receipt.innerText.split('\n'),last=lines.find(x=>x.startsWith('Estimate: '));
 if(last){const amount=document.createElement('strong');amount.textContent=last;receipt.textContent=lines.filter(x=>x!==last).join('\n');receipt.prepend(amount)}
 };
 finish();list('#days button,#unset').forEach(b=>b.addEventListener('click',()=>{finish();rise(q('#receipt'))}));
 q('#save').addEventListener('click',()=>{q('#status').textContent='Plan prepared for download.'});
 q('#resetPlan').onclick=()=>q('dialog').showModal();
 q('#confirmReset').onclick=()=>{try{sessionStorage.removeItem(key)}catch{}location.replace(location.pathname.replace('-review',''))};
}
if(q('#form'))addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})();
