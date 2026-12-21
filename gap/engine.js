// Finds why two reports of the same ads don't add up. No network, no dependencies.
// Every correction is applied to report B, so the money explained by each cause always sums to the full gap.
export const METRICS=['cost','clicks','impressions','conversions'];
const NAMES={date:['date','day','segments_date','segments.date','date_start','reporting starts','report date','activity date','from','tag','datum','fecha'],
campaign:['campaign','campaign name','campaign_name','campaignname','campaign.name','kampagne'],campaignId:['campaign id','campaign_id','campaign.id'],
cost:['cost','spend','amount spent','amount_spent','cost_micros','metrics_cost_micros','metrics.cost_micros','media cost','total cost','cost usd','kosten','ad spend'],
clicks:['clicks','link clicks','metrics_clicks','metrics.clicks','klicks'],impressions:['impressions','impr.','impr','metrics_impressions','metrics.impressions'],
conversions:['conversions','conv.','results','purchases','total conversions','metrics_conversions','metrics.conversions']};
const clean=s=>String(s??'').replace(/^\uFEFF/,'').replace(/\u00a0/g,' ').trim();
const key=s=>clean(s).toLowerCase().replace(/\s*\([^)]*\)\s*$/,'').replace(/\s+/g,' ');

export function parseCSV(text){
  text=String(text).replace(/^\uFEFF/,'');
  const head=text.slice(0,20000).split(/\r?\n/).slice(0,30),count=d=>head.reduce((a,l)=>a+l.split(d).length-1,0);
  const d=['\t',';',','].map(c=>[c,count(c)]).sort((a,b)=>b[1]-a[1])[0][0],rows=[];let row=[],f='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&f==='')q=true;
    else if(c===d){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[]}
    else f+=c}
  row.push(f);if(row.some(x=>x.trim()!==''))rows.push(row);return rows}

const match=(h,k)=>{const n=key(h);return NAMES[k].includes(n)?2:0};
export function readTable(text){
  const rows=parseCSV(text);if(!rows.length)throw Error('This file is empty.');
  // ad platforms put title lines above the real header: take the first of 15 lines that names the most known columns
  let best=0,score=-1;rows.slice(0,15).forEach((r,i)=>{const s=Object.keys(NAMES).filter(k=>r.some(h=>match(h,k))).length;if(s>score){score=s;best=i}});
  const header=rows[best].map(clean),guess={};
  for(const k of Object.keys(NAMES)){const i=header.findIndex(h=>match(h,k));if(i>=0)guess[k]=i}
  return{header,body:rows.slice(best+1),guess}}

export function numberStyle(vals){ // decides if "1.234" and "1,234" use comma or point for decimals, from the whole column
  let comma=0,point=0;for(const v of vals){const s=clean(v).replace(/[^\d.,]/g,'');const c=s.lastIndexOf(','),p=s.lastIndexOf('.');
    if(c>=0&&p>=0){c>p?comma+=5:point+=5}else if(c>=0){const n=s.length-c-1;if(s.indexOf(',')!==c||n===3)point+=.2;else comma+=2}else if(p>=0){const n=s.length-p-1;if(s.indexOf('.')!==p)comma+=2;else if(n===3)comma+=.05;else point+=2}}
  return comma>point?',':'.'}
