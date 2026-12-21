import fs from'node:fs';import{CAUSES}from'./causes.js';
export function template(){const eng=fs.readFileSync('engine.js','utf8').replace(/^export (function|const|let)/gm,'$1');
 const plain=s=>s.replaceAll('{a}','Google Ads').replaceAll('{b}','BigQuery').replaceAll('{n}','two or more').replaceAll('{pct}','higher or lower by the same share').replaceAll('{f}','the factor');
 const text=Object.fromEntries(Object.entries(CAUSES).map(([k,c])=>[k,[plain(c[0]),plain(c[3])]]));
 return fs.readFileSync('watch.template.js','utf8').replace('@TEXT',()=>JSON.stringify(text,null,1)).replace('@ENGINE',()=>eng.trim())}
