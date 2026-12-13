(()=>{
 const nav=document.querySelector('.work-nav'), title=nav.querySelector('.work-title'), choices=nav.querySelector('.choices');
 const save=document.querySelector('#info'), about=document.querySelector('#notes');
 let focusMenu=false,idleTimer;
 function wakePointer(){
  document.documentElement.classList.remove('pointer-idle');
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>document.documentElement.classList.add('pointer-idle'),2000);
 }
 if(document.querySelector('#reader-pointer')){
  document.addEventListener('pointermove',wakePointer,{passive:true,capture:true});
  wakePointer();
 }
 function reveal(amount){
  const open=amount>.55;
  nav.style.setProperty('--near',amount);
  nav.classList.toggle('is-open',open);
  choices.inert=!open;
  title.setAttribute('aria-expanded',String(open));
 }
 reveal(0);
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||focusMenu)return;
  const box=nav.getBoundingClientRect();
  const dx=Math.max(box.left-e.clientX,0,e.clientX-box.right);
  const dy=Math.max(box.top-e.clientY,0,e.clientY-box.bottom);
  const t=Math.max(0,1-Math.hypot(dx,dy)/82);
  reveal(t*t*(3-2*t));
 });
 title.onclick=()=>{focusMenu=true;reveal(1);choices.querySelector('button').focus()};
 nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget)){focusMenu=false;reveal(0)}});
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target)){focusMenu=false;reveal(0)}});
 nav.querySelector('.about-link').onclick=()=>{focusMenu=false;reveal(0);about.showModal()};
 if(!save)return;
 save.onclick=async()=>{
  const field=document.querySelector('#field'),view=field.getBoundingClientRect();
  const box=title.getBoundingClientRect(),style=getComputedStyle(title);
  const font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
  const text=title.textContent;
  const canvas=document.createElement('canvas');
  canvas.width=field.width;canvas.height=field.height;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(field,0,0);
  await document.fonts.load(font,text);
  ctx.scale(canvas.width/view.width,canvas.height/view.height);
  ctx.font=font;
  ctx.textBaseline='middle';
  ctx.globalCompositeOperation='difference';
  ctx.fillStyle='white';
  ctx.fillText(text,box.left-view.left,box.top-view.top+box.height/2);
  canvas.toBlob(blob=>{
   if(!blob){alert('The image could not be saved.');return;}
   const link=document.createElement('a'),url=URL.createObjectURL(blob);
   link.href=url;link.download='Shape Field - '+new Date().toISOString().replace(/:/g,'-')+'.png';
   document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
  },'image/png');
 };
})();
