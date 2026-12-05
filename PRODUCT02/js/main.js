const $=id=>document.getElementById(id),Q=s=>document.querySelector(s),QA=s=>[...document.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
/* progress, header, wave */
const bar=Q('.progress i'),hd=Q('header'),wv=Q('#wr'),why=$('why'),top_=$('top');
function onScroll(){const y=scrollY,m=document.documentElement.scrollHeight-innerHeight;bar.style.width=(m>0?y/m*100:0)+'%';
 const r=top_.getBoundingClientRect(),k=cl((-r.top-r.height*.08)/Math.max(1,r.height*.72)),ey=100*(1-k),cy=ey-80*Math.sin(Math.PI*Math.min(1,k*1.15));
 wv.setAttribute('y',ey-28);wv.setAttribute('height',169-ey);const w=why.getBoundingClientRect();hd.classList.toggle('on-ivory',w.top<=80&&w.bottom>80);readWords()}
/* scroll-read words in #why */
const blocks=QA('#why h2,#why .lead').map(b=>{const ws=[],tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),ns=[];while(tw.nextNode())ns.push(tw.currentNode);
 ns.forEach(n=>{const col=getComputedStyle(n.parentElement).color.match(/[\d.]+/g).slice(0,3).map(Number),f=document.createDocumentFragment();
  n.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){f.append(p);return}const s=document.createElement('span');s.textContent=p;f.append(s);ws.push({s,col})});n.replaceWith(f)});return{b,ws}});
const G=[185,187,176];
function readWords(){blocks.forEach(({b,ws})=>{const r=b.getBoundingClientRect(),p=RM?1:cl((innerHeight*.86-r.top)/(innerHeight*.48+r.height*.2));
 ws.forEach(({s,col},i)=>{const t=cl(p*(ws.length+2)-i);s.style.color='rgb('+col.map((v,j)=>Math.round(lerp(G[j],v,t))).join(',')+')'})})}
addEventListener('scroll',()=>requestAnimationFrame(onScroll),{passive:true});addEventListener('resize',onScroll);onScroll();
/* reveal */
QA('.section .eyebrow,.section .lead,.mode-layout,.dl,.outro .eyebrow,.outro h2,.outro-row').forEach(el=>el.classList.add('reveal'));
QA('.section h2').forEach(h=>h.style.transitionDelay='.08s');QA('.section .lead').forEach(h=>h.style.transitionDelay='.16s');
QA('.story,.courses,.icards').forEach(g=>[...g.children].forEach((c,i)=>c.style.transitionDelay=(i*.12)+'s'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.15});QA('.reveal').forEach(el=>io.observe(el));

const press=(box,b)=>[...box.children].forEach(x=>x.setAttribute('aria-pressed',x===b));
/* course cards */
const NS='http://www.w3.org/2000/svg',CS=[{d:'M18 165 C50 130 80 140 110 150 S150 160 168 110 S205 60 218 28',n:[[.2,12,'#F2D94B'],[.52,26,'#2F312B'],[.84,17,'#F2D94B']]},{d:'M20 40 C60 18 92 70 122 92 S172 150 220 138',n:[[.14,16,'#F2D94B'],[.55,27,'#2F312B'],[.9,13,'#F2D94B']]}];
QA('.cwrap').forEach((w,i)=>{const sp=CS[i],svg=w.querySelector('svg'),id='cm'+i;
 svg.innerHTML='<defs><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="190"><path class="mk" d="'+sp.d+'" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/></mask></defs><path class="dots" d="'+sp.d+'" fill="none" stroke="#61645D" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 9" mask="url(#'+id+')"/>';
 const p=svg.querySelector('.dots'),L=p.getTotalLength(),cn=sp.n.map(([t,r,c])=>{const pt=p.getPointAtLength(L*t),e=document.createElementNS(NS,'circle');e.setAttribute('class','cn');e.setAttribute('cx',pt.x);e.setAttribute('cy',pt.y);e.setAttribute('r',r);e.setAttribute('fill',c);svg.appendChild(e);return{e,t}});
 const b=w.querySelector('.cbtn');b.onclick=()=>{const on=!w.classList.contains('open');w.classList.toggle('open',on);b.setAttribute('aria-expanded',on);b.textContent=on?'경로 닫기':'경로 보기';cn.forEach(({e,t})=>e.style.transitionDelay=on&&!RM?(t*1.4)+'s':'0s')}});
