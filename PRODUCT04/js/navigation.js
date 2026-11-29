'use strict';
// Navigation system
const toggle=document.querySelector('.menu-toggle'),menu=document.querySelector('#menu');
function setMenu(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'전체 메뉴 닫기':'전체 메뉴 열기');toggle.textContent=open?'×':'☰';document.body.classList.toggle('menu-open',open);if(open)menu.querySelector('a').focus();}
toggle.addEventListener('click',()=>setMenu(menu.hidden));menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus();}if(e.key==='Tab'&&!menu.hidden){const list=[toggle,...menu.querySelectorAll('a')],first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
