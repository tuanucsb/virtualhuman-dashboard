/* Paired forecasts and observed limits always use the same scale within a panel. */
function intervalPlot(groups,lo,hi,step,unit){
 const X=x=>305+(x-lo)*488/(hi-lo),height=groups.length*50+64
 let s='<svg viewBox="0 0 1000 '+height+'" role="img" aria-label="'+unit+' interval comparison">'
 for(let t=lo;t<=hi;t+=step){
  s+='<text x="'+X(t)+'" y="19" text-anchor="middle">'+t+'</text><path d="M'+X(t)+' 26V'+(height-20)+'" stroke="'+(t?'#dee7ef':'#91a5b7')+'"/>'
 }
 const colors=['#007568','#9a580c','#704799']
 s+='<text x="5" y="19">'+unit+'</text>'
 ;['Observed','M17','M18'].forEach((l,j)=>s+='<text text-anchor="middle" x="'+(845+61*j)+'" y="19">'+l+'</text>')
 groups.forEach(([label,trial,series],i)=>{
  const y=52+i*50
  s+='<a href="'+d.nav[trial]+'"><text x="5" y="'+y+'">'+esc(label)+'</text>'
  series.forEach(([v,l,h],j)=>{
   const k=y-14+j*10
   s+='<g fill="'+colors[j]+'"><title>'+esc(label)+' · '+(l==null?fmt(v):ci([v,l,h]))+'</title>'
   if(l!=null)s+='<path d="M'+X(l)+' '+k+'H'+X(h)+'" stroke="'+colors[j]+'" stroke-width="2.5"/>'
   s+='<circle cx="'+X(v)+'" cy="'+k+'" r="3.6"/><text x="'+(845+61*j)+'" text-anchor="middle" y="'+y+'" style="fill:'+colors[j]+'">'+fmt(v)+'</text></g>'
  })
  s+='</a>'
 })
 return '<p><b style="color:#007568">● Observed mean or rate [95% CI]</b>　<b style="color:#9a580c">● M17 [95% range]</b>　<b style="color:#704799">● M18 [95% range]</b></p><div class="chart">'+s+'</svg></div>'
}
function withdrawalPanel(){
 const a=d.evidence18.withdrawal
 const rows=d.m18.filter(r=>r.trial==='ELLDOPA'&&effectRow(r))
 const plot=a.map((r,i)=>[r.arm,'ELLDOPA',[[r.actual,r.lo,r.hi],[r.M17,rows[i].m17_low,rows[i].m17_high],r.full]])
 return '<section id="washout"><h2>ELLDOPA · What remains after withdrawal?</h2>'+
 '<p>The fitted slow-state half-life is '+ci(d.evidence18.calibration.half)+' days (median and 95% credible interval). Week 42, active minus placebo. All three M18 medians move farther from the trial. The largest dose still misses by '+fmt(a[2].full[0]-a[2].actual)+' UPDRS points. The ranges include uncertainty in the plasticity decay rate.</p>'+
 intervalPlot(plot,-16,4,2,'UPDRS points')+
 '<details><summary>Vary the withdrawal model</summary>'+
 tab(['Dose','M18','M17 persistence','30 d bound','120 d bound','Memory cleared'],a.map(r=>[r.arm,ci(r.full),ci(r.m17_decay),ci(r.bound30),ci(r.bound120),ci(r.clear)]))+
 '<p>The two-stage fit uses day 1, 8 and 15 changes in 15 levodopa recipients. M17 persistence restores the previous half-life distribution and fixed reference amplitude inside the M18 dopamine model. Varying the prior upper bound tests dependence on the allowed duration. Clearing removes slow memory after taper.</p></details></section>'
}
function rescuePanel(rows){
 if(!rows.length)return ''
 const all=!d.name
 const subset=all?rows.filter((r,i)=>rows.findLastIndex(v=>v.trial===r.trial&&v.arm===r.arm)===i&&rows.find(v=>v.trial===r.trial).arm===r.arm):rows
 const values=subset.map(r=>[(all?r.trial:r.arm)+' · '+r.when,r.trial,[[r.actual,r.lo95,r.hi95],[r.M17,r.m17_low,r.m17_high],[r.M18,r.pred_low,r.pred_high]]])
 const wins=rows.filter(r=>Math.abs(r.error)<Math.abs(r.M17-r.actual)).length
 return '<section id="rescue"><h2>When is additional therapy needed?</h2><p>'+(all?'Final reported checkpoint for the control or delayed group. Across all arms and checkpoints, ':'')+'M18 is closer than the M17 model in '+wins+' of '+rows.length+' comparisons. Decisions follow the assessment. A new dose can affect later scores only.</p>'+
 intervalPlot(values,0,100,20,'Cumulative percentage')+
 '<small>Events include initiation, additional medication, protocol transfer or withdrawal. The definitions differ across studies. Wilson intervals use counts and randomized N. SURE-PD3 supplies time-to-event estimates without confidence limits in this extraction. Decisions are aligned to the nearest visit.</small>'+
 '<details><summary>All decisions and symptom sensitivity</summary>'+
 tab(['Study / arm','Reported by','Model visit','Observed % [95% CI]','M17 %','M18 %','PPMI timing %','Expected function %','Symptoms disabled %'],rows.map(r=>[trail(r.trial)+' · '+esc(r.arm),r.when,weekLabel(r.visit_week),r.lo95==null?fmt(r.actual):ci([r.actual,r.lo95,r.hi95]),ci([r.M17,r.m17_low,r.m17_high]),ci([r.M18,r.pred_low,r.pred_high]),ci([r.selected,r.selected_low,r.selected_high]),ci([r.population,r.population_low,r.population_high]),ci([r.calendar,r.calendar_low,r.calendar_high])]))+
 '<p>Disabling symptom dependence retains the visit calendar and individual thresholds. PPMI timing retains the half-year risk anchors. Expected function replaces patient-specific Part II change with the population reference. LEAP early transfer retains the same dose. LEAP decisions exclude the mandatory week-40 start.</p></details></section>'
}