/* three buttons: select + crossfade */
const M=[['QR 생성','추천 경로를 내 휴대폰으로 가져갑니다.','QR을 찍으면 “경로가 휴대폰으로 전송되었습니다” 안내와 함께 추천 경로가 휴대폰에 나타납니다.','01 — QR 생성'],
['메인 버튼','큰 골드 버튼을 돌려 확대하고, 눌러 선택합니다.','큰 골드 버튼을 돌리면 화면이 확대되고, 누르면 선택됩니다. 화면에는 추천 경로와 혼잡 구간 우회 안내가 표시됩니다.','02 — MAIN BUTTON'],
['언어 변경','언어를 바꾸면 방문자 모드도 함께 정해집니다.','English, 日本語, 中文, 한국어 중에서 언어를 선택할 수 있습니다.','03 — LANGUAGE']];
let cur=-1;const imgs=QA('#mv img'),mi=$('mi');
function pick(i){if(i===cur)return;if(!RM&&cur>=0)mi.animate([{opacity:0},{opacity:1}],{duration:480,easing:'ease-in-out'});cur=i;
 imgs.forEach((im,j)=>im.classList.toggle('on',j===i));$('mt').textContent=M[i][0]+' — '+M[i][1];$('md').textContent=M[i][2];$('vl').textContent=M[i][3];
 QA('.rows button').forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});QA('.pillsvg g').forEach((g,j)=>g.classList.toggle('on',j===i))}
QA('[data-m]').forEach(el=>{const i=+el.dataset.m;el.addEventListener('click',()=>pick(i));el.addEventListener('focus',()=>pick(i));el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')pick(i)});
 el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}})});pick(0);
/* 3D */
const P={all:{p:[0,.3,8],t:[0,0,0]},ctl:{p:[0,.4,3.2],t:[0,.28,0]},side:{p:[7,.9,1.5],t:[0,0,0]}};const views=[];
function viewer(box,gltf,spin){const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.outputEncoding=THREE.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio||1,2));box.appendChild(r.domElement);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,100);sc.add(new THREE.HemisphereLight(0xffffff,0xb8a97a,1.15));const d=new THREE.DirectionalLight(0xffffff,1.1);d.position.set(3,5,6);sc.add(d);
 const m=gltf.scene.clone(true),bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3()),k=4/sz.y;m.scale.multiplyScalar(k);m.position.sub(c.multiplyScalar(k));sc.add(m);
 cam.position.set(...P.all.p);const oc=new THREE.OrbitControls(cam,r.domElement);oc.enableZoom=false;oc.enablePan=false;oc.enableDamping=true;oc.autoRotate=spin&&!RM;oc.autoRotateSpeed=1.4;
 const v={vis:false,goal:null,go(n){v.goal=P[n];oc.autoRotate=false},tick(){if(v.goal){cam.position.lerp(new THREE.Vector3(...v.goal.p),.08);oc.target.lerp(new THREE.Vector3(...v.goal.t),.08)}oc.update();r.render(sc,cam)}};
 oc.addEventListener('start',()=>{v.goal=null});new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(box);
 new IntersectionObserver(e=>v.vis=e[0].isIntersecting).observe(box);views.push(v);return v}
