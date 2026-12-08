/* Surplus card space becomes a small interactive patch of zodiac sky. */
(() => {
  'use strict';const app=document.querySelector('[data-personal-journal]');if(!app)return;let current=null,observer=null,frame=0;
  function draw(){if(!current?.isConnected)return;current.querySelectorAll('.journal-card-ornament').forEach((box,side)=>{const month=((Number(current.dataset.ornamentSeed||1)-1)%12)+1;box.dataset.zodiacMonth=String(month);window.AquamarineZodiac?.decorate(box,{seed:Number(current.dataset.ornamentSeed||1)*2+side,side,signIndex:(month+8)%12});});}
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}
  function mount(card){const box=document.createElement('button');box.type='button';box.className='journal-card-ornament';box.tabIndex=-1;card.append(box);let pointerFrame=0;
    box.addEventListener('click',()=>{const api=window.AquamarineZodiac,id=box.dataset.zodiacOrnament;if(!api||!id)return;if(box.classList.contains('is-found'))api.open(api.signs.findIndex(s=>s.id===id),box);else api.discover(id,box);});
    box.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||pointerFrame||document.documentElement.dataset.zodiacMotion==='off')return;const r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;pointerFrame=requestAnimationFrame(()=>{box.style.setProperty('--zodiac-pointer-x',x*100+'%');box.style.setProperty('--zodiac-pointer-y',y*100+'%');box.style.setProperty('--zodiac-shift-x',(x-.5)*10+'px');box.style.setProperty('--zodiac-shift-y',(y-.5)*8+'px');pointerFrame=0;});},{passive:true});
    box.addEventListener('pointerleave',()=>{box.style.setProperty('--zodiac-shift-x','0px');box.style.setProperty('--zodiac-shift-y','0px');});return box;
  }
  function scan(){const next=app.querySelector('.journal-details');if(next===current)return;observer?.disconnect();current?.querySelectorAll('.journal-card-ornament').forEach(box=>window.AquamarineZodiac?.release(box));current=next;if(!current)return;current.querySelectorAll(':scope > .journal-note,:scope > .journal-mood').forEach(mount);if(typeof ResizeObserver==='function'){observer=new ResizeObserver(schedule);current.querySelectorAll('.journal-card-ornament').forEach(box=>observer.observe(box));}schedule();}
  new MutationObserver(scan).observe(app,{childList:true,subtree:true});addEventListener('resize',schedule);document.addEventListener('aquamarine:zodiac-ready',schedule);document.fonts?.ready.then(schedule);scan();
})();