function thresholdPanel(rows){
 const scenarios=[['M17','M17'],['selected','PPMI half-year timing'],['population','Population Part II'],['fixed_share','Fixed Part II share'],['unshrunk','Full individual weight'],['M18','M18 · partial weight']]
 const mae=k=>rows.reduce((s,r)=>s+Math.abs(r[k]-r.actual),0)/rows.length
 const colors=scenarios.map(([k])=>k==='M18'?'#007568':k==='M17'?'#9a580c':'#62788a')
 const bars=scenarios.map(([k,title],i)=>{
  const y=30+i*41,v=mae(k),width=v*27
  return '<text x="0" y="'+y+'">'+title+'</text><rect x="228" y="'+(y-14)+'" height="18" rx="3" width="'+width+'" fill="'+colors[i]+'"/><text x="'+(238+width)+'" y="'+y+'">'+fmt(v)+'</text>'
 }).join('')
 return '<section id="threshold"><h2>How much does the rescue rule matter?</h2>'+
 '<p>Mean absolute error across '+rows.length+' reported checkpoints in percentage points. Lower is better. Each paired M18 run changes one assumption.</p>'+
 '<div style="max-width:860px"><svg viewBox="0 0 722 255" role="img" aria-label="Rescue rate error by scenario">'+bars+'</svg></div>'+
 '<small>M18 interpolates cumulative hazard between yearly anchors. It gives individual deviations from expected disability about half weight. Compare assumptions at the same checkpoints. These repeated checks cover different event definitions. They cannot establish individual accuracy.</small></section>'
}
function protocolPanel(){
 const a=d.homeostasis,[group,basis,url]=a.rule
 const empty=a.empty_counts.flat().reduce((s,v)=>s+v,0)
 return '<section><h2>How this protocol handles rescue</h2><p>'+esc(basis)+' '+link(url,'Study source')+'</p>'+
 (group?'<p>Scenario group · '+esc(group)+'　 MDS-UPDRS Part II midpoint · <b>'+fmt(a.cut)+' points of worsening</b></p><small>This midpoint changes initiation hazard smoothly. It is a modeling assumption. The trial does not supply this numerical rule. No observed start counts determine the decision.</small>':'')+
 (empty?'<p>In '+empty+' simulated arm visits everyone was censored. Those visits receive zero slope weight and are omitted from visit ranges.</p>':'')+
 '<details><summary>Functional change in each simulated arm</summary><p>Latent Part II change in MDS-equivalent points, after censoring or carry-forward and before score corrections. These are synthetic arm means. Intervals cover the central 95% of draws.</p>'+
 tab(['Week',...d.design.arms.map(r=>esc(r[0]))],d.design.weeks.map((w,j)=>[weekLabel(w),...a.paths.map(path=>ci(path.functional[j]))]))+'</details></section>'
}

