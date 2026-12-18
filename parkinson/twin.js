/* M18. Keep estimates made before a visit separate from the fitted states. */
const weekLabel=t=>'W'+Number(Number(t).toFixed(2))
const lastInput=t=>t?weekLabel(t):'Baseline'
function twinTable(rows,overview=false){
 return tab(['Study / arm','Through','Observed [95% CI]','M17 [95% range]','M18 [95% range]','M18 error [95% CI]','Holm p'],rows.map(r=>[
  (overview?trail(r.trial)+'<small>'+esc(r.unit)+' · '+weekLabel(r.week)+'</small>':'')+esc(r.arm),lastInput(r.cutoff),observed(r),
  ci([r.M17,r.m17_low,r.m17_high]),'<b class="'+(r.actual_in_pi==='True'?'':'alert')+'">'+ci([r.M18,r.pred_low,r.pred_high])+'</b>',
  ci([r.error,r.error_low,r.error_high]),p(r.holm_p)]))
}
function twinIntro(){
 const later=d.followups
 const beats=key=>later.filter(r=>Math.abs(r.actual-r.M18[0])<Math.abs(r.actual-(Array.isArray(r[key])?r[key][0]:r[key]))).length
 const covered=key=>later.filter(v=>v[key][1]<=v.actual&&v.actual<=v[key][2]).length
 const placebo=d.m18.filter(r=>r.family.endsWith('controls'))
 const groups=[...new Set(later.map(r=>r.trial+' / '+r.arm))]
 return '<header><div class="tag">M18 · 13 trials · Retrospective · Research hold</div><h1>M18 validation against M17</h1>'+
 '<p>Three trials have repeated arm scores. M18 reduces absolute error versus M17 in <b>'+beats('M17')+' of '+later.length+'</b> later visits, and beats a simple offset in <b>'+beats('offset')+'</b>. Coverage of the 95% prediction ranges changes from '+covered('M17')+' to '+covered('M18')+' observations.</p></header>'+
 scatterBox()+pathways18()+withdrawalPanel()+thresholdPanel(d.rescues)+rescuePanel(d.rescues)+disabilityPanel()+serialPlot()+archive16()+mechanismPanel()+'<section id="followup"><h2>Forecasts after an earlier observation</h2><p>Mean absolute error in each study’s own points. Offset carries the previous unadjusted M18 error forward. Persistence repeats the last observation. Control only withholds active-arm feedback.</p>'+
 tab(['Trial / arm','Measure','Visits','M17','Persistence','Offset','Control only','M18'],groups.map(g=>{
  const a=later.filter(r=>r.trial+' / '+r.arm===g)
  const vals=['M17','persistence','offset','control_only','M18'].map(k=>a.reduce((s,v)=>s+Math.abs(v.actual-(Array.isArray(v[k])?v[k][0]:v[k])),0)/a.length)
  return [trail(a[0].trial)+' · '+esc(a[0].arm),a[0].measure,a.length,...vals.map(v=>v===Math.min(...vals)?'<b class="pass">'+fmt(v)+'</b>':fmt(v))]
 }))+'<small>Repeated visits are correlated. Green marks the smallest error. These retrospective checks use aggregate scores. No participant records were observed.</small></section>'+
 '<section><h2>Placebo outcomes</h2>'+note+twinTable(placebo,true)+
 '<small>Through gives the last observed input. Orange marks estimates outside the simulated range. The annual SURE-PD3 slope stays frozen because week 12 contributes to that same endpoint. ORCHESTRA has absolute levels and LEAP compares schedules.</small></section>'+
 '<section><h2>How the time scales connect</h2><p>A patient’s plasma exposure drives dopamine pools and a recurrent motor circuit every 2.5 minutes. Daily cytosolic stress feeds back to injury. A PPMI curve still supplies much of the clinical trajectory. Correcting arm scores leaves the underlying biology unchanged.</p><p>'+link('equations.html','Inspect equations, solver checks and assumptions')+'</p></section>'+
 '<details><summary>PPMI inputs and earlier M12 checks</summary>'+sourcePanel()+
 tab(['Trial','M12 frozen','M12 first visit update','Observed'],d.updates.map(r=>[trail(r.trial),ci(r.original),ci(r.updated),fmt(r.observed)]))+
 tab(['Trial','No shared spread','Historical','Conditioned','Held out'],d.spread.map(r=>[trail(r.trial),...['fixed','unconditional','conditional','loo'].map(k=>ci(r[k].range))]))+'</details>'
}
function twinPanel(){
 const rows=d.m18, log=d.homeostasis.log, sure=d.name==='SURE-PD3'
 const repeats=log.filter(v=>v.cutoff).length
 const control=rows.find(r=>r.family.endsWith('controls'))
 const ab=d.homeostasis.ablation[0]
 const sensitivity=control?'<p>The placebo median moves by <b>'+fmt(Math.abs(ab.full-ab.no_link)/control.se)+' observed standard errors</b> when the circuit progression term is removed. This descriptive sensitivity check uses the baseline forecast in both runs.</p>':''
 const detail=repeats?repeats+' later arm observations can test a forecast made with earlier data.':sure?'Week 12 updates the trajectory. The annual slope includes that visit, so it is scored from baseline.':'Only a final aligned arm score is available. Its update cannot improve the forecast being tested.'
 return protocolPanel()+pathways18()+disabilityPanel()+(d.name==='ELLDOPA'?withdrawalPanel()+archive16():rescuePanel(d.homeostasis.events))+'<section id="sequence"><div class="row"><h2>Visit forecasts · '+(log[0].measure==='level'?'absolute level':'change from baseline')+'</h2><label>Arm　<select id="visitArm">'+options(d.design.arms.map(a=>a[0]))+'</select></label></div>'+
 '<p>'+detail+(d.name==='PROUD'?' Joint updating shifts the placebo forecast toward the early pramipexole improvement. The zero-effect model cannot separate that signal from shared progression.':'')+'</p><p class="sub"><b style="color:#007568">━ M18 before each visit</b>　<b style="color:#704799">┄ M17</b>　<b style="color:#936000">● Observed mean and 95% CI</b>　Shading covers 95% of simulated results.</p>'+
 '<div class="chart" id="visitChart"></div><div id="visitRows"></div><small>'+esc(d.source||'Arm estimates from the study results below.')+'</small>'+
 '<div id="mechanism"></div><h3>What changed in a synthetic patient?</h3><p>Each participant keeps their own simulated course. All patients in the same simulated arm receive the same clinical correction. Each row shows the estimate after any new observation. The example follows the first simulated participant in the first draw. A dash indicates censoring.</p>'+
 '<div id="virtualState"></div><small>The correction changes predicted scores only. An arm average cannot identify a person’s dopamine level, genotype or neuron count. The example has no matching individual observations.</small></section>'+
 (rows.length?'<section><h2>M18 · '+(sure?'Annual slopes':'Arm changes')+'</h2>'+note+twinTable(rows.filter(r=>!effectRow(r)&&r.family!=='wash_in'))+
 '<h3>Randomized differences</h3>'+twinTable(rows.filter(effectRow))+
 (sure?'<h3>Week 12 change</h3>'+twinTable(rows.filter(r=>r.family==='wash_in')):'')+
 '<small>Through is the latest input to the forecast. Errors hold the simulated median fixed. Orange marks a miss outside the simulation range. Holm correction is by endpoint family.</small></section>':'')+
 '<details><summary>How much does the dopamine-to-score term change the result?</summary>'+
 '<p>Baseline forecast with and without the uncentered circuit replacement of empirical progression. Drug gains and realized treatment decisions remain fixed. Values are changes, or annual rates for SURE-PD3. RMS is the root mean square difference between paired simulations.</p>'+sensitivity+
 tab(['Arm','Full median','Term disabled','RMS difference'],d.homeostasis.ablation.map((r,i)=>[esc(d.design.arms[i][0]),r.full.toFixed(3),r.no_link.toFixed(3),r.rms.toFixed(3)]))+'</details>'
}
function twinDraw(){
 const i=+$('visitArm').value,a=d.design.arms[i],rows=d.homeostasis.log.filter(v=>v.arm===a[0])
 $('mechanism').innerHTML=patientPanel(i)
 const offset=rows[0].measure==='level'?a[2]:0
 const series=d.design.weeks.map((t,j)=>({t,p:d.homeostasis.paths[i].assigned[j].map(x=>x+offset),old:d.calibrated.paths[i].assigned[j][0]+offset}))
 const values=[...series.flatMap(r=>[...r.p,r.old]),...rows.flatMap(r=>[r.lo95,r.hi95])]
 const lo=Math.floor(Math.min(...values)),hi=Math.ceil(Math.max(...values))
 const x=t=>55+822*t/series.at(-1).t,y=v=>232-210*(v-lo)/(hi-lo)
 const pts=f=>series.map(r=>x(r.t)+','+y(f(r)))
 let svg='<svg role="img" aria-label="Visit forecasts versus observations" viewBox="0 0 932 284">'
 for(let j=0;j<=4;j++){
  const v=lo+(hi-lo)*j/4
  svg+='<path d="M48 '+y(v)+'H894" stroke="#dae6eb"/><text x="4" y="'+(y(v)+4)+'">'+v.toFixed(1)+'</text>'
 }
 svg+='<polygon fill="#d5efec" opacity=".8" points="'+[...pts(r=>r.p[1]),...pts(r=>r.p[2]).reverse()].join(' ')+'"/>'+
 '<polyline fill="none" stroke="#007568" stroke-width="3" points="'+pts(r=>r.p[0]).join(' ')+'"/>'+
 '<polyline stroke="#704799" stroke-width="2" stroke-dasharray="6 5" fill="none" points="'+pts(r=>r.old).join(' ')+'"/>'
 const ticks=[0,...rows.map(r=>r.week)]
 if(ticks.at(-1)!==series.at(-1).t)ticks.push(series.at(-1).t)
 for(const t of ticks)svg+='<text x="'+x(t)+'" y="255" text-anchor="middle">'+weekLabel(t)+'</text>'
 for(const r of rows)svg+='<path stroke="#946100" stroke-width="2" d="M'+x(r.week)+' '+y(r.lo95)+'V'+y(r.hi95)+'"/><circle cx="'+x(r.week)+'" cy="'+y(r.actual)+'" r="5" fill="#d4981e"/>'
 $('visitChart').innerHTML=svg+'<text x="434" y="278">Week</text></svg>'
 $('visitRows').innerHTML=tab(['Visit','Through','Observed [95% CI]','M17 [95% range]','M18 [95% range]','Control only','Offset','Error'],rows.map(r=>[
  weekLabel(r.week),lastInput(r.cutoff),ci([r.actual,r.lo95,r.hi95]),ci(r.M17),ci(r.M18),fmt(r.control_only[0]),r.offset==null?'—':fmt(r.offset),fmt(r.M18[0]-r.actual)]))
 $('virtualState').innerHTML=tab(['Visit','Step','Arm before','Arm after','Median shift¹','Example change','Synthetic change [95%]'],d.homeostasis.timeline.map((v,j)=>{
  const z=v.arms[i]
  return [weekLabel(v.week),v.updated?'Update':j?'Propagate':'Initialize',fmt(z.latent[0]),fmt(z.posterior[0]),fmt(z.post_shift[0]),z.example==null?'—':fmt(z.example),ci(z.slot)]
 }))+'<small>¹ Cumulative correction versus the unadjusted clinical state. These values are changes from baseline, even when published visits report absolute levels.</small>'
}

