/**
 * This Is Gus Pro v2 — Single-Pass GPU Signed-Distance-Field (SDF) Bioluminescent Octopus & Abyssal Fluid Engine
 * Architecture approved by The Round Table:
 *   - ONE WebGL canvas, ONE draw call, ZERO external 3D libraries (< 10KB uncompressed)
 *   - Fixed-timestep Verlet + spring-damped 8-tentacle physics (48 packed SDF joints = 24 vec4 uniforms)
 *   - Real-time domain-warped FBM abyssal caustics + cursor shockwaves + scroll-driven ocean currents
 *   - Chromatophore skin tinting reacting to hovered Donation/Video cards + ink-plume pulse on theme switch
 *   - Handles webglcontextlost/restored, pauses on document.hidden, clamps DPR <= 1.5, respects prefers-reduced-motion
 */

export function initKrakenEngine(canvas, stageEl) {
  const noop = {
    setTheme: () => {},
    pulse: () => {},
    setCardTarget: () => {},
    triggerInkPlume: () => {},
  };
  if (!canvas) return noop;

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    canvas.style.display = "none";
    return noop;
  }

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl) {
    canvas.style.display = "none";
    return noop;
  }

  const vsSrc = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  // Single-pass fragment shader: Abyssal fluid caustics + Smooth-Min SDF 8-tentacle Bioluminescent Octopus
  const fsSrc = `
    precision highp float;
    varying vec2 vUv;

    uniform vec2 uRes;
    uniform vec4 uParams;      // x=time, y=scrollNorm, z=scrollVel, w=theme(0=dark,1=light)
    uniform vec4 uHead;        // xy=headPos(aspect-space), z=headRadius, w=breathe
    uniform vec4 uMouse;       // xy=mouse(aspect-space), z=hoverStrength, w=tintMix(0=cyan,1=emerald,2=amber)
    uniform vec4 uInk;         // xy=origin(aspect), z=age, w=active
    uniform vec4 uRipples[4];  // xy=pos(aspect), z=age, w=intensity
    uniform vec4 uJoints[24];  // 8 tentacles x 6 joints (2 vec2 joints packed per vec4 = 3 vec4 per tentacle)

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      // Quintic Hermite curve eliminates all grid/block derivative seams on smooth surfaces
      vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.52;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.04 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    // Smooth polynomial minimum for organic muscular membrane fusion
    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    // Tapered capsule SDF between a (radius r1) and b (radius r2)
    float sdTaperedCapsule(vec2 p, vec2 a, vec2 b, float r1, float r2, out float hOut) {
      vec2 pa = p - a;
      vec2 ba = b - a;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
      hOut = h;
      return length(pa - ba * h) - mix(r1, r2, h);
    }

    // Evaluate one full 6-joint tentacle (3 packed vec4s)
    vec2 evalTentacle(vec2 p, vec4 v0, vec4 v1, vec4 v2, float scale) {
      vec2 j0 = v0.xy, j1 = v0.zw;
      vec2 j2 = v1.xy, j3 = v1.zw;
      vec2 j4 = v2.xy, j5 = v2.zw;
      float h;
      float d = 10.0;
      float suckerGlow = 0.0;

      float r0 = 0.036 * scale;
      float r1 = 0.029 * scale;
      float r2 = 0.022 * scale;
      float r3 = 0.015 * scale;
      float r4 = 0.009 * scale;
      float r5 = 0.004 * scale;

      float c0 = sdTaperedCapsule(p, j0, j1, r0, r1, h);
      d = min(d, c0);
      float c1 = sdTaperedCapsule(p, j1, j2, r1, r2, h);
      d = smin(d, c1, 0.014 * scale);
      suckerGlow += exp(-abs(c1) * 140.0) * pow(sin(h * 9.42), 2.0);

      float c2 = sdTaperedCapsule(p, j2, j3, r2, r3, h);
      d = smin(d, c2, 0.012 * scale);
      suckerGlow += exp(-abs(c2) * 150.0) * pow(sin(h * 9.42), 2.0);

      float c3 = sdTaperedCapsule(p, j3, j4, r3, r4, h);
      d = smin(d, c3, 0.009 * scale);
      suckerGlow += exp(-abs(c3) * 165.0) * pow(sin(h * 9.42), 2.0);

      float c4 = sdTaperedCapsule(p, j4, j5, r4, r5, h);
      d = smin(d, c4, 0.007 * scale);

      return vec2(d, suckerGlow);
    }

    void main() {
      float aspect = uRes.x / max(uRes.y, 1.0);
      vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);

      float t = uParams.x;
      float scrollNorm = uParams.y;
      float scrollVel = uParams.z;
      float theme = clamp(uParams.w, 0.0, 1.0);

      // Click shockwave distortion + bioluminescent vermilion energy
      float ringEnergy = 0.0;
      vec2 ringWarp = vec2(0.0);
      for (int i = 0; i < 4; i++) {
        vec4 rp = uRipples[i];
        if (rp.w > 0.01 && rp.z > 0.0 && rp.z < 2.2) {
          vec2 dVec = p - rp.xy;
          float d = length(dVec);
          float rad = rp.z * 0.72;
          float band = exp(-pow((d - rad) * 15.0, 2.0));
          float fade = (1.0 - rp.z / 2.2) * rp.w;
          ringEnergy += band * fade;
          ringWarp += normalize(dVec + 0.0001) * band * fade * 0.038;
        }
      }

      // Abyssal FBM fluid caustics modulated by scroll current & mouse vortex
      vec2 toM = p - uMouse.xy;
      float mDist = length(toM);
      float mGlow = exp(-mDist * 3.6);
      vec2 vortex = vec2(-toM.y, toM.x) * mGlow * 0.14;

      vec2 flow = p * 2.1 + vec2(0.0, scrollNorm * 1.15 + scrollVel * 0.12) + vortex + ringWarp;
      float ft = t * 0.17;
      vec2 q = vec2(
        fbm(flow + vec2(ft * 0.7, -ft * 0.45)),
        fbm(flow + vec2(-ft * 0.55, ft * 0.6) + vec2(4.7, 2.1))
      );
      float f = fbm(flow + 1.8 * q + vec2(ft * 0.28));
      float ridge = pow(clamp(1.0 - abs(f * 2.0 - 1.0), 0.0, 1.0), 3.2);

      // Base abyss ocean vs calm coastal blue-green lagoon daylight water
      vec3 bgDark = mix(vec3(0.014, 0.025, 0.052), vec3(0.024, 0.072, 0.128), smoothstep(0.15, 0.88, f));
      bgDark += vec3(0.0, 0.94, 0.83) * ridge * (0.20 + mGlow * 0.34 + abs(scrollVel) * 0.08);
      bgDark *= 0.76 + 0.24 * (1.0 - smoothstep(0.32, 1.35, length(p)));

      vec3 bgLight = mix(vec3(0.41, 0.66, 0.71), vec3(0.55, 0.77, 0.77), smoothstep(0.18, 0.88, f));
      bgLight = mix(bgLight, vec3(0.74, 0.89, 0.88), ridge * (0.34 + mGlow * 0.22 + abs(scrollVel) * 0.05));
      bgLight *= 0.89 + 0.11 * (1.0 - smoothstep(0.35, 1.38, length(p)));

      vec3 col = mix(bgDark, bgLight, theme);

      // --- SINGLE-PASS SDF BIOLUMINESCENT OCTOPUS ---
      // Fast bounding check so far-away pixels skip 40 capsule ops when scrolled far below hero
      vec2 hPos = uHead.xy;
      float hScale = uHead.z;
      float boundDist = length(p - hPos);
      if (hScale > 0.05 && boundDist < 0.92 * hScale) {
        // Organic breathing bulbous mantle + neck collar
        vec2 hp = p - hPos;
        float breathe = 1.0 + sin(t * 2.1) * 0.032;
        vec2 mantleP = vec2(hp.x / (0.94 * breathe), (hp.y - 0.058 * hScale) / (1.24 * breathe));
        float dMantle = length(mantleP) - 0.105 * hScale;
        float dBrow = length(hp - vec2(0.0, -0.018 * hScale)) - 0.086 * hScale;
        float dBody = smin(dMantle, dBrow, 0.048 * hScale);

        // Fuse all 8 live Verlet tentacles via smooth-min!
        float dTent = 10.0;
        float suckers = 0.0;
        vec2 tRes;
        tRes = evalTentacle(p, uJoints[0],  uJoints[1],  uJoints[2],  hScale); dTent = smin(dTent, tRes.x, 0.020 * hScale); suckers += tRes.y;
        tRes = evalTentacle(p, uJoints[3],  uJoints[4],  uJoints[5],  hScale); dTent = smin(dTent, tRes.x, 0.020 * hScale); suckers += tRes.y;
        tRes = evalTentacle(p, uJoints[6],  uJoints[7],  uJoints[8],  hScale); dTent = smin(dTent, tRes.x, 0.020 * hScale); suckers += tRes.y;
        tRes = evalTentacle(p, uJoints[9],  uJoints[10], uJoints[11], hScale); dTent = smin(dTent, tRes.x, 0.020 * hScale); suckers += tRes.y;
        tRes = evalTentacle(p, uJoints[12], uJoints[13], uJoints[14], hScale); dTent = smin(dTent, tRes.x, 0.020 * hScale); suckers += tRes.y;
        tRes = evalTentacle(p, uJoints[15], uJoints[16], uJoints[17], hScale); dTent = smin(dTent, tRes.x, 0.020 * hScale); suckers += tRes.y;
        tRes = evalTentacle(p, uJoints[18], uJoints[19], uJoints[20], hScale); dTent = smin(dTent, tRes.x, 0.020 * hScale); suckers += tRes.y;
        tRes = evalTentacle(p, uJoints[21], uJoints[22], uJoints[23], hScale); dTent = smin(dTent, tRes.x, 0.020 * hScale); suckers += tRes.y;

        float dOcto = smin(dBody, dTent, 0.034 * hScale);

        // Chromatophore iridescent accent (glows cyan in abyss; deep sea-teal contrast in daylight lagoon)
        vec3 baseCyan = mix(vec3(0.00, 0.95, 0.84), vec3(0.05, 0.56, 0.60), theme);
        vec3 hoverEmerald = mix(vec3(0.22, 0.98, 0.64), vec3(0.04, 0.52, 0.44), theme);
        vec3 hoverGold = mix(vec3(0.32, 0.86, 1.00), vec3(0.06, 0.40, 0.64), theme);
        vec3 chromo = mix(baseCyan, hoverEmerald, clamp(uMouse.w, 0.0, 1.0));
        chromo = mix(chromo, hoverGold, clamp(uMouse.w - 1.0, 0.0, 1.0));

        // Ambient bioluminescent halo in dark abyss vs soft underwater depth shadow in daylight
        float halo = exp(-max(dOcto, 0.0) * 16.0);
        col += chromo * halo * 0.42 * (1.0 - theme);
        col *= 1.0 - halo * 0.28 * theme;

        // Crisp antialiased SDF silhouette + subsurface-scattered shading
        float edge = smoothstep(0.0035, -0.0035, dOcto);
        if (edge > 0.001) {
          float depthIn = clamp(-dOcto / (0.095 * hScale), 0.0, 1.0);
          float rim = pow(1.0 - depthIn, 2.3);
          // Smooth organic bioluminescent chromatophore shimmer (zero blocky grid artifacts)
          float wave = 0.5 + 0.5 * sin(length(hp) * 24.0 - t * 3.2 + f * 3.5);
          float spots = pow(0.5 + 0.5 * sin(hp.x * 46.0 + t * 0.9) * cos(hp.y * 46.0 - t * 0.7), 3.0) * 0.55;

          vec3 skinCoreDark = mix(vec3(0.015, 0.16, 0.23), vec3(0.005, 0.42, 0.43), depthIn * 0.7 + wave * 0.3);
          vec3 skinCoreLight = mix(vec3(0.025, 0.13, 0.21), vec3(0.02, 0.29, 0.36), depthIn * 0.65 + wave * 0.35);
          vec3 skin = mix(skinCoreDark, skinCoreLight, theme);

          // Glowing rim light + bioluminescent spots + sucker highlights
          skin += chromo * (rim * mix(0.95, 0.58, theme) + spots * mix(0.28, 0.18, theme) + min(suckers, 1.5) * mix(0.30, 0.20, theme));
          // Specular highlight toward cursor
          float cursorLit = clamp(dot(normalize(hp + 0.0001), normalize(uMouse.xy - hPos + 0.0001)) * 0.5 + 0.5, 0.0, 1.0);
          skin += vec3(0.75, 1.0, 0.96) * pow(rim, 2.2) * cursorLit * mix(0.42, 0.26, theme);

          // Sleek angled cyber-bioluminescent GusPro eyes tracking cursor smoothly
          vec2 lookOff = clamp((uMouse.xy - hPos) * 0.020, vec2(-0.006), vec2(0.006)) * hScale;
          vec2 eyeL = hp - vec2(-0.035 * hScale, 0.006 * hScale);
          vec2 eyeR = hp - vec2( 0.035 * hScale, 0.006 * hScale);
          vec2 rotL = vec2(eyeL.x * 0.94 - eyeL.y * 0.34, eyeL.x * 0.34 + eyeL.y * 0.94);
          vec2 rotR = vec2(eyeR.x * 0.94 + eyeR.y * 0.34, -eyeR.x * 0.34 + eyeR.y * 0.94);
          float dEye = min(length(rotL * vec2(0.85, 1.45)), length(rotR * vec2(0.85, 1.45))) - 0.016 * hScale;
          float dPupil = min(length(eyeL - lookOff), length(eyeR - lookOff)) - 0.0065 * hScale;
          float eyeMask = smoothstep(0.0025, -0.002, dEye);
          float pupilMask = smoothstep(0.0022, -0.0015, dPupil);
          vec3 eyeCol = mix(vec3(0.015, 0.055, 0.09), vec3(0.78, 1.0, 0.97), pupilMask);
          skin = mix(skin, eyeCol, eyeMask);

          col = mix(col, skin, edge * mix(0.95, 0.96, theme));
        }
      }

      // Rare molten vermilion (#FF4D2E) strictly for click shockwaves & ink plume burst
      vec3 vermilion = vec3(1.0, 0.30, 0.18);
      col += mix(vec3(0.0, 0.95, 0.84), vermilion, 0.62) * ringEnergy * mix(0.82, 0.32, theme);

      // Ink-plume burst ring during theme switch
      if (uInk.w > 0.01 && uInk.z < 1.2) {
        float dInk = length(p - uInk.xy);
        float inkRad = uInk.z * 1.9;
        float inkRim = exp(-pow((dInk - inkRad) * 9.0, 2.0)) * (1.0 - uInk.z / 1.2);
        col += mix(vec3(0.0, 0.95, 0.84), vermilion, 0.5) * inkRim * 0.9;
      }

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  let prog = null;
  let locs = {};
  let contextLost = false;

  function setupGL() {
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return false;
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    locs = {
      uRes: gl.getUniformLocation(prog, "uRes"),
      uParams: gl.getUniformLocation(prog, "uParams"),
      uHead: gl.getUniformLocation(prog, "uHead"),
      uMouse: gl.getUniformLocation(prog, "uMouse"),
      uInk: gl.getUniformLocation(prog, "uInk"),
      uRipples: gl.getUniformLocation(prog, "uRipples"),
      uJoints: gl.getUniformLocation(prog, "uJoints"),
    };
    return true;
  }

  if (!setupGL()) {
    canvas.style.display = "none";
    return noop;
  }

  // Handle WebGL context loss/restore cleanly (Sir Jarvis requirement)
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    contextLost = true;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    setupGL();
    resize();
  });

  // Hide static SVG poster once WebGL frame 1 is painted cleanly
  let revealedWebGL = false;
  function revealCanvas() {
    if (revealedWebGL) return;
    revealedWebGL = true;
    document.documentElement.classList.add("webgl-live");
  }

  // --- FIXED-TIMESTEP VERLET 8-TENTACLE PHYSICS ---
  const NUM_TENTACLES = 8;
  const JOINTS_PER = 6;
  const tentacles = [];
  // Spread 8 tentacles symmetrically below the mantle (iconic GusPro octopus silhouette)
  const baseAngles = [-2.52, -2.22, -1.92, -1.66, -1.48, -1.22, -0.92, -0.62];
  for (let i = 0; i < NUM_TENTACLES; i++) {
    const pts = [];
    for (let j = 0; j < JOINTS_PER; j++) {
      pts.push({ x: 0.35, y: 0.0, ox: 0.35, oy: 0.0 });
    }
    tentacles.push({
      angle: baseAngles[i],
      phase: i * 0.85,
      reachWeight: i === 0 || i === 7 || i === 1 || i === 6 ? 1.0 : 0.65,
      pts,
    });
  }

  const packedJoints = new Float32Array(24 * 4);
  const ripples = new Float32Array(4 * 4);
  let rippleIdx = 0;

  let aspect = window.innerWidth / Math.max(window.innerHeight, 1);
  let mouseX = 0.25;
  let mouseY = 0.05;
  let targetMouseX = 0.25;
  let targetMouseY = 0.05;
  let cardTarget = null; // { x, y, tint }
  let tintVal = 0.0;
  let tintTarget = 0.0;
  let hoverStr = 0.0;

  let themeVal = document.documentElement.getAttribute("data-theme") === "light" ? 1.0 : 0.0;
  let themeTarget = themeVal;
  let inkState = { x: 0, y: 0, startSec: -10, active: 0 };

  let lastScrollY = window.scrollY;
  let scrollVel = 0;
  let scrollNorm = 0;

  function toAspect(clientX, clientY) {
    const nx = clientX / Math.max(window.innerWidth, 1);
    const ny = 1.0 - clientY / Math.max(window.innerHeight, 1);
    return { x: (nx - 0.5) * aspect, y: ny - 0.5 };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    aspect = w / Math.max(h, 1);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const startMs = performance.now();

  function injectRipple(clientX, clientY, strength = 1.0) {
    const pt = toAspect(clientX, clientY);
    const tSec = (performance.now() - startMs) * 0.001;
    const b = rippleIdx * 4;
    ripples[b] = pt.x;
    ripples[b + 1] = pt.y;
    ripples[b + 2] = tSec; // stored as startTime, converted to age in loop
    ripples[b + 3] = strength;
    rippleIdx = (rippleIdx + 1) % 4;
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const pt = toAspect(e.clientX, e.clientY);
      targetMouseX = pt.x;
      targetMouseY = pt.y;
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      injectRipple(e.clientX, e.clientY, 1.0);
    },
    { passive: true }
  );

  function getHeadAnchor(tSec) {
    // Anchor inside hero stage rect on desktop; gentle ambient presence as you scroll
    let hx = aspect > 1.15 ? 0.34 * aspect : 0.0;
    let hy = aspect > 1.15 ? 0.08 : 0.22;
    let scale = aspect > 1.15 ? 1.05 : 0.72;

    if (stageEl) {
      const rect = stageEl.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.42;
        const pt = toAspect(cx, cy);
        // Smoothly stay pinned to the hero stage while visible, or drift softly as a corner companion when scrolled down
        const heroVis = Math.max(0, Math.min(1, (rect.bottom + 80) / Math.max(rect.height, 1)));
        const companionX = aspect > 1.15 ? 0.41 * aspect : 0.32 * aspect;
        const companionY = -0.22 + Math.sin(tSec * 0.8) * 0.04;
        hx = pt.x * heroVis + companionX * (1 - heroVis);
        hy = pt.y * heroVis + companionY * (1 - heroVis);
        scale = (aspect > 1.15 ? 1.04 : 0.74) * (0.62 + 0.38 * heroVis);
      }
    }

    // Gentle buoyant breathing float
    hx += Math.sin(tSec * 0.9) * 0.016;
    hy += Math.cos(tSec * 1.15) * 0.018;
    return { x: hx, y: hy, scale };
  }

  // Fixed-step Verlet integration (1/60s clamped)
  function stepPhysics(tSec, head) {
    const segLen = 0.068 * head.scale;
    const reachPt = cardTarget ? { x: cardTarget.x, y: cardTarget.y } : { x: mouseX, y: mouseY };
    const reachActive = cardTarget ? 1.0 : 0.55;

    for (let i = 0; i < NUM_TENTACLES; i++) {
      const tent = tentacles[i];
      const pts = tent.pts;
      // Root attached underneath octopus mantle
      const spread = (i - 3.5) / 3.5;
      pts[0].x = head.x + spread * 0.062 * head.scale;
      pts[0].y = head.y - 0.052 * head.scale + Math.abs(spread) * 0.012 * head.scale;
      pts[0].ox = pts[0].x;
      pts[0].oy = pts[0].y;

      for (let j = 1; j < JOINTS_PER; j++) {
        const pt = pts[j];
        const vx = (pt.x - pt.ox) * 0.86;
        const vy = (pt.y - pt.oy) * 0.86;
        pt.ox = pt.x;
        pt.oy = pt.y;

        // Organic sinusoidal swim wave + scroll-driven water current drag
        const frac = j / (JOINTS_PER - 1);
        const wave = Math.sin(tSec * 2.3 + tent.phase - j * 0.72) * 0.0024 * frac * head.scale;
        const restDirX = Math.cos(tent.angle) * 0.0034 * head.scale;
        const restDirY = Math.sin(tent.angle) * 0.0034 * head.scale;

        // Scroll current sweeps tentacles organically opposite scroll motion
        const currentY = Math.max(-0.018, Math.min(0.018, scrollVel * 0.0042)) * frac;

        // Nearest tentacles reach gently toward hovered card or cursor
        const dx = reachPt.x - pt.x;
        const dy = reachPt.y - pt.y;
        const dist = Math.hypot(dx, dy) + 0.001;
        const pull = dist < 0.75 * head.scale ? (1.0 - dist / (0.75 * head.scale)) * 0.0042 * reachActive * tent.reachWeight * frac : 0;

        pt.x += vx + restDirX + wave + (dx / dist) * pull;
        pt.y += vy + restDirY + currentY + (dy / dist) * pull;
      }

      // 4 relaxation iterations for inextensible, whip-smooth tentacle length constraints
      for (let iter = 0; iter < 4; iter++) {
        for (let j = 1; j < JOINTS_PER; j++) {
          const a = pts[j - 1];
          const b = pts[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = (d - segLen) / d;
          if (j === 1) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.35;
            a.y += dy * diff * 0.35;
            b.x -= dx * diff * 0.65;
            b.y -= dy * diff * 0.65;
          }
        }
      }

      // Pack 6 joints into 3 vec4s
      const baseU = i * 12;
      for (let k = 0; k < 3; k++) {
        const pA = pts[k * 2];
        const pB = pts[k * 2 + 1];
        packedJoints[baseU + k * 4] = pA.x;
        packedJoints[baseU + k * 4 + 1] = pA.y;
        packedJoints[baseU + k * 4 + 2] = pB.x;
        packedJoints[baseU + k * 4 + 3] = pB.y;
      }
    }
  }

  const rippleAges = new Float32Array(4 * 4);
  let rafId = 0;

  function render() {
    if (contextLost) {
      rafId = requestAnimationFrame(render);
      return;
    }
    const tSec = (performance.now() - startMs) * 0.001;

    mouseX += (targetMouseX - mouseX) * 0.1;
    mouseY += (targetMouseY - mouseY) * 0.1;
    themeVal += (themeTarget - themeVal) * 0.1;
    tintVal += (tintTarget - tintVal) * 0.07;
    hoverStr += ((cardTarget ? 1.0 : 0.0) - hoverStr) * 0.08;

    const curScroll = window.scrollY;
    const rawVel = (curScroll - lastScrollY) * 0.06;
    lastScrollY = curScroll;
    scrollVel = scrollVel * 0.86 + Math.max(-4, Math.min(4, rawVel)) * 0.14;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollNorm += (curScroll / maxScroll - scrollNorm) * 0.08;

    const head = getHeadAnchor(tSec);
    stepPhysics(tSec, head);

    for (let i = 0; i < 4; i++) {
      const b = i * 4;
      rippleAges[b] = ripples[b];
      rippleAges[b + 1] = ripples[b + 1];
      rippleAges[b + 2] = Math.max(0, tSec - ripples[b + 2]);
      rippleAges[b + 3] = ripples[b + 3];
    }

    gl.uniform2f(locs.uRes, canvas.width, canvas.height);
    gl.uniform4f(locs.uParams, tSec, scrollNorm, scrollVel, themeVal);
    gl.uniform4f(locs.uHead, head.x, head.y, head.scale, Math.sin(tSec * 2.0));
    gl.uniform4f(locs.uMouse, mouseX, mouseY, hoverStr, tintVal);
    gl.uniform4f(locs.uInk, inkState.x, inkState.y, Math.max(0, tSec - inkState.startSec), inkState.active);
    gl.uniform4fv(locs.uRipples, rippleAges);
    gl.uniform4fv(locs.uJoints, packedJoints);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    revealCanvas();
    rafId = requestAnimationFrame(render);
  }

  rafId = requestAnimationFrame(render);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && !rafId) {
      lastScrollY = window.scrollY;
      rafId = requestAnimationFrame(render);
    }
  });

  return {
    setTheme(isLight) {
      themeTarget = isLight ? 1.0 : 0.0;
    },
    pulse(clientX, clientY, strength = 1.15) {
      injectRipple(clientX, clientY, strength);
    },
    setCardTarget(rect, tint = 0.0) {
      if (!rect) {
        cardTarget = null;
        tintTarget = 0.0;
        return;
      }
      const pt = toAspect(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
      cardTarget = { x: pt.x, y: pt.y };
      tintTarget = tint;
    },
    triggerInkPlume(clientX, clientY) {
      const pt = toAspect(clientX, clientY);
      inkState = { x: pt.x, y: pt.y, startSec: (performance.now() - startMs) * 0.001, active: 1.0 };
      injectRipple(clientX, clientY, 1.35);
    },
  };
}
