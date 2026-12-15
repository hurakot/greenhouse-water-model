/* Чистые функции расчёта: те же формулы, что в Excel. */
const sum = xs => xs.reduce((a,b)=>a+b,0);
const mean = xs => sum(xs)/xs.length;
function prepare(data){
 const groups={}; for(const d of data.daily){const m=d.date.slice(0,7);(groups[m]??=[]).push(d.I-d.D);}
 const periods=[]; for(let i=0;i<data.daily.length;i+=7){const days=data.daily.slice(i,i+7);periods.push({k:periods.length+1,start:days[0].date,end:days.at(-1).date,q:sum(days.map(d=>mean(groups[d.date.slice(0,7)]))),fact:sum(days.map(d=>d.I-d.D))});}
 const qbar=data.runs.map(mean);
 const scenarios=data.scenarios.map(s=>({name:s.name,q:qbar.map((q,i)=>{const k=i+1;const [a,b,c]=s.g;return q*(k<=12?a+(b-a)*(k-1)/11:b+(c-b)*(k-12)/12);})}));
 return {periods,qbar,scenarios};
}
function balance(q,C,W0=0){
 let W=W0;const rows=q.map((q,k)=>{const prev=W,U=Math.max(0,C-prev),A=prev+U,B=Math.min(q,A),L=Math.max(0,q-A),O=Math.max(0,A-B-C);W=A-B-O;return {k:k+1,q,prev,U,A,B,L,O,W,error:prev+U-B-O-W};});
 return {rows,q:sum(q),U:sum(rows.map(r=>r.U)),L:sum(rows.map(r=>r.L)),O:sum(rows.map(r=>r.O)),W,peak:Math.max(...q),error:Math.max(...rows.map(r=>Math.abs(r.error)))};
}
function success(data,C){return data.runs[0].map((_,j)=>Math.max(...data.runs.map(row=>row[j]))).filter(x=>x<=C+1e-9).length/data.runs[0].length;}
// Оперативный баланс в абсолютных литрах, без возврата дренажа во время полива.
function currentIrrigation(q,C,W){
 if(![q,C,W].every(Number.isFinite)||q<0||C<=0||W<0||W>C)throw new RangeError('Недопустимые параметры');
 const U=Math.min(Math.max(0,q-W),C-W),A=W+U,B=Math.min(q,A),L=Math.max(0,q-B),end=Math.max(0,A-B);
 return {q,C,W,U,A,B,L,end,error:W+U-B-end};
}
if(typeof module!=='undefined')module.exports={prepare,balance,success,currentIrrigation};
