(function(){'use strict';
const $=q=>document.querySelector(q),{S,R,red,deal,clone,legal,apply,won,key,cherche}=Sol;
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const NQ=800,LIBRE=DONNES.length-NQ;
const reg=Object.assign({tirer:1,tapis:'vert',dos:'bleu',chrono:1,parties:'gagnables'},lire('reglages',{}));
const st=Object.assign({jouees:0,gagnees:0,serie:0,meilleur:0,quotidien:{}},lire('stats',{}));
let p=null,occupe=false,plan=null,timer=0; // p = {s, passe:[], seed, quo, temps, fini, compte}
// ---------- dessin des cartes
const RG=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],NOMS=['As','2','3','4','5','6','7','8','9','10','Valet','Dame','Roi'],CN=['pique','cœur','trèfle','carreau'];
const PIC=['M16 2C9 9 3 13 3 19c0 4 3 6.500 6.300 6.500 2.200 0 4-1 5.200-2.700-.3 3-1.500 5.200-3.500 7.200h10c-2-2-3.200-4.200-3.500-7.200 1.200 1.700 3 2.700 5.200 2.700C26 25.500 29 23 29 19 29 13 23 9 16 2z','M16 29.500C8 22.500 2 17 2 10.500 2 6 5.400 3 9.200 3c2.900 0 5.400 1.600 6.800 4.300C17.400 4.600 19.900 3 22.800 3 26.600 3 30 6 30 10.500c0 6.500-6 12-14 19z','M16 2a6.500 6.500 0 0 0-5.300 10.300A6.500 6.500 0 1 0 14.500 22c-.2 3.200-1.500 6-3.500 8h10c-2-2-3.300-4.800-3.500-8a6.500 6.500 0 1 0 3.800-9.700A6.500 6.500 0 0 0 16 2z','M16 1.500 27.500 16 16 30.500 4.500 16z'];
const pip=(u,x,y,t)=>`<path transform="translate(${x} ${y}) scale(${t/32})" d="${PIC[u]}"/>`;
function face(c){const r=R(c),u=S(c),k=red(c)?'#cf1f2e':'#1c2430',t=RG[r];
 return `<svg viewBox="0 0 60 88" fill="${k}" aria-hidden="true"><text x="${r===9?2:4.500}" y="24.500" font-family="-apple-system,Helvetica,Arial,sans-serif" font-weight="700" font-size="27" ${r===9?'textLength="29" lengthAdjust="spacingAndGlyphs"':''}>${t}</text>${pip(u,36.500,5,19.500)}${r>9?`<svg x="3" y="27.500" width="54" height="60.500" viewBox="0 -1 104 116.500" preserveAspectRatio="xMidYMax slice">${FIGURE(r,u)}</svg>`:pip(u,11,38,38)+(r===0?`<path d="M8 33h44M8 83h44" stroke="${k}" stroke-width=".8" opacity=".35"/>`:'')}</svg>`}
// ---------- table
const T=$('#table'),el=[],pl={};let L=50,H=73,G=5,X0=0,Y0=10,Y1=100,pos=[];
for(let c=0;c<52;c++){const e=document.createElement('div');e.className='carte dos';e.dataset.c=c;e.setAttribute('aria-label',NOMS[R(c)]+' de '+CN[S(c)]);e.innerHTML=`<div class="int"><div class="rec">${face(c)}</div><div class="ver"><i></i></div></div>`;el.push(e);T.append(e)}
function place(id,html,cl){const e=document.createElement('div');e.className='place '+(cl||'');e.innerHTML=html;T.prepend(e);pl[id]=e}
for(let i=0;i<4;i++)place('f'+i,'A');for(let i=0;i<7;i++)place('t'+i,'','vide');
place('s','<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.200-5.100M19 3v4.500h-4.500"/></svg>');
const reste=document.createElement('div');reste.id='reste';T.append(reste);
const colx=i=>X0+i*(L+G);
function taille(){const w=T.clientWidth,h=T.clientHeight;G=w<500?4:9;L=Math.min((w-10-6*G)/7,h*.165/1.470,96);H=L*1.470;X0=(w-7*L-6*G)/2;Y0=w<500?12:16;Y1=Y0+H+(h>560?30:16);
 const q=document.documentElement.style;q.setProperty('--l',L+'px');q.setProperty('--h',H+'px');q.setProperty('--ray',L*.11+'px');
 const mets=(e,x,y)=>{e.style.cssText=`left:${x}px;top:${y}px;width:${L}px;height:${H}px`};
 for(let i=0;i<4;i++)mets(pl['f'+i],colx(i),Y0);for(let i=0;i<7;i++)mets(pl['t'+i],colx(i),Y1);mets(pl.s,colx(6),Y0);
 reste.style.cssText=`left:${colx(6)}px;top:${Y0+H-24}px;width:${L}px`;if(p)dessine(true)}
let zt=0;
function dessine(vite){const s=p.s,anc=pos;pos=Array(52);
 const met=(c,x,y,z,up,o)=>pos[c]={x,y,z,up,...o};
 s.s.forEach((c,i)=>met(c,colx(6),Y0,i,false,{o:'s'}));
 const vis=Math.min(3,s.w.length);s.w.forEach((c,i)=>{const r=s.w.length-1-i;met(c,colx(5)-Math.min(r,vis-1)*L*.4,Y0,i+1,true,{o:'w',haut:!r})});
 s.sl.forEach((u,k)=>{if(u>=0)for(let i=0;i<s.n[u];i++)met(u*13+i,colx(k),Y0,i+1,true,{o:'f',i:u,k,haut:i===s.n[u]-1})});
 const dispo=T.clientHeight-Y1-H-10;
 s.t.forEach((q,i)=>{const d=s.d[i],u=q.length-d-1;let a=H*.165,b=H*.40;const tot=d*a+Math.max(0,u)*b;if(tot>dispo){const f=dispo/tot;a*=f;b*=f}
  q.forEach((c,j)=>met(c,colx(i),Y1+Math.min(j,d)*a+Math.max(0,j-d)*b,j+1,j>=d,{o:'t',i,j,n:q.length-j}))});
 for(let c=0;c<52;c++){const e=el[c],n=pos[c],a=anc[c],bouge=!a||a.x!==n.x||a.y!==n.y||e.classList.contains('prise');
  if(vite){e.style.transition='none'}e.classList.remove('prise');if(e.classList.contains('dos')===n.up){e.classList.toggle('dos',!n.up);if(!vite){e.classList.remove('tourne');void e.offsetWidth;e.classList.add('tourne')}}e.classList.toggle('sous',n.o==='s'?n.z<p.s.s.length-1:n.o==='f'?!n.haut:n.o==='w'&&n.z<=p.s.w.length-3);e.style.transform=`translate3d(${n.x}px,${n.y}px,0)`;e.style.zIndex=bouge&&!vite?300+n.z:n.z}
 if(vite){T.offsetHeight;el.forEach(e=>e.style.transition='')}
 clearTimeout(zt);zt=setTimeout(()=>{for(let c=0;c<52;c++)if(!el[c].classList.contains('prise'))el[c].style.zIndex=pos[c].z},260);
 reste.innerHTML=s.s.length?`<span>${s.s.length}</span>`:'';
 $('#score').textContent=s.score;$('#coups').textContent=s.moves;$('#b-ann').disabled=!p.passe.length||p.fini;$('#b-ind').disabled=p.fini;chrono();
 $('#finir').hidden=p.fini||occupe||s.d.some(Boolean)||won(s)||(s.dr>1&&s.s.length+s.w.length>0)}
function chrono(){$('#temps').textContent=(p.temps/60|0)+':'+String(p.temps%60).padStart(2,'0')}
setInterval(()=>{if(p&&!p.fini&&p.compte&&!document.hidden&&$('#voile').hidden){p.temps++;chrono();if(p.temps%5===0)sauve()}},1000);
function sauve(){ecrire('partie',p)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&p)sauve()});
// ---------- jouer
function joue(m){if(p.fini||!legal(p.s,m))return false;p.passe.push(clone(p.s));if(p.passe.length>400)p.passe.shift();
 if(!p.compte){p.compte=true;st.jouees++;ecrire('stats',st)}
 apply(p.s,m);eteins();dessine();if(won(p.s))gagne();sauve();return true}
