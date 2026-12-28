import {createLayerExit} from '@/lib/layerExit';
import {bindCode} from './code-blocks';
import {createImageViewer} from './image-viewer';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
// One lifecycle owns all modal input, media, reveal and scroll state.
export function bindStory(backdrop,onClose,chapters,heroId,startIndex=0){
const dialog=$('[role=dialog]',backdrop),nav=$('.section-dots',dialog),imageViewer=createImageViewer(dialog);
let cleanup=[],activeViewer=null,observer=null,openTimers=[],counterTimers=[],disposed=false;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const exit=createLayerExit(backdrop,dialog,'story',onClose);
function closeStory(){
 if(disposed||exit.closing||imageViewer.active)return;
 stopMotion();pauseMedia();exit.close();
}
const opener=document.activeElement,pageScroll=window.scrollY;
const listen=(target,type,fn,opts)=>{target.addEventListener(type,fn,opts);cleanup.push(()=>target.removeEventListener(type,fn,opts))};
function stopMotion(){observer?.disconnect();openTimers.forEach(clearTimeout);counterTimers.forEach(clearInterval)}
function triggerArrowBounce(){if(reduced.matches||imageViewer.active||exit.closing||document.hidden)return;const el=$('.scroll-indicator .scroll-arrow',dialog);if(!el)return;el.classList.remove('scroll-arrow-anim');void el.getBoundingClientRect();el.classList.add('scroll-arrow-anim')}
function go(id){
 const e=id&&document.getElementById(id);
 if(!e||!dialog.contains(e))return;
 const range=dialog.scrollHeight-dialog.clientHeight;
 let top=e.offsetTop-$('.progress-system',dialog).offsetHeight;
 // A short chapter can share the final scroll limit or put the next
 // heading above the midpoint. Keep its destination in its own interval.
 const index=chapters.findIndex(c=>c.id===id);
 const next=chapters[index+1]&&document.getElementById(chapters[index+1].id);
 if(index>=0&&next&&dialog.contains(next)){
  const middle=dialog.clientHeight*.5;
  // A section entering from below can temporarily extend scrollHeight.
  // Reserve the end using the untransformed last content box.
  const last=dialog.lastElementChild;
  const end=Math.min(range,last.offsetTop+last.offsetHeight-dialog.clientHeight);
  const limit=Math.min(end-2,next.offsetTop-middle-2);
  if(top>limit){
   const start=Math.max(0,e.offsetTop-middle+2);
   top=Math.min(limit,(start+limit)/2);
  }
 }
 dialog.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});
}
function updateProgress(){const range=dialog.scrollHeight-dialog.clientHeight;$('.progress-bar',dialog).style.width=`${range?Math.min(1,dialog.scrollTop/range)*100:0}%`;
 // The last heading cannot always cross the midpoint before scrolling
 // stops. Use actual scroll position so reverse input immediately wins.
 const atEnd=range>0&&dialog.scrollTop>0&&dialog.scrollTop>=range-1;
 // Use the same layout coordinates as go(), independent of reveal transforms.
 const midpoint=dialog.scrollTop+dialog.clientHeight*.5;
 let current=0;
 chapters.forEach((c,i)=>{
  const e=document.getElementById(c.id);
  if(e&&dialog.contains(e)&&(atEnd||(dialog.scrollTop>0&&e.offsetTop<=midpoint)))current=i;
 });
 $$('.section-dot',nav).forEach((b,i)=>{b.classList.toggle('active',i<=current);if(i===current)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')});dialog.toggleAttribute('data-hero-reading',dialog.scrollTop>0&&current>chapters.findIndex(c=>c.id===heroId));$$('video',dialog).forEach(v=>{const r=v.getBoundingClientRect(),c=dialog.getBoundingClientRect();if(r.bottom<c.top||r.top>c.bottom)v.pause()})}
function fitNavigation(){dialog.toggleAttribute('data-compact-nav',dialog.clientWidth<336&&chapters.length>4);nav.removeAttribute('data-overflow');nav.toggleAttribute('data-overflow',nav.scrollWidth>nav.clientWidth+1)}
function animateValue(el,value){const match=value.match(/(\d+)/);if(reduced.matches||!match){el.textContent=value;return}const num=parseInt(match[1],10),prefix=value.substring(0,match.index||0),suffix=value.substring((match.index||0)+match[1].length);let current=0;const increment=num/20;const timer=setInterval(()=>{current+=increment;if(current>=num){current=num;clearInterval(timer)}el.textContent=prefix+Math.floor(current)+suffix},50);counterTimers.push(timer);}
function startMotion(){stopMotion();$$('.story-section,.metric-badge,.story-image',dialog).forEach(e=>{e.classList.remove('in-view');if(e.classList.contains('metric-badge')){delete e.dataset.animated;e.dataset.value ??= e.textContent;e.textContent=e.dataset.value}});
 observer=new IntersectionObserver(entries=>{if(disposed||exit.closing)return;entries.forEach(entry=>{if(!entry.isIntersecting)return;entry.target.classList.add('in-view');if(entry.target.classList.contains('metric-badge')){const el=entry.target;if(el.dataset.animated==='true')return;el.dataset.animated='true';animateValue(el,el.dataset.value||el.textContent||'')}})},{root:dialog,threshold:0});$$('.story-section,.metric-badge,.story-image',dialog).forEach(e=>observer.observe(e));
 updateProgress();
 $('[data-close-story]',dialog).focus({preventScroll:true});
 if(!reduced.matches)openTimers.push(setTimeout(triggerArrowBounce,1100));
 listen(reduced,'change',()=>{
  if(!reduced.matches)return;
  openTimers.forEach(clearTimeout);counterTimers.forEach(clearInterval);
  $$('.metric-badge[data-animated]',dialog).forEach(el=>el.textContent=el.dataset.value);
 });
}

function setupGallery(root){let index=0,token=0;const images=$$('.gallery-image',root),buttons=$$('[data-image]',root),captions=root.dataset.captions?JSON.parse(root.dataset.captions):null,current=$('.gallery-announcement',root);const show=async n=>{n=(n+images.length)%images.length;const next=images[n],mine=++token;if(!next.src&&next.dataset.src){next.src=next.dataset.src;try{await next.decode()}catch{}}if(disposed||mine!==token||!next.naturalWidth)return;images.forEach((im,i)=>{im.classList.toggle('active',i===n);im.setAttribute('aria-hidden',String(i!==n))});buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));b.classList.toggle('active',i===n)});index=n;if(captions)$('figcaption',root).textContent=captions[n];if(current)current.textContent=`Photograph ${n+1} of ${images.length}`;};$$('[data-direction]',root).forEach(b=>b.onclick=()=>show(index+Number(b.dataset.direction)));buttons.forEach(b=>b.onclick=()=>show(Number(b.dataset.image)));listen(root,'keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();show(index+(e.key==='ArrowRight'?1:-1));}});let x,y;listen(root,'pointerdown',e=>{if(e.target.closest('button:not(.gallery-photo-open)'))return;x=e.clientX;y=e.clientY});listen(root,'pointerup',e=>{if(x!==undefined&&Math.abs(e.clientX-x)>45&&Math.abs(e.clientY-y)<35){root.swiped=true;show(index+(e.clientX<x?1:-1));setTimeout(()=>root.swiped=false,50)}x=undefined});const opener=document.createElement('button');opener.className='gallery-photo-open';opener.type='button';opener.setAttribute('aria-label','Enlarge current photograph');const stage=$('.gallery-stage,.gallery',root);stage.append(opener);opener.onclick=()=>{if(root.swiped)return;imageViewer.open(images.map((im,i)=>({src:im.getAttribute('src')||im.dataset.src,alt:im.alt,caption:captions?.[i]})),index,opener)};
 const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){images.slice(0,1).forEach(im=>{if(!im.src)im.src=im.dataset.src});io.disconnect()}},{root:dialog,rootMargin:'200px'});io.observe(root);cleanup.push(()=>{io.disconnect();++token;opener.remove();delete root.showImage});root.showImage=show;}

