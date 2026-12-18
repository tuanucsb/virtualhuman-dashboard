/* Separate axes preserve raw units. Lines join samples, not interpolated dose events. */
function profilePlot(t,s,tracks,day=false){
 const end=t.at(-1),x=v=>178+720*v/end,h=tracks.length*87+47
 let svg='<svg role="img" aria-label="Simulated physiology over '+(day?'hours':'weeks')+'" viewBox="0 0 936 '+h+'">'
 tracks.forEach(([field,label,color,digits],i)=>{
  const a=s[field],lo=Math.min(...a),hi=Math.max(...a),top=18+i*87
  const y=v=>top+60*(hi===lo?.5:(hi-v)/(hi-lo))
  svg+='<text x="0" y="'+(top+19)+'" style="font-weight:600">'+label+'</text>'+
       '<text x="0" y="'+(top+40)+'">'+lo.toFixed(digits)+(hi===lo?'':' to '+hi.toFixed(digits))+'</text>'+
       '<path stroke="#d8e3e7" d="M178 '+top+'h720 M178 '+(top+60)+'h720"/>'
  if(day)for(const dose of [0,5,10])svg+='<path stroke="#b08537" stroke-dasharray="3 3" d="M'+x(dose)+' '+top+'v60"/>'
  svg+='<polyline stroke="'+color+'" stroke-width="2.4" fill="none" points="'+a.map((v,j)=>x(t[j])+','+y(v)).join(' ')+'"/>'
 })
 for(const v of (day?[0,5,10,15,20,24]:[0,end/4,end/2,end*.75,end]))
  svg+='<text x="'+x(v)+'" y="'+(h-17)+'" text-anchor="middle">'+(day?'H': 'W')+Number(v.toFixed(1))+'</text>'
 return '<div class="chart">'+svg+'</svg></div>'
}
function mechanismPanel(){
 const v=d.check
 return '<section id="kinetics"><h2>One day on levodopa · shared dopamine solver</h2>'+
 '<p>ELLDOPA profile 0 on day 279. Gold lines mark three 200 mg doses. Each row has its own scale. GPi and thalamus show dimensionless changes in activity. The final row shows the original thalamic filter for comparison. M18 uses the receptor-driven state on the trial pages.</p>'+
 profilePlot(v.hours,v.trace,[['plasma','Plasma · mg/L','#007568',2],['extracellular','Dopamine · µM','#704799',4],['gpi','GPi','#b05b28',4],['thalamus','Thalamus','#007568',4],['slow','Slow response','#4263a6',5]],true)+
 '<small>15-minute samples from a 2.5-minute integration. Switching off the hypothetical stress term changed week-42 survival by '+(-100*v.feedback_change.survival).toFixed(4)+' percentage points on average in eight simulations. This is a numerical sensitivity check. No human neuronal survival data were used to estimate this effect.</small></section>'
}
function patientPanel(i){
 const a=d.homeostasis.examples[i],s=a.states,w=d.design.weeks
 return '<h3>Inside the same virtual patient · profile '+a.index+'</h3><p>Simulated variant group '+esc(a.variant)+' · clearance '+fmt(a.clearance)+' L/h · volume '+fmt(a.volume)+' L · levodopa schedule '+esc(a.plan)+(a.decision==null?'':'. First decision at '+weekLabel(a.decision))+'. Only levodopa has a direct drug mechanism here. All other study drugs have zero assumed direct effect.</p>'+
 profilePlot(w,{...s,adl:a.functional},[['adl','Part II change', '#a35919',2],['tag','Induction','#704799',4],['plasticity','Plasticity','#007568',4]])+
 '<small>Latent MDS-UPDRS Part II change and dimensionless plasticity states. The tag and memory measure the excess over this person’s untreated course. An untreated profile has no drug-induced memory.</small>'+
 profilePlot(w,s,[['uptake','DAT uptake','#305aa2',4],['recycled','Recycled DA','#007568',4],['mao_a','MAO-A loss','#704799',5],['mao_b','MAO-B loss','#b05b28',5],['gain_d1','D1 gain','#007568',4],['gain_d2','D2 gain','#305aa2',4]])+
 '<small>Uptake, recycling and loss rates are in µM/h. Sensitivities are relative to entry. Values are simulated, including after censoring.</small>'+
 profilePlot(w,s,[['terminal','Terminal fraction','#007568',4],['dat','DAT fraction','#704799',4],['daily','Waking thalamus','#b05b28',4]])+
 '<small>Fractions are relative to entry. Visit samples can fall between doses. Lines join scheduled visits, including latent states after censoring. The thalamic mean uses the last completed waking window.</small>'+
 '<details><summary>Inspect exposure, transmitter, circuit and injury at each visit</summary>'+
 tab(['Visit','mg/day','Plasma mg/L','Brain LD µM','Vesicles µM','DA outside µM','D1','D2','GPi','Thalamus','Old slow','Induction','Plasticity','α-syn','Mito stress','Lysosome','Survival'],w.map((t,j)=>[weekLabel(t),...['dose','plasma','brain','vesicles','extracellular','d1','d2','gpi','thalamus','slow','tag','plasticity','alpha','mito','lysosome','survival'].map(k=>s[k][j].toFixed(k==='dose'?1:5))]))+'</details>'
}