function annule(){if(!p.passe.length||p.fini||occupe)return;const m=p.s.moves;p.s=p.passe.pop();p.s.moves=m+1;eteins();dessine();sauve()}
function pioche(){if(p.s.s.length)joue({k:'draw'});else if(p.s.w.length)joue({k:'recycle'})}
function depuis(q){return q.o==='w'?{a:'w'}:q.o==='f'?{a:'f',i:q.i}:{a:'t',i:q.i,n:q.n}}
function auto(c){const q=pos[c],b=depuis(q);if(q.o!=='f'&&joue({...b,b:'f'}))return true;
 const js=[0,1,2,3,4,5,6].filter(j=>legal(p.s,{...b,b:'t',j}));if(q.o==='t'&&q.j===0&&!p.s.t.some((t,j)=>t.length&&js.includes(j)))return false;
 js.sort((x,y)=>(p.s.t[y].length>0)-(p.s.t[x].length>0)||p.s.d[y]-p.s.d[x]);return js.length?joue({...b,b:'t',j:js[0]}):false}
let g=null;
function prenable(c){const q=pos[c];if(!q||!q.up)return null;if(q.o==='t')return p.s.t[q.i].slice(q.j);return q.haut?[c]:null}
T.addEventListener('pointerdown',e=>{if(!p||p.fini||occupe||g)return;const b=T.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
 if(y<Y1-6&&x>=colx(6)-2){pioche();return}
 const n=e.target.closest('.carte');if(!n)return;let c=+n.dataset.c;if(pos[c].o==='w'&&!pos[c].haut)c=p.s.w[p.s.w.length-1];
 const l=prenable(c);if(!l)return;g={c,l,x,y,id:e.pointerId,dx:0,dy:0,tire:false};try{T.setPointerCapture(e.pointerId)}catch(_){}});
