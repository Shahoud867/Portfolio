// Ad report: reads daily exports from Google Ads and Meta Ads in the browser. Nothing is uploaded.
const AdReport=(()=>{
 function parse(t){const R=[];let r=[],f='',q=false;t=t.replace(/^\uFEFF/,'');const first=t.split(/\r?\n/).slice(0,4).join('\n'),sep=['\t',';',','].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==sep){r.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);R.push(r);r=[];f=''}else f+=c}
  if(f||r.length){r.push(f);R.push(r)}return R.filter(r=>r.some(x=>x.trim()))}
 const NAMES={day:/^(day|date|reporting starts)$/i,campaign:/^campaign( name)?$/i,spend:/^(cost|spend|amount spent.*)$/i,clicks:/^(clicks|link clicks|clicks \(all\))$/i,results:/^(conversions|conv\.|results|purchases|leads)$/i,value:/^(conv\. value|conversion value|total conversion value|purchases conversion value|website purchases conversion value)$/i};
 const num=s=>{s=String(s||'').replace(/[^\d.,-]/g,'');if(/,\d{1,2}$/.test(s)&&!/\.\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');return parseFloat(s.replace(/,/g,''))||0};
 function day(s){s=String(s||'').trim();let m=s.match(/^(\d{4})-(\d\d)-(\d\d)/);if(m)return Date.UTC(+m[1],m[2]-1,+m[3]);m=s.match(/^[A-Za-z]{3,9}\.? \d{1,2}, \d{4}$/);if(m){const d=new Date(s+' UTC');return isNaN(d)?NaN:+d}return NaN}
 function read(text,file){const R=parse(text);let h=-1,m;for(let i=0;i<Math.min(R.length,12);i++){m={};R[i].forEach((c,j)=>{for(const k in NAMES)if(m[k]===undefined&&NAMES[k].test(c.trim()))m[k]=j});if(m.day!==undefined&&m.spend!==undefined&&m.campaign!==undefined){h=i;break}}
  if(h<0)throw Error(`${file}: I need columns for day, campaign and cost. Export the campaign report split by day.`);
  const src=/amount spent/i.test(R[h].join('|'))?'Meta':'Google',rows=[];let bad=0;
  for(const r of R.slice(h+1)){const c=(r[m.campaign]||'').trim();if(!c||/^total/i.test(r[0])||c=='--')continue;const d=day(r[m.day]);if(isNaN(d)){bad++;continue}const g=k=>m[k]===undefined?0:num(r[m[k]]);rows.push({src,d,c,spend:g('spend'),clicks:g('clicks'),results:g('results'),value:g('value')})}
  if(!rows.length)throw Error(`${file}: no usable days found. Dates should look like 2026-12-14.`);return{rows,bad,src,hasValue:m.value!==undefined}}
 const D=864e5,sum=a=>a.reduce((t,r)=>{for(const k of['spend','clicks','results','value'])t[k]+=r[k];return t},{spend:0,clicks:0,results:0,value:0});
 const ch=(a,b)=>b?Math.round((a-b)/b*100):null;
 function build(rows){const end=Math.max(...rows.map(r=>r.d)),now=rows.filter(r=>r.d>end-7*D),old=rows.filter(r=>r.d<=end-7*D&&r.d>end-14*D),n=sum(now),o=sum(old);
  const cs=[...new Set([...now,...old].map(r=>r.src+'|'+r.c))].map(k=>{const f=r=>r.src+'|'+r.c==k,a=sum(now.filter(f)),b=sum(old.filter(f));return{src:k.split('|')[0],name:k.slice(k.indexOf('|')+1),now:a,old:b,cpr:a.results?a.spend/a.results:null,cprOld:b.results?b.spend/b.results:null}}).sort((a,b)=>b.now.spend-a.now.spend);
  const avg=n.results?n.spend/n.results:null,notes=[],M=x=>'$'+x.toFixed(x<100?2:0).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  const cpr=avg,cprO=o.results?o.spend/o.results:null;
  if(cprO&&cpr){const c=ch(cpr,cprO);notes.push(Math.abs(c)<5?`Each result cost ${M(cpr)}, about the same as last week.`:`Each result cost ${M(cpr)}, ${c>0?'up':'down'} ${Math.abs(c)}% from ${M(cprO)}.`)}
  for(const c of cs){if(c.now.spend>=.1*n.spend&&!c.now.results)notes.push(`${c.name} spent ${M(c.now.spend)} and brought no results. Check it first.`);
   else if(c.cpr&&c.cprOld&&c.cpr>1.3*c.cprOld&&c.now.spend>=.1*n.spend)notes.push(`${c.name} got ${ch(c.cpr,c.cprOld)}% more expensive per result.`);
   else if(c.cpr&&avg&&c.cpr<.7*avg&&c.now.results>=5&&c.now.spend<.35*n.spend)notes.push(`${c.name} is your cheapest source of results at ${M(c.cpr)} each, with only ${Math.round(c.now.spend/n.spend*100)}% of the spend.`)}
  return{end,start:end-6*D,now:n,old:o,campaigns:cs,cpr,cprOld:cprO,notes:notes.slice(0,4),hasOld:old.length>0,money:M,ch}}
 return{read,build,parse}})();
if(typeof module!='undefined')module.exports=AdReport;
