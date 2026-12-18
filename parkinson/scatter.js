/* Direct labels are offsets in display coordinates only. Points stay at measured values. */
const shortName={PROUD:'PROUD',NOPARK:'NOP',QE3:'QE3','ELLDOPA':'ELL','STEADY-PD III':'STEADY','SURE-PD3':'SURE','PASADENA':'PAS','SPARK':'SPK','FAIRPARK-II':'FAIR','FS-ZONE':'FS','TEMPO':'TEM','LEAP':'LEAP'}
function scatterBox(){
 return '<section id="scatter"><h2 id="scTitle">Observed vs simulated change</h2>'+
 '<div class="row"><label>Compare　<select id="scType"><option value="arms">Study arms</option><option value="effects">Treatment effects</option></select></label><label>Simulation　<select id="scModel"><option>M18</option><option value="frozen">M18 before updates</option><option>M17</option><option>M16</option><option>M15</option><option>M14</option><option>M13</option><option>M12</option><option>M11</option><option>M10</option><option value="conditional">M11 with reported events</option></select></label>'+
 '<label><input id="scExtra" type="checkbox" checked> Expansion</label><label><input id="scCI" type="checkbox" checked> Observed 95% CI</label>'+
 '<label><input id="scRange" type="checkbox"> Simulated 95% range</label></div>'+
 '<div id="facets" class="facets"></div><div id="lookup" aria-live="polite"></div>'+
 '<small id="scNote"></small></section><div id="forest"></div>'
}
function scatter(){
 const model=$('scModel').value, ranges=$('scRange').checked, cis=$('scCI').checked
 const units=['UPDRS points','MDS-UPDRS points','MDS-UPDRS points/year']
 const cols=['#007568','#405da9']
 const fields={M18:['pred_low','pred_high'],M17:['pred_low','pred_high'],M16:['pred_low','pred_high'],M15:['pred_low','pred_high'],M14:['pred_low','pred_high'],M13:['pred_low','pred_high'],frozen:['frozen_low','frozen_high'],M12:['pred_low','pred_high'],M11:['pred_low','pred_high'],M10:['old_lo','old_hi'],conditional:['conditional_lo','conditional_hi']}[model]
 const effects=$('scType').value==='effects'
 const current=['M18','frozen'].includes(model)
 $('scExtra').disabled=!current&&!['M12','M13','M14','M15','M16','M17','M18'].includes(model)
 const eligible=(current?d.m18:model==='M17'?d.m17:model==='M16'?d.m16:model==='M15'?d.m15:model==='M14'?d.m14:model==='M13'?d.m13:model==='M12'?d.m12:d.scores).filter(r=>r.family!=='wash_in'&&effectRow(r)===effects&&r[model]!==''&&($('scExtra').checked||!r.family.startsWith('new_')))
 $('scTitle').textContent=effects?'Treatment effects · observed vs simulated':'Arm changes · observed vs simulated'
 $('scNote').textContent=(['M13','M14','M15','M16','M17','M18'].includes(model)?'* Uses earlier published visits. Other endpoints use baseline inputs only. ':'')+(effects?'Active minus placebo. Negative favors treatment. LEAP compares early with delayed start at weeks 40 and 80. ':'LEAP contributes both treated groups at week 80. ')+ 'The diagonal marks agreement. ORCHESTRA reports absolute levels and appears separately. Click a label to open the study.'
 $('forest').innerHTML=effects?effectPlot(eligible,model,fields,units):''
 const summary=r=>r.trial+' · '+r.arm+(['M13','M14','M15','M16','M17','M18'].includes(model)&&r.cutoff?' · through W'+r.cutoff:'')+'　Observed '+ci([r.actual,r.lo95,r.hi95])+'　'+model+' '+ci([r[model],r[fields[0]],r[fields[1]]])+'　'+r.unit
 const label=r=>{
  let extra=r.arm.match(/^\d+(?:\.\d+)?/)?.[0]||''
  if(r.trial==='LEAP')extra=effects?'W'+r.week:r.arm.split(' ')[0]
  return shortName[r.trial]+(extra?' '+extra:'')+(['M13','M14','M15','M16','M17','M18'].includes(model)&&r.cutoff?'*':'')
 }
 function panel(unit,active){
  const family=eligible.filter(r=>r.unit===unit)
  if(!family.length)return ''
  const rows=effects?family:family.filter(r=>!r.family.endsWith('controls')===active)
  const vals=family.flatMap(r=>[+r.actual,+r[model],...(cis?[+r.lo95,+r.hi95]:[]),...(ranges?fields.map(k=>+r[k]):[])])
  const step=ranges?10:unit===units[2]?2:5
  const lo=Math.floor(Math.min(0,...vals)/step)*step,hi=Math.ceil(Math.max(0,...vals)/step)*step
  const x=v=>40+280*(v-lo)/(hi-lo),y=v=>244-225*(v-lo)/(hi-lo)
  const color=effects?'#704799':cols[+active]
  let s='<div class="facet"><h3 style="color:'+color+'">'+(effects?'Effect':active?'Intervention':'Placebo')+' · '+unit+'</h3><svg viewBox="0 0 352 289" role="img" aria-label="Observed versus simulated '+unit+'">'
  for(let tick=lo;tick<=hi;tick+=step){
   s+='<path stroke="#e1e9ed" d="M40 '+y(tick)+'H320 M'+x(tick)+' 19V244"/><text x="32" y="'+(y(tick)+4)+'" text-anchor="end">'+tick+'</text><text x="'+x(tick)+'" y="260" text-anchor="middle">'+tick+'</text>'
  }
  s+='<path stroke="#788896" stroke-width="1.3" stroke-dasharray="5 4" d="M40 244L320 19"/><text x="178" y="281" text-anchor="middle">Observed</text><text transform="translate(11 130) rotate(-90)" text-anchor="middle">Simulated</text>'
  const points=rows.map(r=>({r,X:x(r.actual),Y:y(r[model])}))
  for(const {r,X,Y} of points){
   let path=''
   if(cis)path+='M'+x(r.lo95)+' '+Y+'H'+x(r.hi95)+' M'+x(r.lo95)+' '+(Y-3)+'v6 M'+x(r.hi95)+' '+(Y-3)+'v6'
   if(ranges)path+=' M'+X+' '+y(r[fields[0]])+'V'+y(r[fields[1]])+' M'+(X-3)+' '+y(r[fields[0]])+'h6 M'+(X-3)+' '+y(r[fields[1]])+'h6'
   s+='<path d="'+path+'" stroke="'+color+'" stroke-width="1.3" opacity=".56"/>'
  }
  const used=points.map(({X,Y})=>[X-6,Y-6,X+6,Y+6])
  for(const {r,X,Y} of points){
   const tag=label(r),width=tag.length*6.7+3
   let best=null
   for(const dy of [-13,15,-26,28,-39,41,-52,54,-65,67,-78,80]){
    for(const dx of [0,-width/2,width/2,-width,width]){
     const tx=Math.max(24+width/2,Math.min(345-width/2,X+dx)),ty=Y+dy
     if(ty<10||ty>241)continue
     const box=[tx-width/2,ty-6,tx+width/2,ty+6]
     if(!used.some(a=>a[0]<box[2]&&a[2]>box[0]&&a[1]<box[3]&&a[3]>box[1])){
      let cost=Math.hypot(tx-X,dy)
      if(!best||cost<best.cost)best={tx,ty,cost,box}
     }
    }
   }
   const {tx,ty,box}=best||{tx:X,ty:Y-10,box:[0,0,0,0]}
   used.push(box)
   s+='<a href="'+d.nav[r.trial]+'" data-detail="'+esc(summary(r))+'"><title>'+esc(summary(r))+'</title><path d="M'+X+' '+Y+'L'+tx+' '+ty+'" stroke="'+color+'" opacity=".6"/><circle cx="'+X+'" cy="'+Y+'" r="4.4" fill="'+color+'" stroke="white" stroke-width="1.1"/><text class="num" text-anchor="middle" x="'+tx+'" y="'+(ty+4)+'" style="fill:'+color+'">'+esc(tag)+'</text></a>'
  }
  return s+'</svg></div>'
 }
 $('facets').innerHTML=(effects?[true]:[false,true]).map(active=>units.map(u=>panel(u,active)).join('')).join('')
 $('lookup').textContent=eligible.length+(effects?' contrasts · ':' arms · ')+(model=='conditional'?'Post hoc reconstruction only · arms without event data excluded':'Hover or focus a point for study, dose and intervals')
 $('facets').querySelectorAll('a').forEach(a=>a.onfocus=a.onmouseenter=()=>{$('lookup').textContent=a.dataset.detail})
}
