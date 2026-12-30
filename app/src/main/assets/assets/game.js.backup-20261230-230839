'use strict';
(() => {
  const $ = (s) => document.querySelector(s);
  const loading = $('#loading');
  if (!window.THREE) { if (loading) loading.textContent = 'تعذر تحميل محرك الرسوميات'; return; }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x91c9e8);
  scene.fog = new THREE.Fog(0x91c9e8, 105, 390);
  const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, .1, 700);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.prepend(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xd9efff, 0x526044, 2.05));
  const sun = new THREE.DirectionalLight(0xfff0d2, 2.15);
  sun.position.set(-70, 110, 45); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -85; sun.shadow.camera.right = 85;
  sun.shadow.camera.top = 85; sun.shadow.camera.bottom = -85;
  sun.shadow.bias = -.00025; scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x596b58, roughness: .92 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x30343a, roughness: .96 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf4e8b0 });
  function road(x, z, w, d) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, .12, d), roadMat);
    m.position.set(x, .06, z); m.receiveShadow = true; scene.add(m);
    const count = Math.floor((Math.max(w, d) - 10) / 9) + 1;
    const marks = new THREE.InstancedMesh(new THREE.BoxGeometry(w > d ? 3 : .13, .025, w > d ? .13 : 3), lineMat, count);
    const dummy = new THREE.Object3D(); let n = 0;
    for (let a = -Math.max(w, d) / 2 + 5; a < Math.max(w, d) / 2; a += 9) {
      dummy.position.set(w > d ? x + a : x, .13, w > d ? z : z + a); dummy.updateMatrix(); marks.setMatrixAt(n++, dummy.matrix);
    }
    marks.count = n; marks.instanceMatrix.needsUpdate = true; scene.add(marks);
  }
  for (let i = -5; i <= 5; i++) { road(i * 38, 0, 12, 560); road(0, i * 38, 560, 12); }

  // Buildings are grouped by material using InstancedMesh to reduce draw calls.
  const buildingColors = [0xc66b48, 0xd5b87b, 0x8798a7, 0xb7b8b0, 0x9a7657];
  const buildingMats = buildingColors.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .88 }));
  const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
  const roofGeo = new THREE.BoxGeometry(1, 1, 1);
  const groups = buildingMats.map(() => []);
  for (let x = -240; x <= 240; x += 19) for (let z = -240; z <= 240; z += 19) {
    if (Math.abs(x % 38) < 9 || Math.abs(z % 38) < 9) continue;
    const h = 8 + Math.random() * 25, w = 8 + Math.random() * 5;
    const k = Math.floor(Math.random() * groups.length);
    groups[k].push({ x: x + w * .5, y: h * .5, z: z + w * .5, w, h });
  }
  const dummy = new THREE.Object3D();
  groups.forEach((items, k) => {
    const mesh = new THREE.InstancedMesh(buildingGeo, buildingMats[k], items.length);
    const roofs = new THREE.InstancedMesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x55545a, roughness: .9 }), items.length);
    items.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z); dummy.scale.set(b.w, b.h, b.w); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      dummy.position.set(b.x, b.h + .25, b.z); dummy.scale.set(b.w + .5, .6, b.w + .5); dummy.updateMatrix(); roofs.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true; roofs.instanceMatrix.needsUpdate = true;
    mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh, roofs);
  });

  // Instanced trees keep the city dense without hundreds of separate draw calls.
  const treeCount = 125;
  const trunkGeo = new THREE.CylinderGeometry(.35, .5, 3, 7);
  const crownGeo = new THREE.SphereGeometry(2.3, 9, 8);
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x65452c, roughness: 1 }), treeCount);
  const crownMesh = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: 0x356b39, roughness: .92 }), treeCount);
  for (let i = 0; i < treeCount; i++) {
    const x = (Math.random() - .5) * 500, z = (Math.random() - .5) * 500;
    dummy.position.set(x, 1.5, z); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); trunkMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 4, z); dummy.updateMatrix(); crownMesh.setMatrixAt(i, dummy.matrix);
  }
  trunkMesh.instanceMatrix.needsUpdate = true; crownMesh.instanceMatrix.needsUpdate = true;
  trunkMesh.castShadow = true; crownMesh.castShadow = true; scene.add(trunkMesh, crownMesh);

  // Car assembly: separate body pivot and wheels provide visible suspension movement.
  const car = new THREE.Group();
  const suspension = new THREE.Group(); car.add(suspension);
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xd51f27, metalness: .48, roughness: .24, clearcoat: 1, clearcoatRoughness: .12 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, .75, 4), bodyMat);
  body.position.y = .85; body.castShadow = true; suspension.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, .7, 1.8), new THREE.MeshPhysicalMaterial({ color: 0x243b4b, metalness: .25, roughness: .2, clearcoat: .8 }));
  cabin.position.set(0, 1.55, -.25); cabin.castShadow = true; suspension.add(cabin);
  const wheelGeo = new THREE.CylinderGeometry(.42, .42, .28, 24);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: .78, metalness: .12 });
  const wheels = [];
  for (const x of [-1.08, 1.08]) for (const z of [-1.25, 1.25]) {
    const wh = new THREE.Mesh(wheelGeo, wheelMat); wh.rotation.z = Math.PI / 2; wh.position.set(x, .48, z); wh.castShadow = true; car.add(wh); wheels.push(wh);
  }
  const headMat = new THREE.MeshStandardMaterial({ color: 0xeaf6ff, emissive: 0x9bcfff, emissiveIntensity: 1.8 });
  for (const x of [-.68, .68]) { const lamp = new THREE.Mesh(new THREE.BoxGeometry(.38, .12, .06), headMat); lamp.position.set(x, 1.02, 2.02); suspension.add(lamp); }
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xff2638, emissive: 0xff0018, emissiveIntensity: 1.5 });
  for (const x of [-.72, .72]) { const lamp = new THREE.Mesh(new THREE.BoxGeometry(.48, .12, .06), tailMat); lamp.position.set(x, 1.02, -2.02); suspension.add(lamp); }
  const underGlow = new THREE.PointLight(0xff2638, .8, 7); underGlow.position.set(0, .35, 0); suspension.add(underGlow);
  car.position.set(0, 0, 5); scene.add(car);

  let speed = 0, paused = false, heading = 0;
  let gas = false, brake = false, left = false, right = false;
  function hold(id, setter) {
    const el = document.getElementById(id); if (!el) return;
    el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {} setter(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, () => setter(false)));
  }
  hold('gas', v => gas = v); hold('brake', v => brake = v); hold('left', v => left = v); hold('right', v => right = v);
  window.togglePause = () => {
    paused = !paused;
    const msg = $('#msg'); if (msg) msg.textContent = paused ? 'اللعبة متوقفة مؤقتاً' : 'استكشف المدينة — قد بحذر';
    if (paused) { gas = false; brake = false; left = false; right = false; }
  };
  const start = $('#start');
  if (start) start.addEventListener('click', () => { const splash = $('#splash'); if (splash) splash.style.display = 'none'; });

  let last = performance.now();
  const follow = new THREE.Vector3();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - last) / 1000, .04); last = now;
    if (!paused) {
      speed += (gas ? 23 : 0) * dt; speed -= (brake ? 42 : 0) * dt;
      speed *= Math.pow(.985, dt * 60); speed = THREE.MathUtils.clamp(speed, -12, 48);
      const turn = (right ? 1 : 0) - (left ? 1 : 0);
      heading -= turn * dt * (.7 + Math.abs(speed) * .025);
      car.rotation.y = heading;
      for (const w of wheels) w.rotation.x += speed * dt * 1.8;
      const bounce = Math.sin(now * .012) * Math.min(Math.abs(speed) / 48, .35) * .045;
      suspension.position.y = bounce;
      suspension.rotation.z = -turn * Math.min(Math.abs(speed) / 48, 1) * .035;
      car.position.x += Math.sin(heading) * speed * dt;
      car.position.z += Math.cos(heading) * speed * dt;
      follow.set(car.position.x - Math.sin(heading) * 8, car.position.y + 5.3, car.position.z - Math.cos(heading) * 8);
      camera.position.lerp(follow, 1 - Math.pow(.001, dt));
      camera.fov = THREE.MathUtils.lerp(camera.fov, 68 + Math.min(Math.abs(speed) / 48, 1) * 5, .06);
      camera.updateProjectionMatrix();
      camera.lookAt(car.position.x, 1.1, car.position.z);
      const speedEl = $('#speed'); if (speedEl) speedEl.textContent = Math.round(Math.abs(speed) * 3.2) + ' km/h';
    }
    renderer.render(scene, camera);
  }
  camera.position.set(0, 6, -8); requestAnimationFrame(animate);
  if (loading) loading.style.display = 'none';
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35));
  });
})();
