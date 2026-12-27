(function(){'use strict';
const $=q=>document.querySelector(q),{S,R,red,deal,clone,legal,apply,won,key,cherche}=Sol;
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const NQ=800,LIBRE=DONNES.length-NQ;
const reg=Object.assign({tirer:1,tapis:'vert',dos:'bleu',chrono:1,parties:'gagnables'},lire('reglages',{}));
const st=Object.assign({jouees:0,gagnees:0,serie:0,meilleur:0,quotidien:{}},lire('stats',{}));
// ---------- classement : gardé dans ce téléphone
let pal=lire('palmares',null);if(!pal){pal=[];if(st.meilleur)pal.push({id:1,d:0,t:st.meilleur})}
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
 if(p.s.dr===1)p.facile=1;if(occupe)p.auto=(p.auto||0)+1;apply(p.s,m);eteins();dessine();if(won(p.s))gagne();sauve();return true}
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
const calme=matchMedia('(prefers-reduced-motion:reduce)');let jeton=0,passe=null;
function gagne(){p.fini=true;st.gagnees++;if(!st.meilleur||p.temps<st.meilleur)st.meilleur=p.temps;if(p.quo)st.quotidien[p.quo]=1;ecrire('stats',st);
 const e=Rec.ajoute(pal,{d:Date.now(),t:p.temps,c:p.s.moves,s:p.s.score,auto:p.auto,x:p.s.dr===3&&!p.facile,q:!!p.quo});ecrire('palmares',pal);dessine();sauve();
 const moi=++jeton,fin=()=>{if(moi!==jeton)return;passe=null;range();resultat(e)};if(calme.matches){setTimeout(fin,700);return}
 const cv=toile(2500);cv.classList.add('prend');passe=fin;setTimeout(()=>{if(moi===jeton&&passe)(st.gagnees%2?cascade:fete)(fin)},420)}
const duree=t=>t<60?t+' s':(t/60|0)+' min '+String(t%60).padStart(2,'0');
// ---------- animations : une image toutes les 1/60 s, quel que soit l'écran
let anim=0;
function toile(z){const cv=$('#fete'),r=Math.min(devicePixelRatio||1,2);cancelAnimationFrame(anim);cv.width=innerWidth*r;cv.height=innerHeight*r;cv.getContext('2d').scale(r,r);cv.style.zIndex=z;cv.className='';cv.hidden=false;return cv}
function range(){cancelAnimationFrame(anim);const cv=$('#fete');cv.hidden=true;cv.className='';el.forEach(e=>e.classList.remove('parti'))}
$('#fete').addEventListener('pointerdown',()=>{if(passe)passe()});
function film(pas,peint,fin){let av=performance.now(),du=0;cancelAnimationFrame(anim);(function va(t){t=performance.now();du=Math.min(du+(t-av)/16.667,5);av=t;let ok=true,n=0;while(du>=1&&ok){du--;n++;ok=pas()}if(n)peint&&peint();if(ok)anim=requestAnimationFrame(va);else fin()})()}
const alea=(a,b)=>a+Math.random()*(b-a),COUL=['#ffd34d','#ff6b6b','#6bb7ff','#ffffff','#8be08b'],FORMES=PIC.map(d=>new Path2D(d));
function motif(x,q){x.save();x.translate(q.x,q.y);x.rotate(q.a);x.scale(q.t/32,q.t/32);x.translate(-16,-16);x.fillStyle=q.c;x.fill(FORMES[q.u]);x.restore()}
function fete(fin){const cv=$('#fete'),W=innerWidth,HH=innerHeight,b=T.getBoundingClientRect(),x=cv.getContext('2d'),P=[];for(let i=0;i<150;i++)P.push({x:b.left+colx(i%4)+L/2,y:b.top+Y0+H/2,vx:alea(-2.7,6.3),vy:-alea(2,13),u:i%4,t:alea(12,28),a:alea(0,6),va:alea(-.125,.125),c:COUL[i%5],r:i/3.5});
 let f=0;film(()=>{f++;for(const q of P){if(f<q.r)continue;q.vy+=.28;q.x+=q.vx;q.y+=q.vy;q.a+=q.va;if(q.y>HH-20&&q.vy>0&&f<170)q.vy*=-.62;if(q.x<0||q.x>W)q.vx*=-1}return f<235},()=>{x.clearRect(0,0,W,HH);for(const q of P)if(f>=q.r)motif(x,q)},fin)}
// les cartes quittent les piles une à une et rebondissent en laissant leur trace
function cascade(fin){const cv=$('#fete'),x=cv.getContext('2d'),W=innerWidth,HH=innerHeight,b=T.getBoundingClientRect(),r=Math.min(devicePixelRatio||1,2),sl=p.s.sl.slice(),moi=jeton,im=[];let reste=52,parti=false;
 const va=()=>{if(parti)return;parti=true;if(moi!==jeton||!passe)return;if(reste)return fete(fin);
  const ordre=[];for(let q=12;q>=0;q--)for(let k=0;k<4;k++)ordre.push([sl[k]*13+q,k]);const vol=[],e=HH/760;let f=0;
  film(()=>{if(f++%5===0&&ordre.length){const [c,k]=ordre.shift();el[c].classList.add('parti');vol.push({c,x:b.left+colx(k),y:b.top+Y0,vx:(Math.random()<.3+k*.13?-1:1)*alea(1.8,6),vy:-alea(-1,5)*e})}
   for(let i=vol.length;i--;){const q=vol[i];q.vy+=.5*e;q.x+=q.vx;q.y+=q.vy;if(q.y>HH-H){q.y=HH-H;q.vy*=-.8}x.drawImage(im[q.c],q.x,q.y,L,H);if(q.x<-L||q.x>W)vol.splice(i,1)}
   if(!ordre.length&&!vol.length||f>390)cv.classList.add('part');return f<415&&(ordre.length||vol.length||f<300)},null,fin)};
 for(let c=0;c<52;c++){const i=new Image;i.onload=()=>{const o=document.createElement('canvas');o.width=L*r;o.height=H*r;const y=o.getContext('2d');y.scale(r,r);y.beginPath();y.roundRect?y.roundRect(.5,.5,L-1,H-1,L*.11):y.rect(.5,.5,L-1,H-1);y.fillStyle='#fffdf8';y.fill();y.save();y.clip();y.drawImage(i,0,0,L,H);y.restore();y.strokeStyle='#0006';y.lineWidth=.8;y.stroke();im[c]=o;if(!--reste)va()};
  i.src='data:image/svg+xml,'+encodeURIComponent(face(c).replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(L*r)}" height="${Math.round(H*r)}" `))}
 setTimeout(va,1200)}
// petite gerbe d'étincelles autour d'un élément
function gerbe(e,n){if(calme.matches||!e.isConnected||$('#voile').hidden)return;const b=e.getBoundingClientRect(),cv=toile(3500),x=cv.getContext('2d'),P=[];for(let i=0;i<n;i++){const a=alea(0,6.3),v=alea(2,8);P.push({x:b.left+b.width/2,y:b.top+b.height/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,u:i%4,t:alea(9,19),a:a,va:alea(-.2,.2),c:['#e9b11e','#d8343f','#2f7fc8','#1d7a4c'][i%4]})}
 let f=0;film(()=>{f++;for(const q of P){q.vy+=.2;q.vx*=.985;q.x+=q.vx;q.y+=q.vy;q.a+=q.va}return f<85},()=>{x.clearRect(0,0,innerWidth,innerHeight);x.globalAlpha=Math.min(1,(85-f)/30);P.forEach(q=>motif(x,q))},range)}
// un nombre qui défile jusqu'à sa valeur
function defile(e,n,ms){if(calme.matches){e.textContent=nb(n);return}const t0=performance.now();e.textContent='0';(function va(){if(!e.isConnected)return;const k=Math.min(1,(performance.now()-t0)/ms);e.textContent=nb(Math.round(n*(1-(1-k)**3)));if(k<1)requestAnimationFrame(va)})()}
// ---------- résultat et classement
const nb=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u202f'),ORD=n=>n===1?'1<sup>re</sup>':n+'<sup>e</sup>';
const medaille=(r,o)=>`<div class="med m${r}" style="--o:${o||0}ms"><u></u><i><b>${r}</b></i></div>`;
const VAL={p:e=>nb(e.p)+'<small> pts</small>',t:e=>duree(e.t),c:e=>e.c+'<small> coups</small>',v:e=>e.v+'<small> /min</small>'};
const apres=(ms,f)=>{const moi=$('#feuille').firstChild;setTimeout(()=>{if(moi===$('#feuille').firstChild&&!$('#voile').hidden)f()},ms)};
function resultat(e){const d=Rec.detail(e),r=Rec.CATS.map(([k,n])=>[n,Rec.rang(pal,k,e.id),Rec.classe(pal,k).length]),po=r.filter(q=>q[1]<=3),or=po.some(q=>q[1]===1),un=pal.filter(q=>q.d).length===1;
 feuille(`<h2>Bravo&nbsp;! 🎉</h2><div class="total"><b>0</b><span>points</span></div><div class="lignes">${[['Cartes',d.cartes],['Temps',d.temps],['Coups',d.coups],['3 cartes',d.trois]].filter(q=>q[1]).map(([n,v],i)=>`<span style="--o:${i*180+200}ms">${n} <b>+${v}</b></span>`).join('')}</div>`
 +`<div class="stats"><div><b>${duree(e.t)}</b><span>temps</span></div><div><b>${e.c}</b><span>coups</span></div><div><b>${e.v}</b><span>coups/min</span></div></div>`
 +(un?`<div class="gains"><h3>Votre première partie au classement&nbsp;!</h3></div>`:po.length?`<div class="gains"><h3>${or?'Nouveau record&nbsp;!':'Sur le podium&nbsp;!'}</h3><div>${po.map(([n,g],i)=>`<div>${medaille(g,900+i*260)}<span>${n}</span></div>`).join('')}</div></div>`:`<p>${ORD(r[0][1])} partie aux points, sur ${r[0][2]}.</p>`),
 [['Nouvelle partie',()=>nouvelle(),1],['Voir mon classement',()=>classement(Rec.CATS[r.indexOf(r.reduce((a,b)=>b[1]<a[1]?b:a))][0],e.id)],['Fermer']]);
 defile($('#feuille .total b'),d.total,1300);if(or||un)apres(1500,()=>gerbe($('#feuille .m1')||$('#feuille .total'),70))}
function quand(e){if(!e.d)return'avant';const d=new Date(e.d),a=new Date,j=jour(d);if(j===jour(a))return'aujourd’hui';a.setDate(a.getDate()-1);if(j===jour(a))return'hier';return d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',...(d.getFullYear()!==new Date().getFullYear()&&{year:'numeric'})})}
const MOTS={p:'Le score du jeu, plus un bonus si la partie est rapide et en peu de coups.',t:'Les parties gagnées le plus vite.',c:'Les parties gagnées avec le moins de coups.',v:'Le plus de coups joués par minute.'};
function classement(k,neuf){feuille(`<h2>Mon classement</h2><div class="onglets">${Rec.CATS.map(([c,n])=>`<button data-c="${c}">${n}</button>`).join('')}</div><div id="tableau"></div><div class="stats bas"><div><b>${st.gagnees}</b><span>gagnées</span></div><div><b>${st.jouees}</b><span>jouées</span></div></div>`,neuf?[['Fermer'],['Nouvelle partie',()=>nouvelle(),1]]:[['Fermer',null,1]]);
 const montre=c=>{$('#feuille').querySelectorAll('.onglets button').forEach(b=>b.classList.toggle('oui',b.dataset.c===c));tableau(c,neuf)};$('#feuille').querySelectorAll('.onglets button').forEach(b=>b.onclick=()=>montre(b.dataset.c));montre(k||'p')}
function tableau(k,neuf){const l=Rec.classe(pal,k),z=$('#tableau'),dix=l.slice(0,10),i=l.findIndex(e=>e.id===neuf);if(i>=10)dix.push(l[i]);
 const socle=r=>{const e=l[r-1],n=e&&e.id===neuf;return`<div class="socle s${r}${e?'':' libre'}${n?' neuf':''}">${e&&r===1?'<svg class="couronne" viewBox="0 0 24 24"><path d="M4 18 2.500 7.500 8 11.500 12 5l4 6.500 5.500-4L20 18z"/></svg>':''}${e?medaille(r,[0,900,560,220][r]):''}<div class="bloc">${e?`<b>${VAL[k](e)}</b><span>${n?'cette partie':quand(e)}</span>`:`<b>${r}</b>`}</div></div>`};
 z.innerHTML=`<p class="mot">${MOTS[k]}</p><div class="podium">${socle(2)}${socle(1)}${socle(3)}</div>`+(l.length?'':'<p>Gagnez une partie pour monter sur le podium.</p>')
 +`<ol>${dix.slice(3).map((e,j)=>`<li class="${e.id===neuf?'neuf':''}" style="--o:${j*60+300}ms"><i>${l.indexOf(e)+1}</i><b>${VAL[k](e)}</b><span>${e.id===neuf?'cette partie':quand(e)}${e.x?' · 3 cartes':''}${e.q?' · du jour':''}</span></li>`).join('')}</ol>`;
 const ou=z.querySelector('li.neuf'),f=$('#feuille');f.scrollTop=0;if(calme.matches)return;if(ou)f.scrollTo({top:ou.offsetTop+z.offsetTop-f.clientHeight*.45,behavior:'smooth'});
 // la nouvelle partie part du bas de la liste et grimpe jusqu'à sa place
 const n=z.querySelector('li.neuf');if(n){const s=[];for(let q=n.nextElementSibling;q;q=q.nextElementSibling)s.push(q);const pas=s.length?s[0].offsetTop-n.offsetTop:0,o={duration:300+s.length*170,delay:800,easing:'cubic-bezier(.4,0,.2,1)',fill:'backwards'};
  if(s.length){n.animate([{transform:`translateY(${pas*s.length}px) scale(1.04)`},{transform:'none'}],o);s.forEach((q,j)=>q.animate([{transform:`translateY(${-pas}px)`},{transform:'none'}],{duration:260,delay:800+(s.length-1-j)*170,easing:'ease-out',fill:'backwards'}))}}
 const m=z.querySelector('.socle.neuf .med');if(m){const moi=z.firstChild;apres(1350,()=>{if(moi===z.firstChild)gerbe(m,45)})}}
// ---------- feuilles
function ferme(){$('#voile').hidden=true;range()}
function feuille(h,bs){const f=$('#feuille');f.innerHTML=h;f.scrollTop=0;for(const [t,fn,pr] of bs){const b=document.createElement('button');b.textContent=t;if(pr)b.className='p';b.onclick=()=>{ferme();fn&&fn()};f.append(b)}$('#voile').hidden=false;f.scrollTop=0}
$('#voile').addEventListener('click',e=>{if(e.target.id==='voile')ferme()});
function lance(seed,quo,hasard){plan=null;occupe=false;jeton++;passe=null;range();const s=deal(seed,reg.tirer);p={s:deal(seed,reg.tirer),passe:[],seed,quo:quo||null,hasard:!!hasard,temps:0,fini:false,compte:false};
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
$('#b-reg').onclick=()=>occupe||reglages();$('#b-cla').onclick=()=>occupe||classement();$('#b-quo').onclick=()=>occupe||quotidien();$('#b-jou').onclick=()=>occupe||jouer();$('#b-ind').onclick=indice;$('#b-ann').onclick=annule;$('#finir').onclick=termine;
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
applique();const v=lire('partie',null);if(v&&v.s&&v.s.t&&!v.fini)p=v;taille();if(p)dessine(true);else nouvelle();
addEventListener('resize',taille);new ResizeObserver(taille).observe(T);
const installe=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
if(!installe&&/iPhone|iPad/.test(navigator.userAgent)&&!lire('vuInstall',0))feuille('<h2>Mettre le jeu sur votre écran</h2><p>1. Touchez le bouton <b>Partager</b> de Safari (le carré avec une flèche)<br>2. Puis <b>Sur l’écran d’accueil</b><br>3. Puis <b>Ajouter</b></p><p>Ensuite, ouvrez toujours le jeu avec son icône.</p>',[['J’ai compris',()=>ecrire('vuInstall',1),1]]);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window._jeu={face,classement,resultat,get pal(){return pal},get p(){return p},pos:()=>pos,coup,joue,geo:()=>({L,H,Y0,Y1,colx:[0,1,2,3,4,5,6].map(colx)})};
})();