T.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const b=T.getBoundingClientRect();g.dx=e.clientX-b.left-g.x;g.dy=e.clientY-b.top-g.y;
 if(!g.tire&&Math.hypot(g.dx,g.dy)<8)return;if(!g.tire){g.tire=true;eteins();g.l.forEach((c,i)=>{el[c].classList.add('prise');el[c].style.zIndex=1000+i})}
 g.l.forEach(c=>el[c].style.transform=`translate3d(${pos[c].x+g.dx}px,${pos[c].y+g.dy}px,0)`)});
function lache(e){if(!g||e.pointerId!==g.id)return;const q=g;g=null;if(e.type==='pointercancel'){dessine();return}
 if(!q.tire){if(!auto(q.c)){q.l.forEach(c=>{el[c].classList.remove('non');void el[c].offsetWidth;el[c].classList.add('non');setTimeout(()=>el[c].classList.remove('non'),320)})}return}
 const x=pos[q.c].x+q.dx,y=pos[q.c].y+q.dy,b=depuis(pos[q.c]),o=[];
 for(let k=0;k<4;k++){const u=p.s.sl[k],m={...b,b:'f',slot:k};if((u===-1||u===S(q.c))&&legal(p.s,m))o.push([Math.hypot(x-colx(k),y-Y0),m])}
 for(let j=0;j<7;j++){const m={...b,b:'t',j};if(!legal(p.s,m))continue;const t=p.s.t[j],by=t.length?pos[t[t.length-1]].y:Y1;o.push([Math.hypot(x-colx(j),Math.max(0,Math.abs(y-by)-H*.6)),m])}
 o.sort((a,b)=>a[0]-b[0]);if(!(o.length&&o[0][0]<L*1.050&&joue(o[0][1])))dessine()}
T.addEventListener('pointerup',lache);T.addEventListener('pointercancel',lache);
// ---------- indice
function eteins(){document.querySelectorAll('.lueur').forEach(e=>e.classList.remove('lueur'));$('#message').classList.remove('vu')}
let mt=0;function dis(t){const m=$('#message');m.textContent=t;m.classList.add('vu');clearTimeout(mt);mt=setTimeout(()=>m.classList.remove('vu'),4200)}
function coup(){const k=key(p.s);let i=plan?plan.findIndex(x=>x.key===k):-1;if(i>=0)return plan[i].m;
 const r=cherche(p.s,1500);if(r.ok){plan=r.plan;return plan.length?plan[0].m:null}return r.proved?'bloque':'inconnu'}
