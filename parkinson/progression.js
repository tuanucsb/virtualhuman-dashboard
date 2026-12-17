function m11check(rows,overview=false){
 return tab([overview?'Trial / arm':'Arm','Observed [95% CI]','M10','M11 [95% range]','With events [95% range]','M11 error [95% CI]','p / Holm p','Tail'],rows.map(r=>[
  (overview?trail(r.trial)+'<small>'+esc(r.unit)+'</small>':'')+(overview&&r.arm=='Placebo'?'':esc(r.arm)),observed(r),fmt(r.M10),
  '<b>'+ci([r.M11,r.pred_low,r.pred_high])+'</b>',r.conditional?ci([r.conditional,r.conditional_lo,r.conditional_hi]):'—',
  ci([r.error,r.error_low,r.error_high]),'<span class="'+(r.holm_p<.05?'alert':'')+'">'+p(r.point_p)+' / '+p(r.holm_p)+'</span>',
  p(r.predictive_tail)+'<small class="'+(r.actual_in_pi=='True'?'':'alert')+'">'+(r.actual_in_pi=='True'?'Inside':'Outside')+'</small>']))
}
function comparison(){
 const arm=d.scores.filter(r=>['controls','active','null_active','leap_arms'].includes(r.family))
 const eff=d.scores.filter(r=>['effects','null_effects','delayed'].includes(r.family))
 const wash=d.scores.filter(r=>r.family=='wash_in')
 const base=arm[0]
 let text='<section><h2>M11 · Arm changes and randomized comparisons</h2>'+note+
 '<p>Tests compare the primary M11 median with the study estimate. With events uses the reported aggregate treatment history when available and cannot count as an independent forecast.</p>'+
 m11check(arm)+'<h3>'+(d.name=='LEAP'?'Early minus delayed':'Active minus placebo')+'</h3>'+m11check(eff)+
 '<p class="sub">'+esc(d.obs.locator)+'</p>'+methods()
 if(wash.length)text+='<h3>First three months · additional check</h3><p>The annual slope misses the initial improvement. These registry V03 changes in points are compared to week 12, the nearest grid visit. Holm adjustment covers the two arms separately from the primary outcome.</p>'+m11check(wash)
 if(d.name=='ELLDOPA')text+='<h3>Persistence after withdrawal</h3><p>Changing the washout assumption reduces predicted benefit. Compare the same M11 cohorts with their earlier decay law.</p>'+tab(['Arm','Earlier decay','M11 · 3-day taper','Observed'],eff.map(r=>[r.arm,fmt(r.alternative_decay),fmt(r.M11),fmt(r.actual)]))
 text+='<details><summary>What changes without the marker link or pace groups?</summary>'+
 tab(['Arm','M11','No circuit deviation','No pace offset','Observed','M10 interval score','M11 interval score'],arm.map(r=>[r.arm,...[r.M11,r.no_link,r.no_pace,r.actual,r.M10_IS,r.M11_IS].map(fmt)]))+
 '<small>The ablations remove one clinical term at a time. The biological state and levodopa response remain. Interval scores penalize wide ranges and misses. Lower is better within each endpoint.</small></details></section>'
 return text
}
function eventPanel(){
 const info=d.policy
 let data=[]
 if(info.counts||info.percent){
  const times=info.week||info.day.map(v=>v/7)
  d.design.arms.forEach(([label,n],i)=>times.forEach((t,k)=>{
   const a=d.model.paths[i].incidence,b=d.latest.paths[i].incidence
   const w=d.design.weeks
   let j=w.findIndex(v=>v>=t)
   const frac=(t-w[j-1])/(w[j]-w[j-1])
   const planned=a[j].map((v,b)=>100*(a[j-1][b]+frac*(v-a[j-1][b])))
   const forecast=b[j].map((v,k)=>100*(b[j-1][k]+frac*(v-b[j-1][k])))
   const actual=info.counts?100*info.counts[i][k]/n:info.percent[i][k]
   data.push([label,info.day?info.day[k]+' d':t+' wk',ci(planned),d.name==='FS-ZONE'?'No new starts':ci(forecast),fmt(actual)+'%'+(info.counts?' ('+info.counts[i][k]+'/'+n+')':''),d.name==='FS-ZONE'?'—':fmt(forecast[0]-actual)])
  }))
 }
 return '<section><h2>Medication and censoring</h2><p>'+esc(info.basis)+'</p>'+
 (data.length?tab(['Arm','By','M11 % [95% range]','M12 % [95% range]','Reported','M12 error (pp)'],data):'')+
 '<small>'+link(info.url,'Event source')+' · M12 uses PPMI initiation windows and treated counts as proxies. Trial-specific events can differ from starting any medication. Percentiles between visits are interpolated. The reconstruction uses aggregate events and modeled times inside each interval. No individual start dates were available.</small></section>'
}
function markerPanel(){
 const markers=d.model.markers
 const week=d.design.weeks
 const names={alpha:'α-synuclein burden',mito:'Mitochondrial stress',lysosome:'Lysosomal capacity',survival:'Neuronal survival',terminal:'Terminal reserve',DAT:'DAT binding',D1:'D1 signal',D2:'D2 signal'}
 return '<section><h2>Biology over time</h2><p>Lower lysosomal capacity slows α-synuclein removal. Protein burden drives mitochondrial stress. Both can further inhibit clearance. Accumulated stress affects survival and terminal reserve. The circuit uses dopamine availability and D1/D2 signaling to modify daily activity and motor scores. DAT is a parallel readout.</p>'+
 '<p class="note">These are modeled reference profiles shared across arms. Their normalized values are neither measured trial biomarkers nor individual prognoses. Clinical pace adds a separate contribution.</p>'+
 '<label>Visit　<select id="bioVisit">'+options(week.map(v=>'Week '+Number(v.toFixed(2))))+'</select></label><div id="markers"></div><h3>Exploratory M11 subpopulations</h3><div id="subgroups"></div>'+
 '<small>Clinical pace and genetic scenarios overlap. Counts belong to the 2,048-profile reference bank. Part III is untreated MDS-UPDRS change even when a trial uses legacy UPDRS. Blood GCase and genetic effects are uncertain. SAA status is excluded as a continuous progression signal.</small>'+
 '<details><summary>All marker values</summary>'+tab(['Week',...Object.values(names)],week.map((t,j)=>[Number(t.toFixed(2)),...Object.values(markers).map(a=>a[j].toFixed(4))]))+'</details></section>'
}
function updateMarkers(){
 const j=+$('bioVisit').value, markers=d.model.markers,w=d.design.weeks
 const names=['α-synuclein burden','Mitochondrial stress','Lysosomal capacity','Neuronal survival','Terminal reserve','DAT binding','D1 signal','D2 signal']
 $('markers').innerHTML=tab(['Model state','Baseline','Selected','Change','Full path · individual scales'],Object.values(markers).map((a,k)=>{
  const lo=Math.min(...a),h=Math.max(...a)-lo||1
  const x=i=>4+190*w[i]/w.at(-1), y=i=>29-25*(a[i]-lo)/h
  const svg='<svg viewBox="0 0 200 33" style="width:200px"><polyline points="'+a.map((v,i)=>x(i)+','+y(i)).join(' ')+'" stroke="#007568" stroke-width="2" fill="none"/><circle cx="'+x(j)+'" cy="'+y(j)+'" r="3" fill="#bc5017"/></svg>'
  return [names[k],a[0].toFixed(3),a[j].toFixed(3),(a[j]-a[0]).toFixed(3),svg]
 }))
 $('subgroups').innerHTML=tab(['Scenario','Profiles','DAT relative to entry','Part III change'],Object.entries(d.model.subgroups).map(([label,a])=>[esc(label),a.n,a.DAT[j].toFixed(3),fmt(a.part3[j])]))
}
