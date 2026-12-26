(function(g){'use strict';
// carte = couleur*13 + rang ; couleurs 0 pique 1 coeur 2 trefle 3 carreau
const S=c=>c/13|0,R=c=>c%13,red=c=>(c/13|0)&1;
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function deal(seed,dr){const r=rng(seed),k=[...Array(52).keys()];for(let i=51;i>0;i--){const j=r()*(i+1)|0;[k[i],k[j]]=[k[j],k[i]]}
 const t=[],d=[];let p=0;for(let i=0;i<7;i++){t.push(k.slice(p,p+i+1));p+=i+1;d.push(i)}
 return{t,d,sl:[-1,-1,-1,-1],n:[0,0,0,0],s:k.slice(p),w:[],dr,score:0,moves:0}}
const clone=s=>({t:s.t.map(x=>x.slice()),d:s.d.slice(),sl:s.sl.slice(),n:s.n.slice(),s:s.s.slice(),w:s.w.slice(),dr:s.dr,score:s.score,moves:s.moves});
const fits=(c,col)=>col.length?R(col[col.length-1])===R(c)+1&&red(col[col.length-1])!==red(c):R(c)===12;
const top=a=>a[a.length-1];
// from : 'w' | 't',i,n | 'f',couleur ; to : 'f' | 't',i
function legal(s,m){
 if(m.k==='draw')return s.s.length>0;if(m.k==='recycle')return!s.s.length&&s.w.length>0;
 let c;if(m.a==='w'){if(!s.w.length)return false;c=top(s.w)}
 else if(m.a==='f'){if(!s.n[m.i])return false;c=m.i*13+s.n[m.i]-1}
 else{const L=s.t[m.i].length;if(m.n<1||L-m.n<s.d[m.i])return false;c=s.t[m.i][L-m.n]}
 if(c===undefined)return false;
 if(m.b==='f')return m.a!=='f'&&(m.a!=='t'||m.n===1)&&s.n[S(c)]===R(c);
 return!(m.a==='t'&&m.i===m.j)&&fits(c,s.t[m.j])}
function apply(s,m){s.moves++;
 if(m.k==='draw'){for(let i=0;i<s.dr&&s.s.length;i++)s.w.push(s.s.pop());return s}
 if(m.k==='recycle'){s.s=s.w.reverse();s.w=[];return s}
 let c;if(m.a==='w')c=[s.w.pop()];else if(m.a==='f'){s.n[m.i]--;c=[m.i*13+s.n[m.i]];if(!s.n[m.i])s.sl[s.sl.indexOf(m.i)]=-1;s.score=Math.max(0,s.score-15)}
 else{const q=s.t[m.i];c=q.splice(q.length-m.n);if(q.length&&s.d[m.i]===q.length){s.d[m.i]--;s.score+=5}}
 if(m.b==='f'){const u=S(c[0]);if(s.sl.indexOf(u)<0){const z=m.slot!=null&&s.sl[m.slot]===-1?m.slot:s.sl.indexOf(-1);s.sl[z]=u}s.n[u]++;s.score+=10}
 else{s.t[m.j].push(...c);if(m.a==='w')s.score+=5}
 return s}
const won=s=>s.n[0]+s.n[1]+s.n[2]+s.n[3]===52;
const key=s=>s.t.map((c,i)=>s.d[i]+':'+c.join(',')).sort().join('|')+'#'+s.w.join(',')+'/'+s.s.join(',');
// --- recherche d'une solution (meilleur d'abord)
function gen(x){const o=[],{t,d,n,k,p,dr}=x,L=k.length;
 const fo=c=>n[S(c)]===R(c);
 for(let i=0;i<7;i++){const q=t[i];if(!q.length)continue;const c=top(q);if(fo(c)){o.push({a:'t',i,n:1,b:'f'});}
  const up=q.length-d[i];for(let m=1;m<=up;m++){const h=q[q.length-m];const full=m===up;
   if(full&&d[i]===0&&R(h)===12)continue;if(!full&&!fo(q[q.length-m-1]))continue;let e=false;
   for(let j=0;j<7;j++){if(j===i)continue;if(!t[j].length){if(e)continue;e=true}if(fits(h,t[j]))o.push({a:'t',i,n:m,b:'t',j})}}}
 const seen=new Set();const sz=q=>{if(q<1||seen.has(q))return;seen.add(q);const c=k[q-1];if(fo(c))o.push({a:'w',q,b:'f'});let e=false;
  for(let j=0;j<7;j++){if(!t[j].length){if(e)continue;e=true}if(fits(c,t[j]))o.push({a:'w',q,b:'t',j})}};
 sz(p);for(let q=p;q<L;){q=Math.min(q+dr,L);sz(q)}for(let q=0;q<L;){q=Math.min(q+dr,L);sz(q)}
 for(let u=0;u<4;u++)if(n[u]>1){const c=u*13+n[u]-1;for(let j=0;j<7;j++)if(t[j].length&&fits(c,t[j]))o.push({a:'f',i:u,b:'t',j})}
 return o}
function step(x,m){const y={t:x.t.slice(),d:x.d,n:x.n,k:x.k,p:x.p,dr:x.dr};let c;
 if(m.a==='w'){c=[x.k[m.q-1]];y.k=x.k.slice();y.k.splice(m.q-1,1);y.p=m.q-1}
 else if(m.a==='f'){y.n=x.n.slice();y.n[m.i]--;c=[m.i*13+y.n[m.i]]}
 else{const q=x.t[m.i],l=q.length-m.n;c=q.slice(l);y.t[m.i]=q.slice(0,l);if(l&&x.d[m.i]===l){y.d=x.d.slice();y.d[m.i]--}}
 if(m.b==='f'){if(y.n===x.n)y.n=x.n.slice();y.n[S(c[0])]++}else y.t[m.j]=y.t[m.j].concat(c);return y}
function h(x){let v=0;for(let i=0;i<7;i++){v+=x.d[i]*6;const q=x.t[i];for(let a=0;a<q.length;a++)for(let b=a+1;b<Math.min(q.length,x.d[i]+1);b++)if(S(q[a])===S(q[b])&&R(q[a])<R(q[b]))v+=2}
 v+=x.k.length*2;return v-(x.n[0]+x.n[1]+x.n[2]+x.n[3])*2-Math.min(...x.n)*3}
const kk=x=>x.t.map((c,i)=>x.d[i]+':'+c.join()).sort().join('|')+'#'+x.k.join()+'/'+x.p;
function solve(s,max,ms,dr){const x0={t:s.t,d:s.d,n:s.n,k:s.w.concat(s.s.slice().reverse()),p:s.w.length,dr:dr||s.dr};
 const H=[],push=e=>{let i=H.push(e)-1;while(i){const p=i-1>>1;if(H[p].v<=e.v)break;H[i]=H[p];i=p}H[i]=e},pop=()=>{const r=H[0],e=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1].v<H[c].v)c++;if(H[c].v>=e.v)break;H[i]=H[c];i=c}H[i]=e}return r};
 const seen=new Set([kk(x0)]),t0=Date.now();push({x:x0,v:h(x0),g:0,up:null,m:null});let nodes=0;
 while(H.length){const e=pop();if(e.x.n[0]+e.x.n[1]+e.x.n[2]+e.x.n[3]===52){const ms_=[];for(let q=e;q.up;q=q.up)ms_.push(q.m);return{ok:true,nodes,plan:expand(s,ms_.reverse())}}
  if(++nodes>max||(ms&&!(nodes&63)&&Date.now()-t0>ms))return{ok:false,nodes,proved:false};
  for(const m of gen(e.x)){const y=step(e.x,m),q=kk(y);if(seen.has(q))continue;seen.add(q);push({x:y,v:h(y)+(e.g+1)*.6,g:e.g+1,up:e,m})}}
 return{ok:false,nodes,proved:true}}
// en tirant 1 carte, toute solution « par 3 » reste jouable : on essaie les deux
function cherche(s,ms){let r;const t=Date.now();for(const [n,d] of s.dr===1?[[2500,1],[2500,3],[60000,1]]:[[60000,3]]){r=solve(s,n,Math.max(150,ms-(Date.now()-t)),d);if(r.ok)return r;if(r.proved&&d===s.dr)return r}return r}
function expand(s,ms){let c=clone(s);const out=[],go=m=>{out.push({key:key(c),m});apply(c,m)};
 for(const m of ms){if(m.a==='w'){let guard=0;while(c.w.length!==m.q&&guard++<200)go({k:c.s.length?'draw':'recycle'});go({a:'w',b:m.b,j:m.j})}else go(m)}return out}
g.Sol={S,R,red,deal,clone,legal,apply,won,key,solve,cherche,top};
if(typeof module!=='undefined')module.exports=g.Sol;
})(typeof window!=='undefined'?window:globalThis);
