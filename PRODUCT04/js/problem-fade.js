'use strict';
// Domino text rise (also used by the 3D hero below): WHO & WHY rows + .fade-text sentences (concept intro, key-features heading).
// When a block scrolls into view, it waits DELAY ms (0.1s), then its characters float up one after another from the left (opacity 0 -> 1, rising).
// Scrolling the block back below the screen resets it so the animation plays again next time.
(()=>{const targets=[...document.querySelectorAll('.problem-row,.fade-text')];if(!targets.length||!('IntersectionObserver'in window))return;
const DELAY=100,MAX_TOTAL=1500,MIN_STEP=14,MAX_STEP=38;
function split(root){const nodes=[];(function walk(n){n.childNodes.forEach(c=>{if(c.nodeType===3){if(c.nodeValue.trim())nodes.push(c);}else if(c.nodeType===1)walk(c);});})(root);
const total=nodes.reduce((s,n)=>s+n.nodeValue.replace(/\s/g,'').length,0)||1;const step=Math.max(MIN_STEP,Math.min(MAX_STEP,MAX_TOTAL/total));let i=0;
nodes.forEach(n=>{const frag=document.createDocumentFragment();n.nodeValue.split(/(\s+)/).forEach(part=>{if(!part)return;if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part));return;}
const w=document.createElement('span');w.className='w';[...part].forEach(ch=>{const c=document.createElement('span');c.className='c';c.textContent=ch;c.style.setProperty('--d',Math.round(DELAY+i*step));i++;w.appendChild(c);});frag.appendChild(w);});n.parentNode.replaceChild(frag,n);});
root.classList.add('rise');}
targets.forEach(split);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in');else if(e.boundingClientRect.top>0)e.target.classList.remove('in');}),{rootMargin:'0px 0px -12% 0px',threshold:0});
targets.forEach(t=>io.observe(t));
// 3D hero: the big NAVIAR wordmark behind the model rises in domino style, and the 3D model rises + fades in with it.
const hero=document.querySelector('.hero'),wm=document.querySelector('.model-wordmark'),shell=document.querySelector('.model-shell');
if(hero&&(wm||shell)){if(wm)split(wm);if(shell)shell.classList.add('rise-block');
new IntersectionObserver(es=>es.forEach(e=>{const on=e.isIntersecting;if(on){wm&&wm.classList.add('in');shell&&shell.classList.add('in');}else if(e.boundingClientRect.top>0){wm&&wm.classList.remove('in');shell&&shell.classList.remove('in');}}),{rootMargin:'0px 0px -12% 0px',threshold:0}).observe(hero);}
})();
