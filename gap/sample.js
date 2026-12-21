// Two made-up reports of the same month. Report B has four planted faults.
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647,r=rnd(77);
const C=[['Brand search',84],['Running shoes, search',212],['Performance Max, all products',296],['Remarketing',61],['Winter jackets, shopping',148]];
const day=d=>`2026-11-${String(d).padStart(2,'0')}`,rows=[];
for(let d=1;d<=30;d++)for(const[c,m]of C){const w=((d%7)<2?.72:1)*(.8+r()*.4)*(d>22&&d<30?1.35:1),cost=Math.round(m*w*100)/100,cl=Math.round(cost/(.7+r()*.5));rows.push([d,c,cost,cl])}
const q=c=>c.includes(',')?`"${c}"`:c,H='Date,Campaign,Cost,Clicks\n';
export const A=H+rows.map(([d,c,x,k])=>`${day(d)},${q(c)},${x.toFixed(2)},${k}`).join('\n');
const b=[];for(const[d,c,x,k]of rows){if(d===12||d===13||c==='Remarketing')continue;const f=d===30?.41:d===29?.78:1,l=`${day(d)},${q(c)},${(x*f).toFixed(2)},${Math.round(k*f)}`;b.push(l);if(d===19)b.push(l)}
export const B=H+b.join('\n');
