const ALIAS={orissa:"Odisha"};
const titleCase=s=>s.trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bAnd\b/,"and");
const lines=RAW_CSV.trim().split("\n").slice(1);
const raw=lines.map((l,i)=>{const [s,y,a,k,j]=l.split(",");return{row:i+2,rawState:s,year:+y,accidents:a===""?null:+a,killed:k===""?null:+k,injured:j===""||j===undefined?null:+j}});
const issues=[];let clean=[];const seen=new Set();
raw.forEach(r=>{
  let st=titleCase(r.rawState);
  if(r.rawState!==r.rawState.trim()||r.rawState.trim()!==titleCase(r.rawState)&&r.rawState.trim().toLowerCase()===r.rawState.trim()) issues.push(["Consistency",r.row,`"${r.rawState}"`,"Whitespace or letter-case error","Trimmed and title-cased"]);
  if(ALIAS[st.toLowerCase()]){issues.push(["Consistency",r.row,r.rawState,"Outdated or alias state name","Mapped to "+ALIAS[st.toLowerCase()]]);st=ALIAS[st.toLowerCase()]}
  const key=[st,r.year,r.accidents,r.killed,r.injured].join("|");
  if(seen.has(key)){issues.push(["Uniqueness",r.row,r.rawState,"Exact duplicate record","Row removed"]);return}
  seen.add(key);
  if(r.accidents==null||r.killed==null||r.injured==null){issues.push(["Completeness",r.row,r.rawState,"Missing value in "+["accidents","killed","injured"].filter(f=>r[f]==null).join(", "),"Kept row; excluded from injured chart"])}
  if(r.killed>r.accidents){issues.push(["Validity",r.row,r.rawState,`Killed (${r.killed}) exceeds accidents (${r.accidents})`,"Row excluded from analysis"]);return}
  clean.push({...r,state:st,sev:+(r.killed/r.accidents*100).toFixed(1)});
});
const total=raw.length,cells=total*3,missing=raw.filter(r=>r.accidents==null).length+raw.filter(r=>r.killed==null).length+raw.filter(r=>r.injured==null).length;
const dups=issues.filter(i=>i[0]==="Uniqueness").length,inval=issues.filter(i=>i[0]==="Validity").length,incons=issues.filter(i=>i[0]==="Consistency").length;
const pct=(n,d)=>(100*(1-n/d)).toFixed(1)+"%";
const cards=[["Completeness",pct(missing,cells),`${missing} missing of ${cells} values`,missing?"warn":""],["Uniqueness",pct(dups,total),`${dups} duplicate row(s)`,dups?"warn":""],["Validity",pct(inval,total),`${inval} impossible record(s)`,inval?"bad":""],["Consistency",pct(incons,total),`${incons} naming issue(s)`,incons?"warn":""],["Usable rows",clean.length+" / "+total,"after cleaning",""]];
document.getElementById("score").innerHTML=cards.map(c=>`<div class="sc ${c[3]}"><span>${c[0]}</span><b>${c[1]}</b><span>${c[2]}</span></div>`).join("");
document.querySelector("#issues tbody").innerHTML=issues.map(i=>"<tr>"+i.map(x=>`<td>${x}</td>`).join("")+"</tr>").join("");
const fmt=n=>n.toLocaleString("en-IN");
function bars(metric){const d=clean.filter(r=>r[metric]!=null).sort((a,b)=>b[metric]-a[metric]);const m=d[0][metric];
 document.getElementById("bars").innerHTML=d.map(r=>`<div class="row"><span>${r.state}</span><div class="track"><div class="fill" style="width:${r[metric]/m*100}%"></div></div><span class="num">${fmt(r[metric])}</span></div>`).join("")}
document.getElementById("metric").onchange=e=>bars(e.target.value);bars("accidents");
const bySev=[...clean].sort((a,b)=>b.sev-a.sev),ms=bySev[0].sev;
document.getElementById("sev").innerHTML=bySev.map(r=>`<div class="row"><span>${r.state}</span><div class="track"><div class="fill ${r.sev>=40?"hi":r.sev>=25?"mid":"lo"}" style="width:${r.sev/ms*100}%"></div></div><span class="num">${r.sev}</span></div>`).join("");
(function(){const W=700,H=420,p=50,mx=Math.max(...clean.map(r=>r.accidents)),my=Math.max(...clean.map(r=>r.killed));
 const X=v=>p+v/mx*(W-p-20),Y=v=>H-p-v/my*(H-p-20);
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter of accidents versus killed"><line x1="${p}" y1="${H-p}" x2="${W-20}" y2="${H-p}" stroke="currentColor" opacity=".4"/><line x1="${p}" y1="20" x2="${p}" y2="${H-p}" stroke="currentColor" opacity=".4"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(mx)}" y2="${Y(mx*.4)}" stroke="#c8372d" stroke-dasharray="5 4"/><text x="${W-150}" y="${Y(mx*.4)-6}">40 per 100 line</text><text x="${W/2}" y="${H-12}">Accidents</text><text x="6" y="30">Killed</text>`;
 clean.forEach(r=>{s+=`<circle cx="${X(r.accidents)}" cy="${Y(r.killed)}" r="5" fill="${r.sev>=40?"#c8372d":r.sev>=25?"#e8a200":"#1f7a7a"}"><title>${r.state}: ${fmt(r.accidents)} accidents, ${fmt(r.killed)} killed</title></circle>`;if(r.sev>=40||r.accidents>40000)s+=`<text x="${X(r.accidents)+7}" y="${Y(r.killed)+4}">${r.state}</text>`});
 document.getElementById("scatter").innerHTML=s+"</svg>"})();
const hi=bySev[0],lo=bySev[bySev.length-1],big=[...clean].sort((a,b)=>b.accidents-a.accidents)[0];
document.getElementById("findings").innerHTML=[`${issues.length} data quality issues were found in ${total} raw rows; ${clean.length} rows were usable.`,`${hi.state} has the highest severity index (${hi.sev} killed per 100 accidents).`,`${lo.state} has the lowest (${lo.sev}).`,`${big.state} reports the most accidents (${fmt(big.accidents)}) but its severity index is ${big.sev}, so volume and severity rank states differently.`,`Rankings depend on reporting quality: states with missing or inconsistent records can look safer or worse than they are.`].map(t=>`<li>${t}</li>`).join("");
