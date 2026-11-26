/* =========================================================
   BACKGROUND — morphing particle field
   One cloud of particles that re-forms into a new shape for
   every section: gear → sphere → spring → wave → lattice → "SP".
   Exposes window.GEAR = { S } — main.js drives S.
   ========================================================= */
(function () {
  const canvas = document.getElementById('gl');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const S = { intro: 0, morph: 0, x: 2.6, y: 0, scale: 1, boost: 0, spin: 1 };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.style.display = 'none';
    window.GEAR = { S, failed: true };
    return;
  }
  const DPR = Math.min(devicePixelRatio, coarse ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 16);

  const N = coarse || innerWidth < 900 ? 9000 : 18000;
  const rnd = (a = 1) => (Math.random() * 2 - 1) * a;

  /* ---------- shapes ---------- */
  function gear() {
    const a = new Float32Array(N * 3), R = 3, rIn = 1.9, H = 0.55, T = 14;
    const outer = (t) => {
      const k = ((t / (Math.PI * 2)) * T) % 1;
      return R + (k > 0.15 && k < 0.6 ? 0.55 : 0);
    };
    for (let i = 0; i < N; i++) {
      const t = Math.random() * Math.PI * 2, u = Math.random();
      let r, z;
      if (u < 0.42) { r = outer(t); z = rnd(H); }
      else if (u < 0.72) { r = rIn + Math.random() * (outer(t) - rIn); z = Math.random() < 0.5 ? -H : H; }
      else if (u < 0.82) { r = rIn; z = rnd(H); }
      else if (u < 0.92) { // spokes
        const s = Math.floor(Math.random() * 5), sa = (s / 5) * Math.PI * 2 + rnd(0.09);
        const rr = 0.6 + Math.random() * (rIn - 0.6);
        a.set([Math.cos(sa) * rr, Math.sin(sa) * rr, rnd(H * 0.6)], i * 3); continue;
      } else { r = 0.6; z = rnd(H * 1.4); }
      a.set([Math.cos(t) * r, Math.sin(t) * r, z], i * 3);
    }
    return a;
  }
  function sphere() {
    const a = new Float32Array(N * 3), g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i;
      const R = i % 7 === 0 ? 1.2 + Math.random() * 1.6 : 3.1;
      a.set([Math.cos(t) * r * R, y * R, Math.sin(t) * r * R], i * 3);
    }
    return a;
  }
  function spring() {
    const a = new Float32Array(N * 3), turns = 7, L = 8.5;
    for (let i = 0; i < N; i++) {
      const t = Math.random(), ang = t * turns * Math.PI * 2;
      const c = Math.random() * Math.PI * 2, tube = 0.28 * Math.sqrt(Math.random());
      const R = 1.5 + Math.cos(c) * tube;
      a.set([(t - 0.5) * L + Math.sin(c) * tube, Math.cos(ang) * R, Math.sin(ang) * R], i * 3);
    }
    return a;
  }
  function wave() {
    const a = new Float32Array(N * 3), side = Math.ceil(Math.sqrt(N));
    for (let i = 0; i < N; i++) {
      const gx = (i % side) / side - 0.5, gz = Math.floor(i / side) / side - 0.5;
      const x = gx * 14, z = gz * 10;
      a.set([x, Math.sin(x * 0.7) * 0.8 + Math.cos(z * 0.9) * 0.6 - 0.5, z], i * 3);
    }
    return a;
  }
  function lattice() {
    const a = new Float32Array(N * 3);
    const cube = (s) => {
      const e = [];
      for (const x of [-s, s]) for (const y of [-s, s]) { e.push([[x, y, -s], [x, y, s]]); e.push([[x, -s, y], [x, s, y]]); e.push([[-s, x, y], [s, x, y]]); }
      return e;
    };
    const edges = [...cube(2.6), ...cube(1.3)];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) edges.push([[x * 1.3, y * 1.3, z * 1.3], [x * 2.6, y * 2.6, z * 2.6]]);
    for (let i = 0; i < N; i++) {
      const [p, q] = edges[i % edges.length], t = Math.random(), j = i % 9 === 0 ? 0.12 : 0.03;
      a.set([p[0] + (q[0] - p[0]) * t + rnd(j), p[1] + (q[1] - p[1]) * t + rnd(j), p[2] + (q[2] - p[2]) * t + rnd(j)], i * 3);
    }
    return a;
  }
  function initials() {
    const a = new Float32Array(N * 3);
    const c = document.createElement('canvas'), W = 520, H = 260;
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.font = '900 230px "Arial Black", Arial, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SP', W / 2, H / 2 + 10);
    const d = x.getImageData(0, 0, W, H).data, pts = [];
    for (let yy = 0; yy < H; yy += 2) for (let xx = 0; xx < W; xx += 2) if (d[(yy * W + xx) * 4 + 3] > 128) pts.push([xx, yy]);
    for (let i = 0; i < N; i++) {
      const p = pts[(Math.random() * pts.length) | 0] || [W / 2, H / 2];
      a.set([((p[0] - W / 2) / W) * 9.5 + rnd(0.02), (-(p[1] - H / 2) / W) * 9.5 + rnd(0.02), rnd(0.35)], i * 3);
    }
    return a;
  }
  const shapes = [gear(), sphere(), spring(), wave(), lattice(), initials()];

  /* ---------- geometry ---------- */
  const geo = new THREE.BufferGeometry();
  const from = new Float32Array(shapes[0]), to = new Float32Array(shapes[1]);
  const scatter = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const t = Math.random() * Math.PI * 2, p = Math.acos(rnd()), r = 9 + Math.random() * 10;
    scatter.set([Math.sin(p) * Math.cos(t) * r, Math.sin(p) * Math.sin(t) * r, Math.cos(p) * r], i * 3);
    seed[i] = Math.random();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(from, 3)); // bounding only
  geo.setAttribute('aFrom', new THREE.BufferAttribute(from, 3));
  geo.setAttribute('aTo', new THREE.BufferAttribute(to, 3));
  geo.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

  const uniforms = {
    uTime: { value: 0 }, uMix: { value: 0 }, uIntro: { value: 0 }, uBoost: { value: 0 },
    uSize: { value: coarse ? 34 : 30 }, uPixel: { value: DPR },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uC1: { value: new THREE.Color('#ff5a1f') }, uC2: { value: new THREE.Color('#5eead4') }, uC3: { value: new THREE.Color('#f4efe6') }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec3 aFrom; attribute vec3 aTo; attribute vec3 aScatter; attribute float aSeed;
      uniform float uTime, uMix, uIntro, uBoost, uSize, uPixel;
      uniform vec3 uMouse, uC1, uC2, uC3;
      varying vec3 vColor; varying float vAlpha;
      void main() {
        float d = aSeed * 0.4;
        float m = smoothstep(d, d + 0.6, uMix);
        vec3 p = mix(aFrom, aTo, m);
        // swirl outward mid-morph
        float bulge = sin(m * 3.14159);
        p += normalize(p + 0.0001) * bulge * (0.6 + aSeed * 1.6);
        p.xz *= mat2(cos(bulge * 0.9), -sin(bulge * 0.9), sin(bulge * 0.9), cos(bulge * 0.9));
        // intro: collapse in from a huge cloud
        float k = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uIntro);
        p = mix(aScatter, p, k);
        // breathing noise
        float f = 0.05 + uBoost * 0.03;
        p += vec3(sin(uTime * 0.9 + p.y * 1.7 + aSeed * 6.28),
                  cos(uTime * 0.8 + p.x * 1.5 + aSeed * 6.28),
                  sin(uTime * 0.7 + p.z * 1.9 + aSeed * 3.14)) * f;
        vec4 w = modelMatrix * vec4(p, 1.0);
        // pointer pushes particles away
        vec2 dm = w.xy - uMouse.xy;
        float dl = length(dm);
        w.xy += normalize(dm + 0.0001) * smoothstep(2.2, 0.0, dl) * 1.1;
        vec4 mv = viewMatrix * w;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPixel * (0.45 + aSeed * 0.9) / -mv.z;
        vColor = aSeed < 0.12 ? uC3 : mix(uC1, uC2, smoothstep(0.35, 0.75, aSeed));
        vAlpha = (0.45 + 0.55 * sin(uTime * 1.6 + aSeed * 50.0) * 0.5 + 0.275) * (0.35 + 0.65 * k);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor; varying float vAlpha;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        if (r > 0.5) discard;
        float a = smoothstep(0.5, 0.0, r);
        gl_FragColor = vec4(vColor, a * a * vAlpha);
      }`
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const rig = new THREE.Group();
  rig.add(points); scene.add(rig);

  /* ---------- pointer ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, wx: 99, wy: 99 };
  addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = -(e.clientY / innerHeight) * 2 + 1;
    const h = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    pointer.wx = pointer.tx * h * camera.aspect;
    pointer.wy = pointer.ty * h;
  });
  addEventListener('pointerleave', () => { pointer.wx = 99; pointer.wy = 99; });

  /* ---------- resize ---------- */
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  });

  /* ---------- loop ---------- */
  const cur = { morph: 0, x: S.x, y: S.y, scale: S.scale };
  let seg = 0, visible = true, last = performance.now(), rotY = 0;
  document.addEventListener('visibilitychange', () => (visible = !document.hidden));
  const mouse3 = uniforms.uMouse.value;

  function setSeg(i) {
    seg = i;
    geo.attributes.aFrom.array.set(shapes[i]);
    geo.attributes.aTo.array.set(shapes[i + 1]);
    geo.attributes.aFrom.needsUpdate = true;
    geo.attributes.aTo.needsUpdate = true;
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!visible) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const L = 1 - Math.pow(0.06, dt);

    cur.morph += (S.morph - cur.morph) * L;
    cur.x += (S.x - cur.x) * L;
    cur.y += (S.y - cur.y) * L;
    cur.scale += (S.scale - cur.scale) * L;
    pointer.x += (pointer.tx - pointer.x) * L;
    pointer.y += (pointer.ty - pointer.y) * L;

    const mm = Math.max(0, Math.min(shapes.length - 1 - 1e-4, cur.morph));
    const i = Math.floor(mm);
    if (i !== seg) setSeg(i);
    uniforms.uMix.value = mm - i;

    uniforms.uTime.value = now / 1000;
    uniforms.uIntro.value = S.intro;
    uniforms.uBoost.value += (S.boost - uniforms.uBoost.value) * L;
    S.boost *= 0.92;

    mouse3.x += (pointer.wx - mouse3.x) * 0.15;
    mouse3.y += (pointer.wy - mouse3.y) * 0.15;

    const small = innerWidth < 900;
    rotY += dt * (0.12 + uniforms.uBoost.value * 0.05) * S.spin;
    // the last shape (initials) faces the camera, others turn freely
    const face = Math.max(0, cur.morph - (shapes.length - 2));
    rig.rotation.y = rotY * (1 - face) + Math.sin(rotY) * 0.25 * face + pointer.x * 0.35;
    rig.rotation.x = 0.35 * (1 - face) + Math.sin(now / 4000) * 0.08 - pointer.y * 0.25;
    rig.position.set(small ? 0 : cur.x, small ? cur.y + 1.5 : cur.y, 0);
    const sc = cur.scale * (small ? 0.62 : 1) * (0.6 + 0.4 * S.intro);
    rig.scale.setScalar(sc);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(tick);

  window.GEAR = { S };
})();