// partie au hasard sans chemin gagnant : au moins un coup utile, s'il en reste
function utile(){const s=p.s,js=[0,1,2,3,4,5,6],l=[];js.forEach(i=>l.push({a:'t',i,n:1,b:'f'}));l.push({a:'w',b:'f'});
 js.filter(i=>s.d[i]>0).forEach(i=>js.forEach(j=>l.push({a:'t',i,n:s.t[i].length-s.d[i],b:'t',j})));js.forEach(j=>l.push({a:'w',b:'t',j}));
 const m=l.find(x=>legal(s,x));if(m)return m;const joua=c=>s.n[S(c)]===R(c)||s.t.some(t=>t.length?R(t[t.length-1])===R(c)+1&&red(t[t.length-1])!==red(c):R(c)===12);
 return s.s.concat(s.w).some(joua)?{k:s.s.length?'draw':'recycle'}:null}
function indice(){if(!p||p.fini||occupe)return;eteins();let m=coup(),doute=false;
 if(p.hasard&&typeof m==='string'){doute=true;m=utile();if(!m){dis('Je ne vois plus de coup utile. Cette partie n’était peut-être pas gagnable : touchez « Jouer » pour en changer.');return}}
 if(m==='bloque'){dis('On ne peut plus gagner d’ici. Touchez « Annuler » pour revenir en arrière.');return}
 if(m==='inconnu'){dis('Je ne trouve pas de chemin gagnant d’ici. Touchez « Annuler » quelques fois, puis « Indice ».');return}
 if(!m)return;if(m.k){(m.k==='draw'?el[p.s.s[p.s.s.length-1]]:pl.s).classList.add('lueur');dis(doute?'Pas de chemin gagnant trouvé, mais continuez avec la pioche.':m.k==='draw'?'Tournez une carte de la pioche.':'Touchez la pioche pour la recommencer.');return}
 if(doute)dis('Pas de chemin gagnant trouvé, mais ce coup est possible.');const s=p.s,l=m.a==='w'?[s.w[s.w.length-1]]:m.a==='f'?[m.i*13+s.n[m.i]-1]:s.t[m.i].slice(-m.n);l.forEach(c=>el[c].classList.add('lueur'));
 if(m.b==='f'){const k=s.sl.indexOf(S(l[0]));if(k<0)pl['f'+s.sl.indexOf(-1)].classList.add('lueur');else el[S(l[0])*13+s.n[S(l[0])]-1].classList.add('lueur')}
 else{const t=s.t[m.j];(t.length?el[t[t.length-1]]:pl['t'+m.j]).classList.add('lueur')}}
async function termine(){if(occupe)return;occupe=true;$('#finir').hidden=true;let garde=0;
 while(!won(p.s)&&garde++<400){let ok=false;for(const m of [{a:'w',b:'f'},...[0,1,2,3,4,5,6].map(i=>({a:'t',i,n:1,b:'f'}))])if(legal(p.s,m)){ok=joue(m);break}
  if(!ok&&!joue({k:p.s.s.length?'draw':'recycle'}))break;await new Promise(r=>setTimeout(r,ok?75:35))}occupe=false;dessine()}
// ---------- victoire
const jour=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function gagne(){p.fini=true;st.gagnees++;const rec=!st.meilleur||p.temps<st.meilleur;if(rec)st.meilleur=p.temps;if(p.quo)st.quotidien[p.quo]=1;ecrire('stats',st);dessine();sauve();
 setTimeout(fete,420);setTimeout(()=>feuille(`<h2>Bravo&nbsp;! 🎉</h2><p>Partie gagnée en <b>${duree(p.temps)}</b> et ${p.s.moves} coups.${rec&&st.gagnees>1?'<br>C’est votre meilleur temps&nbsp;!':''}</p>`,[['Nouvelle partie',()=>nouvelle(),1],['Fermer']]),3300)}
