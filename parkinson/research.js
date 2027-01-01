/* The M20 and archived M18 dashboards share this offline, aggregate-only panel. */
;(() => {
 const data = window.pdResearch
 const menu = document.querySelector('.switcher')
 if (!menu || !data || document.getElementById('research')) return
 const number = (v,p=2) => Number(v).toFixed(p)
 const absolute = (rows,k) => rows.reduce((sum,r)=>sum+Math.abs(r[k]-r[2]),0)/rows.length
 const pd = data.rows.slice(0,2), healthy = data.rows.slice(2,6)
 const delta = absolute(pd,3)-absolute(pd,5)
 const linkTo = (url,label) => '<a href="'+url+'">'+label+'</a>'
 const guide = linkTo('model-guide.html','Model derivations & data')
 const evidence = linkTo('model-guide.html#checks','Clinical evidence')
 const src = id => 'https://clinicaltrials.gov/study/'+id+'?tab=results'
 const css = document.createElement('style')
 css.textContent = `
 .labNav{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}
 .labNav a{padding:10px 15px;border-radius:7px;background:#e0f0ee;font-weight:650;text-decoration:none}
 .labNav a:first-child{background:#006e68;color:white}
 .labNav small{margin-left:auto}.labNav a:hover{text-decoration:underline}
 #research .peakBin{display:grid;grid-template-columns:4rem 1fr 4rem;gap:6px;align-items:center;margin:5px 0;font-size:13px;font-variant-numeric:tabular-nums}
 #research .peakBin b{text-align:right}#research .peakBin div{background:#dee9e9;border-radius:3px;overflow:hidden}
 #research .peakBin i{display:block;height:9px;background:#006e68}
 #research .delayMeasure{font-size:14px;margin:16px 0;font-variant-numeric:tabular-nums}
 #research .delayMeasure strong{display:inline-block;white-space:nowrap}
 #research .delayMeasure div{position:relative;height:10px;margin-top:6px;border-radius:3px;background:#dee9e9}
 #research .delayMeasure span{display:block;height:100%;border-radius:3px}
 #research .delayMeasure i{position:absolute;top:-3px;height:16px;border-left:3px solid #163743}
 #research #halfPeak .plotGrid{grid-template-columns:repeat(auto-fit,minmax(min(100%,390px),1fr))}
 #research #b14Rise table{white-space:normal}
 #research .halfBar{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px;margin:13px 0;font-size:14px;font-variant-numeric:tabular-nums}
 #research .halfBar div{grid-column:1/-1;height:9px;border-radius:3px;background:#dee9e9;overflow:hidden}
 #research .halfBar i{height:100%;display:block}
 #research #durationMethod,#research #lateRule{min-width:0;max-width:100%}
 #fedPlot article{min-width:0}#fedPlot table{white-space:normal}#fedPlot td,#fedPlot th{padding:7px 3px}
 #research .labMetrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr));gap:10px;margin:18px 0}
 #research .labMetrics article{margin:0;padding:14px;border-top:3px solid #08796e}
 #research .labMetrics strong{font-size:26px;display:block;font-variant-numeric:tabular-nums}
 #research .plotGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px}
 #research .plotGrid article{margin:0;background:#f6fafa;border-radius:10px;padding:14px}
 #research .plotGrid h3{margin:0}#research svg{font-size:12px}
 #research .rangeBar,#research .aucPair,#research .doseTime{display:grid;grid-template-columns:5.1rem 1fr 4rem;align-items:center;gap:6px;margin:10px 0;font-size:14px}
 #research .rangeBar b,#research .aucPair b,#research .doseTime b{text-align:right;font-variant-numeric:tabular-nums}
 #research .rangeBar span,#research .aucPair span,#research .doseTime span{background:#dee9e9;border-radius:3px;overflow:hidden}
 #research .rangeBar i,#research .aucPair i,#research .doseTime i{display:block;height:11px}
 #research .sdRow,#research .doseCompare{display:grid;grid-template-columns:6rem 1fr 2.4rem;gap:7px;align-items:center;font-size:14px;margin:16px 0}
 #research .sdRow strong{text-align:right;font-variant-numeric:tabular-nums}
 #research .sdRow div,#research .doseCompare div{position:relative;height:12px;background:#e4ebed;border-radius:4px}
 #research .sdRow i,#research .sdRow b,#research .sdRow em,#research .doseCompare i,#research .doseCompare b,#research .doseCompare em{position:absolute;display:block}
 #research .sdRow i,#research .doseCompare i{background:#aedbd6;height:12px;border-radius:4px}
 #research .sdRow b,#research .doseCompare b{background:#006e68;border-radius:50%;width:10px;height:10px;top:1px;margin-left:-5px}
 #research .sdRow em,#research .doseCompare em{background:#af4f14;width:2px;height:22px;top:-5px;margin-left:-1px}
 #research .doseCompare{grid-template-columns:3.6rem 1fr 6.7rem;font-variant-numeric:tabular-nums}
 #research .doseCompare span:last-child{text-align:right}
 #research .seedStrip{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;max-width:580px;margin:14px 0 8px}
 #research .seedStrip span{color:white;text-align:center;border-radius:4px;padding:5px 0;font-weight:bold}
 #research .control{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:16px 0}
 #research .fitBar{width:100%;height:8px;background:#e2eceb;border-radius:5px;overflow:hidden;margin-top:4px}
 #research .fitBar i{background:#006e68;height:100%;display:block}
 #research .jump{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:20px 0}
 #research .jump label{font-weight:650}
 #researchJump{flex:1 1 14rem;min-width:0;max-width:100%;font:inherit;border:1px solid #759693;border-radius:6px;padding:10px;color:#123c3c;background:white}
 #research .jump button{margin:0}
 #research .toJump{background:none;border:0;color:#006e68;font:inherit;font-size:14px;text-decoration:underline;padding:6px 0;cursor:pointer}
 #research [tabindex="-1"],#researchJump{scroll-margin-top:90px}
 #research input{min-width:110px;flex:1;accent-color:#006e68}
 #research .read{display:block;font-size:15px;font-weight:600;color:#006e68}
 #research td,#research th{text-align:right}#research th:first-child,#research td:first-child{text-align:left}
 #research .method{font:14px/1.6 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
 #research p{max-width:100ch}#research summary{font-weight:650}#research .labTable{max-height:460px}
 @media(max-width:650px){.labNav small{margin:0}.labNav a{font-size:14px;padding:8px 10px}}
 `
 document.head.append(css)
 sections18.research='Agent results'
 menu.insertAdjacentHTML('afterbegin','<a href="#research" data-panel="research">Agent results</a>')
 const nav = document.createElement('div')
 nav.className='labNav'
 const repeated=data.sensitivity?.repeat || []
 const daytime=data.sensitivity?.daytime || []
 const chana=data.sensitivity?.chana
 const crossover=data.sensitivity?.nishikawa
 const mgStudy=data.sensitivity?.miyaue
 const ehime=data.sensitivity?.ehime
 const sakata=data.sensitivity?.sakata
 const count=9+Number(!!sakata)+Number(!!ehime)+Number(!!mgStudy)+Number(!!crossover)+Number(!!chana)+Number(!!data.sensitivity?.early_exposure)+Number(!!data.sensitivity?.fed?.length)+Number(!!data.sensitivity?.chase?.length)+Number(!!data.sensitivity?.b14)+Number(repeated.length>0)+Number(daytime.length>0)
 nav.innerHTML=guide+linkTo('equations.html','Model equations')+linkTo('#research',count+' study checks ↓')+evidence+
  '<small>Agent update · '+esc(data.stamp)+'</small>'
 document.querySelector('.intro18').before(nav)
 const panel=document.createElement('div')
 panel.className='panel18'
 panel.id='research'
 panel.hidden=location.hash!=='#research'
 const hsu=linkTo('https://pmc.ncbi.nlm.nih.gov/articles/PMC5032972/','Hsu et al. · Table 1')
 const study=linkTo(src('NCT01602549'),'NCT01602549')
 const input=data.observed, model=data.challenge
 const labels=['Stomach · fraction remaining','Small intestine · in transit','Plasma levodopa','Renal removal · model units','Brain levodopa','Extracellular dopamine']
 const units=['%','%','mg/L','mg equiv.','µM','µM']
 // Reallocate the same total removal without changing the plasma solution.
 // Both components are percentages of each profile's original clearance.
 const clearanceRows=[
  ['Reference',10,90,data.base,1],
  ['Lower renal',5,90,data.reduced,1],
  ['Lower nonrenal',10,85,data.reduced,2]
 ].map(([name,kidney,other,branch,factor])=>branch.curves[2].map((cp,i)=>
  [name,kidney,other,kidney+other,15*i,cp,factor*branch.curves[3][i]]))
 const timing=data.rows.map(([id,n,o,a,m,r],i)=>[
    linkTo(src(id),id)+'<small>'+(i<2?'Parkinson’s · mean':i<6?'Healthy · median':'Healthy · first-dose mean')+'</small>',
    n,number(o),number(a),number(m),number(r),number(a-o)])
 const alt=data.sensitivity
 const gastric=alt?.gastric_baseline
 const groupRanges=alt?.gastric_ranges
 const gastricDelivery=alt?.gastric_delivery
 const deliveryNames=['Usual input','60 min later','Distributed input']
 const gastricArms=['Later placebo','Later camicinal']
 const allocation=alt?.allocation
 const dev=alt?.development
 const contin='https://doi.org/10.3233/JPD-223374'
 const methods=['Agent','M19','Original','Lag only']
 const devRows=dev ? dev.panels.flatMap((rows,i)=>rows.map(([n,peak,area],j)=>
   [i+1,methods[j],dev.size,n,100*n/dev.size,peak,area])) : []
 const search=alt?.search
 const checks=search?.panels.slice(2) || []
 const displayedLoss=k=>[
   number(Math.max(...search.panels.slice(0,2).map(row=>row[k])),5),
   number(checks.reduce((sum,row)=>sum+row[k],0)/checks.length,5)]
 const wins=checks.filter(r=>r[1]<r[3]).length
 const ties=checks.filter(r=>r[1]===r[3]).length
 const fit=search?.fit || []
 const fitTargets=[
  ['Peak by 45 min','%',74.4,500,2,contin],
  ['Median peak','mg/L',1.8,413,3,'https://pmc-oa-opendata.s3.amazonaws.com/PMC9837688.1/jpd-12-jpd223374-s001.pdf#page=4'],
  ['Median area to 3 h','mg·min/L',131,413,2,'https://pmc-oa-opendata.s3.amazonaws.com/PMC9837688.1/jpd-12-jpd223374-s001.pdf#page=4']]
 const noise=search?.noise || []
 const waitFit=search?.wait
 const routeFit=search?.route_share
 const sx=alt?.sex_effect
 const sxLink='https://pmc.ncbi.nlm.nih.gov/articles/PMC9837688/#jpd-12-jpd223374-t002'
 const sxTerms=['Intercept','Age (years)','Weight (kg)','Female vs male','OFF motor score','100 vs 50 mg','150 vs 50 mg','200 vs 50 mg','Benserazide vs carbidopa']
 const sxUnits=['mg/L','mg·min/L']
 const sxLabel=['Peak concentration','Area to 3 hours']
 const sxPanel=sx?`<section id="sexAssociation">
 <div class="tag">Parameter origin · development evidence</div>
 <h2>Where did the 27% exposure difference come from?</h2>
 <p><a href="${sxLink}">Contin et al., Table 2</a> estimated an additional 34 mg·min/L of three-hour levodopa exposure for women compared with men at matched covariates. The authors’ example gives 34 ÷ 125.78 ≈ <b>27%</b>. The model applies that percentage at every dose.</p>
 <p>Explore the published regression at age 66, weight 73 kg and an OFF motor score of 27. The study included 500 people with parkinsonism. This example uses adjusted estimates from rounded coefficients. It gives no individual dosing guidance.</p>
 <div class="control"><label for="sxDose">Study dose</label><select id="sxDose"><option>50</option><option selected>100</option><option>150</option><option>200</option></select> mg
 <label for="sxDrug">Study inhibitor</label><select id="sxDrug"><option>Carbidopa</option><option selected>Benserazide</option></select></div>
 <div id="sxPlot" aria-live="polite"></div>
 <small>The study estimates a fixed difference in each outcome. The agent and M19 multiply each matched curve by 1.27, so the peak and area each rise by 27% and peak timing stays the same. Both omit an inhibitor-specific effect. Only the regression changes when switching inhibitor.</small>
 <details><summary>Reconstruct the published fit and inspect the simulation</summary>
 <p>The authors fitted separate least-squares models to the observed peak and the area calculated by linear trapezoids. Add the intercept, age × 66, weight × 73, OFF score coefficient × 27 and the selected dose and inhibitor terms. Add the female coefficient for the second estimate. The reference categories are male, 50 mg and carbidopa.</p>
 ${tab(['Term','Peak estimate','Peak SE','Area estimate','Area SE'],sx.coefs.map((r,i)=>[sxTerms[i],...r.slice(1)]))}
 <p>SE means coefficient standard error. The paper does not give the full covariance matrix needed for uncertainty on these combinations. The exact regression sample size is unclear because some scores were missing.</p>
 <p>After fasting and a 12-hour washout, participants took their usual morning standard-release levodopa with inhibitor in a 4 to 1 ratio. Samples were collected at ${sx.minutes.join(', ')} minutes. The simulation pairs 4,096 synthetic profiles, sharing all draws except for the sex indicator. It omits the study breakfast at 75–90 minutes. This check reuses the development study and cannot independently validate the 27% assumption.</p></details>
 <button type="button" id="downloadSx">Download matched comparisons · CSV</button>
 <button type="button" id="downloadSxTerms">Download regression coefficients · CSV</button></section>`:''
 const qc=search?.precision
 const labSource='https://pmc.ncbi.nlm.nih.gov/articles/PMC10254897/#molecules-28-04264-t001'
 const qcPanel=qc?`<section id="assayPrecision">
 <div class="tag">Laboratory controls · sensitivity analysis only</div>
 <h2>What if measurement error varies with concentration?</h2>
 <p><a href="${labSource}">Molteni et al., Table 1</a> measured levodopa in spiked human plasma at four concentrations. We used each column of laboratory results separately to simulate measurement noise. The drug exposure curves stayed fixed.</p>
 <div class="control"><label for="qcGroups">Compare</label><select id="qcGroups">
 <option value="extra">12 additional groups</option><option value="selection">2 selection groups</option></select></div>
 <div id="qcPlot" aria-live="polite"></div>
 <small>Lower loss means closer agreement with the development targets. The laboratory used mass spectrometry. <a href="${contin}">Contin et al.</a> used a different method with coulometric detection. These scenarios cannot establish the actual error in that study or validate either model clinically.</small>
 <details><summary>Source measurements and calculation</summary>
 <p>Cells show coefficients of variation (CV) in percent. Each column heading gives the nominal concentration in µg/L. The laboratory ran five replicates at each level on five nonconsecutive days. We kept Table 1a’s five columns and Table 1b’s single column separate.</p>
 ${tab(['Source',...qc.levels.map(v=>v+' µg/L')],qc.columns.map((name,k)=>[esc(name),...qc.percent[k].map(v=>number(v,1)+'%')]))}
 <pre class="method">v = CV (%) / 100
σ = √ln(1 + v²)
Measured C = C × exp(σZ − σ²/2)</pre>
 <p>Convert simulated mg/L to µg/L by multiplying by 1,000. Interpolate CV linearly at each concentration before adding error. Outside the four levels use the nearest endpoint CV. Keep low concentrations and omit predose only from the coverage count.</p>
 <p>The two models share standard normal draws Z at every sample. The conversion assumes independent lognormal errors with mean multiplier one. It omits systematic bias and shared laboratory effects. Both equations were already selected before this comparison.</p></details>
 <button type="button" id="downloadPrecision">Download precision scenarios · CSV</button></section>`:''
 const noisePanel=noise.length?`<section id="fitNoise">
 <div class="tag">Development data · fixed models · paired simulations</div>
 <h2>How much does measurement noise change the fit?</h2>
 <p>A sample that reads unusually high can become the recorded peak. Here the same concentration curves are measured four ways. Only the size of the simulated measurement error changes.</p>
 <div class="control"><label for="noiseGroups">Compare</label><select id="noiseGroups">
 <option value="extra">12 additional groups</option><option value="selection">2 selection groups</option></select></div>
 <div id="noisePlot" aria-live="polite"></div>
 <small>Each group has 2,048 simulated profiles. Lower loss means closer agreement with the same three development targets. The original fit used a log SD of 0.10. The other settings are sensitivity checks.</small>
 <details><summary>Equation and assumptions</summary>
 <pre class="method">Measured C = C × exp(σZ − σ²/2)
Loss = |early % / 74.4 − 1|
     + |median peak / 1.80 − 1|
     + |median area / 131 − 1|</pre>
 <p>For each profile and blood draw, Z is a standard normal draw shared by both models and all four settings. The correction −σ²/2 keeps the expected multiplier at one. A log SD (σ) of zero removes measurement noise. The values are model assumptions. They were not estimated from this study.</p>
 <p>Recompute peak timing, peak concentration and three-hour area within each group before averaging the group losses. Every row uses the same frozen equations. The groups reuse <a href="${contin}">Contin et al.</a> and <a href="${fitTargets[1][5]}">Supplementary Table 4</a>. They supply no new clinical validation.</p></details>
 <button type="button" id="downloadNoise">Download both models and all settings · CSV</button></section>`:''
 const fitPanel=fit.length?`<section id="targetFit"><div class="tag">Development · 2 selection groups and ${fit.length-2} additional simulations</div>
 <h2>Which measurements drove the fit?</h2>
 <p>The agents adjusted how quickly levodopa reaches the blood. Each simulation used the same three published targets. The bars show how much each target contributed to the selected model’s error.</p>
 <div class="control"><label for="fitSeed">Simulated group</label><select id="fitSeed">${fit.map(([seed],i)=>`<option value="${i}">${i<2?'Selection '+(i+1):'Additional '+(i-1)} · ${seed}</option>`).join('')}</select></div>
 <div id="fitPlot" aria-live="polite"></div>
 <p>Across the ${fit.length-2} additional simulations, the agent was closer to the target than M19 for</p>
 <ul>${fitTargets.map(([label,,target],k)=>{
   const errors=fit.slice(2).map(([,a,m])=>Math.abs(a[k]-target)-Math.abs(m[k]-target))
   return `<li>${label} · <b>${errors.filter(x=>x<0).length} of ${errors.length}</b> (${errors.filter(x=>x===0).length} tied)</li>`
 }).join('')}</ul>
 <details><summary>Measurements, sampling and interpretation</summary>
 <p><a href="${contin}">Contin et al.</a> measured 500 people with parkinsonism taking their usual first morning dose after an overnight fast. The early fraction covers that whole series. <a href="${fitTargets[1][5]}">Supplementary Table 4</a> gives peak and area for the 413 people who received 100 mg. These groups overlap.</p>
 <p>Simulations use 2,048 profiles per group. Each profile receives a single 100 mg pulse with samples at 0, 15, 30, 45, 60, 75, 90, 120, 150 and 180 minutes. The first maximum sets the peak time. Area uses linear trapezoids. The simulation omits breakfast and does not match both study inhibitors.</p>
 <p>Divide each simulated summary by its target, subtract one and take the absolute value. Add the three terms to obtain the loss. Each bar uses that term divided by the total. A smaller loss on these data does not establish accuracy in other trials.</p></details>
 <button type="button" id="downloadFit">Download all fit components · CSV</button>
 ${waitFit?`<details id="waitFit"><summary>How did we estimate the ${number(100*waitFit.scenarios[1][0],1)}% chance of an extra gastric wait?</summary>
 <p><a href="${contin}">Contin et al., Results and Figure 4</a> reported that 74.4% of 500 people reached their plasma peak by 45 minutes. The original simulation used the same 8,000 profiles twice. With no extra wait, ${number(100*waitFit.unheld,3)}% peaked early. When all waited, ${number(100*waitFit.held,3)}% peaked early.</p>
 <pre class="method">r = (1 − p) × r₀ + p × r₁
p = (r₀ − r) / (r₀ − r₁)
  = (${number(waitFit.unheld,5)} − 0.744) /
    (${number(waitFit.unheld,5)} − ${number(waitFit.held,5)})
  ≈ ${number(waitFit.scenarios[1][0],5)}</pre>
 <p>Here p is the chance of an extra wait. We assumed a lognormal wait with median 30 minutes and log SD 0.40, clipped to 10–90 minutes. A different wait distribution could fit the same early fraction. This calculation cannot measure gastroparesis prevalence.</p>
 <p>The middle row uses the fitted probability. The other rows use the 2.5th and 97.5th percentiles from 4,000 repeats that resampled simulated groups and varied the observed fraction using Beta(372.5, 128.5). We held the equations, profiles and random draws fixed. Each row summarizes the same 12 additional simulation groups.</p>
 <div id="waitComparison"></div>
 <small>Loss averages the three-term error across groups. Lower is better. These simulations reuse the development data and provide no independent clinical validation.</small>
 <button type="button" id="downloadWait">Download all 14 groups and both models · CSV</button></details>`:''}
 ${routeFit?`<details id="routeFit"><summary>Can different absorption patterns fit the same early peak rate?</summary>
 <p>Yes. More levodopa entering through the fast route can offset more frequent gastric waits. The fraction peaking by 45 minutes alone cannot tell us which combination is correct. Compare peak height and three-hour exposure as well.</p>
 <div class="control"><label for="routeMode">Extra wait probability</label><select id="routeMode">
 <option value="refit">Recalculate for each fast share</option><option value="fixed">Keep the original probability</option></select></div>
 <div id="routeOutput" aria-live="polite"></div>
 <small>The first three outcomes are agent averages across 12 additional groups of 2,048 simulated profiles. Loss uses all three development targets. Lower is better. These comparisons do not change the selected equation.</small>
 <p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6132549/#Tab2">Senek et al., Table 2, levodopa fa1</a> estimated a typical fast share of 74.9% from microtablet studies with 18 healthy volunteers and 18 people with Parkinson’s. We used the reported 95% limits as sensitivity settings. They do not measure uncertainty for ordinary tablets.</p>
 <p>We preserve each person’s deviation on the log-odds scale and hold the total input constant. For each share, simulate 8,000 profiles once with no extra wait and once with a wait for everyone. Call the resulting early fractions r₀ and r₁. The fitted probability is (r₀ − 0.744) / (r₀ − r₁). The table uses separate simulated groups, so their early fractions can differ from 74.4%.</p>
 <button type="button" id="downloadRouteFit">Download both models and all five settings · CSV</button></details>`:''}</section>`:''
 const searchPanel=search?`<section id="developmentSearch"><div class="tag">Agent selection · development evidence only</div>
 <h2>Does the fit hold up in other simulated groups?</h2>
 <p>The agents tested ${search.new} proposals distinct from those in the previous ${search.prior_runs} runs and retested the strongest recent equation. ${search.retained?'They kept the recent equation.':'They selected a new equation with a lower worst-case loss on the two development panels.'}</p>
 <p>After selection, the agent had lower loss than M19 in <b>${wins} of ${checks.length}</b> additional simulations, higher loss in ${checks.length-wins-ties} and equal loss in ${ties}.</p>
 <div class="seedStrip" aria-hidden="true">${checks.map(row=>`<span style="background:${row[1]===row[3]?'#64788a':row[1]<row[3]?'#006e68':'#aa4f16'}">${row[1]===row[3]?'=':row[1]<row[3]?'↓':'↑'}</span>`).join('')}</div>
 <small>One cell per simulated group. ↓ lower loss · ↑ higher loss · = tie. Each group has 2,048 profiles. These reuse the same published targets and add no clinical trials.</small>
 ${tab(['Model','Selection · worst loss','Additional simulations · mean loss'],
 ['Selected agent','Best recent equation','M19'].map((name,i)=>[name,...displayedLoss(i+1)]))}
 <details><summary>How the agents select and retest equations</summary>
 <p>The agents compare each proposal’s transit multipliers on the same two development panels. A root mean square difference below 0.001 from M19 or a recent or current proposal triggers a revision. A new selection must improve on the best recent equation’s larger loss across the two panels.</p>
 <pre class="method">Loss = |early % / 74.4 − 1|
     + |median peak / 1.80 − 1|
     + |median area / 131 − 1|</pre>
 <p><a href="${contin}">Contin et al.</a> report the fraction peaking by 45 minutes among 500 people with parkinsonism. <a href="https://pmc-oa-opendata.s3.amazonaws.com/PMC9837688.1/jpd-12-jpd223374-s001.pdf#page=4">Supplementary Table 4</a> gives the median peak in mg/L and three-hour area in mg·min/L for 413 given 100 mg. The model combines these different groups as development targets. Zero loss would match all three.</p>
 <p>The same simulated people and assay draws are paired across models. The extra panels test sensitivity to simulated variation. They do not influence selection or test clinical accuracy.</p></details>
 <p><button type="button" id="downloadSearch">Download development losses · CSV</button></p></section>`:''
 const groups=alt?.dose_groups || []
 const table4='https://pmc-oa-opendata.s3.amazonaws.com/PMC9837688.1/jpd-12-jpd223374-s001.pdf#page=4'
 const groupLabel={peak:'Peak · mg/L',area:'3 h area · mg·min/L',time:'Peak time · min'}
 const groupPlot=(key,title,max,digits)=>{
   const series=groups.filter(r=>r[1]===key)
   max=Math.max(max,...series.map(([dose,,n,o,a,,,band])=>Math.ceil(Math.max(o[1],a[1],band[1])*(key==='time'?1:100/dose))))
   const pct=x=>100*x/max+'%'
   const rows=series.map(([dose,,n,obs,agent,,,band])=>{
     const factor=key==='time'?1:100/dose
     const [lo,hi]=band.map(v=>v*factor)
     const o=obs[1]*factor, a=agent[1]*factor
     return `<div class="doseCompare"><span>${dose} mg</span>
       <div aria-hidden="true"><i style="left:${pct(lo)};width:${pct(hi-lo)}"></i>
       <b style="left:${pct(a)}"></b><em style="left:${pct(o)}"></em></div>
       <span>${number(o,digits)} / ${number(a,digits)}</span></div>`
   }).join('')
   return `<article><b>${title}</b><small>Reported / agent · scale 0–${max}</small>${rows}</article>`
 }
 const quartileText=(x,p)=>number(x[1],p)+' ['+number(x[0],p)+'–'+number(x[2],p)+']'
 const groupPanel=groups.length?`<section><div class="tag">Development study · four dose groups</div>
 <h2>Does exposure rise in proportion to the dose?</h2>
 <p>In the model, doubling the dose doubles plasma concentration at every draw and leaves the peak time unchanged. In the study, median peak time was 30 minutes in the 50 and 100 mg groups and 45 minutes in the 150 and 200 mg groups.</p>
 <p>Each patient took their usual morning dose. Different people made up each group, so the comparisons cannot tell us how changing a single person’s dose would affect their response.</p>
 <div class="plotGrid">${groupPlot('peak','Peak per 100 mg · mg/L',4,2)}${groupPlot('area','Area per 100 mg · mg·min/L',250,1)}${groupPlot('time','Peak time · min',90,0)}</div>
 <p>The orange mark shows the reported median. The teal dot shows the simulated median. Shading covers the middle 95% of medians from 5,000 simulated groups of the reported size. These ranges describe sampling variation under fixed model assumptions.</p>
 <details><summary>Actual doses, group sizes, quartiles and methods</summary>
 ${tab(['Dose · measure','n','Reported','Agent','M19','Original','Agent median range'],groups.map(([dose,key,n,o,a,m,r,band])=>{
   const p=key==='time'?0:2
   return [dose+' mg<small>'+groupLabel[key]+'</small>',n,...[o,a,m,r].map(x=>quartileText(x,p)),band.map(v=>number(v,p)).join('–')]
 }))}
 <p>Each cell shows the median [25th–75th percentiles] in the original units. Only the last column gives the simulated range of group medians. For the charts, multiply peak and area by 100 divided by the dose in mg. Time stays in minutes.</p>
 <p><a href="${contin}">Contin et al., Results</a> give the group sizes. <a href="${table4}">Supplementary Table 4</a> gives the quartiles. The cohort included 500 people with parkinsonism taking standard-release levodopa with carbidopa or benserazide. They fasted overnight and received a low-protein breakfast after 75–90 minutes.</p>
 <p>For each of 4,096 synthetic profiles use the same parameters and assay factors at each dose. Find the earliest maximum on the 0, 15, 30, 45, 60, 75, 90, 120, 150 and 180 minute clock. Integrate each curve with linear trapezoids. The model omits breakfast and does not recreate differences in patient characteristics between dose groups.</p>
 <p>The 100 mg median peak and area are already development targets. These descriptive comparisons add no independent trial and do not change model selection.</p></details>
 <p><button type="button" id="downloadDoseGroups">Download dose groups and quartiles · CSV</button></p></section>`:''
 const devCheck=dev ? `<section><div class="tag">Development data · separate from trial scores</div>
 <h2>Do faster peaks also reach higher concentrations?</h2>
 <p>Contin and colleagues grouped patients by when plasma levodopa peaked. The group peaking by 45 minutes had a 33% higher median peak and a 10% higher median three-hour exposure after adjusting for dose per kilogram. The model can reproduce the fraction peaking early while missing the difference between groups.</p>
 ${tab(['Source','Peak by 45 min','Peak difference','3 h area difference'],[
 ['Contin · 500 people',...dev.reference.map(x=>number(x,1)+'%')],
 ...methods.map((method,j)=>[method,...[0,1,2].map(k=>dev.panels.map(rows=>
 number(k===0?100*rows[j][k]/dev.size:rows[j][k],1)+'%').join(' / '))])])}
 <small>Pairs show simulation panels 1 / 2, each with ${dev.size.toLocaleString('en-US')} profiles. They are separate simulations, not uncertainty intervals. Lag only changes the original absorption delay.</small>
 <details><summary>Derivation, sources and assumptions</summary>
 <p><a href="${contin}">Contin et al., Figure 4 and Discussion</a> report rounded contrasts in a mixed parkinsonism cohort. Participants took their usual first morning dose with carbidopa or benserazide after an overnight fast and 12-hour washout. The study included a low-protein breakfast at 75–90 minutes. The simulation uses a single 100 mg pulse and omits breakfast.</p>
 <p>On each profile, find the first maximum at 0, 15, 30, 45, 60, 75, 90, 120, 150 or 180 minutes. Compute area by joining those same samples with straight lines. Classify peaks at 45 minutes as early. The simulated gastric wait flag does not define these groups.</p>
 <pre class="method">Dose per kg = 100 mg / weight in kg
Adjusted value = peak or area / dose per kg
Difference (%) = 100 × (early median / later median − 1)</pre>
 <p>The agents use the early fraction, overall median peak and overall median area in development. Neither group difference is scored. This comparison reuses the development data and cannot establish performance in a new trial.</p></details>
 <p><button type="button" id="downloadDevelopment">Download development comparisons · CSV</button></p></section>` : ''
 const ipx=alt?.pd_exposure || []
 const b14=alt?.b14 || []
 const lewitt='https://pmc.ncbi.nlm.nih.gov/articles/PMC10010692/#T2'
 const appendix='https://pmc-oa-opendata.s3.amazonaws.com/PMC4478358.1/369465.f1.pdf'
 const dayLabel={peak:'12 h peak · mg/L',area:'12 h AUC · mg·h/L'}
 const daySource=minutes=>appendix+'#page='+(minutes===120?3:5)
 const windows=data.sensitivity?.windows || []
 const windowName={morning:'08:00–14:00',afternoon:'14:00–20:00'}
 const changes=windows.filter(row=>row[1]==='morning').map(am=>{
   const pm=windows.find(row=>row[0]===am[0]&&row[1]==='afternoon')
   return [am[0],am[2],100*(pm[3]/am[3]-1),100*(pm[4]/am[4]-1)]
 })
 const axis=Math.max(40,...changes.flatMap(row=>row.slice(2).map(Math.abs)))
 const bar=(label,pct,color)=>`<div class="aucPair">${label}
   <span aria-hidden="true"><i style="width:${100*Math.abs(pct)/axis}%;background:${color}"></i></span>
   <b>${pct>0?'+':''}${number(pct,1)}%</b></div>`
 const halfPanel=windows.length?`<h3>Does the model capture the rise in afternoon exposure?</h3>
 <p>Both halves of the day had the same dosing and sampling schedule. Each bar compares the afternoon area under the plasma curve (AUC) with the morning area in the same cohort.</p>
 <div class="plotGrid">${changes.map(([minutes,n,observed,simulated])=>
   `<article><b>Every ${minutes/60} hours · n = ${n}</b>
    ${bar('Reported',observed,'#375778')}${bar('Agent',simulated,'#08796e')}</article>`).join('')}</div>
 <small>Percent change in geometric means. These four measurements reuse the same two cohorts. They do not add independent trials.</small>
 <details><summary>Six-hour exposure values and the effect of earlier doses</summary>
 ${tab(['Schedule · time','Reported','Agent','M19','Original','Variable wait','No morning doses'],windows.map(([minutes,period,n,o,a,m,r,w,reset])=>[
   linkTo(daySource(minutes),'Every '+minutes/60+' hours')+'<small>'+windowName[period]+'</small>',
   ...[o,a,m,r,w].map(v=>number(v,3)),reset===null?'—':number(reset,3)]))}
 <p>Values are in mg·h/L. The last column shows a simulation that removes the morning doses and keeps all afternoon doses, profile parameters and assay draws fixed. It tests how residual drug from earlier doses affects the afternoon curve. No group in the trial followed this schedule.</p>
 <p>Use the 0–6 and 6–12 hour AUC rows in <a href="${daySource(120)}">Table 3</a> and <a href="${daySource(180)}">Table 4</a>. Split the curve at the shared 14:00 sample. Individual areas add to the 12-hour area. Geometric means need not add. The chart shows 100 × (afternoon / morning − 1). These observations cannot distinguish meals, delayed absorption or changes in clearance.</p></details>`:''
 const matched=alt?.matched || []
 const doseLabel={peak:'Geometric mean peak · mg/L',area:'Geometric mean AUC · mg·h/L',time:'Median time to peak · min'}
 const doseClock=hour=>hour===8?'08:00':'14:00'
 const doseSource=(minutes,hour,key)=>minutes===120&&hour===14&&key==='time'?appendix+'#page=4':daySource(minutes)
 const doseNote=(minutes,hour,key)=>minutes===180&&hour===14&&key==='time'?' (source conflict)':''
 const peakPair=(row,pm,k)=>{
   const change=100*(pm[k]/row[k]-1)
   return number(row[k],3)+' → '+number(pm[k],3)+' <b>('+(change>0?'+':'')+number(change,1)+'%)</b>'
 }
 const dosePanel=matched.length?`<h3>Does the peak fall after the 14:00 dose?</h3>
 <p>In both groups the reported peak was lower after the 14:00 tablet than after the 08:00 tablet, even though total exposure rose over the afternoon. The comparisons below cover one dosing interval at a time. Blood draws followed the same clock after both tablets.</p>
 <div class="plotGrid">${matched.filter(r=>r[1]===8&&r[2]==='peak').map(row=>{
   const pm=matched.find(r=>r[0]===row[0]&&r[1]===14&&r[2]==='peak')
   return `<article><b>Every ${row[0]/60} hours · n = ${row[3]}</b>
    <small>08:00 → 14:00 dose · peak in mg/L</small>
    <p>Reported<br>${peakPair(row,pm,4)}</p>
    <p>Agent<br>${peakPair(row,pm,5)}</p></article>`
 }).join('')}</div>
 <p>With a fixed response to every tablet, the model adds residual drug from earlier doses to the same concentration curve. Before measurement noise, the afternoon peak can only stay level or rise. The small samples cannot establish why the observed peaks fell.</p>
 <details><summary>Peak height, interval exposure and time to peak for each dose</summary>
 ${tab(['Schedule · dose','Endpoint','Reported','Agent','M19','Original','Variable wait','Agent without final draw'],matched.map(([minutes,hour,key,n,o,a,m,r,w,cut])=>{
   const digits=key==='time'?2:3
   return [linkTo(doseSource(minutes,hour,key),'Every '+minutes/60+' h · '+doseClock(hour)),doseLabel[key],
   number(o,digits)+doseNote(minutes,hour,key),...[a,m,r,w,cut].map(x=>x===null?'—':number(x,digits))]
 }))}
 <p><b>Source conflict.</b> <a href="${daySource(180)}">Table 4</a> reports 1.32 h (79.2 min) for the third dose. The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4478358/">article text</a> gives an upper limit of 1 h across these two cohorts. We show the table value separately and exclude all dose comparisons from the timing score.</p>
 <p>Use doses 1 and 4 in Table 3 and 1 and 3 in Table 4. Begin at the predose sample and include every 20-minute draw through the next tablet. The last column omits the next predose draw when finding the agent’s peak and its earliest time. Area always covers the full interval. Published times use actual reported hours × 60. Simulations use scheduled times.</p>
 <p>For each profile take the maximum and integrate the sampled plasma curve over the interval. Use geometric means for peaks and areas and the median of individual peak times. Percentages compare group peaks. No additional trial or participant is counted.</p></details>`:''
 const dayPanel=daytime.length?`<section><div class="tag">Parkinson’s disease · 12-hour crossover study</div>
 <h2>What changes when gastric delay varies between doses?</h2>
 <p>Stocchi and colleagues measured levodopa from 08:00 to 20:00 in people with motor fluctuations and a delayed afternoon response. The standard-release groups took six doses two hours apart or four doses three hours apart. Each tablet contained 100 mg levodopa and 25 mg carbidopa.</p>
 ${tab(['Interval · endpoint','n','Reported','Agent','M19','Original','Variable wait','Agent error'],daytime.map(([minutes,key,n,o,a,m,r,w])=>[
 linkTo(daySource(minutes),'Every '+minutes/60+' hours')+'<small>'+dayLabel[key]+'</small>',n,
 ...[o,a,m,r,w].map(v=>number(v,3)),(a>o?'+':'')+number(100*(a/o-1),1)+'%']))}
 <small>These are geometric means of individual 12-hour peaks and areas. Negative errors indicate underprediction. The third-dose study above reports arithmetic means over a shorter interval. We keep the studies separate.</small>
 <p>Drawing a new gastric wait after the first dose changes the simulated peak by ${daytime.filter(row=>row[1]==='peak').map(row=>number(100*(row[7]/row[4]-1),1)+'%').join(' and ')} for the two- and three-hour schedules, respectively. This simulation tests an assumption about emptying. The study did not measure individual gastric waits.</p>
 ${halfPanel}
 ${dosePanel}
 <details><summary>Doses, blood draws and calculation</summary>
 <p>The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4478358/">study methods</a> and <a href="${appendix}">Appendix A, Tables 1, 3 and 4</a> identify the standard tablet columns. We excluded melevodopa and the entacapone cohort. Divide ng/mL and ng·h/mL by 1,000. The methods and supplement agree on six doses in cohort 1, while the abstract describes seven.</p>
 <p>The simulation adds all previous oral pulses at each sample. The grid starts at 08:00, uses 20-minute spacing after the 08:00 and 14:00 doses and 30-minute spacing after other doses, and ends at 20:00. Each sample at a dose boundary counts once. The same 4,096 profiles and assay draws are used in every model.</p>
 <p>For each profile take the highest sample. For area, multiply each elapsed time in hours by the arithmetic mean of the two concentrations when rising, equal or touching zero. Use the logarithmic mean on positive declines. Sum the intervals. For each outcome exponentiate the mean of its natural logs.</p>
 <p>Only the variable-wait scenario independently redraws the extra delay for subsequent doses. Other profile parameters stay fixed. The model omits meals and does not select for delayed afternoon response. Both groups are small. This retrospective check does not enter model selection or establish a preferred dose schedule.</p></details></section>`:''
 const thirdDose=repeated.length?`<section><div class="tag">Parkinson’s disease · repeated doses · NCT03496870</div>
 <h2>How high is the peak after the third dose?</h2>
 <p>On day 1, participants received three immediate-release carbidopa/levodopa tablets of 25/100 mg, one at each scheduled time. These measurements preceded the first opicapone dose. The two groups followed different schedules and are shown separately.</p>
 ${tab(['Interval','n','Mean ± SD · mg/L','Agent','M19','Original','Agent error'],repeated.map(([minutes,n,o,sd,a,m,r])=>[
 'Every '+minutes/60+' hours',n,number(o,4)+' ± '+number(sd,4),number(a,4),number(m,4),number(r,4),
 (a>o?'+':'')+number(100*(a/o-1),1)+'%']))}
 <small>The reported means are individual peak concentrations averaged within each group. Positive errors indicate overprediction. This retrospective study does not enter the timing score or test clinical benefit.</small>
 <details><summary>Residual exposure, sampling and data sources</summary>
 <p><a href="${lewitt}">LeWitt et al., Table 2</a> gives day 1 levodopa means and SDs. Divide ng/mL by 1,000. The <a href="https://clinicaltrials.gov/study/NCT03496870">registry</a> describes the protocol. Use the table’s endpoint counts. The study excluded moderate or severe motor fluctuations.</p>
 <p><a href="https://pmc-oa-opendata.s3.amazonaws.com/PMC10010692.1/cnp-46-43-s001.pdf#page=3">Supplementary Tables S1–S2</a> specify a morning start and blood draws at 30, 60, 90, 120, 150 and 180 minutes after each dose. The four-hour group also had a draw at 240 minutes. Each interval ended before redosing.</p>
 <pre class="method">C₃(t) = C(t) + C(t + Δ) + C(t + 2Δ)
Δ = 180 or 240 minutes after each dose</pre>
 <p>Each of the 4,096 profiles repeats the same 100 mg levodopa curve, including its gastric delay. We add residual concentrations from the first two doses before applying one assay error per draw. Values below 0.025 mg/L become zero. We take each profile’s highest postdose sample and average those peaks. Including the sample immediately before dose three changes the agent means to ${repeated.map(row=>number(row[7],5)).join(' and ')} mg/L, respectively.</p>
 <p>This assumes linear disposition and zero drug before the morning dose. Meals, dose-to-dose variation and other medication effects remain unresolved. The model does not simulate opicapone treatment here.</p></details></section>`:''
 const fda='https://www.accessdata.fda.gov/drugsatfda_docs/nda/2025/217186Orig1s000ClinPharmR.pdf#page=38'
 const table18=fda.replace('#page=38','#page=42')
 const pdLabels={peak:'Peak · mg/L',area:'AUC to infinity · mg·h/L'}
 const pdRows=(id,rows)=>rows.map(([key,n,o,sd,...v])=>[
 id+'<small>'+pdLabels[key]+'</small>',n,number(o,3)+' ± '+number(sd,3),...v.map(z=>number(z,3)),
 (v[0]>o?'+':'')+number(100*(v[0]/o-1),1)+'%'])
 const pdMagnitude=ipx.length ? `<section><div class="tag">Advanced Parkinson’s disease · single-dose comparisons</div>
 <h2>Does the model reproduce peak and total exposure?</h2>
 <p>Each immediate-release comparison uses the equivalent of 100 mg of levodopa. Agent error is 100 × (simulated mean / reported mean − 1). Positive values indicate overprediction.</p>
 ${tab(['Study · endpoint','n','Reported mean ± SD','Agent','M19','Original','Agent error'],[
 ...pdRows('NCT03007888',ipx),...pdRows('NCT02271503',b14)])}
 ${b14.length?`<p>The agent’s peak is ${b14[0][4]>b14[0][2]&&ipx[0][4]>ipx[0][2]?'high in both studies':'shown for each study'}. Its total exposure falls between the two reported means. Both simulations use the same 4,096 profiles. Sampling times differ, so peak estimates can differ slightly. Total area is independent of the sampling schedule in this model.</p>`:''}
 <p>Changing relative availability by a common factor scales peak and area together. The data cannot identify a cause for the discrepancies. These retrospective comparisons stay outside model selection and do not test clinical benefit.</p>
 ${b14.length?`<details><summary>NCT02271503 · additional crossover study · 10 hours</summary>
 <p><a href="https://clinicaltrials.gov/study/NCT02271503">IPX203-B14-02</a> is a separate trial with no posted registry results. The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7654938/">primary report</a> describes 26 randomized participants and 25 who completed all treatments. The <a href="${table18}">FDA review, Table 18</a> reports the immediate-release means and standard deviations for the pharmacokinetic analysis set of 24. The paper’s unadjusted mean peak of 2,492 ng/mL is for varying doses.</p>
 <p><a href="${fda.replace('#page=38','#page=39')}">Table 15 and sampling methods</a> specify the usual fasted morning levodopa dose of 100, 150, 200 or 250 mg with carbidopa in a 1 to 4 ratio. Blood draws were scheduled before dosing, every 30 minutes through eight hours, then at ten hours. Rescue ended sampling. The simulation uses the full schedule and zero predose concentration. We average individual sampled maxima with assay noise and compute continuous area without noise. Divide the published ng/mL and ng·h/mL values by 1,000. No peak-time value from this study enters the seven-study table.</p></details>`:''}
 <details><summary>NCT03007888 · day 1 of the timing trial · 8 hours</summary>
 <p><a href="${fda}">FDA clinical pharmacology review, Table 14</a> gives the dose-normalized levodopa means and standard deviations for immediate-release carbidopa/levodopa in IPX203-B16-01. One profile lacked enough samples to extrapolate total area. Divide ng/mL and ng·h/mL by 1,000 for the units above. The <a href="${src('NCT03007888')}">registry, outcomes 1 and 5</a> gives unadjusted values for varying doses. Its overall group size of 27 does not replace the area count of 26.</p>
 <p>The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6791502/">crossover study</a> used participants’ established morning regimens after an overnight fast. The mean morning levodopa dose was 159 mg. The registry lists predose and 30, 60, 90, 120, 150, 180, 240, 300, 330, 360, 390, 420, 450 and 480 minutes. The simulation starts at zero and averages noisy individual maxima on this grid over 4,096 profiles. Area uses the exact single-dose integral below. Rescue was permitted, and the simulation omits rescue, residual medication and individual sampling gaps. Both endpoints stay outside equation selection.</p></details></section>` : ''
 const sensitivity=alt ? `<div class="note"><b>Two sources disagree · NCT02169414</b>
 <p>The registry labels 0.78 hours (46.8 minutes) as the median. The <a href="https://doi.org/10.1111/bcp.13156">publication, Table 5</a> gives 0.50 hours (30 minutes) for the same day 11 placebo comparison. The registered clock ends at 24 hours. The paper gives a 12-hour levodopa clock for Study 2.</p>
 <p>The table above retains the registry value. This post hoc check repeats the calculation with the paper’s sampling schedule and reported median. It uses the same synthetic profiles and noise at shared times. Neither source changes the Parkinson’s results or counts as a new trial.</p>
 ${tab(['Healthy volunteers · minutes','Agent','M19','Original'],[
 ['Study 2 predicted median · paper clock',...alt.predictions.map(v=>number(v))],
 ['Four-study mean absolute error · registry',...[3,4,5].map(k=>number(absolute(healthy,k)))],
 ['Four-study mean absolute error · paper substitution',...alt.errors.map(v=>number(v))]])}</div>` : ''
 const cmax=alt?.cmax || []
 const magnitude=cmax.length ? `<section><div class="tag">Same healthy cohorts · secondary endpoints</div>
 <h2>How high does plasma levodopa rise?</h2>
 <p>These two placebo groups received immediate-release levodopa/carbidopa 100/25 mg. Each entry is the mean of individual peak concentrations in mg/L. The last column gives the agent’s prediction divided by the observed mean. A ratio above 1 indicates overprediction.</p>
 ${tab(['Study · visit','Registry n','Reported','Agent','M19','Original','Ratio'],cmax.map(([id,day,n,o,a,m,r])=>[
 linkTo(src(id),esc(id))+' · day '+day,n,number(o,4),number(a,4),number(m,4),number(r,4),number(a/o)+'×']))}
 <details><summary>How these peaks were checked</summary>
 <p>The first posted outcome of each registry agrees with <a href="https://doi.org/10.1111/bcp.13156">Table 5, studies 1 and 2</a>. Divide ng/mL by 1,000. Select the levodopa/carbidopa visit and exclude the later benserazide visit. The paper’s levodopa clock ends at 24 hours for study 1 and 12 hours for study 2. The first nine post-dose samples match, so predicted means can coincide when all maxima occur within those samples.</p>
 <p>Study 1 lists 13 placebo participants with day 21 data in the registry, while the publication describes 12 completers per group. We keep the registered count and do not pool or weight these means. These are post hoc checks on the same 4,096 synthetic Parkinson’s profiles. They add no new studies, do not affect equation selection and cannot establish individual accuracy.</p></details></section>` : ''
 const auc=alt?.auc || []
 const studyTable='https://doi.org/10.1111/bcp.13156'
 const areaLabels={
  NCT01533116:['Study 1 · day 21',studyTable,''],
  NCT02169414:['Study 2 · day 11',studyTable,18],
  PMC5032972:['Hsu · fasting', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5032972/',22]
 }
 const totalArea=auc.length ? `<section><div class="tag">Three existing healthy cohorts · post hoc</div>
 <h2>Can changing gut transit fix total exposure?</h2>
 <p>Changing transit moves levodopa earlier or later. With a fixed dose and clearance, it preserves the total area under the plasma curve (AUC). The agent, M19 and original absorption models share the same total within each panel.</p>
 ${tab(['100 mg immediate release','Reported mean','Simulated mean','Relative error'],auc.map(([id,o,a])=>[
 linkTo(areaLabels[id][1],areaLabels[id][0]),number(o,4),number(a,4),number(100*(a/o-1),1)+'%']))}
 <small>Mean AUC from dose to infinity in mg·h/L. Positive errors indicate overprediction. The model uses Parkinson’s profiles for all three healthy cohorts. These checks do not measure clinical response.</small>
 <details><summary>Calculation, data sources and limits</summary>
 <p>Central and peripheral exchange cancels when adding their balances. Drug remaining in both compartments approaches zero. Each route delivers its entire modeled input, so the area for each profile equals the effective input divided by apparent clearance.</p>
 <pre class="method">AUCᵢ = 100 mg × Frelᵢ / CLappᵢ
Mean AUC = sum of individual areas / 4,096
Relative error = 100 × (simulated / reported − 1)</pre>
 <p>Frel is a relative exposure multiplier and can exceed one. CLapp is apparent oral clearance in L/h. This check cannot separate these factors. The model integrates a continuous single-dose curve without assay noise. Published areas use sampled concentrations with extrapolation. Finite three-hour development areas and last-measurable areas are different endpoints.</p>
 <p><a href="${studyTable}">Table 5</a> supplies the placebo levodopa/carbidopa rows. Sampling ends at 24 hours for Study 1 and 12 hours for Study 2. Study 1’s registry lists only the truncated area, so its AUC to infinity comes from the paper and we omit an uncertain endpoint count. <a href="${src('NCT02169414')}">Study 2’s third registered outcome</a> agrees with its paper. ${hsu} supplies the 12-hour fasting comparison. Divide ng·h/mL by 1,000 to obtain mg·h/L. The first two rows reuse the timing panel. Hsu uses its separate simulation seed.</p></details></section>` : ''
 const fastingRows=alt?.chase || []
 const chaseSource='https://doi.org/10.1002/cpdd.1360'
 const fastingLabel={peak:'Mean peak · mg/L',time:'Median peak time · min',area:'Mean AUC to infinity · mg·h/L'}
 const fastingPanel=fastingRows.length?`<section><div class="tag">Healthy volunteers · fasting crossover · n = 45</div>
 <h2>How well does the model reproduce a standard tablet?</h2>
 <p><a href="${chaseSource}">Chase et al., Table 1</a> report a single immediate-release reference tablet containing 25 mg carbidopa and 100 mg levodopa. The model reuses Parkinson’s profiles in this healthy population. This retrospective comparison is separate from the seven timing studies.</p>
 ${tab(['Levodopa','Reported','Agent','M19','Original','Agent − reported'],fastingRows.map(([key,n,o,sd,a,m,r])=>{
   const p=key==='time'?1:3
   return [fastingLabel[key],number(o,p)+(sd===null?'':' ± '+number(sd,p)),...[a,m,r].map(v=>number(v,p)),(a>o?'+':'')+number(a-o,p)]
 }))}
 <details><summary>Arm selection, sampling times and statistic definitions</summary>
 <p>Use the first fasting column in the levodopa block. Of 57 enrolled, 48 received a dose and 45 completed the crossover. Exclude the scored tablet, the fed period, carbidopa concentrations and the 22-person dosing substudy. Participants fasted at least ten hours before and four hours after the tablet.</p>
 <p>The reported peak is a mean ± SD. The peak time is a median of 0.99 hours (range 0.24–2.52), converted to 59.4 minutes. The AUC is the mean extrapolated to infinity. The publisher’s HTML Table 1 reports 2,300 ± 555 ng·h/mL. Divide concentrations and areas by 1,000 for mg/L and mg·h/L.</p>
 <p>After predose, blood draws occurred at 15, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 360, 480, 600, 720, 960 and 1,440 minutes. Average the individual sampled maxima and take the median of their earliest times. Simulated area uses the continuous integral, with the same apparent clearance and availability as the Hsu comparison. No trial values were used for fitting.</p></details></section>`:''
 const meal=alt?.meal
 const mealPanel=meal?`<section id="mealChallenge"><div class="tag">Same 45 healthy volunteers · scored tablet</div>
 <h2>Can a delay alone explain the effect of a meal?</h2>
 <p>After a high-fat meal the median peak came later and the mean peak was lower. Compare those changes with an extra wait before levodopa enters the existing model. The simulation uses 4,096 Parkinson’s profiles and keeps the blood draw times fixed.</p>
 <label for="mealDelay">Extra simulated wait </label>
 <select id="mealDelay">${[0,15,30,60].map(d=>'<option value="'+d+'"'+(d===30?' selected':'')+'>'+d+' min</option>').join('')}</select>
 <div id="mealResult" aria-live="polite"></div>
 <p>Observed changes compare fed with fasting. Each model compares the selected wait with zero extra wait. Percentages use group means. Minutes compare group medians.</p>
 <details><summary>Measured concentrations, units and model assumptions</summary>
 ${tab(['Condition','Mean peak ± SD · mg/L','Median peak time [range] · min','Mean AUC to infinity ± SD · mg·h/L'],
 meal.measured.map(([arm,n,p,s,t,lo,hi,a,u])=>[arm==='fed'?'Fed':'Fasting',number(p,3)+' ± '+number(s,3),number(t,1)+' ['+number(lo,1)+'–'+number(hi,1)+']',number(a,3)+' ± '+number(u,3)]))}
 <p><a href="${chaseSource}">Chase et al., Table 1, levodopa columns 2 and 3</a>. Both periods used one scored immediate-release 25/100 mg carbidopa/levodopa tablet after an overnight fast. In the fed period participants took the tablet 30 ± 1 minutes after starting an 800–1,000 kcal meal. This interval describes the protocol. It does not measure gastric delay.</p>
 <p>The generic tablet above belongs to a different period. The simulation has no formulation effect. Its zero-delay curve and sampling times are the same as in the generic comparison. A shift preserves the continuous peak and total area. Fixed draws can miss the peak, so sampled heights can change. The study contributed no fitting targets and counts once.</p></details>
 <p><button type="button" id="downloadMeal">Download observations and all wait scenarios · CSV</button></p></section>`:''
 const late=alt?.decline || []
 const lateModels=['agent','M19','original','reduced','clean']
 const lateNames=['Agent','M19','Original','Agent · 5% lower clearance','Agent · no assay noise']
 const lateSource=i=>i?'https://pmc.ncbi.nlm.nih.gov/articles/PMC5032972/#jcph514-tbl-0001':src('NCT03007888')
 const lateGroup=['Parkinson’s · B16-01','Healthy volunteers · Hsu']
 const lateScenarios=[
  ['half','late','Apparent half-life','hours','5–8 h'],
  ['later','late','Apparent half-life','hours','6–8 h'],
  ['ratio','ratio','Peak divided by hour 6','ratio','Positive hour 6'],
  ['restricted','ratio','Peak divided by hour 6','ratio','Hour 6 ≥ 10 ng/mL'],
  ['tenth','tenth','Time below 10% of peak','hours','Last downcrossing'],
  ['first','tenth','Time below 10% of peak','hours','First downcrossing']]
 const lateStats=(row,k)=>row.observed[k==='late'?'half':k]
 const c10=alt?.early_exposure
 const c10Source='https://www.ema.europa.eu/en/documents/assessment-report/inbrija-epar-public-assessmente-report_en.pdf#page=32'
 const c10Models=[['agent','Agent'],['M19','M19'],['original','Original'],['no_wait','Agent without added wait']]
 const c10Panel=c10?`<section id="earlyExposure">
 <div class="tag">Healthy volunteers · CVT-301-010 · separate transfer check</div>
 <h2>How much levodopa is present at ten minutes?</h2>
 <p>After a fasting oral dose, the study reported a geometric mean of <b>${number(c10.reference.geometric_ng_ml,1)} ng/mL</b> at ten minutes (CV ${number(c10.reference.cv_pct,1)}%). This includes background levodopa. The simulation starts at zero and reuses Parkinson’s profiles.</p>
 <p>At ten minutes the dose still contributes zero in <b>${c10.models.agent.zeros} of ${c10.profiles}</b> agent profiles. A log mean cannot include a zero. Explore how an assumed background changes the comparison.</p>
 <div class="control"><label for="c10Offset">Background in ng/mL</label><select id="c10Offset">${c10.backgrounds.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></div>
 <div id="c10Plot" aria-live="polite"></div>
 <small>Every setting retains all synthetic profiles. The background values are illustrative. The study’s actual predose distribution and handling of low values remain uncertain.</small>
 <details><summary>Study regimen, source and equation</summary>
 <p><a href="${c10Source}">EMA assessment, Table 4, page 32</a> reports the oral Sinemet arm of a crossover with ${c10.reference.n} healthy completers. Each received 25 mg carbidopa and 100 mg levodopa in one tablet. Additional carbidopa included 25 mg an hour before that tablet. The simulation omits this pretreatment.</p>
 <p>The FDA medical review for NDA 209184, Table 3, identifies the unadjusted ten-minute value. Table 4 subtracts baseline and answers a different question. The clinical pharmacology review describes the dosing on PDF page 13. Only the ten-minute sample enters this check. The seven-study peak score stays unchanged.</p>
 <pre class="method">Xᵢ = 1,000 × Cᵢ(10 min) + B
Geometric mean = exp(mean(ln Xᵢ))</pre>
 <p>Convert the dose contribution C from mg/L to ng/mL before adding the same background B to each profile. No assay noise is added. A dash means at least one value is zero, so the log calculation is undefined. Removing the extra wait keeps the agent’s transit rates fixed. This is a model sensitivity check.</p></details>
 <button id="downloadC10" type="button">Download ten-minute comparisons · CSV</button></section>`:''
 const latePanel=late.length?`<section id="lateDecline">
 <div class="tag">Plasma levodopa · 2 existing cohorts · retrospective</div>
 <h2>How fast does levodopa fall after the peak?</h2>
 <p>The healthy crossover reported a mean peak-to-six-hour ratio of <b>${number(late[1].observed.ratio[0],1)}</b>. The agent’s simulation gave <b>${number(late[1].models.agent.ratio[0],1)}</b>. A larger ratio means less drug remains relative to the peak.</p>
 <div class="control"><label for="lateRule">Calculation</label><select id="lateRule">
 <option value="0">5–8 h slope · all positive values · last crossing</option>
 <option value="1">6–8 h slope · all positive values · last crossing</option>
 <option value="2">5–8 h slope · hour 6 ≥ 10 ng/mL for ratio only</option>
 <option value="3">5–8 h slope · all positive values · first crossing</option></select></div>
 <div id="latePlot" aria-live="polite"></div>
 <small>Mean ± SD. The two populations stay separate. Published values do not change when switching the calculation. The simulation reuses Parkinson’s profiles for the healthy study. These checks do not affect selection.</small>
 <details><summary>What the studies measured and how to read the comparisons</summary>
 <p><a href="${lateSource(0)}">NCT03007888 · outcome 3</a> reports levodopa half-life for Sinemet on day 1. The registry lists 27 completers for this arm. The number with an estimable slope is uncertain. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6791502/">The crossover report</a> describes a fasting morning regimen for advanced Parkinson’s disease with motor fluctuations. Doses varied and rescue was possible.</p>
 <p><a href="${lateSource(1)}">Hsu et al. · Table 1</a> describes 22 healthy completers taking a fasting immediate-release 25/100 mg tablet. All three measures use the levodopa rows. Each simulated peak is the highest sampled value on that study’s clock. Divide each peak by the same profile’s concentration at six hours before averaging. The assay calibration range began at 10 ng/mL. Excluding lower denominators is a sensitivity check. The paper’s exact handling is uncertain.</p>
 <p>Interpolate linearly between samples to find when concentration falls below one tenth of the peak. A rebound can separate the first crossing from the last. Exclude unresolved crossings at 12 hours. The publication does not fully specify its crossing rule.</p>
 <pre class="method">k = slope of ln(plasma concentration) against hours
Apparent half-life = −ln(2) / k</pre>
 <p>Fit each profile separately. Require a peak before the window, positive concentrations and a negative slope. No assay cutoff is imposed for this slope. Fixed windows approximate the decline. Neither study provides the individual fit windows. A slow late slope can coexist with a steep fall earlier.</p>
 <p>Lowering total clearance by 5% holds transit and assay draws fixed. This matches halving an assumed 10% renal share. The study did not identify that share. A uniform increase in dose or relative availability would cancel in the ratio, crossing fraction and log slope unless a concentration cutoff changes eligibility.</p></details>
 <button type="button" id="downloadLate">Download late exposure checks · CSV</button></section>`:''
 const durationRows=[...(alt?.duration || [])]
 if(alt?.duration_ipx066) durationRows.splice(1,0,alt.duration_ipx066)
 const b14Timing=alt?.b14_timing
 if(b14Timing) durationRows.splice(durationRows.length-1,0,b14Timing)
 const b14TimingSource='https://patentimages.storage.googleapis.com/f3/68/c5/6f5ae2d452de2a/US12263148.pdf#page=59'
 const b14ClockSource=fda.replace('#page=38','#page=39')
 const durationSD='https://pmc.ncbi.nlm.nih.gov/articles/PMC4927929/'
 const durationSources={
  NCT02271503:['Parkinson’s · B14-02','https://pmc.ncbi.nlm.nih.gov/articles/PMC7654938/','Levodopa Dose and PK'],
  NCT03007888:['Parkinson’s · B16-01','https://pmc.ncbi.nlm.nih.gov/articles/PMC6791502/','Table 2 · day 1'],
  NCT00869791:['Parkinson’s · IPX066 trial','https://pubmed.ncbi.nlm.nih.gov/21755537/','Abstract · day 1'],
  PMC5032972:['Healthy volunteers','https://pmc.ncbi.nlm.nih.gov/articles/PMC5032972/','Table 1 · levodopa']
 }
 const durationModels=['agent','M19','original']
 const durationPanel=durationRows.length?`<section id="halfPeak">
 <div class="tag">Single dose · ${durationRows.length} existing cohorts · retrospective</div>
 <h2>How long does levodopa stay above half its peak?</h2>
 <p>Each study measured time above half of each person’s highest sampled plasma concentration after immediate-release carbidopa/levodopa. ${b14Timing?`The three Parkinson’s studies reported means from <b>${Math.min(...durationRows.slice(0,3).map(r=>r.observed[0]))} to ${Math.max(...durationRows.slice(0,3).map(r=>r.observed[0]))} minutes</b>. The simulations reuse the same profiles on each study’s sampling schedule.`:''} This duration cannot tell us how long symptoms improved.</p>
 <div class="control"><label for="durationMethod">Calculate simulated duration using</label>
 <select id="durationMethod"><option value="0">Total time above half peak</option>
 <option value="2">First to last crossing, including gaps</option>
 <option value="3">Total time without assay noise</option></select></div>
 <div id="durationChart" aria-live="polite"></div>
 ${b14Timing?`<div id="b14Rise">
 <h3>How quickly did concentrations rise in B14-02?</h3>
 <p>The median time to reach half the peak was <b>${b14Timing.rise[0]} minutes</b> in the study and <b>${number(b14Timing.medians.agent[0],1)} minutes</b> in the agent simulation. The first blood draw after dosing was at 30 minutes. Earlier crossings are estimates.</p>
 ${tab(['Median time · min','Reported [range]','Agent','M19','Original'],['rise','peak'].map((field,j)=>{
   const [mid,lo,hi]=b14Timing[field]
   return [j?'Sampled peak':'First reach of half peak',mid+' ['+lo+'–'+hi+']',...durationModels.map(k=>number(b14Timing.medians[k][j],1))]
 }))}
 <p>We used the first crossing of half the individual peak and the earliest maximum. These medians stay fixed when you change the duration method. A straight line from zero to a maximum at the first draw reaches half at 15 minutes. This limits how well the model can resolve early absorption.</p></div>`:''}
 <details><summary>Sources, sampling and calculation</summary>
 <p>${linkTo(src('NCT03007888'),'NCT03007888')} enrolled people with advanced Parkinson’s disease and motor fluctuations. We use only the first morning dose of immediate-release carbidopa/levodopa on day 1. Patients fasted at least eight hours. Morning doses varied and rescue was possible. The healthy group received a single fasting 25/100 mg immediate-release tablet. The simulations reuse Parkinson’s profiles for that transfer check. We keep the groups separate.</p>
 ${alt?.duration_ipx066?`<p>${linkTo(src('NCT00869791'),'NCT00869791')} was a crossover study of 27 people with advanced Parkinson’s disease and motor fluctuations. We use the individualized immediate-release dose on day 1, excluding extended release and repeated dosing. The primary report gives the mean. A <a href="${durationSD}">later paper, Discussion, reference 14</a> also gives the SD. The study size is shown because the exact denominator for duration is unclear. The sampling clock comes from the registry.</p>`:''}
 ${b14Timing?`<p>${linkTo('https://clinicaltrials.gov/study/NCT02271503','NCT02271503')} was a separate three-period crossover. Participants with advanced Parkinson’s disease took their usual morning immediate-release dose after fasting. The analysis pooled 100, 150, 200 and 250 mg levodopa doses with one quarter as much carbidopa. Of 26 randomized participants, 25 completed all treatments and 24 had plasma data.</p>
 <p>The <a href="${durationSources[b14Timing.id][1]}">primary paper</a> reports the duration. The <a href="${b14ClockSource}">FDA review, section 4.3.3</a> supplies the sampling times. The <a href="${b14TimingSource}">patent tables, columns 62–63</a> gives the SD and both medians with ranges. Rescue stopped sampling in the trial. We simulated complete profiles. The three sources describe one study.</p>`:''}
 ${durationRows.map(r=>`<p><b>${durationSources[r.id][0]}</b> · ${linkTo(durationSources[r.id][1],durationSources[r.id][2])}. Reported mean ± SD was ${number(r.observed[0]/60,1)} ± ${number(r.observed[1]/60,1)} hours. Samples came before dosing and at ${r.minutes.join(', ')} minutes.</p>`).join('')}
 <p>For each of 4,096 simulated profiles, start at zero and join consecutive samples with straight lines. Sum the time strictly above half the profile’s own sampled maximum. Stop at the last draw. Scaling the whole profile by a positive dose factor leaves this relative threshold duration unchanged in the linear model.</p>
 <p>The exact crossing and gap rules in the papers are unclear. The second option includes any gaps below the threshold. The third recalculates both peak and duration without simulated measurement noise. Only the first calculation shows simulation SD. SD describes variation across profiles or participants. None of these results entered fitting or the seven-study timing score.</p></details>
 <p><button type="button" id="downloadDuration">Download duration checks · CSV</button></p></section>`:''
 const fedCounts=alt?.fed_counts
 const fedRows=alt?.fed || []
 const fedSource='https://doi.org/10.1016/j.clinthera.2020.04.004'
 const fedName=['Agent','M19','Original','60 min wait','Distributed input','Earlier morning dose','Later morning dose']
 const fedMeasure=k=>k==='time'?'Median peak time · min':k==='peak'?'Mean peak · mg/L':k==='0'?'Predose · mg/L':k+' min · mg/L'
 const delay=alt?.fed_delay
 const delayCases=delay?[
  ['Reported oral dose',fedRows[6][1],fedRows[6][2],...fedCounts.observed],
  ['Spread within each dose',...delay.within],['One wait per dose',...delay.between]
 ]:[]
 function delayComparison(){
  if(!delay)return ''
  const limit=Math.ceil(Math.max(...delayCases.map(r=>r[1]))*2)/2
  return `<section id="delayComparison">
   <div class="tag">Paired simulations · same fed study</div>
   <h3>Can the same average curve hide different peaks?</h3>
   <p>Both simulations give the same mean plasma concentration at all ${delay.minutes.length} draws. But the average of individual peaks rises from <b>${number(delay.within[0],3)}</b> to <b>${number(delay.between[0],3)} mg/L</b> when each dose gets one wait instead of spreading its input over time.</p>
   <div class="plotGrid">
   <article><b>Individual peak · mean ± SD in mg/L</b>
   ${delayCases.map(([label,peak,sd],i)=>`<div class="delayMeasure">${label} <strong>${number(peak,3)} ± ${number(sd,3)}</strong>
    <div aria-hidden="true"><span style="width:${100*peak/limit}%;background:${i?'#00776d':'#ab5019'}"></span></div></div>`).join('')}
   <small>Bars show means from 0 to ${number(limit,1)} mg/L. SD describes variation in peak height.</small></article>
   <article><b>Peak time · median [middle half] in minutes</b>
   ${delayCases.map(([label,,,q1,mid,q3],i)=>`<div class="delayMeasure">${label} <strong>${mid} [${q1}–${q3}]</strong>
    <div aria-hidden="true"><span style="margin-left:${100*q1/240}%;width:${100*(q3-q1)/240}%;background:${i?'#00776d':'#ab5019'};opacity:.5"></span><i style="left:${100*mid/240}%"></i></div></div>`).join('')}
   <small>The line marks the median on a 0–240 minute scale. Shading covers the 25th to 75th percentiles.</small></article></div>
   <p>With one wait per dose, the middle half of peak times spans ${delay.between[4]-delay.between[2]} minutes, compared with ${fedCounts.observed[2]-fedCounts.observed[0]} minutes in the <a href="${fedSource}">oral study</a>. The group curve alone cannot tell us how absorption varied between people.</p>
   <details><summary>How the two simulations keep the average identical</summary>
   <p>We used ${delay.profiles.toLocaleString('en-US')} profiles and nine equally weighted delays from 0 to 120 minutes. In the first simulation each dose contributes one ninth at each delay. In the second, each profile receives the full dose at one delay at a time. We average all nine alternatives equally. The alternatives reuse the same profiles, morning exposure and measurement noise.</p>
   <p>Averaging concentrations before finding the maximum can smooth out individual peaks. The comparison uses the first postdose maximum through 240 minutes. Simulation SD uses the full weighted distribution. The trial values come from Safirstein et al., Table II and Figure 5. This exploratory comparison uses no new participants and has no effect on model selection.</p></details>
   <p><button type="button" id="downloadDelay">Download peak summaries and mean curves · CSV</button></p>
   ${delay.dispersion?`<h4>How much do concentrations vary at each draw?</h4>
   <p>At 30 minutes the study reported a standard deviation of <b>${number(fedRows[4][2],4)} mg/L</b>. The simulation gave ${number(delay.dispersion[4][0],4)} with a split dose and ${number(delay.dispersion[4][1],4)} with one wait. Both simulations underestimated the predose variation. The morning dose and its timing could affect the comparison.</p>
   <div class="control"><label for="delayDraw">Time after the oral dose</label>
   <select id="delayDraw">${delay.minutes.slice(0,6).map((t,j)=>'<option value="'+j+'"'+(t===30?' selected':'')+'>'+(t?t+' minutes':'Predose')+'</option>').join('')}</select></div>
   <div id="delayStats" aria-live="polite"></div>
   <details><summary>Where the variation comes from</summary>
   <p>For a given profile, average the nine concentrations to simulate a split dose. The variance with one wait equals the variance across these profile averages plus the average variance across the nine waits within each profile. We keep measurement noise fixed across waits. This decomposition describes the simulation only.</p>
   <p>The geometric mean is exp(average log concentration). Averaging each profile’s concentrations before taking logs can raise this mean. We retain residual drug and every profile. A zero would prevent reporting a log mean.</p>
   <p><a href="${fedSource}">Safirstein et al., Table II, p. 1042</a> gives descriptive geometric means and arithmetic SDs in the primary oral group. We divide ng/mL by 1,000. Predose SD comes from Pharmacokinetics Findings. The oral column lists 19 participants, with uncertain counts by draw. Dashes indicate unavailable observations. No model parameters were fitted here.</p></details>
   <p><button type="button" id="downloadDispersion">Download variation at all 11 draws · CSV</button></p>`:''}</section>`
 }
 const fedArea=alt?.fed_area
 const horizon=alt?.horizon
 const schedules=[['base','Agent'],['wait','60 min wait'],['spread','Distributed input']]
 const fedPanel=fedRows.length?`<section id="fedStudy">
 <div class="tag">Parkinson’s disease · oral comparator · ${linkTo('https://clinicaltrials.gov/study/NCT03887884','NCT03887884')}</div>
 <h2>What happens after a meal?</h2>
 <p>After a high-fat, high-protein meal, the reported median time to peak was <b>${fedRows[7][1]} minutes</b>. The agent predicted <b>${fedRows[7][4]} minutes</b> with its usual absorption model. The trial also measured levodopa remaining from morning medication. The model underestimates that starting concentration.</p>
 <div class="control"><label for="fedScenario">Compare observations with</label>
 <select id="fedScenario">${fedName.map((name,i)=>'<option value="'+(i+4)+'">'+name+'</option>').join('')}</select></div>
 <div id="fedPlot" aria-live="polite"></div>
 <p>Only the first 45 minutes appear in the plot. Peak statistics use all ten postdose draws through four hours. A fixed wait and a distributed input both add 60 minutes on average. One shifts the entire response. The other spreads absorption over time.</p>
 ${fedArea?`<h3>How well does the model predict four-hour exposure?</h3>
 <p>Area under the plasma concentration curve (AUC) measures total exposure over this interval. It includes levodopa remaining from the morning dose. A later peak can shift exposure beyond the final draw.</p>
 <div id="fedArea" aria-live="polite"></div>
 <details><summary>How we calculated exposure for each profile</summary>
 <p>We follow <a href="${fedSource}">Safirstein et al., pp. 1036–1037 and Table II, p. 1042</a>. We use the primary Parkinson’s group after the meal and the 25/100 mg oral carbidopa/levodopa tablet. The oral column lists 19 people. The authors flag fewer evaluable AUCs and give no exact count in the table.</p>
 <p>For consecutive concentrations a and b in mg/L separated by Δt hours, add Δt × (a + b) / 2 if b ≥ a. For a fall, add Δt × (a − b) / ln(a / b). Sum the ten intervals from predose to 240 minutes before summarizing across profiles. We divide the reported h·ng/mL values by 1,000.</p>
 <p>We use scheduled draws, keep the morning residual and assume continuous concentrations below the assay limit. Simulated SD describes 4,096 profiles. The CSV also shows the simulated mean using straight lines throughout. This retrospective check does not change the fit.</p></details>
 <p><button id="downloadFedArea" type="button">Download four-hour exposure · CSV</button></p>`:''}
 ${horizon?`<article id="exposureWindow">
 <div class="tag">Simulation only · no further doses</div>
 <h3>How much exposure falls after the last blood draw?</h3>
 <p>The trial ended sampling at four hours. Here we follow the test tablet separately from the earlier morning dose. The model keeps the absorbed fraction and clearance fixed, so delaying absorption changes when exposure occurs.</p>
 <div class="control"><label for="areaWindow">Hours after the test tablet</label>
 <select id="areaWindow">${horizon.hours.map((t,i)=>'<option value="'+i+'">'+t+' hours'+(i?'':' · last study draw')+'</option>').join('')}</select></div>
 <div id="areaProjection" aria-live="polite"></div>
 <details><summary>Why the eventual areas agree</summary>
 <p>In each of ${horizon.profiles.toLocaleString('en-US')} profiles, the total area from a 100 mg dose equals 100 × bioavailability / clearance. The three simulations use the same profiles and dose. One shifts delivery by an hour. Another splits the input into nine equal parts delivered every 15 minutes from 0 to 120 minutes.</p>
 <p>We integrate the continuous simulated plasma curves without measurement noise. The trial comparison above uses scheduled samples and includes the assumed morning tablet taken five hours earlier. Later simulated values cannot establish whether a meal changes absorption in patients.</p></details>
 <p><button type="button" id="downloadProjection">Download simulated exposure by time · CSV</button></p></article>`:''}
 ${fedCounts?`<div id="fedTiming" aria-live="polite"></div>
 <p>Distributed input gives a median of ${fedCounts.scenarios[4][1]} minutes and an interquartile width of ${fedCounts.scenarios[4][2]-fedCounts.scenarios[4][0]} minutes. The study reported a median of ${fedCounts.observed[1]} minutes and a width of ${fedCounts.observed[2]-fedCounts.observed[0]} minutes. A matching median alone can hide differences in variability.</p>
 <p><a href="${fedSource}">Safirstein et al., Figure 5 and accompanying text</a> report oral peak-time quartiles. These describe variation across participants. The study gives no counts by draw here. We use the first postdose maximum per simulated profile at scheduled times. Actual sampling times could vary, and a peak at the last draw could miss a later maximum.</p>
 <p><button type="button" id="downloadFedTiming">Download quartiles and simulated counts · CSV</button></p>`:''}
 <details><summary>Trial extract, simulation assumptions and all seven scenarios</summary>
 ${tab(['Measure','Reported',...fedName],fedRows.map(([k,o,s,u,...v])=>[
   fedMeasure(k),k==='time'?o+' ['+s+'–'+u+']':number(o,4)+' ± '+number(s,4),...v.map(x=>number(x,k==='time'?1:4))]))}
 <p><a href="${fedSource}">Clinical Therapeutics, Table II, page 1042</a> gives arithmetic means ± SD and median peak time [range]. The predose mean comes from Pharmacokinetics Findings. Of 23 randomized, 20 were in the primary analysis population. The oral column lists 19, with some measurements excluded. The exact count for each row is uncertain. We excluded the inhaled arm.</p>
 <p>Patients took their usual medication 4–5 hours before the meal. The oral treatment was 25 mg carbidopa and 100 mg levodopa 30 minutes after the meal began. Samples came before treatment and at 5, 10, 15, 30, 45, 60, 90, 120, 180 and 240 minutes. Concentrations include residual drug.</p>
 <p>Each simulation uses 4,096 Parkinson’s profiles. We assume one prior 100 mg levodopa tablet five hours earlier. The two morning scenarios move it to 5½ or 4½ hours earlier. The wait and distributed scenarios change only the new input. The latter averages nine equal contributions with extra delays from 0 to 120 minutes in 15-minute steps.</p>
 <p>The scenarios do not reconstruct each patient’s medication history. None enters the agent fit or seven-study score. Similar timing alone cannot establish the mechanism or predict clinical benefit.</p></details>
 <p><button type="button" id="downloadFed">Download fed study and scenarios · CSV</button></p></section>`:''
 const fluctuation=alt?.fluctuation || []
 const frequencySource='https://accp1.onlinelibrary.wiley.com/doi/full/10.1002/cpdd.1360'
 const rangeLabel={min:'Minimum',max:'Maximum',range:'Peak minus minimum'}
 const span=fluctuation.filter(r=>r[1]==='range')
 const rangeTop=Math.ceil(Math.max(1,...span.flatMap(r=>r.slice(3,8))))
 const rangeBar=(name,v,color)=>`<div class="rangeBar">${name}
   <span aria-hidden="true"><i style="width:${100*v/rangeTop}%;background:${color}"></i></span>
   <b>${number(v,3)}</b></div>`
 const reduction=i=>number(100*(1-span[1][i]/span[0][i]),1)
 const frequencyPanel=span.length===2?`<section id="doseFrequency">
 <div class="tag">Healthy volunteers · crossover subset · n = 22</div>
 <h2>How much did plasma levels fluctuate on each schedule?</h2>
 <p>In <a href="${frequencySource}">Chase et al., Table 2</a>, the same volunteers received 200 mg of levodopa per period. The mean difference between each person’s highest and lowest sampled levels was <b>${reduction(3)}% smaller</b> with four half tablets than with two whole tablets. The agent predicted a ${reduction(5)}% reduction using Parkinson’s profiles. We use the table values because the article’s prose gives a different percentage.</p>
 <div class="plotGrid">${span.map(([dose,k,n,o,s,a,m,r])=>`<article>
 <b>${dose===100?'Two doses of 100 mg · 4 hours apart':'Four doses of 50 mg · 2 hours apart'}</b>
 ${rangeBar('Reported',o,'#ab5019')}${rangeBar('Agent',a,'#00776d')}${rangeBar('M19',m,'#376384')}${rangeBar('Original',r,'#66727c')}
 <small>Mean range · 0–${rangeTop} mg/L</small></article>`).join('')}</div>
 <p>Blood draws were 30 minutes apart. The comparison uses the 16 draws from 0.5 to 8 hours. These 22 volunteers also contributed to the 45-person fasting study. This is a separate check within the same trial.</p>
 <details><summary>Six measurements, calculation and meal sensitivity</summary>
 ${tab(['Dose · measure','Reported ± SD','Agent','M19','Original','Agent with delay'],fluctuation.map(([dose,k,n,o,s,a,m,r,w])=>[
  dose+' mg · '+rangeLabel[k],number(o,3)+' ± '+number(s,3),...[a,m,r,w].map(v=>v===null?'—':number(v,3))]))}
 <p>All concentrations are in mg/L. Use the levodopa rows for 0.5–8 hours. The text says 51% smaller. We calculate 100 × (1 − 994 / 1,517) from the two tabulated mean ranges. The SDs describe people within each schedule.</p>
 <p>Participants received immediate-release carbidopa/levodopa at hours 0 and 4 (25/100 mg) or 0, 2, 4 and 6 (12.5/50 mg). A meal came around hour 5. The last column adds a hypothetical 30-minute delay only to the hour 6 dose. Earlier doses keep their original timing.</p>
 <p>Each model reuses the same 4,096 simulated profiles. Add residual drug from earlier doses, apply assay variation once per draw and set values below 0.005 mg/L to zero. Find the minimum and maximum for each profile before averaging. Neither the dose comparison nor the meal scenario enters model fitting or establishes clinical benefit.</p></details>
 <p><button type="button" id="downloadFrequency">Download dose schedules and measurements · CSV</button></p></section>`:''
 const spaced=alt?.five_hour || []
 const spacedStudy='NCT02170376'
 const firstTiming=spaced.find(r=>r[0]===1&&r[1]==='time')
 const spacedLabel={peak:'Peak · mg/L',time:'Time to peak · min',area:'5 h AUC · mg·h/L'}
 const spacedTime=spaced.filter(r=>r[1]==='time')
 const timeMax=Math.ceil(Math.max(1,...spacedTime.flatMap(r=>[r[3],r[5]]))/20)*20
 const timeBar=(label,value,color)=>`<div class="doseTime">${label}
   <span aria-hidden="true"><i style="width:${100*value/timeMax}%;background:${color}"></i></span>
   <b>${number(value,1)}</b></div>`
 const spacedPanel=spaced.length?`<section><div class="tag">Healthy volunteers · repeated doses · ${linkTo(src(spacedStudy),spacedStudy)}</div>
 <h2>How does peak timing change over three doses?</h2>
 <p>Sixteen healthy volunteers took immediate-release levodopa/carbidopa 100/25 mg with placebo every five hours on day 12. The observed mean time to peak shortened after the second dose and lengthened after the third. The simulation reuses Parkinson’s profiles with a fixed response to each tablet.</p>
 <div class="plotGrid">${spacedTime.map(([dose,key,n,o,sd,a])=>
   `<article><b>Dose ${dose} · minutes after tablet</b>
    ${timeBar('Reported',o,'#375778')}${timeBar('Agent',a,'#08796e')}</article>`).join('')}</div>
 <small>All bars start at zero and share a ${timeMax}-minute scale. Dose 1 repeats the timing result above. The eight other outcomes come from the same participants and stay outside the timing score.</small>
 <details><summary>All three doses, source values and calculation</summary>
 ${tab(['Dose · measure','Reported mean ± SD','Agent','M19','Original','Agent with log declines'],spaced.map(([dose,key,n,o,sd,a,m,r,log])=>{
   const p=key==='time'?2:3
   return [dose+' · '+spacedLabel[key],number(o,p)+' ± '+number(sd,p),
    ...[a,m,r,log].map(x=>x===null?'—':number(x,p))]
 }))}
 <p>Use the Placebo column in <a href="${src(spacedStudy)}">posted outcomes 1, 2 and 5</a>. Group 5 received placebo before and during the levodopa day. Group 1 switched to entacapone and is excluded. The <a href="https://pubmed.ncbi.nlm.nih.gov/24925090/">study publication</a> describes the five-hour spacing. Multiply hours by 60 and divide ng/mL or ng·h/mL by 1,000.</p>
 <p>Sum the current and earlier plasma responses before applying assay noise. Search for each individual’s peak at 30, 60, 90, 120, 180, 240 and 300 minutes. Dose 3 adds 480 and 840 minutes. Average individual maxima and their earliest times. The longer last window can affect the comparison.</p>
 <p>Each five-hour area starts with the preceding trough or a zero baseline. Integrate by straight lines through minute 300. The last column uses logarithmic interpolation on positive declines because the registry does not specify the integration rule. The model omits meal timing and does not test a drug interaction or clinical benefit.</p></details></section>`:''
 const spread=alt?.timing_spread || []
 const spreadLabel={agent:'Agent',M19:'M19',original:'Original',no_wait:'No extra wait'}
 const sdMax=Math.ceil(Math.max(1,...spread.flatMap(r=>[r[3],r[5],r[7]]))/10)*10
 const sdPct=x=>100*x/sdMax+'%'
 const sdRow=([id,k,n,observed,mean,sd,lo,hi])=>`<div class="sdRow">
   <span>${spreadLabel[k]}</span><div aria-hidden="true">
   <i style="left:${sdPct(lo)};width:${sdPct(hi-lo)}"></i>
   <b style="left:${sdPct(sd)}"></b><em style="left:${sdPct(observed)}"></em></div>
   <strong>${number(sd,1)}</strong></div>`
 const withinBand=method=>spread.filter(r=>r[1]===method&&r[3]>=r[6]&&r[3]<=r[7]).length
 const mgSource='https://pmc.ncbi.nlm.nih.gov/articles/PMC10656210/'
 const mgTable='https://pmc-oa-opendata.s3.amazonaws.com/PMC10656210.1/mmc1.docx'
 const mgModels=['agent','M19','original']
 const mgNames=['Agent','M19','Original absorption']
 const sakataSource='https://pmc.ncbi.nlm.nih.gov/articles/PMC11557210/#t004'
 const sakataLabels=['Area to 3 h · ng·h/mL','Peak · ng/mL','Time to peak · min']
 // Same paired synthetic profiles. The observed study means are separate summaries.
 const matchedClocks=sakata&&mgStudy&&sakata.minutes.join()==='0,15,30,45,60,90,120,150,180'
   &&mgStudy.minutes.join()==='0,15,30,45,60,90,120,180'
 const ngPerMicromolar=197.19
 const tabletRows=matchedClocks?[
   ['Miyaue · without MgO',mgTable,mgStudy,10,ngPerMicromolar],
   ['Sakata · tablet',sakataSource,sakata,0,1]
 ]:[]
 const tabletComparison=matchedClocks?`<h3>Could the extra blood draw explain the exposure gap?</h3>
 <p>Both studies tested 100 mg levodopa with 10 mg carbidopa after fasting. Sakata included a draw at 150 minutes. In the simulation, that is the only change. The study means come from separate groups. Only the simulated comparison isolates the sampling schedule.</p>
 <div id="tabletComparison" aria-live="polite"></div>
 <details><summary>How much can a single midpoint change the area?</summary>
 <p>For a one-hour interval from 120 to 180 minutes, splitting a linear trapezoid at 150 minutes changes the area by</p>
 <pre class="method">ΔA = 0.5 h × [C₁₅₀ − (C₁₂₀ + C₁₈₀)/2]</pre>
 <p>With nonnegative concentrations this increase cannot exceed half an hour times the sampled peak. Using the reported mean peak of ${number(sakata.rows[1][0],0)} ng/mL gives a maximum increase of ${number(sakata.rows[1][0]/2,1)} ng·h/mL. Even after subtracting that much, Sakata’s mean area would be at least <b>${number(sakata.rows[0][0]-sakata.rows[1][0]/2,1)} ng·h/mL</b>.</p>
 <p>This bound assumes the same participants at all draws, individual sampled peaks and linear trapezoids. Sakata’s human methods do not specify the integration rule. The bound concerns published means only. It does not account for sampling uncertainty or differences in prior medication.</p>
 <p><a href="${mgTable}">Miyaue, Supplementary Table 2</a> reports area in µmol·h/L. Multiply by <a href="https://pubchem.ncbi.nlm.nih.gov/compound/6047">197.19</a> to match <a href="${sakataSource}">Sakata, Table 4</a> in ng·h/mL. Keep the two groups separate.</p></details>
 <button type="button" id="downloadTabletComparison">Download both sampling schedules · CSV</button>`:''
 const sakataPanel=sakata?`<section id="sakataStudy">
 <div class="tag">Seven people with Parkinson’s · crossover study · tablet visit only</div>
 <h2>How does a fasting 100/10 mg tablet compare?</h2>
 <p><a href="${sakataSource}">Sakata et al., Table 4</a> report plasma levodopa after 100 mg levodopa and 10 mg carbidopa. The same seven participants received a different preparation on another visit. Only the tablet visit appears here.</p>
 <div class="control"><label for="sakataModel">Compare with</label><select id="sakataModel">${mgNames.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></div>
 <div id="sakataResult" aria-live="polite"></div>
 <small>SEM is the reported standard error of the human mean. The last column shows the middle 95% of simulated group means for groups of seven. A value inside the range does not establish clinical accuracy.</small>
 <details><summary>Blood draws, equations and limitations</summary>
 <p>The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11557210/">study design and Figure 3</a> describe fasting, predose sampling and blood draws at ${sakata.minutes.slice(1).join(', ')} minutes. Five women and two men participated. The duration of levodopa withdrawal is unclear.</p>
 <p>Each of ${sakata.profiles.toLocaleString('en-US')} simulated profiles starts at zero. Multiply mg/L by 1,000 to obtain ng/mL. Use the first highest sample for each peak and integrate linear trapezoids in hours for area. The human report does not specify the integration rule for this arm. The simulation does not adjust for the carbidopa ratio, sex mix or residual medication.</p>
 <p>Draw seven whole profiles with replacement ${sakata.groups.toLocaleString('en-US')} times. Reuse the same profiles, draws and measurement noise across models. This retrospective comparison stays outside model selection and the seven reference studies.</p></details>
 <button type="button" id="downloadSakata">Download all three models and reported means · CSV</button>
 ${tabletComparison}</section>`:''
 const ehSource='https://pmc.ncbi.nlm.nih.gov/articles/PMC11920041/#Tab1'
 const ehMeasures=['Peak · µmol/L','Area to 3 h · µmol·h/L','Time to peak · min']
 const ehPanel=ehime?`<section id="ehStudy">
 <div class="tag">Ehime University Hospital · oral tablets · separate retrospective check</div>
 <h2>How often do groups of 21 match the reported peak time?</h2>
 <p><a href="${ehSource}">Miyaue et al., 2025, Table 1</a> report medians for ${ehime.n} people with Parkinson’s taking oral levodopa. The earlier 35-person study above reports means. Both used 100 mg levodopa with 10 mg carbidopa. The comparisons share simulated profiles and use separate clinical observations.</p>
 <div class="control"><label for="ehModel">Compare with</label><select id="ehModel">${mgNames.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></div>
 <div id="ehResult" aria-live="polite"></div>
 <small>Brackets show the middle half of individual values. The last column shows the central 95% of simulated group medians. These ranges depend on the assumed population and measurement noise.</small>
 <details><summary>Sampling and interpretation</summary>
 <p>The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11920041/#Sec13">clinical methods</a> describe testing at 9 am after at least 12 hours without food, with samples at ${ehime.postdose.join(', ')} minutes after one tablet. Only the oral cohort is included. The report does not establish a 12-hour levodopa washout or rule out participant overlap with earlier work.</p>
 <p>Start the simulation at zero, find each person’s first sampled maximum and integrate linear trapezoids over three hours. Resample whole profiles with replacement from ${ehime.profiles.toLocaleString('en-US')} simulations. The 11th ordered value in each group gives its median. Reuse the same draws across models. The frequencies below describe simulated groups and do not enter model selection or the seven reference studies.</p>
 <div id="ehBars"></div></details>
 <button type="button" id="downloadEhime">Download quartiles and group counts · CSV</button></section>`:''
 const mgLabel=i=>i<8?mgStudy.minutes[i]+' min':['Peak','Time to peak','Area to 3 h'][i-8]
 const mgUnit=i=>i===9?'min':i===10?'µmol·h/L':'µmol/L'
 const mgPanel=mgStudy?`<section id="mgStudy"><div class="tag">Fasting · 100 mg levodopa with 10 mg carbidopa</div>
 <h2>When does the simulated curve diverge from the blood samples?</h2>
 <p>Compare the model with the visit without magnesium oxide (MgO). The same ${mgStudy.n} people with Parkinson’s also had a second test condition with MgO. That curve provides context only. The models do not simulate this interaction.</p>
 <div class="control"><label for="mgModel">Model</label><select id="mgModel">${mgNames.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select>
 <label for="mgMode">View</label><select id="mgMode"><option value="raw">Concentration</option><option value="shape">Divide by each curve’s area</option></select></div>
 <div id="mgPlot" aria-live="polite"></div>
 <details><summary>Blood samples, study design and calculation</summary>
 <p><a href="${mgSource}">Miyaue et al., Methods and Figure 1A</a> report an overnight fast and 12 hours off levodopa. Both visits took place within two weeks. The MgO condition included 1,000 mg the evening before and 1,000 mg with the morning tablet. Visit order was not established.</p>
 <p><a href="${mgTable}">Supplementary Table 2 · Word</a> reports mean ± SD. The plot connects mean concentrations. For the summary table, average each person’s peak and first peak time separately. The highest point on a mean curve can be lower than the average individual peak.</p>
 <div id="mgDraws"></div>
 <p>The simulation uses ${mgStudy.profiles.toLocaleString('en-US')} profiles, zero predose levodopa and the same measurement draws for each model. It does not adjust for the carbidopa ratio, body weight distribution or prior doses in this cohort. Both visits stay outside equation selection and the seven reference studies.</p>
 <p>For the area-adjusted view, divide each mean concentration by that curve’s trapezoidal area over three hours. Use the actual time gaps between draws. This removes a constant scale factor and leaves differences in timing and shape. All tables and the download retain original units.</p></details>
 <button type="button" id="downloadMgStudy">Download both visits and all models · CSV</button></section>`:''
 const crossSource='https://pubmed.ncbi.nlm.nih.gov/22751085/'
 const crossPaper='https://mhlw-grants.niph.go.jp/system/files/2012/122042/201214003B/201214003B0023.pdf'
 const crossNames=['At 30 min','Peak','Area to 3 h']
 const crossUnit=i=>i===2?'µmol·h/L':'µmol/L'
 const crossPct=(a,b)=>100*(b/a-1)
 const crossChange=(a,b)=>number(crossPct(a,b),1)+'%'
 const crossPair=(model,i)=>crossover.simulations[model].map(row=>row[i])
 const crossPanel=crossover?`<section id="waitCrossover">
 <div class="tag">Fasting crossover · one study · separate simulation</div>
 <h2>Can removing the extra gastric wait explain the change in exposure?</h2>
 <p>In a randomized crossover, the same ${crossover.study_n} hospitalized people with Parkinson’s took levodopa/benserazide 100/25 mg with and without 10 mg domperidone. The first three numeric columns describe the study. The last two show what happens when we remove only the model’s extra wait.</p>
 ${tab(['Measure','Without domperidone','With domperidone','Observed change','Agent change','M19 change'],
 crossover.rows.map(([key,a,seA,b,seB],i)=>[
 crossNames[i]+'<small>'+crossUnit(i)+'</small>',number(a,1)+' ± '+number(seA,1),number(b,1)+' ± '+number(seB,1),
 crossChange(a,b),...['agent','M19'].map(k=>crossChange(...crossPair(k,i)))]))}
 <small>Reported values are means ± standard error. The simulated change isolates one timing assumption. It cannot predict a treatment effect.</small>
 <details><summary>Study protocol, model assumptions and absolute simulation values</summary>
 <p><a href="${crossPaper}#page=1">Nishikawa et al., Methods</a> describe fasting morning doses five days apart with other Parkinson’s medications unchanged. Plasma draws were at ${crossover.minutes.join(', ')} minutes. See <a href="${crossPaper}#page=2">Table 1</a> and <a href="${crossSource}">the indexed results</a>. These visits used a different inhibitor from the 250 mg levodopa study above.</p>
 ${tab(['Measure','Agent usual','Agent no wait','M19 usual','M19 no wait'],
 crossover.rows.map((row,i)=>[crossNames[i]+' · '+crossUnit(i),...['agent','M19'].flatMap(k=>crossPair(k,i).map(x=>number(x,3)))]))}
 <p>Both scenarios use the same ${crossover.profiles.toLocaleString('en-US')} simulated profiles, transit multipliers and measurement errors. We assume zero predose levodopa and omit drug interactions. Convert mg/L to µmol/L by multiplying by 1,000 / ${crossover.mass}. Average each profile’s 30-minute concentration, sampled peak and trapezoidal area over three hours.</p>
 <p>Change = 100 × (second mean / first mean − 1). The paper does not give the paired covariance needed for uncertainty on the change. These measurements stay outside equation selection and the seven reference studies.</p></details>
 <button type="button" id="downloadCrossover">Download study and simulated contrasts · CSV</button></section>`:''
 const chanaSource='https://doi.org/10.4067/S0034-98872003000600006'
 const chanaUnit=k=>k==='Tmax'?'min':'mg/L'
 const chanaPanel=chana?`<section id="chanaStudy">
 <div class="tag">Advanced Parkinson’s disease · separate retrospective comparison</div>
 <h2>How well does the model predict a 250 mg dose?</h2>
 <p>One randomized study compared two tablets in people with motor fluctuations. Each arm had 15 participants. The simulation treats the products identically, so it cannot test whether the formulations differ.</p>
 ${tab(['Tablet','Peak measure','Reported mean ± SE','Agent','M19','Original','Agent − reported'],
 chana.rows.map(([arm,n,k,o,se,...v])=>{
  const d=k==='Tmax'?1:3
  return [esc(arm),k==='Tmax'?'Time · min':'Concentration · mg/L',number(o,d)+' ± '+number(se,d),
   ...v.map(z=>number(z,d)),(v[0]>o?'+':'')+number(v[0]-o,d)]
 }))}
 <small>SE is the reported standard error of the mean. These four measurements come from two arms of one study. They do not enter the fit or the seven reference studies.</small>
 <details><summary>Regimen, sampling times and calculation</summary>
 <p><a href="${chanaSource}">Chaná et al., 2003, Material y método</a> describe a 9 am test after 12 hours without food or antiparkinsonian medication. Participants received domperidone and one tablet containing 250 mg levodopa and 25 mg carbidopa, divided in two and taken with 100 mL water.</p>
 <p>Plasma levodopa samples were scheduled at ${chana.minutes.join(', ')} minutes. The <a href="https://pubmed.ncbi.nlm.nih.gov/12942590/">abstract, Results</a> reports peak concentrations in ng/mL. Divide the mean and SE by 1,000 for mg/L. Arm sizes refer to randomization. Separate endpoint counts were unavailable.</p>
 <p>For each of ${chana.profiles.toLocaleString('en-US')} simulated profiles, multiply the 100 mg curve by 2.5 and apply the same measurement noise across models. Average the individual highest concentrations and their first postdose peak times separately. Linear scaling assumes unchanged exposure per mg. The model omits domperidone, tablet splitting and the different carbidopa ratio. The simulated profiles were not selected for advanced disease.</p></details>
 <button type="button" id="downloadChana">Download both arms and sampling times · CSV</button></section>`:''
 const spreadPanel=spread.length?`<section><div class="tag">Parkinson’s disease · same two timing studies</div>
 <h2>How much does peak time vary between people?</h2>
 <p>Each study reports a standard deviation (SD) for the time to peak plasma levodopa after the first immediate-release dose. The SD measures differences between participants. A larger SD means their peak times were more spread out.</p>
 <div class="plotGrid">${spread.filter(r=>r[1]==='agent').map(([id,k,n,observed])=>
   `<article><b>${linkTo(src(id),id)} · n = ${n}</b>
   <p>Reported SD <b>${number(observed,1)} min</b></p>
   ${spread.filter(r=>r[0]===id).map(sdRow).join('')}
   <small>Scale 0–${sdMax} minutes</small></article>`).join('')}</div>
 <p>The orange line marks the reported SD. Each teal dot and number gives the SD across 4,096 simulated profiles. The shaded band spans the middle 95% of SDs from 10,000 simulated groups of 27.</p>
 <p>The reported SD falls inside the agent’s simulated range in <b>${withinBand('agent')} of 2 studies</b>. With the extra gastric wait removed, it falls inside in <b>${withinBand('no_wait')} of 2 studies</b>.</p>
 <small>The bands describe sampling variation within a fixed model. They exclude uncertainty in model parameters and do not establish clinical accuracy.</small>
 <details><summary>Source values, sampling ranges and gastric delay experiment</summary>
 ${tab(['Study · scenario','Reported SD','Simulated mean','Simulated SD','Group SD range'],spread.map(([id,k,n,o,m,s,l,h])=>[
   linkTo(src(id),id)+'<small>'+spreadLabel[k]+'</small>',number(o,3),number(m),number(s),number(l)+'–'+number(h)]))}
 <p>All values are minutes. Use the second posted outcome in each registry. For IPX066 use “LD Tmax Single-Dose” and the IR CD-LD column. For IPX203 use the day 1 Sinemet column. Multiply the reported SD in hours by 60. Both trials are already in the timing comparison.</p>
 <p>Take the earliest sampled peak for each profile on each study’s schedule. Compute the sample SD using n − 1. Draw groups with replacement using identical profile indices across scenarios. The bands show the 2.5th and 97.5th percentiles of group SDs.</p>
 <p>“No extra wait” removes the agent’s additional gastric delay while keeping transit rates, clearance and assay draws fixed. This tests a model assumption. No trial arm received this intervention.</p></details>
 <p><button type="button" id="downloadSpread">Download peak timing variability · CSV</button></p></section>`:''
 const compare=(name,j,i,p=1)=>[name,number(input[i],p),...['agent','M19','original'].map(k=>number(model[k][j],p))]
 const metric=(value,label)=>'<article><strong>'+value+'</strong>'+label+'</article>'
 panel.innerHTML=`
 <header><div class="tag">Agent run ${esc(data.version)} · ${esc(data.stamp)} · Research hold</div>
 <h2>When does levodopa peak in plasma?</h2>
 <p>Agents tested ${data.models} equations after retrieving ${data.papers} literature records and ${data.trials} registry matches. ${data.pending} additional timing leads await review. Seven timing studies and ${count-7} additional studies evaluate short-term exposure. They are separate from the long-term clinical trial reports.</p></header>
 <div class="jump"><label for="researchJump">Jump to a comparison</label>
 <select id="researchJump"></select><button type="button" id="researchGo">Go</button></div>
 <div class="labMetrics">
 ${metric(number(absolute(pd,3))+' min','Agent · Parkinson’s mean absolute error')}
 ${metric(number(absolute(pd,4))+' min','M19 · same two trials')}
 ${metric(number(absolute(pd,5))+' min','Original absorption · same trials')}
 ${metric(number(absolute(healthy,3))+' min','Agent · four healthy medians')}</div>
 <section><h2>Seven reference studies</h2>
 <p>The agent’s average error for the Parkinson’s pair was ${number(Math.abs(delta))} minutes ${delta>0?'higher':delta<0?'lower':'different'} than the original model’s. Each trial uses its own sampling times. Negative signed error means the predicted peak was early. All times are in minutes.</p>
 ${tab(['Study','n','Reported','Agent','M19','Original','Agent − reported'],timing)}
 <small>The first-dose mean uses a five-hour window on day 12 and stays outside both averages. Each model uses the same 4,096 simulated profiles and assay noise.</small>
 ${sensitivity}</section>
 ${mgPanel}
 ${ehPanel}
 ${sakataPanel}
 ${chanaPanel}
 ${crossPanel}
 ${fitPanel}
 ${sxPanel}
 ${noisePanel}
 ${qcPanel}
 ${durationPanel}
 ${latePanel}
 ${c10Panel}
 ${fedPanel}
 ${delayComparison()}
 ${frequencyPanel}
 ${searchPanel}
 ${spreadPanel}
 ${pdMagnitude}
 ${thirdDose}
 ${dayPanel}
 ${groupPanel}
 ${devCheck}
 ${fastingPanel}
 ${mealPanel}
 ${spacedPanel}
 ${magnitude}
 ${totalArea}
 <section><div class="tag">Two additional studies · separate exploratory checks</div>
 <h2>Where the model fails to transfer</h2>
 <p>${hsu} reports a fasting immediate-release comparison in 22 healthy volunteers. The model reuses a Parkinson’s population. The concentration row tests whether the same 100 mg pulse also produces the right peak magnitude.</p>
 ${tab(['Healthy volunteers','Observed','Agent','M19','Original'],[compare('Median peak time · min',0,0),compare('Mean peak concentration · mg/L',1,1,3)])}
 <p>${study} selected participants with delayed gastric emptying. Both values below are <b>before treatment</b>. The groups are identified by later assignment. Simulating only profiles with an extra gastric wait tests a selection hypothesis.</p>
 ${tab(['Baseline median · min','Observed','Agent','M19','Original'],[compare('Placebo group · n = 17',3,2),compare('Camicinal group · n = 35',3,3)])}
 <p>For the agent, selecting retained profiles moves the median from ${model.agent[2]} to ${model.agent[3]} minutes. The flag does not reproduce a measured gastric half-time of at least 70 minutes. Participants took their usual medication ten minutes after a standardized test meal. Individual regimens and the meal’s effect are missing from this simulation. The original model ignores the wait.</p>
 ${gastric?`<h3>Does the model also capture exposure and peak height?</h3>
 <p>These are baseline geometric means per milligram of levodopa. The registry gives different sample sizes for peak concentration and four-hour area. The same simulation is compared with both groups before treatment.</p>
 <div class="control"><label for="gastricGroup">Simulated profiles</label>
 <select id="gastricGroup"><option value="wait">Extra wait · ${gastric.n} profiles</option><option value="all">All 4,096 profiles</option></select></div>
 <div id="gastricSummary" aria-live="polite"></div>
 ${groupRanges?`<h3>Could small groups explain the difference?</h3>
 <p>For each outcome, we drew ${groupRanges.draws.toLocaleString('en-US')} simulated groups with the same number of people as the trial. Compare the reported result with the middle 95% of group estimates from the profiles selected above.</p>
 <div class="control"><label for="gastricMetric">Baseline measurement</label>
 <select id="gastricMetric"><option value="0">Four-hour area</option><option value="1" selected>Peak concentration</option><option value="2">Time to peak</option></select></div>
 <div id="gastricRanges" aria-live="polite"></div>
 <small>Teal bars show simulated ranges and teal lines mark their medians. Orange dots show observed group values. Overlapping marks can indicate identical values on the 30-minute grid.</small>
 <details><summary>What the ranges include</summary>
 <p>Each draw selects whole synthetic profiles with replacement, using the same indices across models. We calculate a geometric mean for area or peak, and a median for peak time. The endpoints use separate draws because the overlap of participants is uncertain. The bars run from the 2.5th to the 97.5th percentile.</p>
 <p>These simulations describe variation from sampling a fixed model population. They do not account for uncertainty in model parameters, site differences, meal effects or individual medication regimens. They cannot establish a treatment effect. The <a href="https://www.clinicaltrialsregister.eu/ctr-search/trial/2011-004438-32/results">EU registry</a> and ${study} describe the same trial.</p></details>
 <p><button type="button" id="downloadGastricRanges">Download simulated group ranges · CSV</button></p>`:''}
 ${gastricDelivery?`<h3>Can slower delivery explain the high peak?</h3>
 <p>Compare two ways of adding a one-hour delay on average. One shifts the entire input. The other spreads the same amount over two hours. Both use the agent and the profiles selected above.</p>
 <div id="gastricDelivery" aria-live="polite"></div>
 <details><summary>How the delivery experiment works</summary>
 <p>We reused the earlier meal simulation’s schedules. The distributed input has nine equal fractions arriving every 15 minutes from 0 through 120 minutes. The 100 mg pulse, profile-specific waits, clearance and measurement noise stay fixed. We assume no residual drug at baseline.</p>
 <p>For each profile we sum the fractions’ concentrations before applying noise and finding the first highest sample. We report geometric means for four-hour area and peak, and median time to peak. The reported baseline groups have different sample counts by measure. Observed areas and peaks come from registry outcomes 1 and 3, times from outcome 5. No participant received these simulated schedules. No parameters were fitted here.</p></details>
 <p><button type="button" id="downloadGastricDelivery">Download delivery comparison · CSV</button></p>`:''}
 <details><summary>Trial values, units and calculation</summary>
 <p>${study} reports geometric means and geometric coefficients of variation for baseline area (outcome 1) and peak (outcome 3). The study enrolled people with Parkinson’s disease and delayed gastric emptying by a carbon-13 breath test. The two groups took their usual levodopa before starting the assigned study treatment. This comparison cannot estimate a camicinal effect.</p>
 <p>For each simulated 100 mg pulse, multiply mg/L by 1,000 and divide by 100 mg. Take the highest sampled concentration and integrate the first four hours with straight lines between draws. Then take geometric means across profiles. We assume zero predose concentration and 30-minute draws. Actual sample times, dose histories and the study’s integration rule are uncertain.</p>
 <p>Peak units are ng/mL per mg. Area units are ng·h/mL per mg. The additional wait is a simulated subgroup criterion. Neither endpoint changed the fit.</p></details>
 <p><button id="downloadGastric" type="button">Download baseline exposures and peaks · CSV</button></p>`:''}
 <details><summary>Extraction and sampling assumptions</summary>
 <p>Hsu’s levodopa row gives 1.0 h and 1,094 ng/mL, converted by multiplying hours by 60 and dividing ng/mL by 1,000. Samples at 15, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 360, 420, 480, 600 and 720 minutes. The carbidopa row is excluded.</p>
 <p>The fifth registered outcome gives 1.50 and 2.00 h at baseline. Counts come from the baseline row. The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5838770/">study report</a> describes 30-minute sampling over four hours, so we use a nominal grid from 30 to 240 minutes. Neither challenge enters model selection. Both were known before testing.</p></details></section>
 <section><div class="tag">Paired simulation · 48 synthetic profiles</div>
 <h2>From the stomach to the brain</h2>
 <p>Compare the reference model <b style="color:#006e68">― solid teal</b> with <b style="color:#964316">┅ dashed orange</b> after halving the assumed renal clearance. Overlapping lines indicate little or no change. The time slider reads the same profiles in both scenarios.</p>
 ${allocation?`<h3>Can plasma measurements locate the tablet?</h3>
 <p>At 30 minutes, the simulated stomach fraction ranges from <b>${number(allocation.stomach[0][2],1)}%</b> to <b>${number(allocation.stomach[3][2],1)}%</b> with exactly the same plasma curve. Move the boundary between stomach and intestine to see which estimates depend on that assumption.</p>
 <div class="control"><label for="stomachStages">Stages assigned to the stomach</label>
 <select id="stomachStages">${allocation.stages.map((k,i)=>'<option value="'+i+'">'+k+(i?' stages':' stage · reference')+'</option>').join('')}</select></div>
 <p>Each route keeps its original number of stages, five or six. Changing the boundary relabels where the input is waiting. The amount delivered to blood stays fixed. A separate stomach measurement would be needed to choose a boundary.</p>`:''}
 <label class="control">Time after pulse <input type="range" id="organTime" min="0" max="16" value="4" step="1"><b id="minute"></b></label>
 ${allocation?'<p id="stageRead" aria-live="polite"></p>':''}
 <div class="plotGrid">${labels.map((name,j)=>'<article><h3>'+name+'</h3><div id="plot'+j+'"></div></article>').join('')}</div>
 <h3>Can plasma levels tell us how much the kidneys removed?</h3>
 <p>At four hours, the two lower-clearance simulations give the same plasma curve but different cumulative renal removal, <b>${number(clearanceRows[1][16][6])} versus ${number(clearanceRows[2][16][6])} model-equivalent mg</b>. Move the time slider above to compare all three scenarios.</p>
 <div id="clearanceRead" aria-live="polite"></div>
 <small>Means across 48 simulated profiles. Percentages use the original total clearance as the denominator. Model-equivalent mass cannot be read as measured urinary recovery.</small>
 <details><summary>Why the same plasma curve allows two answers</summary>
 <p>Reducing the kidney contribution from 10% to 5% or reducing other clearance from 90% to 85% leaves 95% of the original total. With the dose and transit held fixed, the plasma equation sees only that sum. The two scenarios therefore have identical plasma levels at every time. Assigning 10% instead of 5% of original clearance to the kidneys doubles their share of removal at the same concentration.</p>
 <p>Testing this split would require measured plasma exposure and unchanged levodopa in urine over matching intervals. A <a href="https://pubmed.ncbi.nlm.nih.gov/4082903/">crossover study of 11 healthy volunteers</a> measured both while varying carbidopa. The abstract lacks the timed values needed here. No observations from that study enter this simulation.</p></details>
 <button type="button" id="downloadClearance">Download all three clearance scenarios · CSV</button>
 <details><summary>Equations, assumptions and conservation check</summary>
 <p>The reference assigns the first Erlang stage of each route to the stomach and the rest to intestinal transit. For k stomach stages, sum the first k stage fractions on each route, weighted by its input share. The anatomical split is hypothetical. Percentages track the bioavailable input. Cumulative renal removal tracks a share of apparent clearance in model-equivalent mg. Relative availability can exceed one, so this curve cannot predict measured urinary mass. Brain concentrations are downstream readouts without feedback to systemic mass.</p>
 <pre class="method">xᵣ = λᵣ max(t−W,0)
S = Σᵣ wᵣ exp(−xᵣ) Σⱼ₌₀ᵏ⁻¹ xᵣʲ / j!
Intestine = 1 − S − cumulative absorbed fraction
CL′ = CL × (0.90 + 0.10 r)     r = 1 or 0.5
dU/dt = 0.10 r CL × plasma concentration
dP/dt = 0.35 A − 0.45 P
Mass residual = delivered mg − A − P − ∫ CL′ Cp dt</pre>
 <p>The renal share is an illustrative assumption informed by a <a href="https://makhillpublications.co/files/published-files/mak-rjbs/2012/1-23-30.pdf#page=3">pharmacokinetic review</a>. The remaining 90% groups nonrenal processes together. Halving the renal component changes overall clearance by 5%. This is a sensitivity test, with no mapping to kidney disease stages.</p>
 <p>Maximum absolute residual across profiles, scenarios and sampled times was ${number(Math.max(data.base.residual_mg,data.reduced.residual_mg),6)} mg, using 0.25-minute numerical integration. Mass balance checks the calculation only. No kidney or brain measurements were fitted here.</p></details>
 <p><button type="button" id="downloadSeries">Download paired curves · CSV</button> ${allocation?'<button type="button" id="downloadStages">Download all stomach and intestine estimates · CSV</button>':''} <button type="button" id="downloadChecks">Download study checks · CSV</button></p></section>
 <p>${guide} · ${evidence} · ${linkTo('equations.html#exposure','Oral exposure equations')}</p>`
 menu.after(panel)
 const jump=$('researchJump')
 const topics=[...panel.querySelectorAll('section > h2, #delayComparison > h3')]
 topics.forEach((heading,i)=>{
  jump.add(new Option(heading.textContent,i))
  heading.tabIndex=-1
  const back=document.createElement('button')
  back.type='button'
  back.className='toJump'
  back.textContent='↑ Back to comparisons'
  back.onclick=()=>{jump.selectedIndex=i;jump.focus({preventScroll:true});jump.scrollIntoView({block:'center'})}
  heading.parentElement.append(back)
 })
 $('researchGo').onclick=()=>{
  const heading=topics[jump.selectedIndex]
  heading.focus({preventScroll:true})
  heading.scrollIntoView({block:'start'})
 }
 const stageIndex=()=>allocation?Number($('stomachStages').value):0
 const curves=(branch,j)=>allocation&&j<2?(j===0?allocation.stomach:allocation.bowel)[stageIndex()]:branch.curves[j]
 const plot=()=>{
  const i=Number($('organTime').value)
  $('minute').textContent=i*15+' min'
  $('clearanceRead').innerHTML=tab(['At '+(15*i)+' min','Renal','Other','Total','Plasma (mg/L)','Renal removal (mg equiv.)'],
   clearanceRows.map(rows=>{
    const [name,k,o,t,,cp,u]=rows[i]
    return [name,k+'%',o+'%',t+'%',number(cp,3),number(u,3)]
   }))
  $('organTime').setAttribute('aria-valuetext',i*15+' minutes')
  if(allocation) $('stageRead').textContent='Mean input at '+(i*15)+' minutes · Stomach '+number(curves(data.base,0)[i],1)+'% · Intestine '+number(curves(data.base,1)[i],1)+'% · Delivered '+number(allocation.delivered[i],1)+'%'
  labels.forEach((name,j)=>{
   const a=curves(data.base,j),b=curves(data.reduced,j),low=j===5?Math.min(...a,...b):0,high=Math.max(...a,...b)
   const x=n=>28+16*n,y=v=>93-(v-low)*70/Math.max(high-low,1e-10)
   const path=v=>v.map((point,k)=>x(k)+','+y(point)).join(' ')
   const val=v=>number(v,j===5?5:j<2?1:3)
   $('plot'+j).innerHTML=`<svg viewBox="0 0 308 120" role="img" aria-label="${name}, from ${val(low)} to ${val(high)} ${units[j]}">
   <text x="4" y="14">${val(low)}–${val(high)} ${units[j]}</text>
   <path d="M28 93H284 M${x(i)} 20V93" fill="none" stroke="#91a9b3"/>
   <polyline fill="none" stroke="#006e68" stroke-width="3" points="${path(a)}"/>
   <polyline fill="none" stroke="#a44612" stroke-width="2" stroke-dasharray="5 4" points="${path(b)}"/>
   <circle cx="${x(i)}" cy="${y(a[i])}" r="4" fill="#006e68"/>
   <text x="4" y="111">0 h</text><text x="144" y="111">2 h</text><text x="266" y="111">4 h</text></svg>
   <span class="read">${val(a[i])} → ${val(b[i])} ${units[j]}</span>`
  })
 }
 if(gastric){
  const reportedDelivery=gastricArms.map((arm,i)=>[arm,gastric.observed[i][2],gastric.observed[i+2][2],input[i+2]])
  if(gastricDelivery) $('downloadGastricDelivery').onclick=()=>save('gastric-delivery',[
   ['source','series','selection','simulated_profiles','area_n','peak_n','time_n','area_gm_ng_h_mL_per_mg','peak_gm_ng_mL_per_mg','median_peak_min'],
   ...reportedDelivery.map(([name,...row],i)=>[src('NCT01602549'),name,'Baseline','',gastric.observed[i][1],gastric.observed[i+2][1],[17,35][i],...row]),
   ...['wait','all'].flatMap(key=>gastricDelivery[key].map((r,i)=>['Simulation',deliveryNames[i],key,key==='wait'?gastric.n:4096,'','','',...r]))])
  if(groupRanges){
   const names=['Agent','M19','Original']
   const measures=['Geometric mean area','Geometric mean peak','Median time to peak']
   const u=['ng·h/mL per mg','ng/mL per mg','min']
   const ranges=()=>{
    const k=Number($('gastricMetric').value), rows=groupRanges[$('gastricGroup').value]
    const fmt=x=>number(x,k===2?0:2)
    const top=Math.ceil(1.1*Math.max(...reportedDelivery.map(r=>r[k+1]),...rows.flatMap(r=>[r[2*k][2],r[2*k+1][2]])))
    $('gastricRanges').innerHTML=`<p>${measures[k]} · scale from 0 to ${top} ${u[k]}</p>
     <div class="plotGrid">${reportedDelivery.map((r,i)=>{
      const j=2*k+i, obs=r[k+1]
      return `<article><b>${r[0]} · n = ${groupRanges.counts[j]}</b><p style="color:#963d09">Reported ${fmt(obs)} ${u[k]}</p>
       ${rows.map((row,m)=>{
        const [lo,mid,hi]=row[j]
        return `<div class="groupRange" style="margin:14px 0">${names[m]} · ${fmt(mid)} [${fmt(lo)}–${fmt(hi)}]
        <div aria-hidden="true" style="position:relative;height:12px;margin:8px 0;background:#e2eae9;border-radius:3px">
         <span style="position:absolute;height:100%;left:${100*lo/top}%;width:${100*(hi-lo)/top}%;background:#60b9ad"></span>
         <i style="position:absolute;left:${100*mid/top}%;top:-4px;height:20px;border-left:3px solid #00665c"></i>
         <b style="position:absolute;left:${100*obs/top}%;top:1px;transform:translateX(-50%);width:10px;height:10px;border-radius:50%;background:#a44612"></b>
        </div></div>`
       }).join('')}</article>`
     }).join('')}</div>`
   }
   $('gastricMetric').onchange=ranges
   $('downloadGastricRanges').onclick=()=>save('gastric-group-ranges',[
    ['trial','visit','future_arm','measure','unit','n','reported','pool','profiles','model','simulated_groups','p2_5','p50','p97_5'],
    ...['wait','all'].flatMap(key=>groupRanges[key].flatMap((rows,m)=>rows.map((r,j)=>{
     const k=Math.floor(j/2),arm=reportedDelivery[j%2]
     return ['NCT01602549','Baseline',arm[0],measures[k],u[k],groupRanges.counts[j],arm[k+1],key,key==='wait'?gastric.n:4096,names[m],groupRanges.draws,...r]
    })))])
  }
  const renderGastric=()=>{
   if(groupRanges) $('gastricMetric').onchange()
   const v=gastric[$('gastricGroup').value]
   if(gastricDelivery){
    const sims=gastricDelivery[$('gastricGroup').value]
    const [base,shift,spread]=sims
    const pct=(x,y)=>number(100*(x/y-1),1)+'%'
    $('gastricDelivery').innerHTML=`<p>Relative to usual input, shifting the dose changes the peak by <b>${pct(shift[1],base[1])}</b>. Spreading it changes the peak by <b>${pct(spread[1],base[1])}</b> and four-hour area by <b>${pct(spread[0],base[0])}</b>.</p>
     ${tab(['Source','Area','Peak','Time (min)'],[...reportedDelivery,...sims.map((x,i)=>[deliveryNames[i],...x])].map(([label,a,p,t])=>[label,number(a,2),number(p,2),t]))}
     <small>First two rows · observed before treatment. Last three · simulated. Area in ng·h/mL per mg, peak in ng/mL per mg.</small>`
   }
   const gaps=gastric.observed.map(([id,n,mean])=>100*(v[0][id===1?0:1]/mean-1))
   const band=i=>gaps.slice(i,i+2).sort((a,b)=>a-b).map(x=>(x>0?'+':'')+number(x,1)+'%').join(' to ')
   $('gastricSummary').innerHTML=`<p>Agent difference from the two baseline means · area <b>${band(0)}</b> · peak <b>${band(2)}</b>.</p>
    ${tab(['Baseline group','Area (n)','Peak (n)'],gastricArms.map((arm,i)=>[arm,...[i,i+2].map(j=>number(gastric.observed[j][2],2)+' ('+gastric.observed[j][1]+')')]))}
    ${tab(['Simulation','Area','Peak'],v.map((row,i)=>[['Agent','M19','Original'][i],...row.map(x=>number(x,2))]))}
    <small>Area in ng·h/mL per mg and peak in ng/mL per mg. The first table shows observations. The second shows simulations.</small>`
  }
  $('gastricGroup').onchange=renderGastric
  renderGastric()
  $('downloadGastric').onclick=()=>save('delayed-emptying-baseline',[
   ['source','visit','outcome','future_arm','n','unit','geometric_mean','geometric_cv_pct','selection','profiles','agent_gm','M19_gm','original_gm'],
   ...['wait','all'].flatMap(key=>gastric.observed.map(([id,n,mean,cv],j)=>[src('NCT01602549'),'Baseline',id,gastricArms[j%2],n,id===1?'ng h/mL/mg':'ng/mL/mg',mean,cv,key,key==='wait'?gastric.n:4096,...gastric[key].map(r=>r[id===1?0:1])]))])
 }
 if(allocation){
  $('stomachStages').onchange=plot
  $('downloadStages').onclick=()=>save('simulated-transit-stages',[
   ['source','profiles','minute','stomach_stages','stomach_pct','intestine_pct','delivered_pct'],
   ...allocation.stages.flatMap((k,j)=>allocation.delivered.map((d,i)=>['Simulation',48,i*15,k,allocation.stomach[j][i],allocation.bowel[j][i],d]))])
 }
 $('organTime').oninput=plot
 $('downloadClearance').onclick=()=>save('clearance-scenarios',[
  ['source','profiles','scenario','renal_pct_original_CL','other_pct_original_CL','total_pct_original_CL','minute','mean_plasma_mg_L','mean_cumulative_renal_mg_equiv'],
  ...clearanceRows.flat().map(row=>['Simulation',48,...row])])
 plot()
 function save(name,rows){
   const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
   a.download=name+'-'+data.version+'-'+data.stamp.replace(/[^0-9]/g,'')+'.csv'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 if(sakata){
  const {models,n,minutes,rows,profiles,groups}=sakata
  const drawSakata=()=>{
   const k=Number($('sakataModel').value), values=models[mgModels[k]]
   $('sakataResult').innerHTML=tab(['Measure','Reported mean ± SEM',mgNames[k]+' mean','Difference','Group means · 95%'],
    rows.map(([mean,se],i)=>{
     const [pred,lo,hi]=values[i], digits=i===2?1:0
     const fmt=x=>number(x,digits)
     return [sakataLabels[i],fmt(mean)+' ± '+fmt(se),fmt(pred),(pred>mean?'+':'')+fmt(pred-mean),fmt(lo)+'–'+fmt(hi)]
    }))+'<p>Difference is the simulated mean minus the reported mean. A positive timing difference means the model peaks later.</p>'
   if(matchedClocks){
    const area=tabletRows.map(([name,url,study,j,f])=>[name,study.n,study.rows[j][0]*f,study.models[mgModels[k]][j][0]*f])
    const diff=i=>number(area[1][i]-area[0][i],1)
    $('tabletComparison').innerHTML=tab(['Study','n','Reported mean area',mgNames[k]+' mean area'],
      area.map(([name,n,o,v])=>[name,n,number(o,1),number(v,1)]))+
      `<p>Three-hour area in ng·h/mL. Subtracting Miyaue from Sakata gives <b>${diff(2)}</b> for the study means and <b>${diff(3)}</b> for the same simulated profiles on the two schedules.</p>`
   }
  }
  $('sakataModel').onchange=drawSakata
  drawSakata()
  if(matchedClocks) $('downloadTabletComparison').onclick=()=>save('tablet-schedules',[
   ['study','source','PD_n','minutes','original_area_unit','original_mean','original_error_type','original_error','conversion_factor','mean_ng_h_mL','model','profiles','simulated_mean_ng_h_mL'],
   ...mgModels.flatMap((m,k)=>tabletRows.map(([name,url,study,j,f])=>[
     name,url,study.n,study.minutes.join(' '),j?'µmol h/L':'ng h/mL',study.rows[j][0],j?'SD':'SEM',study.rows[j][1],f,study.rows[j][0]*f,mgNames[k],study.profiles,study.models[m][j][0]*f]))])
  $('downloadSakata').onclick=()=>save('sakata-tablet',[
   ['source','locator','PD_n','levodopa_mg','carbidopa_mg','minutes','measure_and_unit','reported_mean','reported_SEM','model','profiles','simulated_mean','group_mean_p025','group_mean_p975','groups','group_size'],
   ...mgModels.flatMap((m,k)=>rows.map(([mean,se],i)=>[sakataSource,'Table 4 LD block, LD/CD',n,100,10,minutes.join(' '),sakataLabels[i],mean,se,mgNames[k],profiles,...models[m][i],groups,n]))])
 }
 if(ehime){
  const {models,n,postdose,rows,profiles,groups}=ehime
  const drawEhime=()=>{
   const k=Number($('ehModel').value),{quartiles,ranges,counts}=models[mgModels[k]]
   const observed=rows[2][1],same=counts[postdose.indexOf(observed)]
   const q=([lo,mid,hi],p)=>number(mid,p)+' ['+number(lo,p)+'–'+number(hi,p)+']'
   $('ehResult').innerHTML=`<p><b>${same.toLocaleString('en-US')} of ${groups.toLocaleString('en-US')} groups (${number(100*same/groups,2)}%)</b> had the reported median peak time of ${observed} minutes. The median across all ${profiles.toLocaleString('en-US')} simulated profiles was ${quartiles[2][1]} minutes.</p>`+
    tab(['Measure','Reported median','Simulated median · '+mgNames[k],'Group medians · 95%'],ehMeasures.map((label,j)=>{
     const p=j===2?0:2
     return [label,q(rows[j],p),q(quartiles[j],p),ranges[j].map(v=>number(v,p)).join('–')]
    }))
   $('ehBars').innerHTML='<b>Median peak time across simulated groups · '+mgNames[k]+'</b>'+counts.map((c,i)=>
    `<div class="ehBar" style="display:grid;grid-template-columns:4rem 1fr 5rem;align-items:center;margin:7px 0"><span>${postdose[i]} min</span><div style="background:#dee9e9"><i style="display:block;height:10px;background:#006e68;width:${100*c/groups}%"></i></div><b style="text-align:right">${number(100*c/groups,2)}%</b></div>`).join('')
  }
  $('ehModel').onchange=drawEhime
  drawEhime()
  $('downloadEhime').onclick=()=>save('ehime-oral-levodopa',[
   ['source','locator','study_n','levodopa_mg','carbidopa_mg','postdose_min','measure','reported_q1','reported_median','reported_q3','model','profiles','model_q1','model_median','model_q3','group_n','groups','group_median_p025','group_median_p975',...postdose.map(t=>'groups_median_tmax_'+t+'min')],
   ...mgModels.flatMap((key,k)=>ehMeasures.map((label,j)=>{
    const r=models[key]
    return [ehSource,'Table 1 oral PD',n,100,10,postdose.join(' '),label,...rows[j],mgNames[k],profiles,...r.quartiles[j],n,groups,...r.ranges[j],...(j===2?r.counts:postdose.map(()=>''))]
   }))])
 }
 if(mgStudy){
  const {rows,minutes,models}=mgStudy
  const drawMg=()=>{
   const k=Number($('mgModel').value),sim=models[mgModels[k]],name=mgNames[k]
   const shape=$('mgMode').value==='shape'
   const series=[rows.map(r=>r[0]),rows.map(r=>r[2]),sim.map(r=>r[0])].map(v=>{
    const area=minutes.slice(1).reduce((s,t,i)=>s+(t-minutes[i])*(v[i]+v[i+1])/120,0)
    return v.slice(0,8).map(x=>shape?x/area:x)
   })
   const colors=['#00635d','#965615','#4f49ac'],names=['Without MgO','With MgO',name]
   const top=Math.ceil(Math.max(...series.flat())*(shape?10:1))/(shape?10:1)
   const x=t=>43+t*1.94,y=v=>153-v*135/top
   const line=(v,j)=>`<polyline fill="none" stroke="${colors[j]}" stroke-width="2.4" stroke-dasharray="${['none','3 3','8 3'][j]}" points="${v.map((a,i)=>x(minutes[i])+','+y(a)).join(' ')}"/>
    ${v.map((a,i)=>`<circle cx="${x(minutes[i])}" cy="${y(a)}" r="3" fill="${colors[j]}"><title>${names[j]} · ${minutes[i]} min · ${number(a,3)}</title></circle>`).join('')}`
   const pair=(v,i=0)=>number(v[i])+' ± '+number(v[i+1])
   const tableRows=i=>[mgLabel(i)+' · '+mgUnit(i),pair(rows[i]),pair(rows[i],2),pair(sim[i])]
   const gaps=minutes.map((t,i)=>series[2][i]-series[0][i])
   const peak=gaps.reduce((b,v,i)=>Math.abs(v)>Math.abs(gaps[b])?i:b,0)
   const unit=shape?'h⁻¹':'µmol/L'
   $('mgPlot').innerHTML=`<div class="plotGrid"><article>
    <b>${shape?'Mean concentration / area':'Mean plasma levodopa'} · ${unit}</b>
    <svg style="display:block;width:100%;max-width:620px" viewBox="0 0 416 196" role="img" aria-label="Mean levodopa against minutes. The largest absolute difference from the visit without MgO occurs at ${minutes[peak]} minutes.">
    ${[0,.25,.5,.75,1].map(p=>`<path d="M43 ${y(p*top)}h350" stroke="#cedcdb"/><text x="36" y="${y(p*top)+4}" text-anchor="end">${number(p*top,2)}</text>`).join('')}
    ${minutes.map(t=>`<text x="${x(t)}" y="170" text-anchor="middle">${t}</text>`).join('')}
    <text x="218" y="190" text-anchor="middle">Minutes</text>${series.map(line).join('')}</svg>
    ${names.map((n,j)=>`<b style="color:${colors[j]};display:inline-block;margin-right:14px">${['━','┈','╌'][j]} ${n}</b>`).join('')}</article>
    <article><b>Largest difference from the visit without MgO</b>
    <p>At ${minutes[peak]} minutes, ${name} is ${number(Math.abs(gaps[peak]),3)} ${unit} ${gaps[peak]>0?'above':'below'} the observed mean${shape?' after area adjustment':''}.</p>
    <p>Mean ± SD in original units</p>${tab(['Measure','Without MgO','With MgO',name],[8,9,10].map(tableRows))}</article></div>`
   $('mgDraws').innerHTML=tab(['Draw','Without MgO','With MgO',name],minutes.map((_,i)=>tableRows(i)))
  }
  $('mgMode').onchange=$('mgModel').onchange=drawMg
  drawMg()
  $('downloadMgStudy').onclick=()=>save('paired-levodopa-mgo',[
   ['source','locator','study_n','levodopa_mg','carbidopa_mg','measure','unit','without_mgo_mean','without_mgo_sd','with_mgo_mean','with_mgo_sd','profiles','agent_mean','agent_sd','M19_mean','M19_sd','original_mean','original_sd'],
   ...rows.map((r,i)=>[mgTable,'Supplementary Table 2, Levodopa',mgStudy.n,100,10,mgLabel(i),mgUnit(i),...r,mgStudy.profiles,...mgModels.flatMap(k=>models[k][i])])])
 }
 if(crossover) $('downloadCrossover').onclick=()=>save('gastric-wait-crossover',[
  ['source','locator','study_n','draws_min','endpoint','unit','without_mean','without_SE','with_mean','with_SE','observed_change_pct','model','profiles','usual_mean','no_wait_mean','simulated_change_pct'],
  ...crossover.rows.flatMap(([key,a,seA,b,seB],i)=>['agent','M19'].map(k=>{
   const pair=crossPair(k,i)
   return [crossSource,'Methods and Table 1, LD/benserazide 100/25 mg ± domperidone 10 mg',crossover.study_n,crossover.minutes.join(' '),key,crossUnit(i),a,seA,b,seB,crossPct(a,b),k,crossover.profiles,...pair,crossPct(...pair)]
  }))])
 if(chana) $('downloadChana').onclick=()=>save('advanced-pd-250mg',[
  ['source','locator','arm','randomized_n','levodopa_mg','carbidopa_mg','draws_min','endpoint','unit','observed_mean','observed_SE','profiles','agent_mean','M19_mean','original_mean'],
  ...chana.rows.map(([arm,n,k,o,se,...v])=>[chanaSource,'Abstract Results and Material y método',arm,n,250,25,chana.minutes.join(' '),k,chanaUnit(k),o,se,chana.profiles,...v])])
 if(sx){
  const labels=['Study regression','Agent simulation','M19 simulation']
  const contrast=([m,f])=>[m,f,f-m,100*(f-m)/m]
  const drawSx=()=>{
   const dose=Number($('sxDose').value),bz=$('sxDrug').selectedIndex===1
   const rows=sx.rows.filter(r=>r[0]===dose&&r[1]===bz)
   const [male,,gap,pct]=contrast(rows[1][3])
   $('sxPlot').innerHTML=`<p>With these study settings the estimated area difference is <b>${number(gap)} ÷ ${number(male)} = ${number(pct,1)}%</b>. The simulation gives <b>27.0%</b>.</p>`+
    tab(['Measure','Source','Male','Female','Difference','Relative to male'],rows.flatMap((r,i)=>
     r.slice(3).map((pair,j)=>[sxLabel[i]+' · '+sxUnits[i],labels[j],...contrast(pair).map((v,k)=>k===3?number(v,1)+'%':number(v,i?2:3))])))
  }
  $('sxDose').onchange=$('sxDrug').onchange=drawSx
  drawSx()
  $('downloadSx').onclick=()=>save('matched-exposure',[
   ['source','study_dose_mg','study_inhibitor','age_years','weight_kg','off_part_III','minutes','outcome','unit','method','simulated_pairs','male','female','difference','relative_pct'],
   ...sx.rows.flatMap(([dose,bz,i,...pairs])=>pairs.map((p,j)=>[sxLink,dose,bz?'Benserazide':'Carbidopa',66,73,27,sx.minutes.join(' '),sxLabel[i],sxUnits[i],labels[j],j?sx.profiles:'',...contrast(p)]))])
  $('downloadSxTerms').onclick=()=>save('regression-coefficients',[
   ['source','term','peak_estimate_mg_L','peak_SE','area_estimate_mg_min_L','area_SE'],
   ...sx.coefs.map((r,i)=>[sxLink,sxTerms[i],...r.slice(1)])])
 }
 if(c10){
  const drawC10=()=>{
   const i=Number($('c10Offset').value)
   $('c10Plot').innerHTML=tab(['Simulation','Zero dose contribution','Geometric mean · ng/mL'],
    c10Models.map(([key,name])=>{
     const r=c10.models[key],v=r.geometric[i]
     return [name,r.zeros+' of '+c10.profiles,v==null?'—':number(v,2)]
    }))
  }
  $('c10Offset').onchange=drawC10
  drawC10()
  const ref=c10.reference
  $('downloadC10').onclick=()=>save('ten-minute-levodopa',[
   ['source','study','population','oral_arm','n','minutes','reported_raw_geometric_ng_ml','reported_CV_pct','model','profiles','zero_contribution_n','assumed_background_ng_ml','simulated_geometric_ng_ml','log_mean_available'],
   ...c10.backgrounds.flatMap((b,i)=>c10Models.map(([key,name])=>{
    const r=c10.models[key],v=r.geometric[i]
    return [c10Source,ref.study,'healthy fasting','Sinemet 25/100 plus carbidopa pretreatment',ref.n,ref.minutes,ref.geometric_ng_ml,ref.cv_pct,name,c10.profiles,r.zeros,b,v??'',v==null?'no':'yes']
   }))])
 }
 if(durationRows.length){
  function drawDuration(){
   const k=Number($('durationMethod').value)
   const limit=30*Math.ceil(Math.max(...durationRows.flatMap(r=>[r.observed[0],...durationModels.flatMap(key=>[0,2,3].map(j=>r.models[key][j]))]))/30)
   const gaps=durationRows.filter(r=>['NCT03007888','NCT00869791','NCT02271503'].includes(r.id))
    .map(r=>r.observed[0]-r.models.agent[k])
   const shorter=gaps.filter(g=>g>0)
   const summary=gaps.length?`<p class="durationSummary">The agent predicted a shorter mean duration in <b>${shorter.length} of ${gaps.length} Parkinson’s studies</b>.${shorter.length?' The shortfall was '+(shorter.length===1?number(shorter[0],1):number(Math.min(...shorter),1)+' to '+number(Math.max(...shorter),1))+' minutes.':''} The healthy comparison is shown separately.</p>`:''
   $('durationChart').innerHTML=`${summary}<div class="plotGrid">${durationRows.map(r=>{
    const series=[r.observed,...durationModels.map(key=>r.models[key])]
    const diff=r.models.agent[k]-r.observed[0]
    return `<article><b>${durationSources[r.id][0]} · ${r.id==='NCT00869791'?'study ':''}n = ${r.n}</b>
     ${series.map((values,i)=>{
      const v=values[i?k:0]
      return `<div class="halfBar"><span>${['Reported','Agent','M19','Original'][i]}</span>
       <strong>${number(v,1)}${!i||k===0?' ± '+number(values[1],1):''} min</strong>
       <div aria-hidden="true"><i style="width:${100*v/limit}%;background:${i?'#00776d':'#ab5019'}"></i></div></div>`
     }).join('')}
     <small>Agent minus reported · <b>${diff>0?'+':''}${number(diff,1)} min</b></small></article>`
   }).join('')}</div><p><small>Bars show means on the same 0–${limit} minute scale. ± indicates standard deviation. The published values stay fixed.</small></p>`
  }
  $('durationMethod').onchange=drawDuration
  drawDuration()
  const crossingFields=(r,key)=>r.id===b14Timing?.id?
   [...r.rise,...r.peak,...r.medians[key],b14TimingSource,b14ClockSource]:Array(10).fill('')
  $('downloadDuration').onclick=()=>save('levodopa-half-peak',[
   ['study','population','source','locator','study_or_table_n','reported_mean_h','reported_sd_h','reported_mean_min','reported_sd_min','postdose_min','model','profiles','mean_min','sd_min','first_to_last_mean_min','without_noise_mean_min','profiles_with_gaps','above_half_at_last_draw','sd_source','denominator_note',
    'reported_half_rise_median_min','reported_half_rise_range_low_min','reported_half_rise_range_high_min','reported_tmax_median_min','reported_tmax_range_low_min','reported_tmax_range_high_min','simulated_half_rise_median_min','simulated_tmax_median_min','timing_source','sampling_source'],
   ...durationRows.flatMap(r=>durationModels.map((key,i)=>[r.id,...durationSources[r.id],r.n,r.observed[0]/60,r.observed[1]/60,...r.observed,r.minutes.join(' '),methods[i],4096,...r.models[key],
    r.id==='NCT00869791'?durationSD:r.id===b14Timing?.id?b14TimingSource:durationSources[r.id][1],
    r.id==='NCT00869791'?'Study n, duration n unconfirmed':r.id===b14Timing?.id?'PK set, all doses':'Table n',...crossingFields(r,key)]))])
 }
 if(fedRows.length){
  const early=fedRows.slice(0,6)
  const top=Math.ceil(2*Math.max(...early.flatMap(r=>[r[1],...r.slice(4)])))/2
  const x=t=>42+Number(t)*7.4, y=v=>140-126*v/top
  const line=(k,color,dash)=>`<polyline fill="none" stroke="${color}" stroke-width="2.4" stroke-dasharray="${dash}" points="${early.map(r=>x(r[0])+','+y(r[k])).join(' ')}"/>
   ${early.map(r=>`<circle cx="${x(r[0])}" cy="${y(r[k])}" r="3.6" fill="${color}"><title>${r[0]} min · ${number(r[k],4)} mg/L</title></circle>`).join('')}`
  function fedPlot(){
   const k=Number($('fedScenario').value), name=fedName[k-4]
   $('fedPlot').innerHTML=`<div class="plotGrid"><article>
   <b>Mean plasma levodopa · mg/L</b>
   <svg style="display:block;width:100%;max-width:580px" viewBox="0 0 400 181" role="img" aria-label="Mean levodopa concentrations through 45 minutes. Values in the table below.">
   ${[0,.25,.5,.75,1].map(p=>`<path d="M42 ${y(p*top)}h333" stroke="#cedcdb"/><text x="35" y="${y(p*top)+4}" text-anchor="end">${number(p*top,2)}</text>`).join('')}
   ${early.map(r=>`<text x="${x(r[0])}" y="157" text-anchor="middle">${r[0]}</text>`).join('')}
   <text x="210" y="176" text-anchor="middle">Minutes after tablet</text>
   ${line(k,'#00776d','6 4')}${line(1,'#ab5019','none')}</svg>
   <small><b style="color:#963d09">Solid · Reported</b> &nbsp; <b style="color:#006e68">Dashed · ${name}</b></small></article>
   <article>${tab(['Measure','Reported',name],[fedRows[0],fedRows[6],fedRows[7]].map(r=>[
    fedMeasure(r[0]),number(r[1],r[0]==='time'?1:4),number(r[k],r[0]==='time'?1:4)]))}</article></div>`
   if(fedArea){
    const obs=fedArea.observed, sim=fedArea.scenarios[k-4], gap=100*(sim[0]/obs[0]-1)
    $('fedArea').innerHTML=`<p><b>${name}</b> gives a mean four-hour exposure ${number(Math.abs(gap),1)}% ${gap>=0?'above':'below'} the reported mean. All values are in mg·h/L.</p>
     ${tab(['Statistic','Reported',name],['Mean','Standard deviation','Geometric mean'].map((v,i)=>[v,number(obs[i],4),number(sim[i],4)]))}`
   }
   if(fedCounts){
    const [lo,mid,hi,...bins]=fedCounts.scenarios[k-4], [q1,q2,q3]=fedCounts.observed
    const n=bins.reduce((a,b)=>a+b,0)
    const summary=(label,l,m,h,color)=>`<div style="margin:14px 0">
     <b style="color:${color}">${label}</b><br>
     Median ${m} min · Middle 50% ${l}–${h} min
     <div aria-hidden="true" style="position:relative;height:12px;margin:8px 0;border-radius:3px;background:#dee9e9">
      <span style="position:absolute;left:${100*l/240}%;width:${100*(h-l)/240}%;background:${color};opacity:.55;height:100%"></span>
      <span style="position:absolute;left:${100*m/240}%;top:-3px;height:18px;border-left:3px solid ${color}"></span>
     </div></div>`
    $('fedTiming').innerHTML=`<h3>How much did peak time vary?</h3>
     <div class="plotGrid"><article><b>Time to each person’s highest sample</b>
     ${summary('Reported',q1,q2,q3,'#963d09')}${summary(name,lo,mid,hi,'#006e68')}
     <small>Both scales run from 0 to 240 minutes. The line marks the median. The shaded interval runs from the 25th to the 75th percentile.</small>
     ${lo===hi?'<p>The middle half peaked at the same scheduled draw. The scheduled draws cannot resolve differences between samples.</p>':''}
     </article><article><b>${name} · simulated peaks by draw</b>
     ${bins.map((x,i)=>`<div class="peakBin"><span>${fedCounts.minutes[i]} min</span><div aria-hidden="true"><i style="width:${100*x/n}%"></i></div><b>${x>0&&100*x/n<.1?'&lt;0.1':number(100*x/n,1)}%</b></div>`).join('')}
     <small>Share of ${n.toLocaleString('en-US')} simulated profiles. Each bar uses a 0–100% scale.</small></article></div>`
   }
  }
  $('fedScenario').onchange=fedPlot
  fedPlot()
  if(horizon){
   const drawWindow=()=>{
    const j=Number($('areaWindow').value), limit=horizon.eventual
    const gap=100*(1-horizon.spread[j]/horizon.base[j])
    $('areaProjection').innerHTML=`<p>Through hour ${horizon.hours[j]}, distributed input gives <b>${number(gap,1)}% less</b> test-dose exposure than the agent’s usual input. The eventual mean is ${number(limit,4)} mg·h/L for all three.</p>
     ${tab(['Test tablet','Through cutoff','After cutoff','% after'],schedules.map(([key,label])=>{
      const v=horizon[key][j]
      return [label,number(v,4),number(limit-v,4),number(100*(1-v/limit),1)+'%']
     }))}
     <small>Mean areas in mg·h/L. Percentages use the ratio of mean areas. The morning tablet adds ${number(horizon.morning[j],4)} mg·h/L from the test dose to this cutoff in each scenario.</small>`
   }
   $('areaWindow').onchange=drawWindow
   drawWindow()
   $('downloadProjection').onclick=()=>save('simulation-exposure-by-time',[
    ['source','profiles','scenario','cutoff_h','test_through_mg_h_L','test_after_mg_h_L','test_total_mg_h_L','test_pct_after','morning_through_mg_h_L','morning_after_mg_h_L'],
    ...horizon.hours.flatMap((t,j)=>schedules.map(([key,label])=>{
     const v=horizon[key][j],m=horizon.morning[j],a=horizon.eventual
     return ['Simulation',horizon.profiles,label,t,v,a-v,a,100*(1-v/a),m,horizon.residual-m]
    }))])
  }
  if(fedArea) $('downloadFedArea').onclick=()=>save('fed-oral-auc-0-4h',[
   ['trial','series','source','locator','oral_column_n','endpoint_n','profiles','start_min','end_min','mean_mg_h_L','sd_mg_h_L','geometric_mean_mg_h_L','linear_only_mean_mg_h_L'],
   ['NCT03887884','Reported oral dose',fedSource,'Table II p1042 AUC0-4h (n < 19)',19,'','',0,240,...fedArea.observed,''],
   ...fedArea.scenarios.map((v,i)=>['NCT03887884',fedName[i],'Simulation','Mixed integration pp1036-1037','','',4096,0,240,...v])])
  if(delay?.dispersion){
   const draw=()=> {
    const j=Number($('delayDraw').value)
    const [a,b,c,g,h]=delay.dispersion[j]
    const values=[[fedRows[j][2],delay.reported_gm[j]],[a,g],[b,h]]
    $('delayStats').innerHTML=tab(['Series','SD · mg/L','Geometric mean · mg/L'],delayCases.map(([name],k)=>[name,...values[k].map(x=>x==null?'—':number(x,4))]))+
     '<p>'+(j===0?'Both scenarios start with the same simulated morning exposure.':
      'Variation across the nine possible waits accounts for <b>'+number(100*c/(b*b),1)+'%</b> of simulated variance with one wait at '+delay.minutes[j]+' minutes.')+'</p>'
   }
   $('delayDraw').onchange=draw
   draw()
   $('downloadDispersion').onclick=()=>save('fed-oral-variation',[
    ['trial','source','locator','oral_column_n','endpoint_n','minute','reported_sd_mg_L','reported_geometric_mean_mg_L','profiles','split_sd_mg_L','one_wait_sd_mg_L','variance_across_waits_mg2_L2','split_geometric_mean_mg_L','one_wait_geometric_mean_mg_L'],
    ...delay.minutes.map((t,j)=>['NCT03887884',fedSource,j===0?'Pharmacokinetics Findings':j<6?'Table II p1042':'Simulation only',19,'',t,j<6?fedRows[j][2]:'',delay.reported_gm[j]??'',delay.profiles,...delay.dispersion[j]])])
  }
  if(delay) $('downloadDelay').onclick=()=>save('fed-oral-delays',[
   ['trial','series','source','locator','oral_column_n','endpoint_n','profiles','peak_mean_mg_L','peak_sd_mg_L','time_q1_min','time_median_min','time_q3_min',...delay.minutes.map(t=>'mean_mg_L_at_'+t+'min')],
   ...delayCases.map(([label,...stats],i)=>['NCT03887884',label,i?'Simulation':fedSource,
    i?'Nine equal weights 0 to 120 min':'Pharmacokinetics Findings + Table II + Figure 5',i?'':19,'',i?delay.profiles:'',...stats,
    ...delay.minutes.map((t,j)=>i?delay.mean[j]:j<6?fedRows[j][1]:'')])])
  if(fedCounts) $('downloadFedTiming').onclick=()=>save('fed-oral-peak-times',[
   ['trial','series','source','locator','oral_column_n','endpoint_n','simulated_profiles','q1_min','median_min','q3_min',...fedCounts.minutes.map(t=>'simulated_count_'+t+'min')],
   ['NCT03887884','Reported',fedSource,'Figure 5 and accompanying text',19,'','',...fedCounts.observed,...fedCounts.minutes.map(()=>'')],
   ...fedCounts.scenarios.map(([lo,mid,hi,...bins],i)=>['NCT03887884',fedName[i],'Simulation','First postdose maximum','','',bins.reduce((a,b)=>a+b,0),lo,mid,hi,...bins])])
  $('downloadFed').onclick=()=>save('fed-oral-PD',[
   ['trial','source','locator','oral_column_n','endpoint_n','measure','statistic','unit','reported','sd','range_min','range_max','profiles','agent','M19','original','agent_wait_60','agent_distributed_0_120','agent_prior_330','agent_prior_270'],
   ...fedRows.map(([k,o,s,u,...v])=>['NCT03887884',fedSource,k==='0'?'Pharmacokinetics Findings':'Table II p1042',19,'',fedMeasure(k),k==='time'?'median':'arithmetic mean',k==='time'?'min':'mg/L',o,u===null?s:'',u===null?'':s,u??'',4096,...v])])
 }
 if(span.length===2) $('downloadFrequency').onclick=()=>save('dosing-frequency',[
  ['source','table','population','n','levodopa_mg','carbidopa_mg','dose_hours','window_start_min','window_end_min','step_min','measure','reported_mean_mg_L','reported_sd_mg_L','profiles','agent_mean_mg_L','M19_mean_mg_L','original_mean_mg_L','agent_final_dose_delayed_30_min_mean_mg_L'],
  ...fluctuation.map(([dose,k,n,o,s,a,m,r,w])=>[frequencySource,2,'healthy',n,dose,dose/4,dose===100?'0 4':'0 2 4 6',30,480,30,k,o,s,4096,a,m,r,w??''])])
 if(meal){
  const [fast,fed]=meal.measured
  const values=(d,m)=>meal.simulated.find(r=>r[0]===d && r[1]===m).slice(2)
  const measures=r=>[r[2],r[4],r[7]]
  const change=(a,b,i)=> i===1 ? b-a : 100*(b/a-1)
  const signed=(v,i)=>(v>0?'+':'')+number(v,1)+(i===1?' min':'%')
  function compareMeal(){
   const delay=Number($('mealDelay').value)
   const rows=['Mean peak','Median peak time','Mean total area'].map((name,i)=>{
    const diff=(a,b)=>signed(change(a[i],b[i],i),i)
    return [name,diff(measures(fast),measures(fed)),...['agent','M19','original'].map(m=>diff(values(0,m),values(delay,m)))]
   })
   $('mealResult').innerHTML=tab(['Measure','Observed','Agent','M19','Original'],rows)
  }
  $('mealDelay').onchange=compareMeal
  compareMeal()
  $('downloadMeal').onclick=()=>save('meal-delay',[
   ['study','kind','condition','model','extra_wait_min','n','mean_peak_mg_L','sd_peak_mg_L','median_time_min','min_time_min','max_time_min','mean_AUC_inf_mg_h_L','sd_AUC_inf_mg_h_L'],
   ...meal.measured.map(([arm,n,...r])=>[chaseSource,'observed',arm,'','',n,...r]),
   ...meal.simulated.map(([d,m,p,t,a])=>[chaseSource,'simulated','fixed delay',m,d,4096,p,'',t,'','',a,''])])
 }
 if(groups.length) $('downloadDoseGroups').onclick=()=>save('development-dose-groups',[
  ['source','dose_mg','endpoint','observed_n',...['reported','agent','M19','original'].flatMap(k=>['q25','median','q75'].map(v=>k+'_'+v)),'agent_group_median_p025','agent_group_median_p975','profiles','replicates'],
  ...groups.map(([dose,key,n,o,a,m,r,band])=>[table4,dose,groupLabel[key],n,...o,...a,...m,...r,...band,4096,5000])])
 if(late.length){
  const drawLate=()=>{
   const choice=Number($('lateRule').value)
   const rows=[[0,choice===1?1:0],[1,choice===1?1:0],[1,choice===2?3:2],[1,choice===3?5:4]]
   $('latePlot').innerHTML='<div class="plotGrid">'+rows.map(([i,j])=>{
    const r=late[i],[k,ref,label,unit,method]=lateScenarios[j]
    const source=lateStats(r,ref),all=[source,...lateModels.map(name=>r.models[name][k])]
    const max=Math.max(...all.map(m=>m[0])),prec=ref==='ratio'?1:2
    return `<article><div class="tag">${lateGroup[i]} · arm n = ${r.observed.n}</div>
     <h3>${label}${unit==='hours'?' (h)':''}</h3><small>${method}</small>
     ${all.map(([v,sd,n],index)=>`<div class="halfBar"><span>${index?lateNames[index-1]:'Reported'}</span>
     <strong>${number(v,prec)} ± ${number(sd,prec)}</strong>
     <div aria-hidden="true"><i style="width:${100*v/max}%;background:${index?'#00776d':'#ab5019'}"></i></div></div>
     ${index&&n<4096?`<small>${n} of 4,096 profiles included</small>`:''}`).join('')}
     <small>Bar scale · 0–${number(max,prec)} ${unit==='hours'?'hours':'times'}</small></article>`
   }).join('')+'</div>'
  }
  $('lateRule').onchange=drawLate
  drawLate()
  $('downloadLate').onclick=()=>save('late-levodopa',[
   ['source','locator','study','population','reported_arm_n','measure','unit','reported_mean','reported_sd','simulation_rule','model','included','profiles','simulated_mean','simulated_sd','postdose_minutes'],
   ...late.flatMap((r,i)=>lateScenarios.slice(0,i?6:2).flatMap(([k,ref,label,unit,method])=>
    lateModels.map((name,j)=>{
     const [v,sd,n]=r.models[name][k]
     return [lateSource(i),r.observed.locator,r.id,lateGroup[i],r.observed.n,label,unit,...lateStats(r,ref),method,lateNames[j],n,4096,v,sd,r.minutes.join(' ')]
    })))])
 }
 if(fit.length){
  const terms=row=>row.map((v,k)=>Math.abs(v/fitTargets[k][2]-1))
  const total=row=>terms(row).reduce((a,b)=>a+b,0)
  if(routeFit){
   const {scenarios,calibration}=routeFit
   const drawRoute=()=>{
    const rows=scenarios.filter(([s,mode])=>s===calibration[1][0]||mode===$('routeMode').value)
    const losses=[]
    const table=rows.map(([s,mode,p,groups])=>{
     const avg=f=>groups.reduce((sum,r)=>sum+f(r),0)/groups.length
     const a=avg(r=>total(r[1])),m=avg(r=>total(r[2]))
     losses.push(a-m)
     return [number(s*100,1)+'%',number(p*100,2)+'%',number(avg(r=>r[1][0]),2)+'%',
      number(avg(r=>r[1][1]),3),number(avg(r=>r[1][2]),2),number(a,5),number(m,5)]
    })
    $('routeOutput').innerHTML=tab(['Fast share','Wait chance','Early peaks','Peak · mg/L','Area · mg·min/L','Agent loss','M19 loss'],table)+
     (Math.min(...losses)<0&&Math.max(...losses)>0?'<p><b>The ranking changes.</b> '+table.map((r,i)=>r[0]+' · '+(losses[i]<0?'agent lower':losses[i]>0?'M19 lower':'tie')).join(' / ')+'</p>':'')
   }
   $('routeMode').onchange=drawRoute
   drawRoute()
   $('downloadRouteFit').onclick=()=>save('fast-route-and-gastric-wait',[
    ['typical_fast_fraction','mode','no_wait_early_fraction','all_wait_early_fraction','fitted_wait_probability','applied_wait_probability','seed','profiles','model','early_pct','peak_mg_L','area_mg_min_L','loss'],
    ...scenarios.flatMap(([s,mode,p,groups])=>groups.flatMap(([seed,a,m])=>[a,m].map((r,k)=>
      [s,mode,...calibration.find(row=>row[0]===s).slice(1),p,seed,2048,k?'M19':'Agent',...r,total(r)])))])
  }
  if(waitFit){
   $('waitComparison').innerHTML=tab(['Wait chance','Agent early','Agent loss','M19 loss','Lower agent loss'],
    waitFit.scenarios.map(([p,all])=>{
     const rows=all.slice(2)
     const avg=f=>rows.reduce((s,r)=>s+f(r),0)/rows.length
     return [number(p*100,3)+'%',number(avg(r=>r[1][0]),2)+'%',
      number(avg(r=>total(r[1])),5),number(avg(r=>total(r[2])),5),
      rows.filter(([,a,m])=>total(a)<total(m)).length+' of '+rows.length]
    }))
   $('downloadWait').onclick=()=>save('development-gastric-wait',[
    ['wait_probability','purpose','seed','profiles','model','peak_by_45_min_pct','median_peak_mg_L','median_area_mg_min_L','loss'],
    ...waitFit.scenarios.flatMap(([p,rows])=>rows.flatMap(([seed,a,m],i)=>[a,m].map((r,k)=>
     [p,i<2?'selection':'sensitivity',seed,2048,k?'M19':'Agent',...r,total(r)])))])
  }
  if(qc){
   const drawPrecision=()=>{
    const extra=$('qcGroups').value==='extra'
    const subset=rows=>extra?rows.slice(2):rows.slice(0,2)
    const rows=subset(qc.groups)
    const n=rows.length
    const compare=(name,pairs)=>{
     const loss=pairs.map(([,a,b])=>[total(a),total(b)])
     const avg=k=>loss.reduce((s,r)=>s+r[k],0)/n
     return [name,avg(0),avg(1),loss.filter(([a,b])=>a<b).length,loss.filter(([a,b])=>a===b).length]
    }
    const results=qc.columns.map((name,k)=>compare(esc(name),rows.map(([s,a,b])=>[s,a.stats[k],b.stats[k]])))
    const wins=results.filter(([,a,b])=>a<b).length
    const ties=results.filter(([,a,b])=>a===b).length
    const outside=k=>number(100*rows.reduce((s,r)=>s+r[k].below+r[k].above,0)/rows.reduce((s,r)=>s+r[k].draws,0),1)+'%'
    const base=compare('Original σ = 0.10',subset(fit))
    $('qcPlot').innerHTML=`<p>Across the six laboratory scenarios, the agent had lower mean loss in <b>${wins}</b>, higher in <b>${results.length-wins-ties}</b> and tied in <b>${ties}</b>.</p>`+
     tab(['Scenario','Mean agent loss','Mean M19 loss','Agent lower','Tied'],[base,...results].map(([label,a,b,w,t])=>[label,number(a,5),number(b,5),w+' of '+n,t]))+
     `<p>Postdose samples outside the measured concentration range of 15–1,800 µg/L made up ${outside(1)} of the agent’s samples and ${outside(2)} of M19’s. We used the nearest measured CV for those samples.</p>`
   }
   $('qcGroups').onchange=drawPrecision
   drawPrecision()
   $('downloadPrecision').onclick=()=>save('laboratory-precision',[
    ['source','table_column',...qc.levels.map(v=>'CV_pct_at_'+v+'_ug_L'),'purpose','seed','profiles','model','postdose_samples','below_15','above_1800','peak_by_45_min_pct','median_peak_mg_L','median_area_mg_min_L','loss'],
    ...qc.groups.flatMap(([seed,a,b],i)=>[a,b].flatMap((r,m)=>r.stats.map((stat,k)=>
     [labSource,qc.columns[k],...qc.percent[k],i<2?'selection':'sensitivity',seed,2048,m?'M19':'Agent',r.draws,r.below,r.above,...stat,total(stat)])))])
  }
  if(noise.length){
   const drawNoise=()=>{
    const extra=$('noiseGroups').value==='extra'
    const meanOf=(rows,value)=>rows.reduce((s,r)=>s+value(r),0)/rows.length
    const summaries=noise.map(([sd,pairs])=>{
     const rows=extra?pairs.slice(2):pairs.slice(0,2)
     const lower=rows.filter(([,a,m])=>total(a)<total(m)).length
     const tied=rows.filter(([,a,m])=>total(a)===total(m)).length
     return [number(sd),number(meanOf(rows,r=>total(r[1])),5),number(meanOf(rows,r=>total(r[2])),5),
      lower+' of '+rows.length,tied,number(meanOf(rows,r=>r[1][1]),3)]
    })
    const clean=summaries[0],base=summaries[2]
    $('noisePlot').innerHTML=`<p>The agent had lower loss than M19 in <b>${clean[3]}</b> groups without noise and <b>${base[3]}</b> at the original setting. Its average median peak changed from <b>${clean[5]}</b> to <b>${base[5]} mg/L</b>.</p>`+
     tab(['Log SD','Mean agent loss','Mean M19 loss','Agent lower','Tied','Agent peak · mg/L'],summaries)
   }
   $('noiseGroups').onchange=drawNoise
   drawNoise()
   $('downloadNoise').onclick=()=>save('development-measurement-noise',[
    ['log_sd','purpose','seed','profiles','model','peak_by_45_min_pct','median_peak_mg_L','median_area_mg_min_L','loss'],
    ...noise.flatMap(([sd,rows])=>rows.flatMap(([seed,a,m],i)=>[a,m].map((r,k)=>
     [sd,i<2?'selection':'sensitivity',seed,2048,k?'M19':'Agent',...r,total(r)])))])
  }
  const drawFit=()=>{
   const [,a,m]=fit[Number($('fitSeed').value)]
   const loss=total(a)
   $('fitPlot').innerHTML=tab(['Measure','Target','Agent','M19','Share of agent loss'],fitTargets.map(([label,unit,target,n,d],k)=>{
    const pct=loss?100*terms(a)[k]/loss:0
    return [label+' · '+unit,number(target,d),number(a[k],d),number(m[k],d),
     `<b>${loss?number(pct,1)+'%':'—'}</b><div class="fitBar"><i style="width:${pct}%"></i></div>`]
   }))+`<p><b>Total loss</b> · Agent ${number(loss,5)} · M19 ${number(total(m),5)}</p>`
  }
  $('fitSeed').onchange=drawFit
  drawFit()
  $('downloadFit').onclick=()=>save('development-fit-components',[
   ['purpose','seed','profiles','model','measure','unit','study_n','target','simulation','absolute_relative_error','loss','source'],
   ...fit.flatMap(([seed,a,m],i)=>[a,m].flatMap((row,j)=>fitTargets.map(([label,unit,target,n,d,url],k)=>
    [i<2?'selection':'sensitivity',seed,2048,j?'M19':'Agent',label,unit,n,target,row[k],terms(row)[k],total(row),url])))])
 }
 if(search) $('downloadSearch').onclick=()=>save('development-losses',[
  ['purpose','seed','selected_loss','recent_best_loss','M19_loss','profiles'],
  ...search.panels.map((row,i)=>[i<2?'selection':'sensitivity',...row,2048])])
 if(spread.length) $('downloadSpread').onclick=()=>save('peak-timing-spread',[
  ['source','scenario','study_n','reported_SD_min','model_mean_min','model_SD_min','group_SD_p025_min','group_SD_p975_min','simulated_profiles','simulated_groups'],
  ...spread.map(([id,k,...v])=>[src(id),spreadLabel[k],...v,4096,10000])])
 if(dev) $('downloadDevelopment').onclick=()=>save('development-comparisons',[
  ['panel','source','n','early_n','early_pct','peak_difference_pct','area_180_difference_pct'],
  ['published',contin+' Figure 4 and Discussion',500,372,...dev.reference],...devRows])
 $('downloadSeries').onclick=()=>save('organ-sensitivity',[['minute','compartment','unit','reference','half_renal','stomach_stages'],...labels.flatMap((s,j)=>curves(data.base,j).map((v,i)=>[i*15,s,units[j],v,curves(data.reduced,j)[i],stageIndex()+1]))])
 $('downloadChecks').onclick=()=>save('study-checks',[['source','endpoint','n','observed','agent','M19','original','observed_SD_if_available','agent_variable_wait_if_available','agent_without_morning_doses_if_available','agent_without_final_draw_if_available','agent_linear_up_log_down_5h_AUC_if_available'],
  ...data.rows.map(([id,n,...v],i)=>[src(id),i<2?'PD mean min':i<6?'Healthy median min':'Healthy day 12 placebo dose 1 mean time to peak min',n,...v,id===spacedStudy&&firstTiming?firstTiming[4]:spread.find(r=>r[0]===id)?.[3]??'']),
  ...ipx.map(([key,n,o,sd,...v])=>[fda,'Table 14 NCT03007888 PD day 1 IR levodopa per 100 mg mean '+pdLabels[key],n,o,...v,sd]),
  ...b14.map(([key,n,o,sd,...v])=>[table18,'Table 18 NCT02271503 PD single dose IR levodopa per 100 mg mean '+pdLabels[key],n,o,...v,sd]),
  ...repeated.map(([minutes,n,o,sd,a,m,r])=>[lewitt,'Table 2 NCT03496870 PD day 1 Q'+minutes/60+'H third IR 25/100 mg CD/LD dose mean levodopa Cmax mg/L',n,o,a,m,r,sd]),
  ...daytime.map(([minutes,key,n,o,a,m,r,w])=>[daySource(minutes),'Stocchi PD standard LD/CD 100/25 mg every '+minutes/60+' h geometric mean '+dayLabel[key],n,o,a,m,r,'',w]),
  ...windows.map(([minutes,period,n,o,a,m,r,w,reset])=>[daySource(minutes),'Stocchi PD standard LD/CD 100/25 mg every '+minutes/60+' h geometric mean AUC '+windowName[period]+' mg h/L',n,o,a,m,r,'',w,reset??'']),
  ...matched.map(([minutes,hour,key,n,o,a,m,r,w,cut])=>[doseSource(minutes,hour,key),'Stocchi PD standard LD/CD 100/25 mg every '+minutes/60+' h '+doseClock(hour)+' '+doseLabel[key]+doseNote(minutes,hour,key),n,o,a,m,r,'',w,'',cut??'']),
  ...spaced.filter(row=>row!==firstTiming).map(([dose,key,n,o,sd,a,m,r,log])=>[src(spacedStudy),'Healthy day 12 placebo LD/CD 100/25 mg every 5 h dose '+dose+' mean '+spacedLabel[key],n,o,a,m,r,sd,'','','',log??'']),
  ...fastingRows.map(([key,n,o,sd,a,m,r])=>[chaseSource,'Chase Table 1 healthy fasting reference CD/LD 25/100 mg '+fastingLabel[key],n,o,a,m,r,sd??'']),
  ...auc.map(([id,o,a])=>[areaLabels[id][1],id+' healthy mean levodopa AUC0-inf mg h/L',areaLabels[id][2],o,a,a,a]),
  ...cmax.map(([id,day,n,...v])=>[src(id),'Healthy day '+day+' mean levodopa Cmax mg/L, paper sampling',n,...v]),
  ...(alt?[['https://doi.org/10.1111/bcp.13156','NCT02169414 sensitivity only, Study 2 day 11 median min',18,alt.median,...alt.predictions]]:[]),
  ...(chana?chana.rows.map(([arm,n,k,o,se,...v])=>[chanaSource,arm+' PD 250/25 mg LD/CD with domperidone, randomized n, mean '+k+' '+chanaUnit(k)+' (SE '+se+')',n,o,...v]):[]),
  ...(mgStudy?[8,9,10].map(i=>[mgSource,'Miyaue Table S2, PD 100/10 mg LD/CD without MgO, mean '+mgLabel(i)+' '+mgUnit(i),mgStudy.n,mgStudy.rows[i][0],...mgModels.map(k=>mgStudy.models[k][i][0]),mgStudy.rows[i][1]]):[]),
  ...(sakata?sakataLabels.map((label,i)=>[sakataSource,'Sakata Table 4 PD 100/10 mg LD/CD mean '+label+' (SEM '+sakata.rows[i][1]+')',sakata.n,sakata.rows[i][0],...mgModels.map(k=>sakata.models[k][i][0])]):[]),
  ...(ehime?ehMeasures.map((label,i)=>[ehSource,'Ehime Table 1, PD 100/10 mg LD/CD, median '+label,ehime.n,ehime.rows[i][1],...mgModels.map(k=>ehime.models[k].quartiles[i][1])]):[]),
  ...['Healthy median min','Healthy mean mg/L','Delayed baseline placebo median min','Delayed baseline active median min'].map((label,i)=>[i<2?'https://pmc.ncbi.nlm.nih.gov/articles/PMC5032972/':src('NCT01602549'),label,[22,22,17,35][i],input[i],...[model.agent,model.M19,model.original].map(v=>v[[0,1,3,3][i]])])].map(row=>row.concat(Array(12-row.length).fill(''))))
 if(!panel.hidden) window.dispatchEvent(new Event('hashchange'))
})()
