const effectRow=r=>r.family==='delayed'||r.family.endsWith('effects')
const prediction=r=>ci([r.M12,r.pred_low,r.pred_high])
function m12check(rows,overview=false){
 const prior=rows.some(r=>r.M11)
 return tab(['Study / arm','Observed [95% CI]',...(prior?['M11 [95% range]']:[]),'M12 [95% range]','Error [95% CI]','p / Holm p','Predictive tail'],
 rows.map(r=>[(overview?trail(r.trial)+'<small>'+esc(r.unit)+' · W'+Number((+r.week).toFixed(2))+'</small>':'')+esc(r.arm),
 observed(r),...(prior?[r.M11?ci([r.M11,r.prior_low,r.prior_high]):'—']:[]),'<b>'+prediction(r)+'</b>',ci([r.error,r.error_low,r.error_high]),
 '<span class="'+(r.holm_p<.05?'alert':'')+'">'+p(r.point_p)+' / '+p(r.holm_p)+'</span>',
 p(r.predictive_tail)+'<small class="'+(r.actual_in_pi==='True'?'':'alert')+'">'+(r.actual_in_pi==='True'?'Inside':'Outside')+' range</small>']))
}
function sourcePanel(){
 const h=d.history
 const item=(key,j)=>fmt(h[key].mean[j])+' ('+h[key].n[j]+')'
 return '<section><h2>Longitudinal inputs · PPMI</h2><p>Paired MDS-UPDRS changes from baseline with contributing counts. Scores and daily levodopa equivalents use different denominators. The modeled reference adjusts the mixed OFF change for medication uptake.</p>'+
 tab(['Year','Untreated (n)','Mixed OFF (n)','Mixed ON (n)','LED mg/day (n)','Reference','Start proxy'],h.led.map((v,j)=>[j+1,...['untreated','mixed_off','mixed_on'].map(k=>item(k,j)),fmt(v)+' ('+h.led_n[j]+')',j<3?fmt(h.reference[j+2]):'—',j<3?fmt(100*h.risk[[1,3,4][j]])+'%':'—']))+
 '<small>'+link('https://pmc.ncbi.nlm.nih.gov/articles/PMC6001458/','Tables 4s and 6s')+' · '+link('https://pmc.ncbi.nlm.nih.gov/articles/PMC7984449/','Initiation windows')+' · '+link('cohort.json','Inputs and sources')+'. Only years 1–3 enter simulation. The 6-month anchor uses unpaired means. Later untreated samples are highly selected.</small></section>'
}
function effectPlot(rows,model,fields,units){
 const both=model==='M18',rowHeight=both?43:32
 let svg='',y=8
 for(const unit of units){
  const group=rows.filter(r=>r.unit===unit).sort((a,b)=>a.actual-b.actual)
  if(!group.length)continue
  const values=group.flatMap(r=>[+r.lo95,+r.hi95,...fields.map(k=>+r[k]),...(both?[+r.m17_low,+r.m17_high]:[])])
  const step=unit.endsWith('/year')?1:5
  const lo=Math.floor(Math.min(0,...values)/step)*step,hi=Math.ceil(Math.max(0,...values)/step)*step
  const x=v=>270+478*(v-lo)/(hi-lo)
  y+=23
  svg+='<text x="8" y="'+y+'" font-weight="700">'+unit+'</text><text x="780" y="'+y+'">Observed</text><text x="938" y="'+y+'">'+model+'</text>'
  if(both)svg+='<text x="866" y="'+y+'">M17</text>'
  for(let t=lo;t<=hi;t+=step)svg+='<text text-anchor="middle" x="'+x(t)+'" y="'+y+'">'+t+'</text><path stroke="'+(t?'#e0e9ed':'#657985')+'" d="M'+x(t)+' '+(y+5)+'v'+(group.length*rowHeight+10)+'"/>'
  for(const r of group){
   y+=rowHeight
   svg+='<a href="'+d.nav[r.trial]+'"><text x="8" y="'+y+'">'+esc(r.trial+' · '+r.arm+(['M13','M14','M15','M16','M17','M18'].includes(model)&&r.cutoff?' *':''))+'</text>'
   for(const [v,a,b,dy,color,col] of [[r.actual,r.lo95,r.hi95,both?-14:-8,'#007568',780],
        ...(both?[[r.M17,r.m17_low,r.m17_high,-4,'#9a580c',866]]:[]),
        [r[model],r[fields[0]],r[fields[1]],both?6:2,'#704799',938]]){
    svg+='<g fill="'+color+'"><title>'+ci([v,a,b])+'</title><path stroke="'+color+'" stroke-width="2" d="M'+x(a)+' '+(y+dy)+'H'+x(b)+'"/><circle cx="'+x(v)+'" cy="'+(y+dy)+'" r="4"/><text x="'+col+'" y="'+y+'" style="fill:'+color+'">'+fmt(v)+'</text></g>'
   }
   svg+='</a>'
  }
  y+=20
 }
 return '<section id="effectIntervals"><h2>Randomized effects by study</h2><p><b style="color:#007568">● Observed 95% CI</b>　'+(both?'<b style="color:#9a580c">● M17 95% simulation range</b>　':'')+'<b style="color:#704799">● '+model+' 95% simulation range</b>　Negative values favor treatment or earlier start. '+(['M13','M14','M15','M16','M17','M18'].includes(model)?'* Earlier visits used.':'')+'</p><div class="chart"><svg style="min-width:920px" viewBox="0 0 997 '+(y+6)+'">'+svg+'</svg></div></section>'
}
function newChecks(){
 if(!d.m12.length)return ''
 return '<section><h2>M12 · '+(d.name==='SURE-PD3'?'Annual slope before therapy':'Arm changes')+'</h2>'+note+
 m12check(d.m12.filter(r=>!effectRow(r)&&r.family!=='wash_in'))+
 '<h3>'+(d.name==='LEAP'?'Early minus delayed':'Active minus placebo')+'</h3>'+m12check(d.m12.filter(effectRow))+
 (d.name==='SURE-PD3'?'<h3>Week 12 change in points</h3>'+m12check(d.m12.filter(r=>r.family==='wash_in')):'')+
 '<p class="sub">Error is M12 minus observed with the simulated median fixed. The predictive tail uses the full simulation. '+(d.name==='ELLDOPA'||d.name==='LEAP'?'Levodopa uses the PKPD and persistence model.':'This test assumes zero direct drug effect. Randomized differences include arm sampling and measurement noise.')+'</p></section>'
}
function bindingPanel(){
 if(!d.binding.length)return ''
 return '<section><h2>Striatal ¹²³I-β-CIT · Week 40</h2><p>Terminal survival × DAT regulation → relative DAT → tracer-specific binding. '+link('https://pmc.ncbi.nlm.nih.gov/articles/PMC4035714/','PRECEPT at 22 months')+' sets the tracer scale. No direct drug regulation is assumed. The clinical endpoint follows withdrawal at week 42.</p>'+
 ['paired','deficit'].map((group,j)=>'<h3>'+(j?'Baseline deficit subset · 116':'All paired scans · 135')+'</h3>'+tab(['Arm','Measure','Observed [95% CI]','M12 [95% range]','Error','Holm p'],d.binding.filter(r=>r.family.startsWith(group)).map(r=>[esc(r.arm),r.family===group?'Change (%)':'vs placebo (pp)',ci([r.actual,r.lo95,r.hi95]),prediction(r),fmt(r.error),p(r.holm_p)]))).join('')+
 '<small>Overlapping populations. The full calculation conditions on observed scan composition. The subgroup difference is descriptive. Assay, regional and treatment effects are unresolved. The tracer does not drive clinical scores.</small></section>'
}
function extension(){
 const a=d.design,g=d.registry
 const docs=g.files.map(([label,file])=>link('https://cdn.clinicaltrials.gov/large-docs/'+g.id.slice(-2)+'/'+g.id+'/'+file,label))
 const evidence=g.rows.length?'<section class="ledger"><div class="row"><h2>Registry evidence</h2><button id="save">Download rows</button></div><div class="row"><input id="search" type="search" aria-label="Find a measure" placeholder="Search measures or arms"><select aria-label="Data type" id="kind"><option>All sections</option>'+[...new Set(g.rows.map(r=>r[0]))].map(v=>'<option>'+esc(v)+'</option>').join('')+'</select><span id="count"></span></div><div id="ledger"></div></section>':''
 return '<header><div class="tag">M18 expansion · '+esc(a.drug)+'</div><h1>'+d.name+'</h1><strong>'+a.endpoint+' · '+a.unit+'</strong><p>'+esc(a.implementation)+'</p></header>'+
 '<section><h2>Protocol and population</h2><p>'+[link(a.paper,'Study source'),link('https://clinicaltrials.gov/study/'+g.id+'?tab=results',g.id),...docs].join('　')+'</p>'+tab(['Arm','Randomized','Baseline',...(d.starts?['Reported starts','M12 simulated starts (%)']:[])],a.arms.map(([arm,n,b],i)=>[esc(arm),n,b,...(d.starts?[d.starts[i],fmt(100*d.latest.paths[i].incidence.at(-1)[0])]:[])]))+
 '<p>'+esc(d.source)+'</p><small>Zero direct drug effect. The same participants follow identical paths with or without study treatment. No M11 result is available.</small></section>'+
 twinPanel()+'<details><summary>M12 comparison</summary>'+newChecks()+'</details><section><h2>M18 simulated changes from baseline</h2>'+note+
 tab(['Week',...a.arms.map(r=>esc(r[0]))],a.weeks.map((w,j)=>[Number(w.toFixed(2)),...d.homeostasis.paths.map(r=>ci(r.assigned[j]))]))+'</section>'+evidence
}
