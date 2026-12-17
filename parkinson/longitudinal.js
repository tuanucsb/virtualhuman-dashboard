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
function latestIntro(){
 const ctrl=d.m12.filter(r=>r.family==='controls')
 const effects=d.m12.filter(r=>effectRow(r)&&r.M11)
 const hits=rows=>rows.filter(r=>r.actual_in_pi==='True').length
 const inside=ctrl.filter(r=>r.median_in_ci95==='True').length
 const wins=ctrl.filter(r=>Math.abs(+r.error)<Math.abs(r.M11-r.actual)).length
 const dist=ctrl.filter(r=>+r.M12_IS<+r.M11_IS).length
 const out=effects.filter(r=>r.actual_in_pi==='False').map(r=>r.trial+' '+r.arm)
 return '<header><div class="tag">M12 · 9 repeat trials + 4 expansion studies · Research hold</div><h1>Placebo trajectories and treatment effects</h1>'+
 '<p>On the original eight placebo comparisons, '+inside+' medians fall inside the observed 95% CI. Absolute error improves in '+wins+' and the interval score improves in '+dist+' versus M11. Prediction ranges cover '+hits(effects)+' of '+effects.length+' randomized contrasts.</p></header>'+
 scatterBox()+'<section><h2>Placebo first</h2>'+note+m12check(ctrl,true)+
 '<h3>Additional placebo comparisons</h3>'+m12check(d.m12.filter(r=>r.family==='new_controls'),true)+
 '<p>'+trail('ORCHESTRA')+' adds serial levels. '+trail('LEAP')+' compares two treatment schedules. Expansion studies have no M11 comparator.</p>'+
 '<details><summary>Uncertainty and scoring</summary><p>Point tests hold the model median fixed. Holm correction uses separate endpoint families. The predictive tail already includes simulated observation noise. Lower interval scores reward narrower ranges and penalize misses. The added arms, controls and effects have separate corrections. See '+link('equations.html','the equations')+'.</p></details></section>'+
 sourcePanel()+'<section><h2>How much variability is needed?</h2><p>Only the shared progression spread changes here. Baseline conditioning uses the historical correlation. Each leave-one-out estimate uses the other seven controls. The fixed-speed case retains cohort and measurement variation.</p>'+
 tab(['Trial','Observed','No shared spread','Historical spread','Baseline conditioned','Held out','Held-out log SD'],d.spread.map(r=>[trail(r.trial),fmt(ctrl.find(t=>t.trial===r.trial).actual),...['fixed','unconditional','conditional','loo'].map(k=>'<span class="'+(r[k].covered?'':'alert')+'">'+ci(r[k].range)+'</span>'),ci(r.log_sd)]))+
 '<small>All columns show medians and central 95% ranges. Orange indicates a miss. The held-out analysis is exploratory. The original pooled prior includes some audited studies.</small></section>'+
 '<section><h2>After the first control visit</h2><p>Exploratory updates use the first observed post-baseline value to adjust later simulated results. These are excluded from the forecast scores. LEAP stops at the scheduled switch.</p>'+
 tab(['Trial','Measure','First visit','Later visit','Observed later','Pre-trial [95% range]','Updated [95% range]'],d.updates.map(r=>[trail(r.trial),r.measure,'W'+Number(r.early.toFixed(2))+' · '+fmt(r.input),'W'+Number(r.week.toFixed(2)),fmt(r.observed),ci(r.original),ci(r.updated)]))+'</section>'+
 '<section><h2>Where treatment predictions miss</h2><p>'+esc(out.join(' · '))+'</p><small>These original study estimates fall outside the M12 prediction range. Several drugs still have no modeled direct effect. Select Treatment effects above to see all comparisons and their intervals.</small></section>'
}
function effectPlot(rows,model,fields,units){
 let svg='',y=8
 for(const unit of units){
  const group=rows.filter(r=>r.unit===unit).sort((a,b)=>a.actual-b.actual)
  if(!group.length)continue
  const values=group.flatMap(r=>[+r.lo95,+r.hi95,...fields.map(k=>+r[k])])
  const step=unit.endsWith('/year')?1:5
  const lo=Math.floor(Math.min(0,...values)/step)*step,hi=Math.ceil(Math.max(0,...values)/step)*step
  const x=v=>270+478*(v-lo)/(hi-lo)
  y+=23
  svg+='<text x="8" y="'+y+'" font-weight="700">'+unit+'</text><text x="780" y="'+y+'">Observed</text><text x="902" y="'+y+'">'+model+'</text>'
  for(let t=lo;t<=hi;t+=step)svg+='<text text-anchor="middle" x="'+x(t)+'" y="'+y+'">'+t+'</text><path stroke="'+(t?'#e0e9ed':'#657985')+'" d="M'+x(t)+' '+(y+5)+'v'+(group.length*32+4)+'"/>'
  for(const r of group){
   y+=32
   svg+='<a href="'+d.nav[r.trial]+'"><text x="8" y="'+y+'">'+esc(r.trial+' · '+r.arm)+'</text>'
   for(const [v,a,b,dy,color,col] of [[r.actual,r.lo95,r.hi95,-8,'#007568',780],[r[model],r[fields[0]],r[fields[1]],2,'#704799',902]]){
    svg+='<g fill="'+color+'"><title>'+ci([v,a,b])+'</title><path stroke="'+color+'" stroke-width="2" d="M'+x(a)+' '+(y+dy)+'H'+x(b)+'"/><circle cx="'+x(v)+'" cy="'+(y+dy)+'" r="4"/><text x="'+col+'" y="'+y+'" style="fill:'+color+'">'+fmt(v)+'</text></g>'
   }
   svg+='</a>'
  }
  y+=20
 }
 return '<section id="effectIntervals"><h2>Randomized effects by study</h2><p><b style="color:#007568">● Observed 95% CI</b>　<b style="color:#704799">● '+model+' 95% simulation range</b>　Negative values favor treatment or earlier start.</p><div class="chart"><svg style="min-width:920px" viewBox="0 0 983 '+(y+6)+'">'+svg+'</svg></div></section>'
}
function newChecks(){
 if(!d.m12.length)return ''
 return '<section><h2>M12 · '+(d.name==='SURE-PD3'?'Annual slope before therapy':'Arm changes')+'</h2>'+note+
 m12check(d.m12.filter(r=>!effectRow(r)&&r.family!=='wash_in'))+
 '<h3>'+(d.name==='LEAP'?'Early minus delayed':'Active minus placebo')+'</h3>'+m12check(d.m12.filter(effectRow))+
 (d.name==='SURE-PD3'?'<h3>Week 12 change in points</h3>'+m12check(d.m12.filter(r=>r.family==='wash_in')):'')+
 '<p class="sub">Error is M12 minus observed with the simulated median fixed. The predictive tail uses the full simulation. '+(d.name==='ELLDOPA'||d.name==='LEAP'?'Levodopa uses the PKPD and persistence model.':'This test assumes zero direct drug effect. Randomized differences include arm sampling and measurement noise.')+'</p></section>'
}
function visitChecks(){
 if(!d.visits.length&&!d.extra)return ''
 return '<section><h2>Trajectory · '+(d.visits[0]?.measure||'change')+'s</h2><label>Arm　<select id="visitArm">'+options(d.design.arms.map(a=>a[0]))+'</select></label>'+
 '<p class="sub">Gold shows observed means with 95% CIs. Teal shows the M12 median and shaded 95% range. '+(d.name==='LEAP'?'Purple shows M11. ':'')+esc(d.source)+'</p><div class="chart" id="visitChart"></div><div id="visitRows"></div></section>'
}
function visitDraw(){
 const arm=d.design.arms[+$('visitArm').value][0],rows=d.visits.filter(r=>r.arm===arm)
 const i=+$('visitArm').value
 if(!rows.length){
  const r=d.m12.filter(r=>!effectRow(r))[i]
  rows.push({week:+r.week,actual:+r.actual,lo95:+r.lo95,hi95:+r.hi95,M12:[+r.M12,+r.pred_low,+r.pred_high],method:r.method,error:+r.error})
 }
 const offset=rows[0].measure==='level'?d.design.arms[i][2]:0
 const series=d.design.weeks.map((week,j)=>({week,M12:d.latest.paths[i].assigned[j].map(v=>v+offset),M11:d.model?d.model.paths[i].assigned[j][0]+offset:null}))
 const values=[...rows.flatMap(r=>[r.lo95,r.hi95]),...series.flatMap(r=>[...r.M12,...(d.model?[r.M11]:[])])]
 const lo=Math.floor(Math.min(...values)),hi=Math.ceil(Math.max(...values))
 const x=r=>54+820*r.week/series.at(-1).week,y=v=>234-210*(v-lo)/(hi-lo)
 const pts=f=>series.map(r=>x(r)+','+y(f(r)))
 let svg='<svg viewBox="0 0 930 286">'
 for(let j=0;j<=4;j++){
  const v=lo+(hi-lo)*j/4
  svg+='<path d="M48 '+y(v)+'H894" stroke="#dae6eb"/><text x="3" y="'+(y(v)+4)+'">'+v.toFixed(1)+'</text>'
 }
 svg+='<polygon fill="#d5efec" opacity=".8" points="'+[...pts(r=>r.M12[1]),...pts(r=>r.M12[2]).reverse()].join(' ')+'"/>'
 if(rows[0].M11!=null)svg+='<polyline stroke="#704799" stroke-dasharray="5 4" fill="none" points="'+pts(r=>r.M11).join(' ')+'"/>'
 svg+='<polyline fill="none" stroke="#007568" stroke-width="3" points="'+pts(r=>r.M12[0]).join(' ')+'"/>'
 svg+='<text x="54" y="256" text-anchor="middle">0</text>'
 for(const r of rows)svg+='<path stroke="#946100" stroke-width="2" d="M'+x(r)+' '+y(r.lo95)+'V'+y(r.hi95)+'"/><circle cx="'+x(r)+'" cy="'+y(r.actual)+'" r="5" fill="#d4981e"/><text x="'+x(r)+'" y="256" text-anchor="middle">'+Number(r.week.toFixed(2))+'</text>'
 $('visitChart').innerHTML=svg+'<text x="450" y="280">Week</text></svg>'
 $('visitRows').innerHTML=tab(['Week','Observed [95% CI]','M11','M12 [95% range]','Error','Method'],rows.map(r=>[Number(r.week.toFixed(2)),ci([r.actual,r.lo95,r.hi95]),r.M11==null?'—':fmt(r.M11),ci(r.M12),fmt(r.error),esc(r.method)]))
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
 return '<header><div class="tag">M12 expansion · '+esc(a.drug)+'</div><h1>'+d.name+'</h1><strong>'+a.endpoint+' · '+a.unit+'</strong><p>'+esc(a.implementation)+'</p></header>'+
 '<section><h2>Protocol and population</h2><p>'+[link(a.paper,'Study source'),link('https://clinicaltrials.gov/study/'+g.id+'?tab=results',g.id),...docs].join('　')+'</p>'+tab(['Arm','Randomized','Baseline',...(d.starts?['Reported starts','Simulated starts (%)']:[])],a.arms.map(([arm,n,b],i)=>[esc(arm),n,b,...(d.starts?[d.starts[i],fmt(100*d.latest.paths[i].incidence.at(-1)[0])]:[])]))+
 '<p>'+esc(d.source)+'</p><small>Zero direct drug effect. The same participants follow identical paths with or without study treatment. No M11 result is available.</small></section>'+
 visitChecks()+newChecks()+'<section><h2>Simulated changes from baseline</h2>'+note+
 tab(['Week',...a.arms.map(r=>esc(r[0]))],a.weeks.map((w,j)=>[Number(w.toFixed(2)),...d.latest.paths.map(r=>ci(r.assigned[j]))]))+'</section>'+evidence
}