export function toNumber(v,style='.'){
  let s=clean(v);if(s===''||s==='--'||s==='-')return 0;const neg=/^\(.*\)$/.test(s)||/^[^\d]*[-\u2212]/.test(s);
  if(/^[-+]?\d+(\.\d+)?e[-+]?\d+$/i.test(s))return Number(s);
  s=s.replace(/[^\d.,]/g,'');if(!/\d/.test(s))return NaN;
  s=style===','?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');const n=Number(s);return neg?-n:n}

const MON='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
export function dateStyle(vals){let dm=0,md=0;for(const v of vals){const m=clean(v).match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-]\d{2,4}/);if(m){if(+m[1]>12)dm++;if(+m[2]>12)md++;if(clean(v).includes('.'))dm+=.01}}return{order:dm>md?'dm':'md',sure:dm!==md}}
export function toDay(v,order='md'){const s=clean(v);let m,y,mo,d;
  if(m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))[,y,mo,d]=m;
  else if(m=s.match(/^(\d{4})(\d{2})(\d{2})$/))[,y,mo,d]=m;
  else if(m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})\b/)){y=m[3].length===2?'20'+m[3]:m[3];[mo,d]=order==='dm'?[m[2],m[1]]:[m[1],m[2]]}
  else if(m=s.match(/^(?:[a-z]{3,9},?\s+)?([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/i)){mo=MON.indexOf(m[1].toLowerCase())+1;d=m[2];y=m[3]}
  else if(m=s.match(/^(\d{1,2})[\s-]([a-z]{3})[a-z]*\.?[\s-](\d{4})/i)){mo=MON.indexOf(m[2].toLowerCase())+1;d=m[1];y=m[3]}
  if(!y)return null;const t=Date.UTC(+y,mo-1,+d),D=new Date(t);if(D.getUTCMonth()!==mo-1||D.getUTCDate()!==+d)return null;return t/864e5}
export const dayText=n=>new Date(n*864e5).toISOString().slice(0,10);

export function load(table,map){
  const col=k=>map[k]!=null&&map[k]!==''?+map[k]:-1,B=table.body,sample=B.length>5000?B.slice(0,5000):B,style={},out=[];
  const ds=col('date')>=0?dateStyle(B.map(r=>r[col('date')])):null;let skipped=0;
  for(const k of METRICS)if(col(k)>=0)style[k]=numberStyle(sample.map(r=>r[col(k)]));
  for(const r of B){
    if(/^(grand )?totals?\b|^(gesamt|summe)\b/i.test(clean(r[0]))||r.some(x=>/^total( |:|$)/i.test(clean(x)))&&(col('date')<0||toDay(r[col('date')],ds.order)==null)){continue}
    const o={day:0,camp:''};
    if(ds){o.day=toDay(r[col('date')],ds.order);if(o.day==null){skipped++;continue}}
    if(col('campaign')>=0)o.camp=clean(r[col('campaign')]).replace(/\s+/g,' ');
    let bad=false;for(const k of METRICS)if(col(k)>=0){o[k]=toNumber(r[col(k)],style[k]);if(Number.isNaN(o[k]))bad=true}
    if(bad){skipped++;continue}out.push(o)}
  return{rows:out,skipped,dateSure:ds?ds.sure||!sample.some(r=>/^\d{1,2}[\/.\-]\d{1,2}[\/.\-]/.test(clean(r[col('date')]))):true,order:ds?.order,has:{date:col('date')>=0,campaign:col('campaign')>=0,...Object.fromEntries(METRICS.map(k=>[k,col(k)>=0]))}}}

const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2:NaN};
const sum=m=>{let s=0;for(const v of m.values())s+=v;return s};
const near=(a,b,rel=.01,abs=.011)=>Math.abs(a-b)<=Math.max(abs,rel*Math.max(Math.abs(a),Math.abs(b)));
const S='\u0001';
let ZG=.4;export const setZG=v=>ZG=v;
export function diagnose(A,B,metric='cost'){
  const useDay=A.has.date&&B.has.date,useCamp=A.has.campaign&&B.has.campaign;
  if(!useDay&&!useCamp)throw Error('Both files need a date column or a campaign column.');
  if(!A.has[metric]||!B.has[metric])throw Error('Both files need this number: '+metric+'.');
  const k=(d,c)=>(useDay?d:0)+S+(useCamp?c.toLowerCase():''),group=R=>{const m=new Map();for(const r of R.rows){const q=k(r.day,r.camp);m.set(q,(m.get(q)||0)+r[metric])}return m};
  const a=group(A);let b=group(B);const label=new Map();for(const R of[B,A])for(const r of R.rows)label.set(r.camp.toLowerCase(),r.camp);
  const totalA=sum(a),totalB=sum(b),abs=metric==='cost'?.011:.51,findings=[],D=q=>+q.split(S)[0],C=q=>q.split(S)[1],rowsOff0=[...new Set([...a.keys(),...b.keys()])].filter(q=>!near(a.get(q)||0,b.get(q)||0,.001,abs)).length;
  const error=m=>{let e=0;for(const q of new Set([...a.keys(),...m.keys()]))e+=Math.abs((a.get(q)||0)-(m.get(q)||0));return e};
  // apply a correction only if it really brings the two reports closer, row by row
  const apply=(id,next,info={},force=false)=>{const e0=error(b),e1=error(next);if(!(e1<e0-1e-9)&&!force)return false;const amount=sum(b)-sum(next);findings.push({id,amount,moved:e0-e1,...info});b=next;return true};
  const filled=new Set(); // rows copied from A to stand in for missing ones: they say nothing about how B was counted
  const ratios=m=>{const o=[];for(const[q,v]of a){const w=m.get(q);if(v>0&&w>0&&!filled.has(q))o.push(w/v)}return o};
  const share=(m,r,rel=.02)=>{let ok=0,n=0;for(const[q,v]of a){const w=m.get(q);if(v>abs&&w!=null&&!filled.has(q)){n++;if(near(w/r,v,rel,abs))ok++}}return n?ok/n:0};
  const mapv=(m,f)=>{const o=new Map();for(const[q,v]of m){const w=f(v,q);if(w!=null)o.set(q,w)}return o};

  // 1. renamed campaigns: a name only in A and a name only in B with the same days and same numbers
  if(useCamp){const ca=new Set([...a.keys()].map(C)),cb=new Set([...b.keys()].map(C)),onlyA=[...ca].filter(c=>!cb.has(c)),onlyB=[...cb].filter(c=>!ca.has(c)),ren=new Map();
    if(onlyA.length*onlyB.length<40000){const per=(m,c)=>new Map([...m].filter(([q])=>C(q)===c).map(([q,v])=>[D(q),v]));const pa=new Map(onlyA.map(c=>[c,per(a,c)]));
      for(const y of onlyB){const pb=per(b,y);let win=null,bs=0;for(const x of onlyA){if([...ren.values()].includes(x))continue;const px=pa.get(x);let ok=0,n=0;const r=med([...px].filter(([d,v])=>v>0&&pb.get(d)>0).map(([d,v])=>pb.get(d)/v));for(const[d,v]of px)if(v>0){n++;if(pb.has(d)&&near(pb.get(d)/r,v,.02,abs))ok++}if(n&&ok>=(useDay?3:1)&&ok/n>bs){bs=ok/n;win=x}}
        if(win&&bs>=.6)ren.set(y,win)}}
    if(!useDay&&ren.size&&onlyA.length*onlyB.length>1)ren.clear();
    if(ren.size){const next=new Map();for(const[q,v]of b){const c=C(q),n=ren.has(c)?D(q)+S+ren.get(c):q;next.set(n,(next.get(n)||0)+v)}apply('renamed',next,{pairs:[...ren].map(([y,x])=>[label.get(x),label.get(y)])})}}

  // 2. dates one full day off
  if(useDay){const test=l=>{const m=new Map();for(const[q,v]of b)m.set((D(q)-l)+S+C(q),v);const r=med(ratios(m));return[r>0?share(m,r):0,m]},z=test(0)[0],[p,mp]=test(1),[n,mn]=test(-1);
    if(z<.35&&Math.max(p,n)>=.6)apply('dayoff',p>n?mp:mn,{days:p>n?1:-1},true)}

  // 3. money stored in millionths or hundredths
  {const r=med(ratios(b));for(const[u,name]of[[1e6,'micros'],[1e-6,'micros'],[100,'cents'],[.01,'cents']])if(r>u*.4&&r<u*2.6&&ratios(b).length>1&&(u!==100&&u!==.01||share(b,u)>.5)){apply('unit',mapv(b,v=>v/u),{factor:u,name});break}}

  // 4. campaigns, then days, that exist on one side only
  if(useCamp){const live=m=>new Set([...m].filter(([,v])=>v).map(([q])=>C(q))),ca=live(a),cb=live(b),daysOf=m=>new Set([...m].filter(([,v])=>v).map(([q])=>D(q))),da=daysOf(a),db=daysOf(b),on=(m,c,s)=>[...m].some(([q,v])=>v&&C(q)===c&&s.has(D(q))),x=[...ca].filter(c=>!cb.has(c)&&on(a,c,db)),y=[...cb].filter(c=>!ca.has(c)&&on(b,c,da));
    if(x.length){const s=new Set(x),next=new Map(b);for(const[q,v]of a)if(s.has(C(q))&&(!useDay||db.has(D(q)))){next.set(q,v);filled.add(q)}apply('campMissing',next,{camps:x.map(c=>label.get(c)||'(no name)')})}
    if(y.length){const s=new Set(y);apply('campExtra',mapv(b,(v,q)=>s.has(C(q))?null:v),{camps:y.map(c=>label.get(c)||'(no name)')})}}

  if(useDay){const da=[...new Set([...a].filter(([,v])=>v).map(([q])=>D(q)))].sort((x,y)=>x-y),db=[...new Set([...b].filter(([,v])=>v).map(([q])=>D(q)))].sort((x,y)=>x-y),sa=new Set(da),sb=new Set(db);
    if(da.length&&db.length){const lo=Math.max(da[0],db[0]),hi=Math.min(da.at(-1),db.at(-1)),inR=d=>d>=lo&&d<=hi;
      const add=(id,days,from)=>{if(!days.length)return;const s=new Set(days),next=new Map(b);for(const q of new Set([...a.keys(),...b.keys()]))if(s.has(D(q))){if(from==='a'){if(a.has(q)){next.set(q,a.get(q));filled.add(q)}}else next.delete(q)}apply(id,next,{days})};
      const miss=da.filter(d=>!sb.has(d)),extra=db.filter(d=>!sa.has(d));
      if(lo>hi){add('range',da,'a');add('range',db,'b')}else{
        add('rangeA',miss.filter(d=>!inR(d)),'a');add('rangeB',extra.filter(d=>!inR(d)),'b');add('missing',miss.filter(inR),'a');add('extraDays',extra.filter(inR),'b')}}}
  // 5. rows loaded two or more times. Base ratio first, so a currency difference does not hide it
  const base=()=>{const r=ratios(b);if(!r.length)return 1;const h=new Map();for(const x of r){const g=Math.round(Math.log(x)*100);h.set(g,(h.get(g)||0)+1)}const top=[...h].sort((p,q)=>q[1]-p[1]);const near1=top.filter(t=>t[1]>=top[0][1]*.5).sort((p,q)=>Math.abs(p[0])-Math.abs(q[0]))[0][0];return med(r.filter(x=>Math.abs(Math.log(x)*100-near1)<=1.6))};
  let r0=base();const mult=(v,w)=>{for(const n of[2,3,4,5])if(near(w/r0/n,v,.006,abs))return n;return 1};
  if(Math.abs(r0-Math.round(r0))<.004&&Math.round(r0)>=2&&Math.round(r0)<=8&&share(b,r0)>.6){const n=Math.round(r0);apply('fanout',mapv(b,(v,q)=>filled.has(q)?v:v/n),{times:n});r0=base()}
  {const hit=(want)=>{const g=new Map();for(const[q,v]of a){const w=b.get(q);if(!(v>abs*8)||!(w>0)||filled.has(q))continue;const id=want==='day'?D(q):C(q),o=g.get(id)||{n:0,m:new Map()};o.n++;const x=mult(v,w);o.m.set(x,(o.m.get(x)||0)+1);g.set(id,o)}
      return new Map([...g].flatMap(([id,o])=>{const t=[...o.m].filter(([x])=>x>1).sort((p,q)=>q[1]-p[1])[0];return t&&t[1]/o.n>=.75&&(o.n>1||want==='day')?[[id,t[0]]]:[]}))};
    if(useDay){const days=hit('day');if(days.size)apply('dupDays',mapv(b,(v,q)=>!filled.has(q)&&days.has(D(q))&&mult(a.get(q)||0,v)>1?v/days.get(D(q)):v),{days:[...days.keys()].sort((x,y)=>x-y),times:Math.max(...days.values())})}
    if(useCamp){const c=hit('camp');if(c.size)apply('dupCamps',mapv(b,(v,q)=>!filled.has(q)&&c.has(C(q))&&mult(a.get(q)||0,v)>1?v/c.get(C(q)):v),{camps:[...c.keys()].map(x=>label.get(x)),times:Math.max(...c.values())})}}

  // 6. midnight in a different place: part of every day counted on the day before or after
  const daily=m=>{const o=new Map();for(const[q,v]of m)o.set(D(q),(o.get(D(q))||0)+v);return o};
  r0=base();
  if(useDay){const real=m=>new Map([...m].filter(([q])=>!filled.has(q))),x=daily(real(a)),y=daily(real(b)),days=[...x.keys()].filter(d=>x.has(d-1)&&x.has(d+1)&&y.has(d));
    if(days.length>=6&&share(b,r0,.01)<.5){let best=null;for(const dir of[1,-1]){let n=0,m=0;const rr=[...y.values()].reduce((p,q)=>p+q,0)/[...x.values()].reduce((p,q)=>p+q,0)||1,sc=Math.abs(rr-1)<.05?1:rr;
          for(const d of days){const u=x.get(d+dir)-x.get(d),w=y.get(d)/sc-x.get(d);n+=u*w;m+=u*u}const f=n/m;if(!(f>.02&&f<.7))continue;let e=0,e0=0;for(const d of days){const p=x.get(d)+f*(x.get(d+dir)-x.get(d));e+=(y.get(d)/sc-p)**2;e0+=(y.get(d)/sc-x.get(d))**2}const gain=1-e/e0;if(!best||gain>best.gain)best={dir,f,gain,sc}}
      if(best&&best.gain>ZG){const next=new Map(b);for(const[q,v]of a)if(!filled.has(q))next.set(q,v*best.sc);apply('zone',next,{share:best.f,dir:best.dir,gain:best.gain});r0=base()}}}

  // 7. every row bigger or smaller by the same factor
  r0=base();if(Math.abs(r0-1)>.004&&share(b,r0,.01)>=.6)apply('factor',mapv(b,(v,q)=>filled.has(q)?v:v/r0),{factor:r0});

  // 8. the newest days are low because the report was loaded before counting finished
  if(useDay){const x=daily(a),y=daily(b),ds=[...x.keys()].filter(d=>x.get(d)>0).sort((p,q)=>p-q);if(ds.length>=7){let n=0;for(let i=ds.length-1;i>=0&&(y.get(ds[i])||0)<x.get(ds[i])*.985;i--)n++;const old=ds.slice(0,ds.length-n),okOld=old.length&&old.filter(d=>near(x.get(d),y.get(d)||0,.01,abs)).length/old.length;
      if(n>=1&&n<=ds.length*.6&&okOld>=.8){const from=ds[ds.length-n],next=new Map(b);for(const[q,v]of a)if(D(q)>=from)next.set(q,v);apply('late',next,{days:ds.slice(-n)})}}}

  // 9. what is left
  const left=[];for(const q of new Set([...a.keys(),...b.keys()])){const v=a.get(q)||0,w=b.get(q)||0;if(!near(v,w,.001,abs))left.push({day:useDay?D(q):null,camp:useCamp?label.get(C(q))||'(no name)':null,a:v,b:w})}
  left.sort((p,q)=>Math.abs(q.a-q.b)-Math.abs(p.a-p.b));const rest=sum(b)-totalA;
  const all=group(B),diff=[];for(const q of new Set([...a.keys(),...all.keys()])){const v=a.get(q)||0,w=all.get(q)||0;if(!near(v,w,.001,abs))diff.push({day:useDay?D(q):null,camp:useCamp?label.get(C(q))||'(no name)':null,a:v,b:w})}
  diff.sort((p,q)=>(p.day-q.day)||String(p.camp).localeCompare(String(q.camp)));
  return{metric,totalA,totalB,gap:totalB-totalA,findings,rest,left,diff,rows:new Set([...a.keys(),...all.keys()]).size,rowsOff:rowsOff0,daily:useDay?series(daily(a),daily(all)):null,useDay,useCamp}}
function series(x,y){return[...new Set([...x.keys(),...y.keys()])].sort((p,q)=>p-q).map(d=>[d,x.get(d)??null,y.get(d)??null])}
export const safeCell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s)&&!/^-?\d+(\.\d+)?$/.test(s))s="'"+s;return/[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
export const toCSV=r=>'\uFEFF'+[['date','campaign','report_a','report_b','difference'],...r.diff.map(d=>[d.day==null?'':dayText(d.day),d.camp??'',+d.a.toFixed(4),+d.b.toFixed(4),+(d.b-d.a).toFixed(4)])].map(x=>x.map(safeCell).join(',')).join('\r\n');
