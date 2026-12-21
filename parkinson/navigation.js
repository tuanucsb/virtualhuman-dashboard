/* M18 offline entry points. Trial status and availability of results are separate. */
const explanations={
 ELLDOPA:'All three dose effects are too small. The new withdrawal fit loses benefit faster than M17.',
 TEMPO:'External calibration improves both doses. The unscaled MAO-B pathway still predicts little benefit.',
 LEAP:'The week 40 contrast uses earlier visits. Both groups receive levodopa by week 80.',
 'STEADY-PD III':'The comparison includes symptom-driven rescue. Isradipine has no direct effect in this model.',
 'SURE-PD3':'This is an annual slope before therapy. Early treatment starts change who contributes to the estimate.',
 PASADENA:'Predicted antibody binding changes neuronal survival very little over 52 weeks.',
 SPARK:'Three dose comparisons test a zero-effect assumption for cinpanemab.',
 'FAIRPARK-II':'Iron-dependent synthesis predicts worsening, but only a fraction of the observed harm.',
 'FS-ZONE':'Both groups have background therapy. Pioglitazone has no direct effect in this model.',
 PROUD:'Earlier arm scores inform the estimate. The model misses pramipexole’s symptomatic benefit.',
 QE3:'The observed contrasts are close to zero. This does not establish a CoQ10 mechanism.',
 NOPARK:'The model misses worsening on treatment. A direct nicotinamide effect has not been modeled.',
 ORCHESTRA:'Absolute scores are available. No comparable treatment contrast was extracted.'
}
const studyOrder=Object.keys(explanations)
const sections18={simulations:'Simulated trials',next:'New & next',registry:'Study registry',validation:'Validation',evidence:'Evidence map'}
function switcher(){
 return '<div class="switcher" role="navigation" aria-label="Dashboard views">'+Object.entries(sections18).map(([id,title])=>
 '<a data-panel="'+id+'" href="index.html#'+id+'">'+title+'</a>').join('')+'</div>'
}
function trialMenu(){
 return switcher()+'<div class="trialTabs" aria-label="Trial pages">'+studyOrder.map(n=>'<a '+(n===d.name?'aria-current="page"':'')+' href="'+d.nav[n]+'">'+esc(n)+'</a>').join('')+'</div>'+
 '<div class="why"><b>'+esc(d.name)+' · M18</b>　'+esc(explanations[d.name])+'</div>'
}
function number18(n){return n.toLocaleString('en-US')}
function registryURL(n){return 'https://clinicaltrials.gov/study/'+n}
function pubURL(n){return 'https://pubmed.ncbi.nlm.nih.gov/'+n+'/'}
function pretty(s){return s?s.toLowerCase().replaceAll('_',' ').replace(/^./,x=>x.toUpperCase()):'—'}
function recs(){return registryData.studies.map(r=>Object.fromEntries(registryData.keys.map((k,i)=>[k,r[i]])))}
function summaryCards(records){
 return '<div class="cards18">'+studyOrder.map(n=>{
 const item=d.studies.find(s=>s.name===n),r=d.m18.filter(s=>s.trial===n&&effectRow(s))
 const aligned=r.filter(a=>a.median_in_ci95==='True').length
 const found=records.find(s=>s.simulation===n)
 const status=found?pretty(found.status):'ISRCTN30518857'
 const mark=r.length?aligned+' / '+r.length+' in CI':'Levels only'
 return '<article class="studyCard"><div class="row"><h2>'+trail(n)+'</h2><span class="flag '+(aligned!==r.length?'miss':'')+'">'+mark+'</span></div>'+
 '<b>'+esc(item.drug)+'</b><small>'+number18(item.n)+' randomized · '+esc(item.unit)+' · '+esc(status)+'</small><p>'+explanations[n]+'</p>'+
 '<div class="cardFoot"><span>'+esc(drugLabel(n))+'</span><a href="'+d.nav[n]+'" aria-label="Open '+n+'">View trial →</a></div></article>'
 }).join('')+'</div>'
}
function queuePanel(records){
 return '<header><div class="tag">Research queue · '+registryData.date+'</div><h2>Which studies should we add next?</h2><p>Priorities reflect pathway fit, timing, available outcomes and the work required to compare like endpoints. No new trial has a frozen M18 prediction.</p></header>'+
 [['Plan','Planned · verify before recruitment'],['Monitor','Ongoing · check for existing results'],['Backtest','Published or completed · reconstruct the endpoint']].map(([key,title])=>
 '<h3>'+title+'</h3><div class="cards18">'+registryData.queue.filter(r=>r[1]===key).map(([n,l,label,why,block],i)=>{
 const a=records.find(s=>s.nct===n)
 return '<article><div class="tag">'+(i+1)+'　'+pretty(a.status)+'</div><h2>'+esc(label)+'</h2><small>'+link(registryURL(n),n)+' · '+pretty(a.type)+' · N '+a.enrollment+'</small><p>'+esc(why)+'</p><p class="block"><b>Before simulation</b>　'+esc(block)+'</p><details><summary>Endpoint & dates</summary>'+recordDetail(a)+'</details></article>'
 }).join('')+'</div>').join('')+
 '<small>Published data can coexist with active follow-up. A first-posted date is a registry date. Verify enrollment and prior disclosures before freezing any new prediction.</small>'
}
function recordDetail(a){
 const dates=[['First posted',a.posted],['Start',a.start,a.start_type],['Primary completion',a.primary_end,a.primary_end_type],['Study completion',a.end,a.end_type],['Updated',a.updated],['Results posted',a.results]]
 return '<div class="record"><p>'+esc(a.title)+'</p><b>Primary measures</b><p>'+esc(a.outcomes||'No primary measure listed')+'</p><b>Interventions</b><p>'+esc(a.drugs||'None listed')+'</p>'+
 '<small>'+dates.map(([k,v,t])=>k+' '+esc(v||'—')+(t?' ('+pretty(t)+')':'')).join(' · ')+'</small>'+
 '<p>'+esc(a.sponsor||'')+' · '+esc(a.allocation?pretty(a.allocation):'Allocation unspecified')+'</p>'+
 (a.papers.length?'Registry result references　'+a.papers.map(id=>link(pubURL(id),esc(id))).join(' · '):'')+
 (a.simulation?'<p>Simulated　'+trail(a.simulation)+'</p>':a.calibration?'<p>M18 calibration · '+esc(a.calibration)+'</p>':'')+'</div>'
}
function filterMenu(id,caption,items){
 return '<label>'+caption+'<select id="'+id+'">'+items.map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join('')+'</select></label>'
}
function registryPanel(records){
 const snapshot=registryData.date, year=+snapshot.slice(0,4)
 const trials=records.filter(a=>a.type==='INTERVENTIONAL')
 const counts=Object.groupBy?Object.groupBy(trials,a=>a.period):trials.reduce((z,a)=>{(z[a.period]??=[]).push(a);return z},{})
 const years=[...new Set(records.map(a=>a.posted.slice(0,4)))].sort().reverse()
 return '<header><div class="tag">ClinicalTrials.gov · '+snapshot+'</div><h2>Parkinson’s study registry</h2><p>Search the condition-screened snapshot. Select a status or year to filter interventional trials.</p></header>'+
 '<div class="statusBar">'+['Completed','Recruiting','Planned','Other ongoing','Stopped','Paused','Uncertain / other'].map(k=>'<button data-period="'+k+'"><b>'+number18(counts[k]?.length||0)+'</b>'+k+'</button>').join('')+'</div>'+
 '<section class="years"><h3>Interventional trials first posted by year</h3>'+
 '<div class="bars18">'+years.slice(0,12).reverse().map(y=>{
 const v=trials.filter(r=>r.posted.startsWith(y)).length
 return '<button data-year="'+y+'"><b>'+v+'</b><span style="height:'+v/3.5+'px"></span>'+y+'</button>'
 }).join('')+'</div><small>'+year+' covers postings through '+snapshot+'. Counts reflect registration, independent of start or publication year.</small></section>'+
 '<section><div class="filters"><label>Find a study<input id="query18" type="search" placeholder="Trial, drug, NCT, sponsor, outcome"></label>'+
 filterMenu('design18','Study type',[['INTERVENTIONAL','Interventional'],['OBSERVATIONAL','Observational'],['EXPANDED_ACCESS','Expanded access'],['','All records']])+
 filterMenu('period18','Status',[['','All statuses'],...Object.keys(counts).map(k=>[k,k])])+
 filterMenu('posted18','First posted',[['','All years'],['recent','Past 12 months'],...years.map(k=>[k,k])])+
 filterMenu('proof18','Evidence',[['','All'],['results','Registry results'],['papers','Result citation'],['model','Simulated'],['queue','Priority list']])+
 '<button id="reset18">Reset</button></div><div class="row"><b id="count18" aria-live="polite"></b><button id="export18">Download filtered CSV</button></div><div id="records18"></div><div class="row"><button id="prev18">← Previous</button><span id="page18"></span><button id="next18">Next →</button></div></section>'+
 '<small>Search returned '+number18(registryData.total)+' records. '+number18(records.length)+' have a Parkinson condition term after name screening. Other records need review or match an unrelated name. Conditions can overlap. Other ongoing includes invitation-only and active, non-recruiting studies. Stopped includes withdrawn and terminated. Registry silence does not imply absence of publications.</small>'
}
function enableRegistry(records){
 const pick=id=>$(id).value, limit=20, queued=new Set(registryData.queue.map(r=>r[0]))
 const date=new Date(registryData.date);date.setUTCFullYear(date.getUTCFullYear()-1)
 const cutoff=date.toISOString().slice(0,10)
 let page=0, hits=[]
 function render(reset=true){
  if(reset)page=0
  const term=pick('query18').toLowerCase().trim(),kind=pick('design18'),when=pick('posted18'),status=pick('period18'),proof=pick('proof18')
  hits=records.filter(r=>(!kind||r.type===kind)&&(!when||(when==='recent'?r.posted>cutoff:r.posted.startsWith(when)))&&(!status||r.period===status)&&
    (!proof||({results:r.results,papers:r.papers.length,model:r.simulation,queue:queued.has(r.nct)})[proof])&&
    (!term||[r.nct,r.title,r.acronym,r.sponsor,r.outcomes,r.drugs,r.simulation,r.papers,r.status,r.phase].join(' ').toLowerCase().includes(term)))
  $('count18').textContent=number18(hits.length)+' matching records'
  const rows=hits.slice(page*limit,(page+1)*limit)
  $('records18').innerHTML=rows.map(r=>'<details><summary><b>'+esc(r.acronym||r.nct)+'</b>　'+esc(r.title)+'</summary><small>'+link(registryURL(r.nct),r.nct)+' · '+pretty(r.status)+' · '+pretty(r.type)+' · '+esc(r.phase||'Phase unspecified')+' · N '+(r.enrollment??'—')+' · Posted '+r.posted+(r.results?' · Results posted':'')+'</small>'+recordDetail(r)+'</details>').join('')||'<p>No matching studies. Clear filters or try another term.</p>'
  $('page18').textContent=hits.length?'Page '+(page+1)+' of '+Math.ceil(hits.length/limit):''
  $('prev18').disabled=page===0
  $('next18').disabled=(page+1)*limit>=hits.length
 }
 function clear(){
  $('query18').value=''
  document.querySelectorAll('.filters select').forEach(s=>s.selectedIndex=0)
 }
 $('query18').oninput=()=>render()
 document.querySelectorAll('.filters select').forEach(s=>s.onchange=()=>render())
 $('prev18').onclick=()=>{page--;render(false);$('count18').scrollIntoView()}
 $('next18').onclick=()=>{page++;render(false);$('count18').scrollIntoView()}
 $('reset18').onclick=()=>{clear();render()}
 document.querySelectorAll('[data-period],[data-year]').forEach(btn=>btn.onclick=()=>{
  clear()
  if(btn.dataset.period)$('period18').value=btn.dataset.period
  if(btn.dataset.year)$('posted18').value=btn.dataset.year
  render();$('query18').focus()
 })
 $('export18').onclick=()=>{
  const enc=x=>'"'+String(x??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
  const blob=new Blob([[registryData.keys,...hits.map(r=>registryData.keys.map(k=>r[k]))].map(row=>row.map(enc).join(',')).join('\n')],{type:'text/csv'})
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='parkinson-'+registryData.date+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 render()
}
function evidencePanel(){
 const nodes=[['Exposure','Oral levodopa','Gut → plasma → brain'],['Reuptake','Storage & release','DAT recycling → VMAT2'],['Metabolism','Dopamine turnover','MAO-A / MAO-B'],['Receptors','D1 / D2 responses','Circuit → motor output'],['Persistence','Long response','Induction → plasticity'],['Progression','Clinical progression','Disability → rescue']]
 return '<header><div class="tag">Targeted review · 2025–2026 and earlier evidence</div><h2>How evidence connects to the patient model</h2><p>Select a pathway to see its sources and limitations. The arrows summarize the model. They do not establish causation in patients.</p></header>'+
 '<section id="map18"><div class="mapNodes">'+nodes.map(([topic,label,sub])=>'<button data-topic="'+topic+'"><b>'+label+'</b><small>'+sub+'</small></button>').join('')+'</div>'+
 '<p>Reuptake sends dopamine back into the neuron. Metabolism competes with storage. Receptor signals drive both the motor circuit and slow plasticity. Neuronal loss changes terminal and DAT capacity.</p>'+
 '<div class="row"><div><button data-topic="Landscape">Trial landscape</button> <button data-topic="">All sources</button></div>'+link('equations.html','Governing equations →')+'</div></section>'+
 '<div id="papers18"></div>'
}
function showSources(topic){
 const a=registryData.review.filter(r=>!topic||r[0]===topic)
 document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)))
 $('papers18').innerHTML='<h3>'+esc(topic||'All topics')+' · '+a.length+' sources</h3><div class="cards18">'+a.map(([t,title,url,kind,text])=>
  '<article><div class="tag">'+esc(t)+'</div><h3>'+link(url.startsWith('https://')?url:pubURL(url),esc(title))+'</h3><small>'+esc(kind)+'</small><p>'+esc(text)+'</p></article>').join('')+'</div>'
}
function overview(){
 const records=recs(),trials=records.filter(x=>x.type==='INTERVENTIONAL')
 const effects=d.m18.filter(effectRow)
 const inCI=effects.filter(r=>r.median_in_ci95==='True').length
 const stats=[[d.studies.length,'Simulated trials','simulations'],[inCI+' / '+effects.length,'Effects inside observed CI','validation'],[number18(trials.length),'Interventional records','registry'],[trials.filter(r=>r.period==='Recruiting').length,'Recruiting','registry'],[trials.filter(r=>r.period==='Planned').length,'Planned','next']]
 return '<header class="intro18"><div class="tag">M18 archive　 /　 Retrospective research　 /　 '+registryData.date+'</div><h1>Parkinson’s trial simulations</h1><p><b>'+link('m27.html','Open M27 · 17 historical trials')+'　'+link('m27.html#calibration','Human motor calibration')+'</b>　'+link('components24.html','M³ components and validation plan')+'</p>'+
 '<p>The model gets closer to the rasagiline results after using an independent trial. It underestimates sustained levodopa benefit at all three doses.</p>'+
 '<div class="stats">'+stats.map(([n,caption,key])=>'<a href="#'+key+'"><b>'+n+'</b>'+caption+'</a>').join('')+'</div></header>'+
 switcher()+
 '<div id="simulations" class="panel18"><h2>Which trials have we simulated?</h2><p>Open a study for its protocol, patient trajectories, observed results and uncertainty. Each badge counts treatment-effect medians within the observed 95% confidence interval. Agreement alone cannot validate a mechanism.</p>'+summaryCards(records)+'</div>'+
 '<div id="next" hidden class="panel18">'+queuePanel(records)+'</div>'+
 '<div id="registry" hidden class="panel18">'+registryPanel(records)+'</div>'+
 '<div id="validation" hidden class="panel18">'+twinIntro()+
 '<section><h2>Randomized comparisons</h2><p>Negative favors treatment. LEAP compares early with delayed treatment. Rasagiline uses external clinical calibration. Only levodopa, rasagiline, prasinezumab and deferiprone have study-specific treatment pathways.</p>'+twinTable(effects,true)+'</section></div>'+
 '<div id="evidence" hidden class="panel18">'+evidencePanel()+'</div>'
}
function initOverview(){
 enableRegistry(recs())
 document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>showSources(b.dataset.topic))
 showSources('')
 document.querySelectorAll('.switcher a').forEach(a=>a.href='#'+a.dataset.panel)
 function route(){
  const id=location.hash.slice(1)||'simulations'
  const key=Object.hasOwn(sections18,id)?id:'validation'
  document.querySelectorAll('.panel18').forEach(s=>s.hidden=s.id!==key)
  document.querySelectorAll('.switcher a').forEach(a=>{
   if(a.dataset.panel===key)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
  })
  if(id==='screen')$('archive16').open=true
  if(location.hash)requestAnimationFrame(()=>($(id)||$(key)).scrollIntoView())
 }
 window.addEventListener('hashchange',route);route()
}
