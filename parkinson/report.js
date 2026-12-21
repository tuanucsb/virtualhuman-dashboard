'use strict'
const $=id=>document.getElementById(id), d=JSON.parse($('data').textContent)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=x=>Number(x).toFixed(2).replace('-0.00','0.00'), ci=([x,l,h])=>fmt(x)+' ['+fmt(l)+', '+fmt(h)+']'
const p=x=>x<.0001?'&lt;0.0001':Number(x).toFixed(4)
const tab=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const link=(u,s)=>'<a href="'+esc(u)+'">'+esc(s)+'</a>'
const trail=n=>link(d.nav[n],n)
const options=(items)=>items.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('')
const nav='<nav>'+link('index.html','Parkinson’s / Trial audit')+'<div>'+link('m26.html'+(d.name?'?study='+encodeURIComponent(d.name):''),'M26 results')+'　'+link('components24.html','M24 equations')+'　'+link('equations.html','Equations, explained')+'</div><select aria-label="Open study" id="jump"><option value="">Go to trial…</option>'+Object.entries(d.nav).map(([n,u])=>'<option value="'+u+'" '+(n===d.name?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></nav>'
const foot='<footer>Retrospective research · Aggregate comparisons · No clinical use<br>'+['m18.csv','m18_events.csv','m18_visits.csv','m18_partII.csv','m18.json','mechanisms18.json','m17.csv','m17_events.csv','m17_visits.csv','m17_partII.csv','m17.json','mechanisms17.json','m16.csv','m16_events.csv','m16_visits.csv','m16.json','mechanisms16.json','m15.csv','m15_visits.csv','m15_events.csv','m15.json','mechanisms15.json','m14.csv','m14_visits.csv','m14.json','m13.csv','m13_visits.csv','coupling.json','twin.json','m12.csv','validation.json','binding.csv','cohort.json','longitudinal_forecast.json','comparison.csv','progression_forecast.json','switching.json','controls.csv','active.csv','effects.csv','null_active.csv','null_effects.csv','delayed.csv','leap_arms.csv','components.csv','forecast.json'].map(s=>link(s,s)).join('　')+'</footer>'
const note='<small>Observed intervals describe uncertainty in the trial estimate. The prediction range spans the middle 95% of 4,096 simulated trial results. A fixed-median discrepancy can occur even when the observation lies inside this range. Higher scores mean worse symptoms.</small>'
function observed(r){
 return ci([r.actual,r.lo95,r.hi95])+'<small>'+ (r.level!=95?'Approx. 95% · published '+r.level+'% '+ci([r.actual,r.lo,r.hi]):esc(r.method))+'</small>'
}
function checks(rows,overview=false){
 return tab([overview?'Study / arm':'Arm','Observed [95% CI]','Simulated [95% range]','Error [95% CI]','p / Holm p','Predictive tail'],rows.map(r=>[
  (overview?trail(r.trial)+'<small>'+esc(r.unit||'UPDRS points')+'</small>':'')+(overview&&r.arm=='Placebo'?'':esc(r.arm)),observed(r),
  ci([r.M10,r.pred_low,r.pred_high]),ci([r.error,r.error_low,r.error_high]),
  '<span class="'+(r.holm_p<.05?'alert':'')+'">'+p(r.point_p)+' / '+p(r.holm_p)+'</span><small>'+(r.holm_p<.05?'Median differs':'Unresolved')+'</small>',
  p(r.predictive_tail)+'<small class="'+(r.actual_in_pi=='True'?'':'alert')+'">'+(r.actual_in_pi=='True'?'Inside range':'Outside range')+'</small>']))
}
function methods(){
 return '<details><summary>What is being tested?</summary><p>Error equals the simulation median minus the observed estimate. The error interval holds that median fixed. Two-sided t or approximate normal checks use the observed standard error. Holm correction is separate for eight controls, seven original active arms, seven original effects, eight additional active arms, eight additional effects and each LEAP pair. The predictive tail uses the simulated distribution, which already includes observation error. Neither test establishes equivalence.</p><p>Intervals marked published retain the study limits. For the 80% contrasts we also approximate 95% limits assuming normality. ADL means activities of daily living. UPDRS and MDS-UPDRS scales and rates are kept separate.</p></details>'
}
function study(){
 const {name:n,design:a,info:b,registry:g,obs:o}=d,leap=n=='LEAP',sure=n=='SURE-PD3'
 const sources=[link(o.paper||o.url,'Primary publication')]
 if(g.id){
  sources.push(link('https://clinicaltrials.gov/study/'+g.id+'?tab=results',g.id))
  for(const [label,file] of g.files)sources.push(link('https://cdn.clinicaltrials.gov/large-docs/'+g.id.slice(-2)+'/'+g.id+'/'+file,label))
 }
 const labels=a.arms.map(x=>x[0])
 const rows=a.arms.map(([arm,num,base],i)=>{
  const detail=b.details?.[i]
  return [esc(arm),num,base,...(detail?[detail.sd,detail.age_y,detail.male_pct,detail.duration]:[])]
 })
 const first='<header><div class="tag">M18 · '+esc(b.drug)+' · '+esc(drugLabel(n))+'</div><h1>'+esc(n)+'</h1><strong>'+a.arms.reduce((sum,r)=>sum+r[1],0)+' randomized　 /　'+esc(a.endpoint)+'　 /　'+esc(a.unit)+'</strong><p>'+'M18 forecasts each visit before updating the virtual cohort from published arm averages.'+'</p></header>'
 const protocol='<section><div class="grid"><div><h3>Population</h3>'+esc(b.population)+'</div><div><h3>Trial protocol</h3>'+esc(b.actual)+'</div><div><h3>Observation rule</h3>'+esc(d.policy.basis)+'</div></div><div class="sub">'+sources.join('　')+'</div>'+
 '<details><summary>Baseline, eligibility limits and measurement policy</summary>'+tab(['Arm','Randomized','Baseline',...(b.details?['SD','Age (y)','Male %','Duration']:[])],rows)+
 '<small>Arm size and mean baseline enter the simulator. Other baseline descriptors and trial eligibility are context. '+(b.details?'Duration in '+esc(b.details[0].duration_unit_background)+'. ':'')+esc(d.policy.policy)+'</small><p>'+((a.overlap??o.overlap)?'Included in the historical meta-analysis.':'No direct match in the historical arm list.')+' This is a retrospective check.</p>'+
 (g.planned||[]).map(x=>'<small>Registry primary · '+esc(x.join(' · '))+'</small>').join('')+'</details></section>'
 const plot='<section><div class="row"><h2>Change from baseline</h2><label>Study arm　<select id="arm">'+options(labels)+'</select></label></div>'+
 '<fieldset><label>Display　<select id="version"><option value="homeostasis">M18 homeostasis</option><option value="calibrated">M17 calibrated</option><option value="plastic">M16 function and plasticity</option><option value="adaptive">M15 persistence and rescue</option><option value="joint">M14 coupled</option><option value="twin">M13 sequential</option><option value="latest">M12 forecast</option><option value="primary">M11 forecast</option>'+(d.replay?'<option value="replay">M11 with reported events</option>':'')+'<option value="legacy">M10</option></select></label><label><input type="radio" name="mode" value="assigned" checked> With and without study drug</label><label><input type="radio" name="mode" value="difference"> Randomized difference</label><label><input type="radio" name="mode" value="paired"> Same cohort drug effect</label><label><input type="checkbox" id="band" checked> 95% range</label></fieldset>'+
 '<div id="legend" class="sub"></div><div class="chart" id="graph"></div><input id="visit" aria-label="Simulation week" type="range" min="0" max="'+(a.weeks.length-1)+'" value="'+(a.weeks.length-1)+'"><div id="readout"></div><p class="sub" id="caption"></p>'+
 '<small>Simulation times include intermediate calculations. Only the gold markers are observed. '+(sure?'Registry V03 change is shown at week 12. Annual slopes are scored separately.':leap?'Week 40 arm markers show means only. Week 80 arm intervals use the reported analysis counts.':'Unobserved visits have no empirical line or imputed data.')+'</small><details><summary>All simulated visits for this arm</summary><div id="visitTable"></div></details></section>'
 let tests='<section><h2>'+(sure?'Annual rates before dopaminergic therapy':leap?'Week 80 arm changes':'Observed and simulated arm changes')+'</h2>'+note+checks(d.arms)+'<h2>'+(leap?'Early minus delayed start':'Active minus placebo')+'</h2>'+checks(d.effects)+
 '<p class="sub">'+esc(o.locator)+'</p>'+methods()+'</section>'
 if(leap)tests+='<section><h2>Protocol switching sensitivity</h2>'+tab(['Week','Delayed mean ± SD','Early mean ± SD','Scheduled contrast','40% switch at week 20'],o.visits.map(([w,y,s,z,t])=>[w,y+' ± '+s,z+' ± '+t,ci(d.paths[1].difference[a.weeks.indexOf(w)]),ci(d.paths[1].switch_effect[a.weeks.indexOf(w)])]))+'<small>Post hoc scenario. Randomized N differs from week 80 counts of 210 delayed and 207 early. Week 40 has no verified arm-specific denominator here.</small></section>'
 else tests+=diagnostics()
 if(d.parts.length)tests+='<section><h2>Which score components diverge?</h2><small>Part I covers mental or nonmotor symptoms, II daily activities and III motor examination. Model component ranges precede the total-score observation error. These comparisons are descriptive.</small>'+
 tab(['Part','Arm','Observed [95% CI]','Simulated [95% range]','Error','CI source'],d.parts.map(r=>[r.part,r.arm,ci([r.actual,r.lo95,r.hi95]),ci([r.M10,r.pred_low,r.pred_high]),fmt(r.error),esc(r.method)]))+'</section>'
 const ledger='<section class="ledger"><div class="row"><h2>Study evidence</h2><button id="save">Download rows</button></div><p>'+esc(b.marker||'')+'</p>'+
 '<small>Supplemental data from '+(g.id?'registry snapshot '+g.id+' updated '+g.updated+' and ':'')+'selected paper tables. The checks above cover aligned endpoints. Other rows are context only. Coverage excludes unextracted publications, supplements and figure-only visits.</small>'+
 '<div class="row"><input id="search" type="search" aria-label="Find a study measure" placeholder="Search measures or arms"><select aria-label="Data type" id="kind"><option>All sections</option>'+[...new Set(g.rows.map(r=>r[0]))].map(v=>'<option>'+esc(v)+'</option>').join('')+'</select><span id="count"></span></div><div id="ledger"></div>'+
 '<p>'+sources.join('　')+'</p>'+(g.references||[]).map(([id,type])=>link('https://pubmed.ncbi.nlm.nih.gov/'+id+'/',type+' · '+id)).join('　')+'</section>'
 return first+protocol+plot+twinPanel()+'<details><summary>M12 endpoint comparison</summary>'+newChecks()+'</details>'+'<details><summary>Historical M11–M12 event and biomarker checks</summary>'+eventPanel()+bindingPanel()+markerPanel()+'</details>'+'<details><summary>Previous M11 results and event reconstruction</summary>'+comparison()+'</details>'+'<details><summary>Frozen M10 comparison and component checks</summary><p>'+esc(b.diagnosis)+' '+esc(b.modeled)+'</p>'+tests+'</details>'+ledger
}
function diagnostics(){
 const a=d.arms[0]
 return '<section><h2>Does the placebo error explain the result?</h2><p>Placebo includes progression, a transient response, measurement error and any modeled rescue. A shared correction to both arms leaves the treatment difference unchanged.</p>'+
 tab(['Group','Assigned','No transient','No medication','Lower drift anchor','Linear reference'],d.arms.map(r=>[esc(r.arm),...[r.M10,r.no_transient,r.no_medication,r.lower_anchor,r.linear].map(fmt)]))+
 '<small>Changing the 10.7 anchor to 7.45 rescales the underlying trend. The linear untreated reference includes a transient term. These scenarios are sensitivity checks.</small>'+
 (d.obs.adjusted?'<p class="note">The study’s medication-adjusted changes were '+ci(d.obs.adjusted[0])+' for placebo and '+ci(d.obs.adjusted[1])+' for isradipine (95% CIs). These statistical adjustments differ from withholding rescue or measuring OFF scores.</p>':'')+
 tab(['Active arm','Observed placebo + predicted effect','Observed active','Remaining error','Shared progression [95%]',...(d.name=='ELLDOPA'?['No decay effect']:[])],d.effects.map(r=>[r.arm,fmt(r.observed_control_plus_effect),fmt(r.observed_active),fmt(r.anchored_arm_error),ci([r.matched,r.matched_lo,r.matched_hi]),...(d.name=='ELLDOPA'?[fmt(r.no_decay)]:[])]))+
 '<small>Reanchoring uses the observed control after scoring. Adjusted contrasts may differ from subtraction of rounded means. Shared progression replaces the active arm’s untreated component with the control’s in each draw. No decay retains the long fraction through washout where applicable.</small></section>'
}
function draw(){
 const w=d.design.weeks, i=+$('arm').value,j=+$('visit').value, key=document.querySelector('input[name=mode]:checked').value
 const version=$('version').value
 const selected=version=="homeostasis"?d.homeostasis.paths:version=="calibrated"?d.calibrated.paths:version=='plastic'?d.plastic.paths:version=='adaptive'?d.adaptive.paths:version=='joint'?d.joint.paths:version=='twin'?d.twin.paths:version=='latest'?d.latest.paths:version=='legacy'?d.paths:version=='replay'?d.replay:d.model.paths
 const path=selected[i],arm=key=='assigned', diff=key=='difference',leap=d.name=='LEAP',sure=d.name=='SURE-PD3'
 const lines=[[arm?'Assigned':diff?'Randomized difference':'Paired difference',path[key],'#006e68','']]
 if(arm){
  lines.push(['Without study drug',path.without_study,'#b64b2c','8 5'])
  if(d.name=='STEADY-PD III')lines.push(['Without rescue',path.without_medication,'#7944ad','3 4'])
  if(i)lines.push([leap?'Delayed group':'Placebo group',selected[0].assigned,'#305aa2','12 5 3 5'])
 }
 if(version=='homeostasis'&&(arm||diff&&i))lines.push(['M17',d.calibrated.paths[i][key],'#8450ae','4 4'])
 if(version=='calibrated'&&(arm||diff&&i))lines.push(['M16',d.plastic.paths[i][key],'#8450ae','4 4'])
 if(version=='plastic'&&(arm||diff&&i))lines.push(['M15',d.adaptive.paths[i][key],'#8450ae','4 4'])
 if(version=='adaptive'&&(arm||diff&&i))lines.push(['M14',d.joint.paths[i][key],'#8450ae','4 4'])
 if(version=='joint'&&(arm||diff&&i))lines.push(['M13',d.twin.paths[i][key],'#8450ae','4 4'])
 if(version=='twin'&&(arm||diff&&i))lines.push(['M12',d.latest.paths[i][key],'#8450ae','4 4'])
 if(version=='latest'&&(arm||diff&&i))lines.push(['M11',d.model.paths[i][key],'#85729a','4 4'])
 if(version=='primary'&&d.replay&&(arm||diff&&i))lines.push(['With reported events',d.replay[i][key],'#8c4684','4 4'])
 if(version=='legacy'&&leap&&((diff&&i)||(arm&&!i)))lines.push(['Switch scenario',diff?path.switch_effect:path.switch,'#7944ad','3 4'])
 let markers=[]
 if(sure&&arm){
  const v=d.scores.filter(r=>r.family=='wash_in')[i]
  markers.push([12,+v.actual,+v.lo95,+v.hi95])
 }
 if(!sure&&(arm||diff&&i)){
  const rows=arm?[d.arms[i]]:leap?d.effects:[d.effects[i-1]]
  markers=rows.map(r=>[+r.week,+r.actual,+r.lo95,+r.hi95])
  if(arm&&leap)markers.unshift([40,d.obs.visits[0][1+i*2]])
 }
 const band=$('band').checked, values=[0,...markers.flatMap(m=>m.slice(1)),...lines.flatMap(([,arr],k)=>arr.flatMap(v=>!k&&band?v:[v[0]]))]
 const bottom=Math.floor(Math.min(...values)-.5),top=Math.ceil(Math.max(...values)+.5)
 const x=v=>55+865*v/w.at(-1),y=v=>278-236*(v-bottom)/(top-bottom)
 const pts=(arr,k)=>arr.map((v,m)=>x(w[m])+','+y(v[k]))
 let svg='<svg viewBox="0 0 960 324" role="img" aria-label="Simulated change by week, in points">'
 for(let t=0;t<=5;t++){
  const v=bottom+(top-bottom)*t/5
  svg+='<path stroke="#dfe8eb" d="M55 '+y(v)+'H920"/><text x="44" text-anchor="end" y="'+(y(v)+4)+'">'+v.toFixed(1)+'</text>'
  svg+='<text x="'+x(w.at(-1)*t/5)+'" text-anchor="middle" y="300">'+(w.at(-1)*t/5).toFixed(1).replace(/\\.0$/,'')+'</text>'
 }
 svg+='<text x="460" y="320">Week</text><path stroke="#91a6b4" d="M55 '+y(0)+'H920"/>'
 d.info.events.forEach(([week,text],k)=>{
  const a=x(week)
  svg+='<path stroke="#abbcc5" stroke-dasharray="2 4" d="M'+a+' 38V278"/><text text-anchor="'+(week>w.at(-1)*.75?'end':'middle')+'" x="'+a+'" y="'+(k%2?32:16)+'">'+esc(text)+'</text>'
 })
 if(band)svg+='<polygon fill="#d5efec" opacity=".75" points="'+[...pts(path[key],1),...pts(path[key],2).reverse()].join(' ')+'"/>'
 svg+='<path stroke="#779098" d="M'+x(w[j])+' 40V278"/>'
 for(const [,arr,color,dash] of lines)svg+='<polyline fill="none" stroke="'+color+'" stroke-dasharray="'+dash+'" stroke-width="2.6" points="'+pts(arr,0).join(' ')+'"/>'
 svg+='<circle cx="'+x(w[j])+'" cy="'+y(path[key][j][0])+'" r="4" fill="#006e68"/>'
 for(const [v,m,l,h] of markers){
  if(l!=null)svg+='<path stroke="#946100" stroke-width="2" d="M'+x(v)+' '+y(l)+'V'+y(h)+' M'+(x(v)-6)+' '+y(l)+'h12 M'+(x(v)-6)+' '+y(h)+'h12"/>'
  svg+='<circle cx="'+x(v)+'" cy="'+y(m)+'" fill="#e49c18" stroke="#664108" r="5"><title>Observed '+fmt(m)+'</title></circle>'
 }
 $('graph').innerHTML=svg+'</svg>'
 $('legend').innerHTML=d.design.unit.replace('/year','')+'　'+lines.map(([label,,color,dash])=>'<strong style="color:'+color+'">'+(dash?'┄ ':'━ ')+label+'</strong>').join('　')+(markers.length?'　<b style="color:#946100">● Observed</b>':'')
 $('readout').innerHTML='<span><b>Week '+Number(w[j].toFixed(2))+'</b></span>'+lines.map(([label,arr])=>'<span>'+label+'　'+ci(arr[j])+'</span>').join('')
 $('caption').textContent=(diff?'Independent randomized arms share trial parameters. The contrast includes cohort differences and observation error. ':arm?'Without study drug uses the same profiles. New M18 drug scenarios replay decisions at zero pathway transfer. ':'Paired change equals assigned minus no study drug in the same simulated participants. ')+
 (path.paired.every(v=>v.every(x=>x===0))?'The paired effect is fixed at zero here. Coincident lines overlap. ':'')+'Shading shows the first series’ pointwise 95% simulation range when enabled.'
 $('visitTable').innerHTML=tab(['Week',...lines.map(v=>v[0])],w.map((t,k)=>[Number(t.toFixed(2)),...lines.map(v=>ci(v[1][k]))]))
}
function ledger(){
 const q=$('search').value.toLowerCase(), section=$('kind').value
 const rows=d.registry.rows.filter(r=>(section=='All sections'||section==r[0])&&r.join(' ').toLowerCase().includes(q))
 $('count').textContent=rows.length+' of '+d.registry.rows.length+' rows'
 $('ledger').innerHTML=tab(['Type','Measurement','Group','Reported value','Basis / denominator'],rows.map(r=>r.map(esc)))
 $('save').onclick=()=>{
  const blob=new Blob([JSON.stringify({study:d.name,source:d.obs,registry:d.registry.id,rows},null,2)],{type:'application/json'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=d.name+'-evidence.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
}
$('main').innerHTML=nav+(d.name?trialMenu()+(d.extra?extension():study()):overview())+foot
$('jump').onchange=e=>{if(e.target.value)location.href=e.target.value}
if(d.name){$('visitArm').onchange=twinDraw;twinDraw()}
if(d.extra){
 if(d.registry.rows.length){$('search').oninput=ledger;$('kind').onchange=ledger;ledger()}
}else if(d.name){
 $('arm').value='0'
 $('version').onchange=draw
 $('bioVisit').value=String(d.design.weeks.length-1)
 $('bioVisit').onchange=updateMarkers
 updateMarkers()
 $('search').oninput=ledger
 $('kind').onchange=ledger
 $('arm').onchange=()=>{$('visitArm').value=$('arm').value;twinDraw();draw()}
 $('visit').oninput=draw
 document.querySelectorAll('fieldset input').forEach(el=>el.onchange=draw)
 draw()
 ledger()
}else{
 for(const id of ['scModel','scCI','scRange','scType','scExtra'])$(id).onchange=scatter
 scatter()
 initOverview()
}