const duree=t=>t<60?t+' s':(t/60|0)+' min '+String(t%60).padStart(2,'0');
let anim=0;
function fete(){const cv=$('#fete'),r=Math.min(devicePixelRatio||1,2),W=innerWidth,HH=innerHeight,b=T.getBoundingClientRect(),x=cv.getContext('2d');cv.width=W*r;cv.height=HH*r;x.scale(r,r);cv.hidden=false;
 const co=['#ffd34d','#ff6b6b','#6bb7ff','#ffffff','#8be08b'],P=[];for(let i=0;i<150;i++)P.push({x:b.left+colx(i%4)+L/2,y:b.top+Y0+H/2,vx:(Math.random()-.3)*9,vy:-Math.random()*11-2,u:i%4,t:12+Math.random()*16,a:Math.random()*6,va:(Math.random()-.5)*.25,c:co[i%5],r:i/3.500});
 const ph=PIC.map(d=>new Path2D(d));let f=0;cancelAnimationFrame(anim);(function va(){x.clearRect(0,0,W,HH);f++;for(const q of P){if(f<q.r)continue;q.vy+=.28;q.x+=q.vx;q.y+=q.vy;q.a+=q.va;if(q.y>HH-20&&q.vy>0&&f<170)q.vy*=-.62;if(q.x<0||q.x>W)q.vx*=-1;x.save();x.translate(q.x,q.y);x.rotate(q.a);x.scale(q.t/32,q.t/32);x.translate(-16,-16);x.fillStyle=q.c;x.fill(ph[q.u]);x.restore()}
  if(f<330)anim=requestAnimationFrame(va);else cv.hidden=true})()}
// ---------- feuilles
function ferme(){$('#voile').hidden=true}
function feuille(h,bs){const f=$('#feuille');f.innerHTML=h;f.scrollTop=0;for(const [t,fn,pr] of bs){const b=document.createElement('button');b.textContent=t;if(pr)b.className='p';b.onclick=()=>{ferme();fn&&fn()};f.append(b)}$('#voile').hidden=false;f.scrollTop=0}
$('#voile').addEventListener('click',e=>{if(e.target.id==='voile')ferme()});
function lance(seed,quo,hasard){plan=null;occupe=false;cancelAnimationFrame(anim);$('#fete').hidden=true;const s=deal(seed,reg.tirer);p={s:deal(seed,reg.tirer),passe:[],seed,quo:quo||null,hasard:!!hasard,temps:0,fini:false,compte:false};
 p.s={t:[[],[],[],[],[],[],[]],d:[0,0,0,0,0,0,0],sl:[-1,-1,-1,-1],n:[0,0,0,0],s:s.s.concat(s.t.flat()),w:[],dr:s.dr,score:0,moves:0};occupe=true;dessine(true);$('#finir').hidden=true;p.s=s;eteins();
 requestAnimationFrame(()=>{el.forEach((e,c)=>{const q=s.t.findIndex(t=>t.includes(c));e.style.transitionDelay=q<0?'':(q+s.t[q].indexOf(c)*1.500)*32+'ms'});occupe=false;dessine();setTimeout(()=>el.forEach(e=>e.style.transitionDelay=''),420)});sauve()}
function nouvelle(){if(reg.parties==='hasard')return lance(1e6+Math.floor(Math.random()*2e9),null,true);let i=lire('suite',null);if(i===null)i=Math.random()*LIBRE|0;i=(i+1)%LIBRE;ecrire('suite',i);lance(DONNES[i])}
function jouer(){if(!p||p.fini||!p.compte)return nouvelle();feuille('<h2>Nouvelle partie&nbsp;?</h2>',[['Nouvelle partie',nouvelle,1],['Recommencer celle-ci',()=>lance(p.seed,p.quo,p.hasard)],['Continuer ma partie']])}
function quotidien(){const a=new Date(),y=a.getFullYear(),m=a.getMonth(),au=jour(a),dec=(new Date(y,m,1).getDay()+6)%7,nb=new Date(y,m+1,0).getDate();let c='LMMJVSD'.split('').map(x=>`<span>${x}</span>`).join('')+'<i></i>'.repeat(dec);
 for(let d=1;d<=nb;d++){const j=jour(new Date(y,m,d)),w=st.quotidien[j];c+=`<b class="${j===au?'auj ':''}${w?'g1 ':''}${j>au?'fut':''}">${w?'👑':d}</b>`}
 const fait=st.quotidien[au];feuille(`<h2>La partie du jour</h2><p>${fait?'Gagnée aujourd’hui, bravo&nbsp;! Revenez demain.':'Une partie nouvelle chaque jour. Gagnez-la pour obtenir la couronne.'}</p><p style="margin-bottom:8px"><b>${a.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</b></p><div class="cal">${c}</div>`,
 [[fait?'La rejouer':p&&p.quo===au&&!p.fini?'La continuer':'Jouer la partie du jour',()=>{if(p&&p.quo===au&&!p.fini)return;const n=Math.floor(Date.UTC(y,m,a.getDate())/864e5)%NQ;const go=()=>lance(DONNES[LIBRE+n],au);if(p&&p.compte&&!p.fini)feuille('<h2>Quitter votre partie en cours&nbsp;?</h2>',[['Oui, jouer celle du jour',go,1],['Non, continuer ma partie']]);else go()},1],['Fermer']])}
