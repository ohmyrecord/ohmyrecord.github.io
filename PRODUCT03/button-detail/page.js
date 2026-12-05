const detail = document.querySelector('#detail');
const diagram = document.querySelector('.motion svg');
const upper = document.querySelector('#upper');
const lower = document.querySelector('#lower');
const tap = document.querySelector('#tap');
const state = document.querySelector('#state');
let mode = 0, joint = 0, cursor = 0, ticket = 0;
let drawButton = () => {};
try {
  const T = window.THREE, scene = new T.Scene();
  scene.background = new T.Color(0xe6e3d7);
  const renderer = new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const camera = new T.PerspectiveCamera(32,1,0.1,800);
  camera.position.set(95,24,-102);
  camera.lookAt(-26,0,0);
  scene.add(new T.HemisphereLight(0xfff9e8,0x898373,2));
  const key = new T.DirectionalLight(0xffffff,3);
  key.position.set(2,4,-2); scene.add(key);
  const pixels=Uint8Array.from(atob(window.jointWeave),c=>c.charCodeAt(0));
  const weave=new T.DataTexture(pixels,64,64);
  weave.wrapS=weave.wrapT=T.RepeatWrapping;
  weave.magFilter=T.LinearFilter;weave.minFilter=T.LinearMipMapLinearFilter;
  weave.generateMipmaps=true;weave.needsUpdate=true;
  let cap, lens;
  for (const part of window.staygapButtonParts) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(part.positions,3));
    geometry.setIndex(part.indices); geometry.computeVertexNormals();
    const material = new T.MeshStandardMaterial({color:new T.Color('rgb('+part.color.join(',')+')'),metalness:.15,roughness:.42,side:T.DoubleSide});
    if(part.name.includes('Woven_Face')){
      const uv=[];
      for(let i=0;i<part.positions.length;i+=3)uv.push(part.positions[i]/40,part.positions[i+1]/40);
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));material.map=weave;
    }
    const mesh = new T.Mesh(geometry,material);scene.add(mesh);
    if(part.name==="Button_0_1") cap=mesh;
    if(part.name==="Lens_0_1") lens=mesh;
  }
  drawButton = press => {
    cap.position.x = -2.2*press;
    lens.material.color.set(mode>joint?0x84c264:0xc93532);
    renderer.render(scene,camera);
  };
  const resize = () => {
    const w=detail.clientWidth,h=detail.clientHeight;
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.zoom=Math.min(1,camera.aspect/.95);camera.updateProjectionMatrix();drawButton(0);
  };
  resize();detail.appendChild(renderer.domElement);new ResizeObserver(resize).observe(detail);
} catch(error) { console.warn('관절 버튼 확대 이미지 표시',error); }
function paint(){window.staygapSide.draw(diagram,window.staygapSide.frame(cursor));}
function press(index){
  cancelAnimationFrame(ticket);joint=index;
  mode=index===1?2:(mode===1?0:1);
  const initial=cursor, goal=[0,90,184][mode], began=performance.now();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const name=mode===1?'한 번 더 눌러 앉기':'걸터앉기로 전환';
  tap.textContent=name; detail.setAttribute('aria-label',name);
  upper.textContent='위 버튼 · '+(mode===1?'기대기':'걸터앉기');
  state.textContent=['기대기','걸터앉기','앉기'][mode];
  function frame(now){
    const elapsed=reduced?1250:Math.max(0,now-began);
    drawButton(Math.max(0,1-Math.abs(elapsed-150)/150));
    const t=Math.min(1,Math.max(0,(elapsed-150)/1000));
    cursor=initial+(goal-initial)*t;paint();
    if(t<1)ticket=requestAnimationFrame(frame);
  }
  ticket=requestAnimationFrame(frame);
}
upper.onclick=()=>press(0);lower.onclick=()=>press(1);detail.onclick=()=>press(mode===1?1:0);paint();

if(parent!==window){const report=()=>parent.postMessage({jointHeight:document.querySelector("main").offsetHeight},"*");new ResizeObserver(report).observe(document.querySelector("main"));report();}
