(() => {
  'use strict';
  const app=document.querySelector('[data-personal-journal]');
  if(!app)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const page=()=>document.querySelector('.journal-page');
  const isZh=()=>false;
  const tr=(en,zh)=>isZh()?zh:en;
  const meta={
    joy:{en:'Pleasure, warmth and ease present in the month.',zh:'、。'},
    energy:{en:'Physical and mental capacity available to you.',zh:'。'},
    calm:{en:'How settled and unhurried the month felt.',zh:'。'},
    focus:{en:'Ability to stay with important work or ideas.',zh:'。'},
    connection:{en:'Support, companionship and meaningful contact.',zh:'、。'},
    fulfillment:{en:'Sense of meaning, progress or completion.',zh:'、。'},
    stress:{en:'Pressure, overload and strain. Higher means more load.',zh:'、；。'},
    anxiety:{en:'Worry, anticipation and unease. Higher means more intensity.',zh:'、；。'},
    uncertainty:{en:'Lack of clarity or confidence about what comes next.',zh:'。'}
  };
  function enhance(section){
    if(section.dataset.radarEnhanced)return;
    const svg=section.querySelector('[data-radar-chart]');
    const rows=[...section.querySelectorAll('dl>div[data-radar-id]')];
    if(!svg||!rows.length)return;
    section.dataset.radarEnhanced='true';
    const controls=[...section.querySelectorAll('[data-radar-control]')];
    const labels=[...svg.querySelectorAll('[data-radar-label]')];
    const axes=[...svg.querySelectorAll('[data-radar-axis]')];
    const points=[...svg.querySelectorAll('[data-radar-point]')];
    const detail=section.querySelector('.journal-radar-detail');
    const ids=rows.map(row=>row.dataset.radarId);
    let active=0;
    const clear=selector=>svg.querySelectorAll(selector).forEach(el=>el.classList.remove('is-active'));
    const choose=(index,announce=true)=>{
      active=(index+ids.length)%ids.length;const id=ids[active],row=rows[active],label=row.querySelector('dt')?.textContent?.trim()||id,score=row.querySelector('[data-radar-score]')?.textContent?.trim()||tr('Not reviewed','');
      controls.forEach((button,i)=>{const yes=i===active;button.setAttribute('aria-pressed',String(yes));button.classList.toggle('is-active',yes);});
      clear('[data-radar-label],[data-radar-axis],[data-radar-point]');
      [labels[active],axes[active],points.find(point=>point.dataset.radarPoint===id)].filter(Boolean).forEach(el=>el.classList.add('is-active'));
      if(detail){const explanation=meta[id]?.[isZh()?'zh':'en']||'';detail.textContent=label+' · '+score+(explanation?' — '+explanation:'');}
      section.dataset.radarActive=id;
      if(announce&&!reduced.matches){svg.classList.remove('is-pulsing');void svg.getBoundingClientRect();svg.classList.add('is-pulsing');}
    };
    controls.forEach((button,index)=>{button.addEventListener('click',()=>choose(index));button.addEventListener('focus',()=>choose(index,false));});
    labels.forEach((label,index)=>{label.addEventListener('pointerenter',()=>choose(index,false));label.addEventListener('focus',()=>choose(index,false));label.addEventListener('click',()=>choose(index));});
    axes.forEach((axis,index)=>axis.addEventListener('pointerenter',()=>choose(index,false)));
    points.forEach(point=>point.addEventListener('pointerenter',()=>choose(ids.indexOf(point.dataset.radarPoint),false)));
    svg.addEventListener('keydown',event=>{
      if(!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(event.key))return;
      event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?ids.length-1:(event.key==='ArrowRight'||event.key==='ArrowDown'?active+1:active-1);choose(next);controls[active]?.focus({preventScroll:true});
    });
    choose(0,false);
  }
  const scan=()=>app.querySelectorAll('.journal-mood').forEach(enhance);
  new MutationObserver(scan).observe(app,{childList:true,subtree:true});
  scan();
})();