function disabilityPanel(){
 const a=d.functionRows
 if(!a?.length)return ''
 return '<section id="disability"><h2>Daily living · Part II</h2><p>Change at the study endpoint. Higher scores mean greater disability. TEMPO reports treatment minus placebo. Other rows show arm means.</p>'+
 tab(['Study / arm','Scale','Observed [95% CI]','M17 [95% range]','M18 [95% range]'],a.map(r=>[
 trail(r.trial)+' · '+esc(r.arm),esc(r.unit),ci([r.actual,r.lo95,r.hi95])+'<small>'+esc(r.method)+'</small>',
 ci([r.M17,r.m17_low,r.m17_high]),ci([r.M18,r.pred_low,r.pred_high])]))+
 '<small>Simulations estimate mean function without added Part II measurement noise. PASADENA and SPARK include visits through treatment initiation. TEMPO compares carried-forward mean differences with adjusted contrasts. '+link('m18_partII.csv','Download all Part II comparisons')+'</small></section>'
}

function drugLabel(name){
 return ({ELLDOPA:'Levodopa withdrawal',LEAP:'Delayed levodopa',TEMPO:'MAO-B scenario','FAIRPARK-II':'Iron and synthesis scenario',PASADENA:'α-synuclein scenario'})[name]||'Zero direct study drug effect'
}
function archive16(){
 return '<details id="archive16"><summary>M16 biological benchmarks · historical comparison</summary>'+mechanismScreen()+'</details>'
}
function pathways18(){
 const rows=d.evidence18.pathways.filter(r=>!d.name||r.trial===d.name)
 if(!rows.length)return ''
 const notes={TEMPO:'Rasagiline reduces the assumed MAO-B fraction of cytosolic dopamine loss. Platelet inhibition is an exposure proxy. The raw circuit produces little change. The M18 estimate borrows the magnitude from a Japanese trial at 1 mg.',
 'FAIRPARK-II':'Deferiprone reduces an iron-dependent synthesis term. The caudate MRI proxy comes from an independent pilot. How much chelation alters dopamine synthesis in humans remains unknown.',
 PASADENA:'Prasinezumab exposure and estimated CSF binding reduce a fraction of α-synuclein accumulation. Changes in neuronal survival over 52 weeks are small.'}
 return '<section id="pathways"><h2>Does the drug pathway change the prediction?</h2>'+
 '<p>Active minus placebo in each trial’s units. Zero transfer reruns the same participants and decisions with the drug pathway disabled.</p>'+
 tab(['Study / dose','Observed [95% CI]','M17','M18 [95% range]','Zero transfer [95% range]','Shift / SE'],rows.map(r=>[trail(r.trial)+' · '+esc(r.arm),ci([r.actual,r.lo,r.hi]),fmt(r.M17),ci(r.full),ci(r.null),r.gap_se.toFixed(3)]))+
 (rows.some(r=>r.raw)?'<h3>Rasagiline · what does the clinical calibration add?</h3>'+
 tab(['Dose','Circuit only [95% range]','Japan effect converted [95% CI]','M18 [95% range]'],rows.filter(r=>r.raw).map(r=>[r.arm,ci(r.raw),ci(r.constant),ci(r.full)]))+
 '<small>The external 1 mg effect sets the scale for both doses. The constant comparison converts the Japanese trial estimate without modeling a dose difference. The raw circuit misses both effects.</small>':'')+
 [...new Set(rows.map(r=>r.trial))].map(k=>'<p>'+notes[k]+'</p>').join('')+
 '<small>Shift is the absolute change from zero transfer in units of the observed standard error. The rates linking target engagement to tissue biology are hypotheses. '+link('equations.html','Review equations and assumptions')+'</small></section>'
}
