// Customer list cleaner. Runs in the browser. Nothing is uploaded. Never deletes a value without writing it in the Check column.
const ListCleaner=(()=>{
 const parse=(typeof AdReport!='undefined'?AdReport:require('./report.js')).parse;
 const COL={email:/^(e-?mail|email address|e-?mail 1.*value)$/i,phone:/^(phone|phone number|mobile|cell|telephone|tel)$/i,name:/^(name|full name|customer|customer name|contact)$/i,first:/^(first name|first|given name)$/i,last:/^(last name|last|surname|family name)$/i,city:/^(city|town)$/i};
 const TYPO={'gmial.com':'gmail.com','gmai.com':'gmail.com','gmal.com':'gmail.com','gmail.con':'gmail.com','gmail.co':'gmail.com','hotmial.com':'hotmail.com','hotmail.con':'hotmail.com','yaho.com':'yahoo.com','yahoo.con':'yahoo.com','outlok.com':'outlook.com'};
 const caps=s=>{if(!/\p{L}/u.test(s)||(s!=s.toUpperCase()&&s!=s.toLowerCase())||s.replace(/[^\p{L}]/gu,'').length<3)return s;return s.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/\bMc(\p{L})/gu,(m,a)=>'Mc'+a.toUpperCase()).replace(/(['’])S\b/g,'$1s')};
 const digits=s=>{const d=s.replace(/(ext|x)\.?\s*\d+$/i,'').replace(/\D/g,'');return d.length==11&&d[0]=='1'?d.slice(1):d};
 function clean(text,{us=false}={}){
  const R=parse(text);if(R.length<2)throw Error('This file has no rows under the column names.');
  const head=R[0].map(h=>h.trim()),m={};head.forEach((h,i)=>{for(const k in COL)if(m[k]===undefined&&COL[k].test(h))m[k]=i});
  if(m.email===undefined&&m.phone===undefined)throw Error('I need a column named Email or Phone in the first row.');
  const n={rows:R.length-1,merged:0,fixed:0,flagged:0},ex=[],out=[],by={},W=head.length;
  const nameOf=r=>(m.name!==undefined?r[m.name]:[m.first,m.last].filter(i=>i!==undefined).map(i=>r[i]).join(' ')).trim().toLowerCase().replace(/\s+/g,' ');
  for(const raw of R.slice(1)){
   const notes=[];if(raw.length>W&&raw.slice(W).some(x=>x.trim()))notes.push('Extra cells in this row: '+raw.slice(W).join(' | '));
   const r=head.map((h,i)=>{const o=raw[i]||'';let v=o.replace(/[\u00a0\s]+/g,' ').trim();
    if(i===m.email){v=v.toLowerCase();if(v){const d=v.split('@')[1];if(!/^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/.test(v))notes.push('Email looks wrong');else if(TYPO[d])notes.push(`Email may be a typo: ${TYPO[d]}?`)}}
    else if(i===m.phone){if(/\de\+?\d/i.test(v))notes.push('Phone was damaged by Excel');else if(us&&v){const d=digits(v),x=v.match(/(?:ext|x)\.?\s*(\d+)$/i);if(d.length==10)v=`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`+(x?' ext '+x[1]:'');else notes.push('Phone does not have 10 digits')}}
    else if([m.name,m.first,m.last,m.city].includes(i))v=caps(v);
    if(v!=o){n.fixed++;if(v!=o.trim()&&ex.length<4)ex.push([o.trim(),v])}return v});
   const e=m.email===undefined?'':r[m.email],ph=m.phone===undefined?'':digits(r[m.phone]),nm=nameOf(r);let hit=null,maybe=null;
   for(const k of[e&&'e'+e,ph.length>6&&'p'+ph])for(const c of k&&by[k]||[]){const ce=m.email===undefined?'':c.r[m.email],same=!nm||!c.nm||nm==c.nm;
    if(same&&(k[0]=='e'||(nm&&c.nm&&(!e||!ce||e==ce))))hit=hit||c;else maybe=maybe||c}
   const rec=hit||{r,notes,nm,line:out.length};
   if(hit){n.merged++;r.forEach((v,i)=>{if(!v)return;if(!hit.r[i])hit.r[i]=v;else if(hit.r[i].toLowerCase()!=v.toLowerCase()&&!(i===m.phone&&digits(hit.r[i])==digits(v)))hit.notes.push(`Other ${head[i]||'value'}: ${v}`)});for(const t of notes)if(!hit.notes.includes(t))hit.notes.push(t);hit.nm=nameOf(hit.r)}
   else{if(maybe)notes.push(`May be the same customer as row ${maybe.line+2}`);out.push(rec)}
   for(const k of[e&&'e'+e,ph.length>6&&'p'+ph])if(k){by[k]=by[k]||[];if(!by[k].includes(rec))by[k].push(rec)}}
  n.flagged=out.filter(c=>c.notes.length).length;
  const table=[[...head,'Check'],...out.map(c=>[...c.r,[...new Set(c.notes)].join('; ')])];
  return{...n,left:out.length,examples:ex,table,csv:'\uFEFF'+table.map(r=>r.map(v=>/[",\n\r;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v).join(',')).join('\r\n')}}
 return{clean}})();
if(typeof module!='undefined')module.exports=ListCleaner;