function serialPlot(){
 const colors=['#704799','#007568','#ab6407']
 let body=''
 for(const name of ['LEAP','PROUD','ORCHESTRA']){
  const rows=d.serial.filter(v=>v.trial===name)
  const unit=name==='ORCHESTRA'?'MDS-UPDRS':'UPDRS'
  const vals=rows.flatMap(v=>[...v.M18,v.M17[0],v.lo95,v.hi95])
  const lo=Math.floor(Math.min(...vals)),hi=Math.ceil(Math.max(...vals))
  const x=r=>42+282*(r.week-rows[0].week)/(rows.at(-1).week-rows[0].week)
  const y=v=>215-185*(v-lo)/(hi-lo)
  const pts=f=>rows.map(r=>x(r)+','+y(f(r)))
  let s='<div class="facet"><h3>'+trail(name)+'</h3><small>'+rows[0].arm+' · '+unit+' '+rows[0].measure+'</small><svg viewBox="0 0 350 268" role="img" aria-label="'+name+' control forecast">'
  for(let j=0;j<=4;j++){
   const v=lo+j*(hi-lo)/4
   s+='<path stroke="#dee5ea" d="M36 '+y(v)+'H333"/><text x="30" text-anchor="end" y="'+(y(v)+4)+'">'+v.toFixed(1)+'</text>'
  }
  s+='<polygon fill="#d5efec" opacity=".7" points="'+[...pts(v=>v.M18[1]),...pts(v=>v.M18[2]).reverse()].join(' ')+'"/>'
  for(const [j,k] of ['M17','M18'].entries())s+='<polyline fill="none" stroke="'+colors[j]+'" stroke-width="2.5" stroke-dasharray="'+(j?'':'5 4')+'" points="'+pts(r=>r[k][0]).join(' ')+'"/>'
  for(const r of rows){
   const t=x(r)
   s+='<path stroke="'+colors[2]+'" stroke-width="1.6" d="M'+t+' '+y(r.lo95)+'V'+y(r.hi95)+'"/>'
   for(const [j,v] of [r.M17[0],r.M18[0],r.actual].entries())s+='<circle cx="'+t+'" cy="'+y(v)+'" r="'+(j===2?4:3)+'" fill="'+colors[j]+'"><title>'+weekLabel(r.week)+' · '+['M17','M18','Observed'][j]+' '+fmt(v)+'</title></circle>'
   s+='<text x="'+t+'" y="236" text-anchor="middle">'+(name==='LEAP'?r.week:Math.round(r.week*12/52))+'</text>'
  }
  body+=s+'<text x="180" text-anchor="middle" y="257">'+(name==='LEAP'?'Week':'Month')+'</text></svg></div>'
 }
 return '<section id="serial"><h2>Control trajectories at published visits</h2><p><b style="color:#ab6407">● Observed [95% CI]</b>　<b style="color:#704799">┄ M17</b>　<b style="color:#007568">━ M18 before each update [95% range]</b></p><div class="serialGrid">'+body+'</div><small>Both first forecasts use baseline information only. Each later M18 point can use earlier observations from both arms. LEAP switches to scheduled levodopa at week 40. Lines connect visit estimates.</small></section>'
}
