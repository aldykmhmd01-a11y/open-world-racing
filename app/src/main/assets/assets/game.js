
const loading=document.querySelector('#loading');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x8ec7e8); scene.fog=new THREE.Fog(0x8ec7e8,90,360);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,600);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12; renderer.outputColorSpace=THREE.SRGBColorSpace; document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9efff,0x526044,2));
const sun=new THREE.DirectionalLight(0xfff0d2,2.2); sun.position.set(-70,110,45); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({color:0x596b58,roughness:.34,metalness:.08}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const roadMat=new THREE.MeshStandardMaterial({color:0x30343a,roughness:.95}),lineMat=new THREE.MeshBasicMaterial({color:0xf4e8b0});
function road(x,z,w,d){let m=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),roadMat);m.position.set(x,.06,z);m.receiveShadow=true;scene.add(m);if(w>d){for(let a=-w/2+5;a<w/2;a+=9){let l=new THREE.Mesh(new THREE.BoxGeometry(3,.025,.13),lineMat);l.position.set(x+a,.13,z);scene.add(l)}}else{for(let a=-d/2+5;a<d/2;a+=9){let l=new THREE.Mesh(new THREE.BoxGeometry(.13,.025,3),lineMat);l.position.set(x,.13,z+a);scene.add(l)}}}
for(let i=-5;i<=5;i++){road(i*38,0,12,500);road(0,i*38,500,12)}
const mats=[0xc66b48,0xd5b87b,0x8798a7,0xb7b8b0,0x9a7657].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9}));
for(let x=-220;x<=220;x+=19)for(let z=-220;z<=220;z+=19){if(Math.abs(x%38)<9||Math.abs(z%38)<9)continue;let h=8+Math.random()*25,w=8+Math.random()*5;let b=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),mats[Math.floor(Math.random()*mats.length)]);b.position.set(x+w*.5,h/2,z+w*.5);b.castShadow=true;b.receiveShadow=true;scene.add(b);let roof=new THREE.Mesh(new THREE.BoxGeometry(w+0.5,.6,w+.5),new THREE.MeshStandardMaterial({color:0x55545a}));roof.position.set(b.position.x,h+.25,b.position.z);scene.add(roof)}
function tree(x,z){let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,3,7),new THREE.MeshStandardMaterial({color:0x65452c}));trunk.position.set(x,1.5,z);scene.add(trunk);let crown=new THREE.Mesh(new THREE.SphereGeometry(2.3,8,7),new THREE.MeshStandardMaterial({color:0x356b39}));crown.position.set(x,4,z);crown.castShadow=true;scene.add(crown)}
for(let i=0;i<100;i++)tree((Math.random()-.5)*460,(Math.random()-.5)*460);
const car=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2.1,.75,4),new THREE.MeshPhysicalMaterial({color:0xd51f27,metalness:.48,roughness:.24,clearcoat:1,clearcoatRoughness:.12}));body.position.y=.85;body.castShadow=true;car.add(body);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.7,1.8),new THREE.MeshStandardMaterial({color:0x243b4b,metalness:.2,roughness:.25}));cabin.position.set(0,1.55,-.25);car.add(cabin);
const wheelGeo=new THREE.CylinderGeometry(.42,.42,.28,24),wheelMat=new THREE.MeshStandardMaterial({color:0x111318,roughness:.78,metalness:.12}); const wheels=[];
for(let x of [-1.08,1.08])for(let z of [-1.25,1.25]){let wh=new THREE.Mesh(wheelGeo,wheelMat);wh.rotation.z=Math.PI/2;wh.position.set(x,.48,z);car.add(wh);wheels.push(wh)}
car.position.set(0,0,5);scene.add(car);
const headMat=new THREE.MeshStandardMaterial({color:0xeaf6ff,emissive:0x9bcfff,emissiveIntensity:1.8});
for(const x of [-.68,.68]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.38,.12,.06),headMat);lamp.position.set(x,1.02,2.02);car.add(lamp);}
const tailMat=new THREE.MeshStandardMaterial({color:0xff2638,emissive:0xff0018,emissiveIntensity:1.5});
for(const x of [-.72,.72]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.48,.12,.06),tailMat);lamp.position.set(x,1.02,-2.02);car.add(lamp);}
const underGlow=new THREE.PointLight(0xff2638,1.1,7);underGlow.position.set(0,.35,0);car.add(underGlow);
let speed=0,steer=0,paused=false,heading=0;
function hold(id,fn){let el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);fn(true)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>fn(false)))}
hold('gas',v=>gas=v);hold('brake',v=>brake=v);hold('left',v=>left=v);hold('right',v=>right=v);
let gas=false,brake=false,left=false,right=false;
window.togglePause=()=>{paused=!paused;document.querySelector('#msg').textContent=paused?'اللعبة متوقفة مؤقتاً':'استكشف المدينة — قد بحذر';};
let last=performance.now();
function animate(now){requestAnimationFrame(animate);let dt=Math.min((now-last)/1000,.04);last=now;if(!paused){speed+=(gas?23:0)*dt;speed-=(brake?42:0)*dt;speed*=Math.pow(.985,dt*60);speed=THREE.MathUtils.clamp(speed,-12,48);let turn=(right?1:0)-(left?1:0);heading-=turn*dt*(.7+Math.abs(speed)*.025);car.rotation.y=heading;for(const w of wheels)w.rotation.x+=speed*dt*1.8;car.position.y=Math.sin(now*.012)*Math.min(Math.abs(speed)/48,.35)*.045;car.position.x+=Math.sin(heading)*speed*dt;car.position.z+=Math.cos(heading)*speed*dt;camera.position.lerp(new THREE.Vector3(car.position.x-Math.sin(heading)*8,car.position.y+5.3,car.position.z-Math.cos(heading)*8),1-Math.pow(.001,dt));camera.lookAt(car.position.x,1.1,car.position.z);document.querySelector('#speed').textContent=Math.round(Math.abs(speed)*3.2)+' km/h'}renderer.render(scene,camera)}
camera.position.set(0,6,-8);requestAnimationFrame(animate);loading.style.display='none';
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));});
