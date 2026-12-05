'use strict';
// Motion system: sticky hero, scroll-linked model rotation, stacked cards, reveal.
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced&&'IntersectionObserver'in window){document.body.classList.add('motion-ready');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));}
const track=document.querySelector('.hero-track'),hero=document.querySelector('.hero'),viewer=document.querySelector('#product-model');let queued=false;

const conceptPhoto = document.querySelector('.city');
const sequence = document.querySelector('.feature-sequence');
const processSection = document.querySelector('#process');
function easeProgress(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}
function updateSectionMotion() {
  const height = window.innerHeight;
  const photo = easeProgress((height - conceptPhoto.getBoundingClientRect().top) / (height * .48));
  conceptPhoto.style.setProperty('--photo-alpha', photo);
  conceptPhoto.style.setProperty('--photo-offset', (1 - photo) * 72 + 'px');
  const top = processSection.getBoundingClientRect().top;
  const blend = easeProgress((height * 1.55 - top) / (height * .75));
  const channels = [233, 235, 223].map((start, i) =>
    Math.round(start + ([16, 20, 16][i] - start) * blend));
  sequence.style.setProperty('--sequence-color', 'rgb(' + channels.join(',') + ')');
  sequence.style.setProperty('--scene-entry', easeProgress((height - top) / (height * .72)));
}

function updateScroll(){const r=track.getBoundingClientRect(),range=track.offsetHeight-hero.offsetHeight,p=Math.max(0,Math.min(1,-r.top/Math.max(1,range)));hero.style.setProperty('--progress',p*100+'%');if(!reduced){updateSectionMotion();hero.style.setProperty('--title-opacity',String(1-p*.5));if(viewer.hasAttribute('src'))viewer.setAttribute('camera-orbit',(30+p*360)+'deg 78deg 100%');}queued=false;}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(updateScroll);}},{passive:true});addEventListener('resize',updateScroll);updateScroll();