function reglages(){const ch=(t,k,l)=>`<div class="choix"><h3>${t}</h3><div>${l.map(([v,n])=>`<button data-k="${k}" data-v="${v}" class="${String(reg[k])===String(v)?'oui':''}">${n}</button>`).join('')}</div></div>`;
 feuille(`<h2>Réglages</h2><div class="stats"><div><b>${st.gagnees}</b><span>gagnées</span></div><div><b>${st.jouees}</b><span>jouées</span></div><div><b>${st.meilleur?duree(st.meilleur):'–'}</b><span>meilleur temps</span></div></div>`
 +ch('Parties proposées','parties',[['gagnables','Toutes gagnables'],['hasard','Au hasard']])+'<p class="note">« Au hasard » : comme avec un vrai jeu de cartes, certaines parties sont impossibles à gagner. Ce choix vaut pour la prochaine partie.</p>'
 +ch('Cartes tournées à la fois','tirer',[[1,'1 (facile)'],[3,'3 (difficile)']])+ch('Tapis','tapis',[['vert','Vert'],['bleu','Bleu'],['bordeaux','Bordeaux']])+ch('Dos des cartes','dos',[['bleu','Bleu'],['rouge','Rouge'],['vert','Vert']])+ch('Afficher le temps','chrono',[[1,'Oui'],[0,'Non']]),[['Terminé',null,1]]);
 $('#feuille').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=b.dataset.v;reg[k]=k==='tirer'||k==='chrono'?+v:v;ecrire('reglages',reg);b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('oui',x===b));applique();
  if(k==='parties'&&p&&!p.compte&&!p.quo)nouvelle();
  if(k==='tirer'&&p&&!p.fini&&p.s.dr!==reg.tirer){p.s.dr=reg.tirer;p.passe.forEach(s=>s.dr=reg.tirer);plan=null;dessine();sauve()}})}
const TAPIS={vert:['#2f9460','#0f4f31','#0a3823'],bleu:['#3a7fae','#153f63','#0e2b46'],bordeaux:['#a4475a','#571c2b','#3b111c']},DOS={bleu:['#2b4a9b','#1b2f6b'],rouge:['#b5353f','#7d1c27'],vert:['#2f7d5c','#17503a']};
function applique(){const c=TAPIS[reg.tapis]||TAPIS.vert,d=DOS[reg.dos]||DOS.bleu;$('#fond').style.background=`radial-gradient(120% 75% at 50% 38%,${c[0]},${c[1]} 68%,${c[2]})`;document.body.style.backgroundColor=c[1];T.style.setProperty('--dos1',d[0]);T.style.setProperty('--dos2',d[1]);document.body.classList.toggle('sans-chrono',!reg.chrono)}
$('#b-reg').onclick=()=>occupe||reglages();$('#b-quo').onclick=()=>occupe||quotidien();$('#b-jou').onclick=()=>occupe||jouer();$('#b-ind').onclick=indice;$('#b-ann').onclick=annule;$('#finir').onclick=termine;
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
applique();const v=lire('partie',null);if(v&&v.s&&v.s.t&&!v.fini)p=v;taille();if(p)dessine(true);else nouvelle();
addEventListener('resize',taille);new ResizeObserver(taille).observe(T);
const installe=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
if(!installe&&/iPhone|iPad/.test(navigator.userAgent)&&!lire('vuInstall',0))feuille('<h2>Mettre le jeu sur votre écran</h2><p>1. Touchez le bouton <b>Partager</b> de Safari (le carré avec une flèche)<br>2. Puis <b>Sur l’écran d’accueil</b><br>3. Puis <b>Ajouter</b></p><p>Ensuite, ouvrez toujours le jeu avec son icône.</p>',[['J’ai compris',()=>ecrire('vuInstall',1),1]]);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window._jeu={face,get p(){return p},pos:()=>pos,coup,joue,geo:()=>({L,H,Y0,Y1,colx:[0,1,2,3,4,5,6].map(colx)})};
})();
