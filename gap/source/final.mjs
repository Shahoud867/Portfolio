// Numbers for the page: seeds never used while the engine was being written
import{run,FAULTS}from'./bench.mjs';import fs from'node:fs';
let ok=0,ex=0,n=0,sums=0,per={};const sets=[...Object.keys(FAULTS).filter(f=>f!=='noise').map(f=>[f])];const pairs=[['missing','campMissing'],['missing','unit'],['dupDays','factor'],['unit','late'],['campMissing','factor'],['renamed','missing'],['late','missing'],['zone','unit'],['dupDays','campMissing','unit'],['missing','campMissing','factor']];
for(const p of[...sets,...pairs]){let o1=0;for(let s=0;s<200;s++){const o=run(p,5e6+s*31+p.length*7);const good=o.ok&&!o.extra.length;o1+=good;ok+=good;ex+=o.extra.length>0;sums+=o.sums;n++}per[p.join('+')]=o1/2}
let quiet=0,N=400;for(let s=0;s<N;s++)quiet+=run(s%2?['noise']:[],6e6+s).ids.length===0;
console.log(per,{n,ok,ex,sums,quiet,N});
fs.writeFileSync('bench.txt',`I made ${n.toLocaleString('en-US')} pairs of made-up reports with one, two or three known mistakes. The check named exactly the right causes in ${(100*ok/n).toFixed(1)}% of them. In ${N} pairs with no mistake or only random differences, it stayed quiet ${quiet===N?'every time':quiet+' times'}. Real files are messier, so expect less.`);
