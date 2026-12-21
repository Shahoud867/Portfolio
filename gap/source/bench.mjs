// Plants known faults in made-up reports and checks that the engine names exactly those faults.
import{diagnose}from'./engine.js';
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const has={date:true,campaign:true,cost:true,clicks:true,impressions:true,conversions:true},r2=x=>Math.round(x*100)/100;
export function make(seed){const R=rng(seed),nc=3+(R()*8|0),nd=14+(R()*47|0),d0=20600+(R()*200|0),rows=[],lvl=Array.from({length:nc},()=>20+R()*400);for(let d=0;d<nd;d++)for(let c=0;c<nc;c++){if(R()<.04)continue;const w=(d%7>4?.7:1)*(.6+R()*.8),cost=r2(lvl[c]*w),clicks=Math.round(cost/(.4+R()*1.5));rows.push({day:d0+d,camp:'Campaign '+(c+1),cost,clicks,impressions:clicks*30,conversions:Math.round(clicks*.04)})}return{rows,has,R,nc,nd,d0}}
const copy=X=>({rows:X.rows.map(r=>({...r})),has});
export const FAULTS={
 missing(B,X){const n=1+(X.R()*2|0),s=new Set();while(s.size<n)s.add(X.d0+3+(X.R()*(X.nd-7)|0));if(X.dup)s.delete(X.dup);B.rows=B.rows.filter(r=>!s.has(r.day))},
 rangeA(B,X){B.rows=B.rows.filter(r=>r.day>=X.d0+2)},
 campMissing(B,X){B.rows=B.rows.filter(r=>r.camp!=='Campaign 2')},
 renamed(B){for(const r of B.rows)if(r.camp==='Campaign 1')r.camp='Brand new name'},
 dupDays(B,X){const d=X.d0+5+(X.R()*(X.nd-9)|0);X.dup=d;B.rows.push(...B.rows.filter(r=>r.day===d).map(r=>({...r})))},
 dupCamps(B){B.rows.push(...B.rows.filter(r=>r.camp==='Campaign 3').map(r=>({...r})))},
 fanout(B){B.rows.push(...B.rows.map(r=>({...r})))},
 unit(B){for(const r of B.rows)r.cost=Math.round(r.cost*1e6)},
 factor(B,X){const f=[.9213,1.15,1.1,.7899,1.2][X.R()*5|0];for(const r of B.rows)r.cost=r2(r.cost*f)},
 dayoff(B,X){const s=X.R()<.5?1:-1;for(const r of B.rows)r.day+=s},
 zone(B,X){const f=.15+X.R()*.3,dir=X.R()<.5?1:-1,m=new Map(X.rows.map(r=>[r.day+r.camp,r.cost]));const out=[];for(const r of X.rows){const nxt=m.get((r.day+dir)+r.camp)??r.cost;out.push({...r,cost:r2(r.cost*(1-f)+f*nxt*(1+(X.R()-.5)*.1))})}B.rows=out},
 noise(B,X){for(const r of B.rows)r.cost=r2(r.cost*(.85+X.R()*.3))},
 late(B,X){const last=X.d0+X.nd-1;for(const r of B.rows){const g=last-r.day;if(g<3)r.cost=r2(r.cost*[.35,.7,.9][g])}}};
const ALT={rangeA:['rangeA'],dayoff:['dayoff','rangeA','rangeB']};
export function run(names,seed){const X=make(seed),B=copy(X);for(const n of names)FAULTS[n](B,X);const r=diagnose(X,B,'cost'),ids=r.findings.map(f=>f.id);return{r,ids,ok:names.every(n=>n==='noise'?true:ids.includes(n)),extra:ids.filter(i=>!names.some(n=>n===i||(ALT[n]||[]).includes(i))),sums:Math.abs(r.findings.reduce((s,f)=>s+f.amount,0)+r.rest-r.gap)<1e-3*Math.max(1,Math.abs(r.gap))}}
if(process.argv[1].endsWith('bench.mjs')){const N=+process.argv[2]||300;let bad=0;
 const line=(names)=>{let ok=0,ex=0,sums=0;const w={};for(let s=0;s<N;s++){const o=run(names,s*7+1+names.length);ok+=o.ok;ex+=o.extra.length>0;sums+=o.sums;if(!o.ok||o.extra.length){const k=o.ids.join('+')||'nothing';w[k]=(w[k]||0)+1}}console.log((names.join(' + ')||'no fault').padEnd(26),'named',(100*ok/N).toFixed(1).padStart(5)+'%','| wrong extra cause',(100*ex/N).toFixed(1).padStart(4)+'%','| adds up',sums===N?'yes':'NO '+sums,Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x.join(':')).join('  '));return ok/N};
 line([]);for(const f in FAULTS)line([f]);
 for(const p of[['missing','campMissing'],['missing','unit'],['dupDays','factor'],['unit','late'],['dupDays','missing'],['campMissing','factor'],['renamed','missing'],['dupDays','campMissing','unit'],['late','missing'],['zone','unit']])line(p)}
