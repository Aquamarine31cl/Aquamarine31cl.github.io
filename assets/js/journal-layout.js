/* Fill only surplus card space. All illustrations are native, decorative SVG. */
(() => {
  'use strict';
  const app=document.querySelector('[data-personal-journal]');if(!app)return;
  const ns='http://www.w3.org/2000/svg';let current=null,observer=null,frame=0;
  const el=(name,attrs={})=>{const n=document.createElementNS(ns,name);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;};
  function draw(box,index){
    const w=box.clientWidth,h=box.clientHeight;
    if(h<85||w<100){box.replaceChildren();return;}
    const height=h*400/w,svg=el('svg',{viewBox:`0 0 400 ${height}`,preserveAspectRatio:'xMidYMid meet',focusable:'false'});
    let seed=Number(current?.dataset.ornamentSeed||1)*131+index*97;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const star=(x,y,r,opacity=.65)=>el('path',{d:`M${x-r},${y}Q${x},${y} ${x},${y-r*1.6}Q${x},${y} ${x+r},${y}Q${x},${y} ${x},${y+r*1.6}Q${x},${y} ${x-r},${y}Z`,fill:'currentColor',opacity});
    const points=[];for(let i=0;i<Math.min(36,Math.max(9,Math.floor(height/28)));i++){const x=25+rand()*350,y=15+rand()*(height-30);svg.append(star(x,y,1.2+rand()*2,.2+rand()*.4));if(i%3===0)points.push([x,y]);}
    if(points.length>2)svg.prepend(el('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'currentColor','stroke-width':'.7',opacity:'.16'}));
    if(height>170){
      const cx=index?180:215,cy=height>460?height*.32:height*.48,r=Math.min(62,height*.18);
      const orbit=el('g',{transform:`translate(${cx} ${cy}) rotate(-24)`});
      orbit.append(el('ellipse',{rx:r*1.8,ry:r*.55,fill:'none',stroke:'currentColor','stroke-width':'1',opacity:'.5'}),el('circle',{r,fill:'currentColor',opacity:'.045'}),el('circle',{r,fill:'none',stroke:'currentColor','stroke-width':'.9',opacity:'.34'}),el('ellipse',{rx:r*1.35,ry:r*1.15,fill:'none',stroke:'currentColor','stroke-width':'.7','stroke-dasharray':'3 9',opacity:'.3'}),el('path',{d:`M0 ${-r}A${r} ${r} 0 1 0 0 ${r}A${r*.74} ${r} 0 0 1 0 ${-r}`,fill:'currentColor',opacity:'.28'}),el('circle',{cx:r*1.65,cy:-r*.2,r:5,fill:'currentColor',opacity:'.85'}));
      svg.append(orbit,star(cx-r*1.5,cy-r,6,.7));
    }
    if(height>440){
      const cy=height*.74,pts=[[62,cy+20],[120,cy-48],[194,cy+6],[267,cy-23],[337,cy+48]];
      svg.append(el('path',{d:`M30 ${height*.62}Q200 ${height*.94} 370 ${height*.62}`,fill:'none',stroke:'currentColor','stroke-width':'.8',opacity:'.2'}),el('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:'currentColor','stroke-width':'1.1',opacity:'.5'}));
      pts.forEach(([x,y],i)=>svg.append(star(x,y,i===2?6:3.5,.65)));
    }
    box.replaceChildren(svg);
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!current?.isConnected)return;current.querySelectorAll('.journal-card-ornament').forEach(draw);});}
  function scan(){
    const next=app.querySelector('.journal-details');if(next===current)return;
    observer?.disconnect();current=next;if(!current)return;
    current.querySelectorAll(':scope > .journal-note,:scope > .journal-mood').forEach(card=>{const box=document.createElement('div');box.className='journal-card-ornament';box.setAttribute('aria-hidden','true');card.append(box);});
    if(typeof ResizeObserver==='function'){observer=new ResizeObserver(schedule);current.querySelectorAll('.journal-card-ornament').forEach(box=>observer.observe(box));}
    schedule();
  }
  new MutationObserver(scan).observe(app,{childList:true,subtree:true});
  addEventListener('resize',schedule);document.fonts?.ready.then(schedule);scan();
})();