function mechanismScreen(){
 const b=d.screen
 const limits=r=>ci([r.observed,...r.ci])
 const measured=(rows,alternative,places=2)=>tab(['Target','Observed [95% CI]','Full',alternative,'Gap / SE','Screen'],rows.map(r=>[
  esc(r.label),limits(r),r.full.toFixed(places),r.alternative.toFixed(places),
  r.gap_se.toFixed(r.gap_se<.01?5:3),esc(r.status)]))
 const above=b.placebo.filter(r=>r.gap_se>=1)
 const n=b.dose.filter(r=>r.closer==='full').length
 const plot=b.dose.map(r=>{
  const x=v=>140+480*v/2.5
  return '<svg role="img" aria-label="'+esc(r.label)+' dose ratio" viewBox="0 0 680 78">'+
   '<text x="0" y="22">'+esc(r.label)+'</text>'+
   [0,.5,1,1.5,2,2.5].map(t=>'<path d="M'+x(t)+' 6v49" stroke="#d7e3e8"/><text text-anchor="middle" x="'+x(t)+'" y="70">'+t+'×</text>').join('')+
   '<path stroke="#007568" stroke-width="3" d="M'+x(r.ci[0])+' 14H'+x(r.ci[1])+'"/>'+
   [[r.observed,14,'#007568'],[r.full,30,'#704799'],[r.alternative,46,'#9a580c']].map(([v,y,color])=>
    '<circle fill="'+color+'" r="5" cx="'+x(v)+'" cy="'+y+'"><title>'+fmt(v)+'×</title></circle>').join('')+'</svg>'
 }).join('')
 return '<section id="screen"><h2>Can the measurements distinguish the mechanisms?</h2>'+
 '<p>ELLDOPA, week 42. Divide each dose’s placebo-adjusted effect by the 300 mg/day effect. The nonlinear model comes closer on '+n+' of '+b.dose.length+' ratios. It still misses the absolute benefit at 600 mg/day.</p>'+
 '<p><b style="color:#007568">● Observed ratio and 95% CI</b>　<b style="color:#704799">● M16</b>　<b style="color:#9a580c">● Dose-proportional response</b></p>'+
 '<div style="max-width:820px">'+plot+'</div>'+measured(b.dose,'Proportional')+
 '<small>The gap is the absolute difference between models divided by the observed standard error. One SE is a sensitivity threshold. Crossing it does not establish superiority. The ratios share placebo and 300 mg participants. The alternative replaces the entire response curve before the clinical ceiling.</small>'+
 '<details><summary>Check the absolute effects and feedback separately</summary>'+
 '<p>UPDRS points, active minus placebo. The proportional response is closer at the highest dose. Turning off cytosolic stress feedback alone barely changes any contrast.</p>'+
 measured(b.absolute,'Proportional')+measured(b.plasticity,'M15 filter')+measured(b.persistence,'Memory cleared')+measured(b.feedback,'Feedback off',6)+'</details>'+
 (d.name?'':'<details><summary>Check DAT binding, rescue decisions and placebo sensitivity</summary>'+
 '<p>M16 retains the M14 binding checks unchanged. M14 used month 48 in calibration. Both production rows compare feedback on and off and are excluded. The separate early fit uses months 0–24, disables feedback in both runs and compares stress-dependent survival with a refitted constant hazard. Binding is a contralateral putamen proxy.</p>'+
 measured(b.binding,'Alternative',6)+
 '<p>Rescue decisions with and without symptom dependence. Rates are percentages. Only reports with counts enter this screen. The alternative retains the same PPMI timing curve.</p>'+measured(b.symptom,'Symptoms disabled')+measured(b.protocol,'Common midpoint')+measured(b.function,'Expected function')+
 '<p>With decisions held fixed, removing the untreated circuit term moves the baseline placebo median by at least one observed SE in '+above.length+' of '+b.placebo.length+' studies. This is a retrospective diagnostic. All rows use baseline inputs, including PROUD.</p>'+
 measured(b.placebo,'Term off')+'</details>')+
 '<small>'+link('equations.html#screen','Methods and limitations')+' · '+link('mechanisms16.json','Paired results')+'</small></section>'
}