/* design tour: 스크롤에 따라 카메라가 위에서 아래로 움직이며 부분별로 확대/축소 */
const TK=[{t:[0,.1,0],az:30,el:20,d:8.6},{t:[0,1.25,0],az:38,el:40,d:5},{t:[0,.3,.55],az:14,el:42,d:3.3},{t:[0,-.5,-.2],az:135,el:12,d:7},{t:[0,-.9,0],az:-28,el:10,d:6.4},{t:[0,.1,0],az:-18,el:14,d:9.2}],
TA=[null,[0,1.996,.15],[0,.32,.597],[.583,-.173,-.599],[0,-1.058,.243],null];
function tour(gltf){
 const box=$('v2'),track=$('dtrack'),steps=QA('#dsteps li'),mark=$('dmark'),mt=$('dmt'),dn=$('dn'),dbi=$('dbi');
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.outputEncoding=THREE.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio||1,2));box.insertBefore(r.domElement,box.firstChild);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,100);sc.add(new THREE.HemisphereLight(0xffffff,0xb8a97a,.55));
 const d1=new THREE.DirectionalLight(0xffffff,.7);d1.position.set(3,5,6);sc.add(d1);const d2=new THREE.DirectionalLight(0xfff3d6,.28);d2.position.set(-4,2.5,-5);sc.add(d2);
 const m=gltf.scene.clone(true),bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3()),k=4/sz.y;m.scale.multiplyScalar(k);m.position.sub(c.multiplyScalar(k));sc.add(m);
 let W=1,H=1,cur=-1,sm=-1;const pv=new THREE.Vector3(),tg=new THREE.Vector3(),hold=f=>{const h=cl((f-.2)/.6);return h*h*(3-2*h)};
 new ResizeObserver(()=>{W=box.clientWidth;H=box.clientHeight;if(!W||!H)return;r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}).observe(box);
 return{get vis(){const q=track.getBoundingClientRect();return q.bottom>0&&q.top<innerHeight},
  tick(){const q=track.getBoundingClientRect(),mx=q.height-innerHeight,p=mx>0?cl(-q.top/mx):0;sm=(sm<0||RM)?p:lerp(sm,p,.14);
   const x=sm*(TK.length-1),i=Math.min(TK.length-2,Math.floor(x)),f=hold(x-i),a=TK[i],b=TK[i+1],
    az=(lerp(a.az,b.az,f)+(RM?0:Math.sin(performance.now()/2600)*1.6))*Math.PI/180,el=lerp(a.el,b.el,f)*Math.PI/180,
    dd=lerp(a.d,b.d,f)*(cam.aspect<1?1+(1-cam.aspect)*.6:1);
   tg.set(lerp(a.t[0],b.t[0],f),lerp(a.t[1],b.t[1],f),lerp(a.t[2],b.t[2],f));
   cam.position.set(tg.x+dd*Math.sin(az)*Math.cos(el),tg.y+dd*Math.sin(el),tg.z+dd*Math.cos(az)*Math.cos(el));cam.lookAt(tg);cam.updateMatrixWorld();
   const n=Math.round(x);if(n!==cur){cur=n;steps.forEach((s,j)=>{s.classList.toggle('on',j===n);s.classList.toggle('past',j<n);s.setAttribute('aria-hidden',j!==n)});dn.textContent='0'+(n+1)}
   dbi.style.width=(p*100)+'%';
   const an=TA[cur];let show=false;
   if(an&&Math.abs(x-cur)<.28){pv.set(an[0],an[1],an[2]).project(cam);if(pv.z<1){const px=(pv.x*.5+.5)*W,py=(-pv.y*.5+.5)*H;
    if(px>16&&px<W-16&&py>16&&py<H-16){show=true;mark.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px)';mark.classList.toggle('flip',px>W-220);mt.textContent=steps[cur].dataset.label}}}
   mark.style.opacity=show?1:0;r.render(sc,cam)}}
}
function fail(){['v1','v2'].forEach(i=>{const b=$(i);if(b)b.insertAdjacentHTML('beforeend','<div class="fb">3D 모델을 불러오지 못했어요.</div>')})}
try{const s=atob(B64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 new THREE.GLTFLoader().parse(u.buffer,'',g=>{viewer($('v1'),g,true);views.push(tour(g));(function loop(){requestAnimationFrame(loop);views.forEach(v=>v.vis&&v.tick())})()},fail)}catch(e){fail()}
$('heroCtl').onclick=e=>{const b=e.target.closest('button[data-v]');if(!b||!views[0])return;views[0].go(b.dataset.v);press($('heroCtl'),b)};


/* video */
(function(){const v=$('vid');v.src='assets/video/floway.mp4';
 if(!RM)new IntersectionObserver(e=>{if(e[0].isIntersecting)v.play().catch(()=>{});else v.pause()},{threshold:.4}).observe(v)})();

/* nav scrollspy */
(function(){const as=QA('header nav a'),spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)as.forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});as.forEach(a=>{const t=document.querySelector(a.getAttribute('href'));t&&spy.observe(t)})})();