cleanup.push(bindCode(dialog));
$$('[data-gallery]',dialog).forEach(setupGallery);
const hero=$('.modal-hero[data-gallery]',dialog);if(hero&&startIndex)hero.showImage(startIndex);
$$('.photo-open',dialog).forEach(b=>b.onclick=()=>{const group=b.closest('.paired-photos'),buttons=group?$$('.photo-open',group):[b];imageViewer.open(buttons.map(x=>JSON.parse(x.dataset.photo)),buttons.indexOf(b),b)});
// Legacy Markdown images join the same viewer without rewriting story syntax.
$$('.story-image img,.story-media img',dialog).filter(im=>!im.closest('[data-gallery],.photo-open')).forEach(im=>{const b=document.createElement('button');b.type='button';b.className='photo-open';b.setAttribute('aria-label','Enlarge photograph');im.before(b);b.append(im);b.onclick=()=>imageViewer.open([{src:im.currentSrc||im.src,alt:im.alt,caption:im.closest('figure,.story-media')?.querySelector('figcaption,.story-media-caption')?.textContent}],0,b);cleanup.push(()=>{b.before(im);b.remove()})});
$$('[data-chapter]',dialog).forEach(b=>b.onclick=()=>go(b.dataset.chapter));$$('[data-first]',dialog).forEach(b=>b.onclick=()=>go(chapters[0]?.id));
listen($('[data-close-story]',dialog),'click',closeStory);listen(backdrop,'click',e=>{if(e.target===backdrop)closeStory()});if(hero)listen(hero,'mouseenter',triggerArrowBounce);
$$('video',dialog).forEach(v=>{v.preload='none';const launch=v.nextElementSibling;if(!launch?.matches('.video-launch'))return;launch.onclick=async()=>{if(!v.src){v.src=v.dataset.src;v.load()}try{await v.play()}catch{}launch.hidden=true}});
$$('.cad-launch',dialog).forEach(b=>b.onclick=async()=>{const shell=b.closest('.cad-shell'),status=$('.cad-status',shell);b.disabled=true;try{const {mountViewer}=await import('./cad-viewer');if(disposed||!shell.isConnected)return;activeViewer?.dispose();const viewer=await mountViewer(shell);if(disposed||!shell.isConnected){viewer.dispose();return}activeViewer=viewer;status.textContent='Drag to orbit · + / − zoom · Shift-drag to pan. Wheel scrolls the story.'}catch{status.textContent='3D is unavailable. The poster and downloads remain available.'}finally{b.disabled=false}});
listen(dialog,'scroll',updateProgress,{passive:true});
// The final reveal can shrink the scroll range without a scroll event.
listen(dialog,'transitionend',event=>{
 if(event.propertyName==='transform'&&event.target.matches('.story-section'))updateProgress();
});
const resize=new ResizeObserver(()=>{fitNavigation();updateProgress()});resize.observe(dialog);cleanup.push(()=>resize.disconnect());
function pauseMedia(){$$('video',dialog).forEach(v=>v.pause());$$('iframe',dialog).forEach(f=>{f.contentWindow?.postMessage({method:'pause'},'*');f.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'*')})}listen(dialog,'story-media-covered',pauseMedia);listen(document,'visibilitychange',()=>{if(document.hidden)pauseMedia()});
const mediaObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)continue;const media=entry.target;if(media.tagName==='VIDEO')media.pause();else {media.contentWindow?.postMessage({method:'pause'},'*');media.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'*')}}},{root:dialog});$$('video,iframe',dialog).forEach(e=>mediaObserver.observe(e));cleanup.push(()=>mediaObserver.disconnect());
listen(nav,'keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();e.stopPropagation();const buttons=$$('button',nav),i=buttons.indexOf(document.activeElement);const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next]?.focus({preventScroll:true});go(buttons[next]?.dataset.chapter)});
listen(document,'keydown',e=>{if(imageViewer.active)return;if(e.key==='Escape'){e.preventDefault();if(!e.repeat)closeStory();return}if(e.key==='Tab'){const a=$$('button:not(:disabled),a[href],video[controls],iframe,canvas[tabindex],input,summary',dialog).filter(el=>el.getClientRects().length&&!el.closest('[hidden],[inert]')),first=a[0],last=a.at(-1);if(e.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){e.preventDefault();last?.focus({preventScroll:true})}else if(!e.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){e.preventDefault();first?.focus({preventScroll:true})}}if(e.target.closest('canvas,pre,select,input,textarea,.code-block,video,iframe'))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();dialog.scrollBy({top:e.key==='ArrowDown'?100:-100,behavior:reduced.matches?'instant':'smooth'})}if(['ArrowRight','ArrowLeft'].includes(e.key)&&!e.target.closest('[data-gallery]')&&hero&&dialog.scrollTop<10){e.preventDefault();const n=$$('.dot-indicator',hero).findIndex(b=>b.getAttribute('aria-pressed')==='true');hero.showImage(Math.max(0,n)+(e.key==='ArrowRight'?1:-1))}});
// Background siblings are inert only while this dialog owns focus.
const background=[];let branch=backdrop;while(branch&&branch!==document.body){for(const sibling of branch.parentElement?.children||[]){if(sibling!==branch&&sibling instanceof HTMLElement&&!['SCRIPT','STYLE','LINK'].includes(sibling.tagName)){background.push([sibling,sibling.inert]);sibling.inert=true}}branch=branch.parentElement}cleanup.push(()=>background.forEach(([e,value])=>e.inert=value));
dialog.scrollTop=0;fitNavigation();startMotion();
return()=>{disposed=true;exit.dispose();imageViewer.dispose();stopMotion();activeViewer?.dispose();$$('video',dialog).forEach(v=>v.pause());cleanup.reverse().forEach(fn=>fn());if(opener?.isConnected)opener.focus({preventScroll:true});if(window.scrollY!==pageScroll)window.scrollTo({top:pageScroll,behavior:'instant'})};
}

