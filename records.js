(function(g){'use strict';
// une partie gagnée : {id, d:date, t:secondes, c:coups, s:score du jeu, v:coups par minute, x:1 si 3 cartes, q:1 si partie du jour, p:points}
const detail=e=>{const bt=Math.max(0,Math.round((900-e.t)/2)),bc=Math.max(0,(250-e.c)*2),bx=e.x?200:0;return{cartes:e.s,temps:bt,coups:bc,trois:bx,total:e.s+bt+bc+bx}};
const CATS=[['p','Points',1],['t','Temps',-1],['c','Coups',-1],['v','Vitesse',1]];
function classe(l,k){const s=CATS.find(c=>c[0]===k)[2];return l.filter(e=>e[k]!=null).sort((a,b)=>(b[k]-a[k])*s||a.d-b.d||a.id-b.id)}
const rang=(l,k,id)=>classe(l,k).findIndex(e=>e.id===id)+1;
function ajoute(l,o){const e={id:l.reduce((m,x)=>Math.max(m,x.id),0)+1,d:o.d,t:o.t,c:o.c,s:o.s,v:Math.round(Math.max(0,o.c-(o.auto||0))/Math.max(1,o.t)*60),x:o.x?1:0,q:o.q?1:0};e.p=detail(e).total;l.push(e);
 // la liste reste courte : les 10 premières de chaque classement et les plus récentes
 if(l.length>400){const g=new Set(l.slice(-200));CATS.forEach(c=>classe(l,c[0]).slice(0,10).forEach(x=>g.add(x)));const r=l.filter(x=>g.has(x));l.length=0;l.push(...r)}
 return e}
g.Rec={CATS,detail,classe,rang,ajoute};
if(typeof module!=='undefined')module.exports=g.Rec;
})(typeof window!=='undefined'?window:globalThis);
