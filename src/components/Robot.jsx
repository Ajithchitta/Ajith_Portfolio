import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { bus, setHeroVisible, pipState } from '../pip/bus.js';
import { sfx, speak } from '../pip/sound.js';

/*
  Pal — a small, slightly clumsy robot built entirely in code (square body, two legs).

  Personality:
  • head + eyes follow the cursor on a springy (wobbly) neck; antennae jiggle behind
  • hover over Pal → happy eyes and blush
  • click Pal → hop, wave and say something
  • shake the mouse fast → dizzy spiral eyes
  • leave the mouse still → gets sleepy, then dozes off; moving again startles him awake
  • every so often he trips, wobbles on his feet and catches himself ("whoops!")
  • when you leave the mouse alone he waddles around the stage like a duckling and plays
    (hops, spins, dances, waves, looks around); click him and he follows your cursor
*/

const LINES = [
  "Hi! I'm Pal 👋",
  'Ajith built me with Three.js',
  'Psst… his projects are below ↓',
  'Hehe, that tickles!',
  'I run on RAG and good vibes',
  'Scroll down, there’s more!',
];

function createPip(canvas, bubble) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 3.2, 12);
  camera.lookAt(0, -0.25, 0); // look down a little so the stage floor reads as a floor

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1c1c26, 0.55));
  const key = new THREE.DirectionalLight(0xfff4ea, 2.3); key.position.set(-4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9aa4ff, 2.4); rim.position.set(5, 3, -4); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xff9f86, 1.1); rim2.position.set(-5, 0, -3); scene.add(rim2);

  /* ---------- materials ---------- */
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xfafaf7, roughness: 0.42, metalness: 0.0, clearcoat: 0.55, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color(0xffe6d8) });
  const accent = new THREE.MeshPhysicalMaterial({ color: 0xff3b2f, roughness: 0.35, clearcoat: 0.6 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x2b2c33, roughness: 0.4, metalness: 0.7 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x050507, roughness: 0.12, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 0.6, iridescenceIOR: 1.8, envMapIntensity: 0.8 });
  const glowCyan = new THREE.MeshBasicMaterial({ color: 0x8ff6ff, toneMapped: false });
  const glowPeach = new THREE.MeshBasicMaterial({ color: 0xff5a4e, toneMapped: false });
  const RB = (w, h, d, r, s = 6) => new RoundedBoxGeometry(w, h, d, s, r);

  /* ---------- build Pal ---------- */
  const pip = new THREE.Group(); scene.add(pip);          // placement
  const hover = new THREE.Group(); pip.add(hover);        // float / hop / stumble
  const bodyG = new THREE.Group(); hover.add(bodyG);

  // rounded-square body
  const body = new THREE.Mesh(RB(1.7, 1.5, 1.25, 0.4), shell); bodyG.add(body);
  const belt = new THREE.Mesh(RB(1.74, 0.1, 1.29, 0.05, 4), accent); belt.position.y = -0.3; bodyG.add(belt);
  const belly = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), glass); belly.position.set(0, 0.12, 0.63); bodyG.add(belly);
  const bellyLight = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 40), glowPeach); bellyLight.position.set(0, 0.12, 0.635); bodyG.add(bellyLight);
  for (const x of [-0.45, 0.45]) { const bolt = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), graphite); bolt.position.set(x, 0.42, 0.631); bodyG.add(bolt); }

  // two short legs with chunky feet
  const legs = [], feet = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.42, -0.75, 0); bodyG.add(hip);
    hip.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), graphite));
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.3, 6, 14), shell); shin.position.y = -0.3; hip.add(shin);
    const ankle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), graphite); ankle.position.y = -0.55; hip.add(ankle);
    const foot = new THREE.Mesh(RB(0.44, 0.2, 0.62, 0.09, 4), accent); foot.position.set(0, -0.7, 0.08); hip.add(foot);
    legs.push(hip); feet.push(foot);
  }
  const FEET = -1.55; // ground level in Pal's local space

  // stubby arms with mitten hands
  function arm(side) {
    const pivot = new THREE.Group(); pivot.position.set(side * 0.9, 0.3, 0); bodyG.add(pivot);
    pivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), graphite));
    const up = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 14), shell); up.position.y = -0.24; pivot.add(up);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), accent); hand.position.y = -0.5; hand.scale.set(1, 0.9, 0.85); pivot.add(hand);
    pivot.rotation.z = side * 0.35;
    return pivot;
  }
  const armL = arm(-1), armR = arm(1);

  // neck + head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 24), graphite);
  neck.position.y = 0.82; bodyG.add(neck);
  const headPivot = new THREE.Group(); headPivot.position.y = 0.9; bodyG.add(headPivot);
  const head = new THREE.Group(); head.position.y = 0.7; headPivot.add(head);
  head.add(new THREE.Mesh(RB(1.95, 1.42, 1.3, 0.5), shell));
  const face = new THREE.Mesh(RB(1.6, 1.04, 0.12, 0.34), glass); face.position.z = 0.6; head.add(face);
  // little ear discs
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 32), accent);
    ear.rotation.z = Math.PI / 2; ear.position.x = s * 0.98; head.add(ear);
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.13, 24), graphite);
    dot.rotation.z = Math.PI / 2; dot.position.x = s * 1.02; head.add(dot);
  }
  // two bendy antennae (two segments each, spring-driven)
  function antenna(x, lean) {
    const base = new THREE.Group(); base.position.set(x, 0.7, -0.05); base.rotation.z = lean; head.add(base);
    const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.3, 10), graphite); seg1.position.y = 0.15; base.add(seg1);
    const joint = new THREE.Group(); joint.position.y = 0.3; base.add(joint);
    const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.26, 10), graphite); seg2.position.y = 0.13; joint.add(seg2);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), glowPeach); tip.position.y = 0.3; joint.add(tip);
    return { base, joint, tip, a: 0, v: 0, b: 0, bv: 0, lean };
  }
  const antennae = [antenna(-0.42, 0.22), antenna(0.42, -0.22)];

  // night mode (visitor's local time, or ?night=1): a sleepy cap and more yawning
  const hour = new Date().getHours();
  const night = hour >= 21 || hour < 6 || /[?&]night=1/.test(location.search);
  let capRef = null, partyRef = null;
  if (night) {
    const cap = new THREE.Group(); capRef = cap; cap.position.set(0.12, 0.8, 0); cap.rotation.z = -0.3; head.add(cap);
    const capMat = new THREE.MeshPhysicalMaterial({ color: 0x2b3a8f, roughness: 0.6, sheen: 1, sheenColor: new THREE.Color(0x8fa3ff) });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.15, 32, 1, true), capMat); cone.position.y = 0.55; cap.add(cone);
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.12, 12, 40), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
    brim.rotation.x = Math.PI / 2; cap.add(brim);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
    pom.position.set(0.02, 1.14, 0); cap.add(pom);
    for (const an of antennae) an.base.visible = false; // antennae tucked under the cap
  }
  const today = new Date(), month = today.getMonth(), day = today.getDate();
  const party = (month === 11 && day === 31) || (month === 0 && day === 1) || /[?&]party=1/.test(location.search);
  const snowy = (month === 11 || /[?&]snow=1/.test(location.search)) && !/[?&]snow=0/.test(location.search);
  if (party && !night) {
    const hat = new THREE.Group(); partyRef = hat; hat.position.set(-0.2, 0.74, 0.05); hat.rotation.z = 0.32; head.add(hat);
    const stripes = document.createElement('canvas'); stripes.width = 64; stripes.height = 64;
    const sg = stripes.getContext('2d'); for (let i = 0; i < 8; i++) { sg.fillStyle = i % 2 ? '#ffffff' : '#ff3b2f'; sg.fillRect(i * 8, 0, 8, 64); }
    const st = new THREE.CanvasTexture(stripes); st.colorSpace = THREE.SRGBColorSpace; st.wrapS = THREE.RepeatWrapping; st.repeat.set(3, 1);
    const pc = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.8, 32, 1, true), new THREE.MeshStandardMaterial({ map: st, roughness: 0.6, side: THREE.DoubleSide }));
    pc.position.y = 0.4; hat.add(pc);
    const pb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffd23f })); pb.position.y = 0.82; hat.add(pb);
    antennae[0].base.visible = false;
  }

  // expressive eyes: drawn every frame onto a canvas texture
  const eyeCanvas = document.createElement('canvas'); eyeCanvas.width = 512; eyeCanvas.height = 330;
  const ctx = eyeCanvas.getContext('2d');
  const eyeTex = new THREE.CanvasTexture(eyeCanvas); eyeTex.colorSpace = THREE.SRGBColorSpace;
  const eyes = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.94), new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true, toneMapped: false }));
  eyes.position.z = 0.67; head.add(eyes);

  // floor shadow
  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.65)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = FEET - 0.01; pip.add(shadow);

  /* ---------- wardrobe: hard hat, headphones, bow tie (all original bits) ---------- */
  const outfits = {};
  {
    const yellow = new THREE.MeshStandardMaterial({ color: 0xffb300, roughness: 0.45, metalness: 0.05 });
    const hh = new THREE.Group(); hh.position.y = 0.55; head.add(hh);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.78, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), yellow); dome.scale.set(1.12, 0.6, 0.98); hh.add(dome);
    const brimH = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.12, 0.06, 40), yellow); brimH.scale.set(1.08, 1, 0.92); hh.add(brimH);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 1.45), yellow); ridge.position.y = 0.46; hh.add(ridge);
    outfits.hardhat = hh;

    const hp = new THREE.Group(); head.add(hp);
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.07, 12, 48, Math.PI), graphite); band.position.y = 0.05; hp.add(band);
    for (const sx of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 32), accent); cup.rotation.z = Math.PI / 2; cup.position.set(sx * 1.02, 0.05, 0); hp.add(cup);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 32), graphite); pad.rotation.z = Math.PI / 2; pad.position.set(sx * 1.15, 0.05, 0); hp.add(pad);
    }
    outfits.headphones = hp;

    const bt = new THREE.Group(); bt.position.set(0, 0.66, 0.56); bodyG.add(bt);
    for (const sx of [-1, 1]) { const wing = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), accent); wing.rotation.z = sx * Math.PI / 2; wing.position.x = sx * 0.15; wing.scale.z = 0.4; bt.add(wing); }
    bt.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), accent));
    outfits.bowtie = bt;
  }
  function wear(name) {
    for (const [k, g] of Object.entries(outfits)) g.visible = k === name;
    const hatOn = name === 'hardhat' || name === 'headphones';
    if (capRef) capRef.visible = !hatOn;
    if (partyRef) partyRef.visible = !hatOn;
    const capOn = !!capRef && !hatOn, partyOn = !!partyRef && !hatOn;
    antennae[0].base.visible = !(name === 'hardhat' || capOn || partyOn);
    antennae[1].base.visible = !(name === 'hardhat' || capOn);
  }
  wear(pipState.outfit || 'none');

  /* ---------- the stage: a spotlit patch of graph paper with a dashed red edge ---------- */
  const stageTex = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
    const W = c.width, H = c.height;
    g.save(); g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 8, H / 2 - 8, 0, 0, Math.PI * 2); g.clip();
    const r = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2);
    r.addColorStop(0, 'rgba(14,14,14,0.16)'); r.addColorStop(0.7, 'rgba(14,14,14,0.08)'); r.addColorStop(1, 'rgba(14,14,14,0.02)');
    g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(14,14,14,0.16)'; g.lineWidth = 2;
    for (let x = 0; x <= W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.restore();
    g.setLineDash([26, 18]); g.lineWidth = 7; g.strokeStyle = '#ff3b2f';
    g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 10, H / 2 - 10, 0, 0, Math.PI * 2); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  // doodles drawn by visitors live on their own layer, clipped to the stage ellipse
  const stageCanvas = stageTex.image, stageCtx = stageCanvas.getContext('2d');
  const stageBase = document.createElement('canvas'); stageBase.width = stageCanvas.width; stageBase.height = stageCanvas.height;
  function paintStageBase(dark) {
    const g = stageBase.getContext('2d'), W = stageBase.width, H = stageBase.height, ink = dark ? '255,255,255' : '14,14,14';
    g.clearRect(0, 0, W, H);
    g.save(); g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 8, H / 2 - 8, 0, 0, Math.PI * 2); g.clip();
    const r = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2);
    r.addColorStop(0, `rgba(${ink},${dark ? 0.14 : 0.16})`); r.addColorStop(0.7, `rgba(${ink},0.07)`); r.addColorStop(1, `rgba(${ink},0.02)`);
    g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.strokeStyle = `rgba(${ink},${dark ? 0.14 : 0.16})`; g.lineWidth = 2;
    for (let x = 0; x <= W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.restore();
    g.setLineDash([26, 18]); g.lineWidth = 7; g.strokeStyle = '#ff3b2f';
    g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 10, H / 2 - 10, 0, 0, Math.PI * 2); g.stroke();
  }
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  paintStageBase(isDark());
  const doodle = document.createElement('canvas'); doodle.width = stageCanvas.width; doodle.height = stageCanvas.height;
  const dctx = doodle.getContext('2d');
  dctx.lineCap = 'round'; dctx.lineJoin = 'round'; dctx.strokeStyle = isDark() ? '#f1efe8' : '#0e0e0e'; dctx.lineWidth = 9;
  const doodlePoints = [];
  function repaintStage() {
    stageCtx.clearRect(0, 0, stageCanvas.width, stageCanvas.height);
    stageCtx.drawImage(stageBase, 0, 0);
    stageCtx.save(); stageCtx.beginPath();
    stageCtx.ellipse(stageCanvas.width / 2, stageCanvas.height / 2, stageCanvas.width / 2 - 14, stageCanvas.height / 2 - 14, 0, 0, Math.PI * 2);
    stageCtx.clip(); stageCtx.drawImage(doodle, 0, 0); stageCtx.restore();
    stageTex.needsUpdate = true;
  }
  const stage = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: stageTex, transparent: true, depthWrite: false }));
  stage.rotation.x = -Math.PI / 2; stage.renderOrder = -2; scene.add(stage);
  // soft spotlight cone above the stage
  const beamTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    const lg = g.createLinearGradient(0, 0, 0, 512); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,0.55)');
    g.fillStyle = lg; g.beginPath(); g.moveTo(108, 0); g.lineTo(148, 0); g.lineTo(256, 512); g.lineTo(0, 512); g.closePath(); g.fill();
    return new THREE.CanvasTexture(c);
  })();

  // fading duck footprints
  const printShape = new THREE.Shape();
  printShape.moveTo(0, -0.07);
  printShape.quadraticCurveTo(0.09, 0.0, 0.08, 0.09); printShape.quadraticCurveTo(0.05, 0.05, 0.03, 0.1);
  printShape.quadraticCurveTo(0, 0.05, -0.03, 0.1); printShape.quadraticCurveTo(-0.05, 0.05, -0.08, 0.09);
  printShape.quadraticCurveTo(-0.09, 0.0, 0, -0.07);
  const printGeo = new THREE.ShapeGeometry(printShape);
  const prints = Array.from({ length: 28 }, () => {
    const m = new THREE.Mesh(printGeo, new THREE.MeshBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = -1; m.visible = false; scene.add(m); return { m, age: 99 };
  });
  let printIdx = 0;
  const footWorld = new THREE.Vector3();
  function stampFoot(i) {
    feet[i].getWorldPosition(footWorld);
    const pr = prints[printIdx++ % prints.length];
    pr.m.position.set(footWorld.x, floorY + 0.004, footWorld.z + 0.05);
    pr.m.rotation.z = -(pip.rotation.y); pr.m.scale.setScalar(pip.scale.x * 2.3);
    pr.m.visible = true; pr.age = 0; pr.m.material.opacity = 0.85;
  }

  // a little ball to play with
  const ball = new THREE.Group(); scene.add(ball);
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshPhysicalMaterial({ color: 0xff3b2f, roughness: 0.35, clearcoat: 0.8 }));
  ball.add(ballMesh);
  const ballStripe = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.16, 10, 40), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
  ballMesh.add(ballStripe);
  const ballShadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  ballShadow.rotation.x = -Math.PI / 2; scene.add(ballShadow);
  const ballState = { x: 0.9, z: 0.35, vx: 0, vz: 0, r: 0.15, y: 0, vy: 0 };

  // December snow, falling over the stage
  let snow = null;
  if (snowy) {
    const N = 180, pos = new Float32Array(N * 3), spd = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 7; pos[i * 3 + 1] = Math.random() * 6 - 2; pos[i * 3 + 2] = (Math.random() - 0.5) * 3; spd[i] = 0.3 + Math.random() * 0.5; }
    const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const flake = document.createElement('canvas'); flake.width = flake.height = 32; const fg = flake.getContext('2d');
    const fr = fg.createRadialGradient(16, 16, 0, 16, 16, 16); fr.addColorStop(0, 'rgba(95,120,160,0.9)'); fr.addColorStop(0.5, 'rgba(95,120,160,0.45)'); fr.addColorStop(1, 'rgba(95,120,160,0)'); fg.fillStyle = fr; fg.fillRect(0, 0, 32, 32);
    snow = new THREE.Points(sgeo, new THREE.PointsMaterial({ size: 0.16, map: new THREE.CanvasTexture(flake), transparent: true, depthWrite: false }));
    snow.userData.spd = spd; scene.add(snow);
  }

  // sparkles visitors drop on the stage — Pal runs over to collect them
  const sparkShape = new THREE.Shape();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 0.045 : 0.12; i ? sparkShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sparkShape.moveTo(r, 0); }
  const sparkGeo = new THREE.ExtrudeGeometry(sparkShape, { depth: 0.03, bevelEnabled: false });
  const sparkles = [];
  function dropSparkle(x, z) {
    const m = new THREE.Mesh(sparkGeo, new THREE.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0xff3b2f, emissiveIntensity: 0.4, metalness: 0.3, roughness: 0.3 }));
    m.scale.setScalar(1.4); scene.add(m); sparkles.push({ m, x, z, t: 0 });
  }
  let floorY = -1.5;

  /* ---------- eye drawing ---------- */
  const CY = '#f4fbff';
  function drawFace(st, t) {
    const W = eyeCanvas.width, H = eyeCanvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.shadowColor = CY; ctx.shadowBlur = 28; ctx.fillStyle = CY; ctx.strokeStyle = CY;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ox = st.lookX * 46, oy = -st.lookY * 30;
    const cx = W / 2 + ox, cy = H / 2 - 18 + oy, gap = 104;
    const mood = st.mood;

    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, Math.min(r, h / 2, w / 2)); ctx.fill(); };

    if (mood === 'love') {
      ctx.save(); ctx.fillStyle = '#ff6b8a'; ctx.shadowColor = '#ff6b8a';
      for (const s of [-1, 1]) {
        const hx = cx + s * gap, hy = cy - 4, k = 1 + Math.sin(t * 8) * 0.08;
        ctx.beginPath(); ctx.moveTo(hx, hy + 30 * k);
        ctx.bezierCurveTo(hx - 52 * k, hy - 4 * k, hx - 26 * k, hy - 44 * k, hx, hy - 18 * k);
        ctx.bezierCurveTo(hx + 26 * k, hy - 44 * k, hx + 52 * k, hy - 4 * k, hx, hy + 30 * k); ctx.fill();
      }
      ctx.restore();
    } else if (mood === 'angry') {
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(cx + s * gap - 40, cy - 6 + (s < 0 ? -18 : 18) * 0.0); ctx.lineTo(cx + s * gap + 40, cy - 6);
        ctx.lineTo(cx + s * gap + 34 * s, cy + 40); ctx.lineTo(cx + s * gap - 34 * s, cy + 40); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx + s * gap - 44 * s, cy - 64); ctx.lineTo(cx + s * gap + 30 * s, cy - 30); ctx.stroke(); ctx.restore();
      }
    } else if (mood === 'happy') {
      ctx.lineWidth = 20;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * gap, cy + 18, 40, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
    } else if (mood === 'dizzy') {
      ctx.lineWidth = 9;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 5; a += 0.15) {
          const r = 3 + a * 3.3, ang = a + t * 7 * s;
          const x = cx + s * gap + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
          a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (mood === 'surprised') {
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.arc(cx + s * gap, cy, 50, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.shadowBlur = 0; ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx + s * gap + 16, cy - 18, 13, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    } else if (mood === 'sleepy') {
      const lid = st.sleepDepth; // 0 = drowsy, 1 = asleep
      for (const s of [-1, 1]) rr(cx + s * gap, cy + 20, 74, Math.max(12, 46 * (1 - lid)), 12);
      ctx.save(); ctx.shadowBlur = 10; ctx.font = '600 34px "JetBrains Mono", monospace'; ctx.globalAlpha = lid;
      const z = (t * 0.6) % 1;
      ctx.fillText('z', W - 120 + z * 30, 90 - z * 50);
      ctx.globalAlpha = lid * (1 - z); ctx.font = '600 24px "JetBrains Mono", monospace';
      ctx.fillText('z', W - 80 + z * 20, 60 - z * 40);
      ctx.restore();
    } else {
      const h = 112 * (1 - st.blink * 0.92);
      for (const s of [-1, 1]) {
        rr(cx + s * gap, cy, 74, h, 34);
        if (st.blink < 0.4) { // tiny highlight
          ctx.save(); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.beginPath(); ctx.arc(cx + s * gap + 14, cy - h * 0.22, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      }
    }

    // mouth
    ctx.lineWidth = 9;
    const my = cy + 92;
    ctx.beginPath();
    if (mood === 'happy' || mood === 'love') { ctx.arc(cx, my - 22, 34, 0.15 * Math.PI, 0.85 * Math.PI); }
    else if (mood === 'angry') { ctx.arc(cx, my + 14, 26, 1.2 * Math.PI, 1.8 * Math.PI); }
    else if (mood === 'surprised') { ctx.ellipse(cx, my, 13, 17, 0, 0, Math.PI * 2); }
    else if (mood === 'dizzy') { ctx.moveTo(cx - 30, my); for (let i = 0; i <= 6; i++) ctx.lineTo(cx - 30 + i * 10, my + (i % 2 ? -7 : 7)); }
    else if (mood === 'sleepy') { ctx.ellipse(cx, my, 9 + st.sleepDepth * 4, 6 + Math.sin(t * 2) * 2, 0, 0, Math.PI * 2); }
    else { ctx.arc(cx, my - 16, 20, 0.2 * Math.PI, 0.8 * Math.PI); }
    ctx.stroke();

    // blush
    if (mood === 'happy' || st.blush > 0.01) {
      ctx.save(); ctx.shadowBlur = 20; ctx.shadowColor = '#ff8f9a'; ctx.globalAlpha = 0.75 * Math.max(st.blush, mood === 'happy' ? 1 : 0);
      ctx.fillStyle = '#ff8f9a';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * (gap + 34), cy + 56, 30, 13, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
    eyeTex.needsUpdate = true;
  }

  /* ---------- layout ---------- */
  let isMobile = false, baseY = -0.35, halfW = 3, roam = 1.2;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    isMobile = w < 980;
    const s = isMobile ? 0.66 : 0.74;
    pip.scale.setScalar(s);
    baseY = isMobile ? -0.35 : -0.55;
    pip.position.y = baseY;
    halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    roam = Math.max(0.3, Math.min(0.95, halfW * 0.5 - 0.95 * s));
    pip.position.x = THREE.MathUtils.clamp(pip.position.x, -roam, roam);
    floorY = baseY + FEET * s;
    stage.position.set(0, floorY - 0.005, -0.15); stage.scale.set(2 * (roam + 1.35), 3.2, 1);
    ballState.r = 0.2 * s; ball.scale.setScalar(ballState.r);
    ballState.x = THREE.MathUtils.clamp(ballState.x, -roam - 0.6, roam + 0.6);
  }
  addEventListener('resize', resize);
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  /* ---------- input ---------- */
  const pointer = new THREE.Vector2(0, 0), lastP = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  let lastMove = performance.now() - 2500, hasPointer = false, shake = 0, hovering = false;
  const now = () => performance.now() / 1000;

  function hitTest() {
    ray.setFromCamera(pointer, camera);
    return ray.intersectObject(hover, true).length > 0;
  }
  const toPointer = (e) => { const r = canvas.getBoundingClientRect(); pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const onMove = (e) => {
    toPointer(e);
    if (hasPointer) shake += Math.min(pointer.distanceTo(lastP), 1.2);
    lastP.copy(pointer); hasPointer = true;
    if (state.mood === 'sleepy' && state.sleepDepth > 0.5) startle();
    lastMove = performance.now();
    const h = hitTest();
    if (h !== hovering) { hovering = h; document.documentElement.style.cursor = h ? 'pointer' : ''; }
  };
  const onTilt = (e) => {
    if (e.gamma == null || e.beta == null || hasPointer) return;
    pointer.set(THREE.MathUtils.clamp(e.gamma / 30, -1, 1), THREE.MathUtils.clamp(-(e.beta - 45) / 30, -1, 1));
    lastMove = performance.now();
  };
  const onClick = (e) => {
    if (drawMode) return;
    toPointer(e);
    if (game.on && ballState.y > 0.05) {
      ray.setFromCamera(pointer, camera);
      if (ray.intersectObject(ballMesh, false).length) { catchBall(); return; }
    }
    ray.setFromCamera(pointer, camera);
    if (ray.intersectObject(ballMesh, false).length && !(e.target.closest && e.target.closest('a,button'))) {
      const a = Math.random() * Math.PI * 2; ballState.vx = Math.cos(a) * 2.4; ballState.vz = Math.sin(a) * 1.2;
      say('Hey, my ball! 🏃', 1.6); Object.assign(brain, { type: 'chase', until: now() + 6 }); followUntil = 0; lastMove -= 3000;
      return;
    }
    if (!hitTest()) return;
    if (e.target.closest && e.target.closest('a,button')) return;
    poke();
  };
  addEventListener('pointermove', onMove);
  addEventListener('deviceorientation', onTilt);
  addEventListener('click', onClick);

  /* ---------- state + behaviours ---------- */
  const state = {
    mood: 'neutral', moodUntil: 0, blink: 0, blinkT: -1, nextBlink: 2,
    lookX: 0, lookY: 0, blush: 0, sleepDepth: 0,
    yaw: 0, yawV: 0, pitch: 0, pitchV: 0, roll: 0, rollV: 0,
    hopY: 0, hopV: 0, squash: 0, wave: 0,
    tilt: 0, tiltV: 0, nextStumble: 9,
    // walking
    heading: 0, headingV: 0, walkAmt: 0, phase: 0, spin: 0, dance: 0,
  };
  // what Pal is doing on his own: walk somewhere, pause, or play
  const brain = { type: 'pause', until: 0, tx: 0, tz: 0, play: '' };
  let followUntil = 0, lineIdx = 0, bubbleUntil = 0, nextYawn = now() + 8;
  const setMood = (m, dur) => { state.mood = m; state.moodUntil = now() + dur; };
  function say(text, dur = 2.4) { bubble.textContent = text; bubble.classList.add('show'); bubbleUntil = now() + dur; sfx.chirp(); speak(text); }
  function poke() {
    if (state.hopY < 0.05) state.hopV = 3.4;
    state.wave = 1.6; setMood('happy', 1.6); state.blush = 1;
    const T = now();
    if (T > followUntil) say('Lead the way, I’ll follow you!', 2.2); else say(LINES[lineIdx++ % LINES.length]);
    followUntil = T + 12;
  }
  // ---- commands from the page (dock, chat, tour, games)
  let drawMode = false, drawing = false, lastUV = null;
  const game = { on: false, until: 0, score: 0, best: 0, awaiting: false, kickAt: 0 };
  try { game.best = +localStorage.getItem('pip-best') || 0; } catch { /* ignore */ }
  const emit = (type, detail) => bus.dispatchEvent(new CustomEvent(type, { detail }));
  function kickUp() {
    const bs = ballState; bs.y = 0.01; bs.vy = 4.6 + Math.random() * 1.2;
    const a = (Math.random() - 0.5) * 1.6; bs.vx = Math.sin(a) * 1.6; bs.vz = 0.4 + Math.random() * 0.4;
    game.awaiting = true; state.hopV = 1.8; sfx.pop();
  }
  function catchBall() {
    game.score += 1; game.awaiting = false; sfx.win();
    ballState.y = 0; ballState.vy = 0; ballState.x = pip.position.x + 0.5 * pip.scale.x; ballState.z = pip.position.z + 0.25; ballState.vx = ballState.vz = 0;
    setMood('happy', 1); state.blush = 1; say(['Nice catch! 🙌', 'Got it!', 'You’re good!', 'Again!'][game.score % 4], 1.2);
    game.kickAt = now() + 0.9; emit('game', { ...game });
  }
  function startGame() {
    Object.assign(game, { on: true, until: now() + 30, score: 0, awaiting: false, kickAt: now() + 1.2 });
    followUntil = 0; say('Catch my ball before it lands! ⚽', 2.2); emit('game', { ...game });
  }
  function endGame() {
    game.on = false; game.awaiting = false;
    if (game.score > game.best) { game.best = game.score; try { localStorage.setItem('pip-best', String(game.best)); } catch { /* ignore */ } say(`New best: ${game.score}! 🏆`, 2.6); sfx.win(); }
    else say(`Game over! You caught ${game.score} ⚽`, 2.6);
    emit('game', { ...game });
  }
  const groundPt = new THREE.Vector3(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function onCmd(e) {
    const d = e.detail;
    if (d.type === 'mood') {
      state.sleepDepth = 0; setMood(d.mood, d.mood === 'sleepy' ? 0 : 2.6);
      if (d.mood === 'sleepy') state.sleepDepth = 0.6;
      if (d.mood === 'happy' || d.mood === 'love') { state.hopV = 2.4; state.blush = 1; }
      if (d.mood === 'angry') state.tiltV += 3;
    }
    if (d.type === 'game') d.on ? startGame() : endGame();
    if (d.type === 'outfit') { wear(d.name); state.hopV = 2.2; setMood('happy', 1.4); if (d.name !== 'none') say(d.name === 'hardhat' ? 'Safety first! 👷' : d.name === 'headphones' ? 'Vibing 🎧' : 'Looking sharp! 🎀', 1.6); }
    if (d.type === 'theme') { paintStageBase(d.dark); dctx.strokeStyle = d.dark ? '#f1efe8' : '#0e0e0e'; repaintStage(); }
    if (d.type === 'draw') { drawMode = d.on; canvas.style.touchAction = d.on ? 'none' : ''; canvas.style.cursor = d.on ? 'crosshair' : ''; if (d.on) say('Draw me a path! ✏️', 2); }
    if (d.type === 'clear-draw') { dctx.clearRect(0, 0, doodle.width, doodle.height); doodlePoints.length = 0; repaintStage(); }
    if (d.type === 'sparkle') {
      const r = canvas.getBoundingClientRect();
      pointer.set(((d.x - r.left) / r.width) * 2 - 1, -((d.y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(pointer, camera); groundPlane.constant = -floorY;
      if (ray.ray.intersectPlane(groundPlane, groundPt)) {
        const x = THREE.MathUtils.clamp(groundPt.x, -roam - 0.5, roam + 0.5), z = THREE.MathUtils.clamp(groundPt.z, -1, 0.8);
        dropSparkle(x, z); sfx.sparkle(); say('Ooh, shiny! ✨', 1.4); lastMove -= 3000; followUntil = 0;
      }
    }
  }
  function onSay(e) { if (pipState.heroVisible) { say(e.detail.text, Math.min(5, 1.2 + e.detail.text.length * 0.05)); if (e.detail.mood) setMood(e.detail.mood, 2.4); } }
  bus.addEventListener('cmd', onCmd);
  bus.addEventListener('say', onSay);

  // doodling on the stage
  const stageUV = (e) => {
    toPointer(e); ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObject(stage, false)[0]; return hit ? hit.uv : null;
  };
  const toWorld = (uv) => ({ x: (uv.x - 0.5) * stage.scale.x, z: stage.position.z - (uv.y - 0.5) * stage.scale.y });
  const onDown = (e) => { if (!drawMode) return; drawing = true; lastUV = stageUV(e); canvas.setPointerCapture?.(e.pointerId); };
  const onDrawMove = (e) => {
    if (!drawMode || !drawing) return;
    const uv = stageUV(e); if (!uv) return;
    if (lastUV) {
      dctx.beginPath(); dctx.moveTo(lastUV.x * doodle.width, (1 - lastUV.y) * doodle.height);
      dctx.lineTo(uv.x * doodle.width, (1 - uv.y) * doodle.height); dctx.stroke(); repaintStage();
      if (Math.random() < 0.15) { doodlePoints.push(toWorld(uv)); if (doodlePoints.length > 40) doodlePoints.shift(); }
    }
    lastUV = uv;
  };
  const onUp = () => { drawing = false; lastUV = null; };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onDrawMove);
  addEventListener('pointerup', onUp);

  function startle() { setMood('surprised', 0.9); state.sleepDepth = 0; state.hopV = 2.2; say('Huh?! I’m awake!', 1.6); }

  const PLAYS = ['hop', 'spin', 'dance', 'wave', 'look', 'chase', 'chase'];
  const HUMS = ['La la la ♪', '*waddle waddle*', 'Exploring…', 'Anyone there?', 'Wheee!', 'Is that a bug in the code?'];
  function nextBehaviour(T) {
    if (brain.type === 'walk' || Math.random() < 0.45) {
      // stop and play (or just rest) after a walk
      if (Math.random() < 0.6) {
        const play = PLAYS[Math.floor(Math.random() * PLAYS.length)];
        if (play === 'chase') { Object.assign(brain, { type: 'chase', until: T + 7 }); return; }
        Object.assign(brain, { type: 'play', play, until: T + (play === 'dance' ? 2.4 : play === 'look' ? 2.2 : 1.3) });
        if (play === 'hop') state.hopV = 3.2;
        if (play === 'spin') state.spin = 0.0001;
        if (play === 'wave') { state.wave = 1.6; setMood('happy', 1.6); }
        if (play === 'dance') setMood('happy', 2.4);
        if (Math.random() < 0.3 && T > bubbleUntil + 4) say(HUMS[Math.floor(Math.random() * HUMS.length)], 1.8);
      } else {
        Object.assign(brain, { type: 'pause', until: T + 0.8 + Math.random() * 1.6 });
      }
    } else {
      // waddle to a new spot on the stage
      if (doodlePoints.length && Math.random() < 0.6) {
          // walk along a visitor's doodle
          const pt = doodlePoints[Math.floor(Math.random() * doodlePoints.length)];
          Object.assign(brain, { type: 'walk', tx: THREE.MathUtils.clamp(pt.x, -roam, roam), tz: THREE.MathUtils.clamp(pt.z, -0.9, 0.6), until: T + 8 });
        return;
      }
      let tx; do { tx = (Math.random() * 2 - 1) * roam; } while (Math.abs(tx - pip.position.x) < roam * 0.5);
      Object.assign(brain, { type: 'walk', tx, tz: -0.8 + Math.random() * 1.3, until: T + 8 });
    }
  }

  /* ---------- loop ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headWorld = new THREE.Vector3(), bubblePos = new THREE.Vector3();
  const clock = new THREE.Clock();
  let raf = 0, visible = true;
  let leftHero = false;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting; setHeroVisible(e.intersectionRatio > 0.3);
    // say goodbye when you scroll away, cheer when you come back
    if (e.intersectionRatio < 0.35 && !leftHero && window.scrollY > 50) { leftHero = true; state.wave = 1.6; say('Bye! Have fun down there 👋', 1.8); }
    else if (e.intersectionRatio > 0.7 && leftHero) { leftHero = false; state.hopV = 3.2; setMood('happy', 1.5); state.blush = 1; say('Yay, you’re back! 🎉', 2); }
  }, { threshold: [0, 0.35, 0.7, 1] });
  io.observe(canvas);
  const spring = (x, v, target, k, c, dt) => {
    if (!Number.isFinite(x) || !Number.isFinite(v)) { x = 0; v = 0; }
    const a = k * (target - x) - c * v; v += a * dt; return [x + v * dt, v];
  };
  const clamp = THREE.MathUtils.clamp;

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime, T = now();
    const idleFor = (performance.now() - lastMove) / 1000;

    // ---- moods
    shake *= Math.exp(-dt * 2.2);
    if (shake > 3.2 && state.mood !== 'dizzy') { setMood('dizzy', 2.2); say('Whoa… everything’s spinning', 2); shake = 0; }
    if (state.mood !== 'neutral' && state.mood !== 'sleepy' && T > state.moodUntil) state.mood = 'neutral';
    if (hovering && state.mood === 'neutral') state.mood = 'happy', state.moodUntil = T + 0.3;
    if (idleFor > (night ? 25 : 60) && state.mood === 'neutral' && brain.type !== 'walk' && brain.type !== 'chase') state.mood = 'sleepy';
    if (night && state.mood === 'neutral' && T > nextYawn) { nextYawn = T + 14 + Math.random() * 10; setMood('sleepy', 0); state.sleepDepth = 0.35; say('*yaaawn* 🥱', 1.6); setTimeout(() => { if (state.mood === 'sleepy' && state.sleepDepth < 0.5) state.mood = 'neutral'; }, 1600); }
    if (state.mood === 'sleepy') state.sleepDepth = Math.min(1, state.sleepDepth + dt * 0.25);
    state.blush = Math.max(0, state.blush - dt * 0.6);

    // ---- brain: follow (after a click) · watch (you're moving the mouse) · wander (you're away)
    let mode = T < followUntil && idleFor < 4 ? 'follow' : idleFor < 2.5 ? 'watch' : 'wander';
    if (sparkles.length) mode = 'fetch';
    if (game.on) mode = 'game';
    if (state.mood === 'sleepy' || state.mood === 'dizzy' || reduce) mode = 'watch';
    let tx = pip.position.x, tz = pip.position.z, wantWalk = false, speed = 0.8;
    if (mode === 'fetch') {
      const sp = sparkles[0]; tx = sp.x; tz = sp.z + 0.05; wantWalk = true; speed = 1.6;
      if (Math.hypot(tx - pip.position.x, tz - pip.position.z) < 0.15) {
        scene.remove(sp.m); sparkles.shift(); state.hopV = 2.8; setMood('love', 1.4); sfx.sparkle();
        say(sparkles.length ? 'Mine! More! ✨' : ['Mine! ✨', 'Yum, shiny!', 'Thank you! 💖'][Math.floor(Math.random() * 3)], 1.4);
      }
    } else if (mode === 'game') {
      // stand under the ball while it flies; kick it up again after a catch or a miss
      tx = THREE.MathUtils.clamp(ballState.x - 0.45 * pip.scale.x, -roam, roam); tz = 0.2; speed = 1.4;
      wantWalk = Math.abs(tx - pip.position.x) > 0.25 && ballState.y < 0.05;
      if (!game.awaiting && T > game.kickAt) kickUp();
      if (T > game.until) endGame();
    } else if (mode === 'follow') {
      tx = clamp(pointer.x * halfW * 0.9, -roam, roam); tz = 0.25; speed = 1.5;
      wantWalk = Math.hypot(tx - pip.position.x, tz - pip.position.z) > 0.2;
    } else if (mode === 'wander') {
      if (T > brain.until) nextBehaviour(T);
      if (brain.type === 'walk') { tx = brain.tx; tz = brain.tz; wantWalk = true; }
      if (brain.type === 'chase') {
        // stand behind the ball (on the far side from the stage centre), then kick it
        let kx = -ballState.x, kz = 0.1 - ballState.z; const kl = Math.hypot(kx, kz) || 1; kx /= kl; kz /= kl;
        tx = ballState.x - kx * 0.42 * pip.scale.x; tz = ballState.z - kz * 0.42 * pip.scale.x; wantWalk = true;
        if (Math.hypot(tx - pip.position.x, tz - pip.position.z) < 0.12) {
          ballState.vx = kx * (2.2 + Math.random()) + (Math.random() - 0.5); ballState.vz = kz * 1.4;
          state.hopV = 1.6; setMood('happy', 1.4);
          if (Math.random() < 0.5) say(['Goal! ⚽', 'Kick!', 'Wheee!', 'Fetch!'][Math.floor(Math.random() * 4)], 1.4);
          Object.assign(brain, { type: 'pause', until: T + 0.9 + Math.random() });
        }
      }
    } else {
      tz = Math.min(pip.position.z, 0.3);
    }
    const ddx = tx - pip.position.x, ddz = tz - pip.position.z, dist = Math.hypot(ddx, ddz);
    if (mode === 'wander' && brain.type === 'walk' && dist < 0.06) { brain.until = 0; wantWalk = false; }
    if (mode === 'wander' && brain.type === 'chase') speed = 1.25;
    state.walkAmt += ((wantWalk && dist > 0.04 ? 1 : 0) - state.walkAmt) * (1 - Math.exp(-dt * 6));
    if (state.walkAmt > 0.02 && dist > 0.01) {
      const step = Math.min(dist, speed * state.walkAmt * dt);
      pip.position.x += (ddx / dist) * step; pip.position.z += (ddz / dist) * step;
    }
    const walking = state.walkAmt > 0.15;
    // turn toward where he's walking (never fully away from you), face you when standing
    const tHeading = walking && dist > 0.05 ? clamp(Math.atan2(ddx, Math.max(ddz, -0.4)), -1.15, 1.15) : 0;
    [state.heading, state.headingV] = spring(state.heading, state.headingV, tHeading, 18, 7, dt);
    if (state.spin > 0) { state.spin += dt * 7; if (state.spin >= Math.PI * 2) state.spin = 0; }
    pip.rotation.y = state.heading + state.spin;
    pip.position.y = baseY;

    // ---- where to look
    head.getWorldPosition(headWorld); headWorld.project(camera);
    let dx = pointer.x - headWorld.x, dy = pointer.y - headWorld.y;
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) { dx = 0; dy = 0; }
    if (mode === 'wander') {
      if (walking) { dx = Math.sin(t * 1.3) * 0.25 + state.heading * 0.4; dy = Math.sin(t * 2.1) * 0.08; }
      else if (brain.type === 'play' && brain.play === 'look') { dx = Math.sin(t * 2.4) * 1.1; dy = 0.25 + Math.sin(t * 1.7) * 0.15; }
      else { dx = Math.sin(t * 0.45) * 0.5; dy = Math.sin(t * 0.7) * 0.15 + 0.05; }
    }
    if (state.mood === 'sleepy') { dx *= 0.2; dy = -0.6 * state.sleepDepth; }
    const tYaw = clamp(dx * 0.55 - state.heading * (mode === 'wander' ? 0.6 : 0.9), -1, 1);
    const tPitch = clamp(-dy * 0.45, -0.4, 0.5);

    // ---- blink
    state.nextBlink -= dt;
    if (state.nextBlink <= 0 && state.mood === 'neutral') { state.blinkT = 0; state.nextBlink = 2.2 + Math.random() * 3.5; if (Math.random() < 0.25) state.nextBlink = 0.25; }
    if (state.blinkT >= 0) { state.blinkT += dt; state.blink = Math.sin(Math.min(state.blinkT / 0.15, 1) * Math.PI); if (state.blinkT > 0.15) { state.blinkT = -1; state.blink = 0; } }

    // ---- waddle gait (duck-style: rock side to side, quick little steps, wings out)
    state.phase += dt * Math.PI * 2 * (mode === 'follow' ? 3.0 : 2.4) * state.walkAmt;
    const ph = state.phase, wa = state.walkAmt;
    const dancing = mode === 'wander' && brain.type === 'play' && brain.play === 'dance';
    state.dance += ((dancing ? 1 : 0) - state.dance) * (1 - Math.exp(-dt * 8));

    // ---- springy head (underdamped = a little wobble when he turns)
    const k = reduce ? 200 : 55, c = reduce ? 30 : 7.5;
    [state.yaw, state.yawV] = spring(state.yaw, state.yawV, tYaw, k, c, dt);
    [state.pitch, state.pitchV] = spring(state.pitch, state.pitchV, tPitch, k, c, dt);
    const tRoll = state.mood === 'dizzy' ? Math.sin(t * 6) * 0.22 : state.mood === 'sleepy' ? 0.25 * state.sleepDepth
      : -tYaw * 0.15 + (state.mood === 'happy' ? Math.sin(t * 5) * 0.08 : 0) + Math.sin(ph) * 0.08 * wa + Math.sin(t * 9) * 0.18 * state.dance;
    [state.roll, state.rollV] = spring(state.roll, state.rollV, tRoll, 40, 6, dt);
    headPivot.rotation.set(state.pitch, state.yaw * 0.8, state.roll);
    bodyG.rotation.y = state.yaw * 0.2 - 0.12 * (1 - wa);

    // eyes slide inside the screen a bit further than the head turns
    state.lookX += (clamp(dx * 0.6, -1, 1) - state.lookX) * (1 - Math.exp(-dt * 10));
    state.lookY += (clamp(dy * 0.6, -1, 1) - state.lookY) * (1 - Math.exp(-dt * 10));

    // ---- antennae lag behind head motion and bounce with each step
    for (const an of antennae) {
      const drive = -state.yawV * 0.06 - state.rollV * 0.05 + state.hopV * 0.02 + Math.cos(ph * 2) * 0.12 * wa - state.headingV * 0.05;
      [an.a, an.v] = spring(an.a, an.v, drive, 90, 5, dt);
      [an.b, an.bv] = spring(an.b, an.bv, an.a * 1.4, 120, 4, dt);
      an.base.rotation.z = an.lean + an.a; an.joint.rotation.z = an.b;
      an.base.rotation.x = -state.pitchV * 0.02;
    }

    // ---- hop, squash, clumsy stumble
    if (!reduce) {
      state.hopV -= 9.8 * dt; state.hopY += state.hopV * dt;
      if (state.hopY < 0) { if (state.hopV < -1.5) state.squash = 0.18; state.hopY = 0; state.hopV = 0; }
      state.squash *= Math.exp(-dt * 9);
      state.nextStumble -= dt;
      if (state.nextStumble <= 0 && state.mood === 'neutral' && (idleFor < 6 || walking)) {
        state.tiltV += (Math.random() < 0.5 ? -1 : 1) * 4; state.hopV = 1.2;
        if (Math.random() < 0.5) say('Whoops!', 1.2);
        state.nextStumble = 12 + Math.random() * 10;
      }
      [state.tilt, state.tiltV] = spring(state.tilt, state.tiltV, 0, 30, 3.5, dt);
    }
    const stepBob = Math.abs(Math.sin(ph)) * 0.07 * wa + Math.abs(Math.sin(t * 9)) * 0.06 * state.dance;
    const breathe = reduce ? 0 : Math.sin(t * 1.8) * 0.012 * (1 - wa);
    hover.position.y = state.hopY + stepBob;
    hover.rotation.z = state.tilt * 0.1 + Math.sin(ph) * 0.17 * wa + Math.sin(t * 9) * 0.16 * state.dance; // the waddle
    hover.rotation.x = 0.06 * wa;                                                                          // lean into the walk
    const sy = 1 - state.squash + breathe;
    bodyG.scale.set(1 + state.squash * 0.8, sy, 1 + state.squash * 0.8);
    bodyG.position.y = FEET * (1 - sy);
    const air = Math.min(state.hopY * 2, 1);
    legs[0].rotation.x = -air * 0.5 + Math.sin(ph) * 0.55 * wa + Math.sin(t * 0.9) * 0.03 * (1 - wa);
    legs[1].rotation.x = -air * 0.35 - Math.sin(ph) * 0.55 * wa - Math.sin(t * 0.9) * 0.03 * (1 - wa);
    if (Math.abs(state.tiltV) > 1.2) { legs[0].rotation.z = Math.sin(t * 18) * 0.15; legs[1].rotation.z = -Math.sin(t * 18) * 0.15; }
    else { legs[0].rotation.z = -0.08 * wa + Math.sin(t * 9) * 0.12 * state.dance; legs[1].rotation.z = 0.08 * wa - Math.sin(t * 9) * 0.12 * state.dance; } // duck-footed stance

    // arms: idle sway · wings-out flap while waddling · wave · flail · dance
    state.wave = Math.max(0, state.wave - dt);
    const flail = state.mood === 'dizzy' || Math.abs(state.tiltV) > 1.5;
    const wing = (0.55 + Math.sin(ph * 2) * 0.18) * wa;
    const danceArm = (1.6 + Math.sin(t * 9) * 0.5) * state.dance;
    armR.rotation.z = state.wave > 0 ? 2.3 + Math.sin(t * 16) * 0.35
      : 0.35 + Math.sin(t * 1.8 + 1) * 0.06 * (1 - wa) + wing + danceArm + (flail ? Math.sin(t * 14) * 0.4 + 0.5 : 0);
    armL.rotation.z = -0.35 - Math.sin(t * 1.8) * 0.06 * (1 - wa) - wing - (1.6 + Math.sin(t * 9 + Math.PI) * 0.5) * state.dance - (flail ? Math.sin(t * 13 + 1) * 0.4 + 0.5 : 0);
    armR.rotation.x = armL.rotation.x = Math.sin(t * 1.8) * 0.05 * (1 - wa) - 0.15 * wa;

    // footprints: stamp a foot each time a step lands
    const stepSign = Math.sin(ph) >= 0;
    if (wa > 0.4 && stepSign !== state.lastStep) { stampFoot(stepSign ? 1 : 0); sfx.step(); }
    state.lastStep = stepSign;
    for (const pr of prints) {
      if (!pr.m.visible) continue;
      pr.age += dt; pr.m.material.opacity = Math.max(0, 0.85 * (1 - pr.age / 3.6));
      if (pr.age > 3.6) pr.m.visible = false;
    }

    // ball: roll with friction, bounce off the stage edge, get nudged if Pal bumps it
    const bs = ballState, rx = roam + 0.7;
    const px = bs.x - pip.position.x, pz = bs.z - pip.position.z, pd = Math.hypot(px, pz), near = 0.55 * pip.scale.x;
    if (pd < near && pd > 0.001) { const push = (near - pd) * 6; bs.vx += (px / pd) * push; bs.vz += (pz / pd) * push * 0.6; }
    bs.x += bs.vx * dt; bs.z += bs.vz * dt;
    if (bs.y > 0 || bs.vy > 0) {
      bs.vy -= 9.8 * 0.75 * dt; bs.y += bs.vy * dt;
      if (bs.y <= 0) {
        bs.y = 0;
        if (game.on && game.awaiting) { game.awaiting = false; game.kickAt = T + 1.1; sfx.miss(); say(['Oops, missed!', 'So close!', 'Try again!'][Math.floor(Math.random() * 3)], 1.1); emit('game', { ...game }); }
        bs.vy = Math.abs(bs.vy) > 1.2 ? -bs.vy * 0.45 : 0; if (bs.vy) bs.y = 0.001;
      }
    }
    const fr = Math.exp(-dt * (bs.y > 0 ? 0.2 : 1.1)); bs.vx *= fr; bs.vz *= fr;
    if (bs.x > rx) { bs.x = rx; bs.vx = -Math.abs(bs.vx) * 0.6; } if (bs.x < -rx) { bs.x = -rx; bs.vx = Math.abs(bs.vx) * 0.6; }
    if (bs.z > 0.85) { bs.z = 0.85; bs.vz = -Math.abs(bs.vz) * 0.6; } if (bs.z < -1.0) { bs.z = -1.0; bs.vz = Math.abs(bs.vz) * 0.6; }
    ball.position.set(bs.x, floorY + bs.r + bs.y, bs.z);
    ballMesh.rotation.z -= (bs.vx * dt) / bs.r; ballMesh.rotation.x += (bs.vz * dt) / bs.r;
    ballShadow.position.set(bs.x, floorY + 0.003, bs.z); ballShadow.scale.setScalar(bs.r * 3.2 / (1 + bs.y * 0.6));
    for (const sp of sparkles) { sp.t += dt; sp.m.position.set(sp.x, floorY + 0.25 + Math.sin(sp.t * 4) * 0.06, sp.z); sp.m.rotation.y += dt * 3; }
    if (snow) {
      const a = snow.geometry.attributes.position, sp = snow.userData.spd;
      for (let i = 0; i < sp.length; i++) {
        let y = a.getY(i) - sp[i] * dt; let x = a.getX(i) + Math.sin(t + i) * 0.1 * dt;
        if (y < floorY) { y = 4; x = (Math.random() - 0.5) * 7; }
        a.setY(i, y); a.setX(i, x);
      }
      a.needsUpdate = true;
    }

    // glow details
    const pulse = 0.6 + Math.sin(t * 3) * 0.4;
    bellyLight.material.color.setHSL(0.01, 1, 0.55 + pulse * 0.12);
    const sh = 1 - (state.hopY + stepBob) * 0.35;
    shadow.scale.setScalar(sh); shadow.material.opacity = 0.9 * sh;

    drawFace(state, t);

    // speech bubble follows the head
    if (T > bubbleUntil) bubble.classList.remove('show');
    head.getWorldPosition(bubblePos); bubblePos.y += 1.15 * pip.scale.y; bubblePos.project(camera);
    const rect = canvas.getBoundingClientRect();
    bubble.style.transform = `translate(${(bubblePos.x * 0.5 + 0.5) * rect.width}px, ${(-bubblePos.y * 0.5 + 0.5) * rect.height}px) translate(-50%, -100%)`;

    renderer.render(scene, camera);
  }
  resize(); frame();
  let visits = 1;
  try { visits = (+localStorage.getItem('pip-visits') || 0) + 1; localStorage.setItem('pip-visits', String(visits)); } catch { /* ignore */ }
  const hello = visits > 1 ? (visits === 2 ? 'Welcome back! I missed you 🥹' : `Welcome back! Visit #${visits} 🎉`)
    : night ? 'Good evening! I’m Pal 🌙' : hour < 12 ? 'Good morning! I’m Pal 👋' : "Hi! I'm Pal 👋";
  setTimeout(() => { say(party && !night ? 'Happy New Year! 🎉' : hello, 2.8); if (visits > 1) { setMood('love', 2); state.hopV = 2.6; } }, 900);

  return () => {
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
    removeEventListener('resize', resize); removeEventListener('pointermove', onMove);
    removeEventListener('deviceorientation', onTilt); removeEventListener('click', onClick);
    bus.removeEventListener('cmd', onCmd); bus.removeEventListener('say', onSay); removeEventListener('pointerup', onUp);
    document.documentElement.style.cursor = '';
    scene.traverse((o) => { o.geometry?.dispose(); });
    eyeTex.dispose(); shadowTex.dispose(); stageTex.dispose(); beamTex.dispose(); pmrem.dispose(); renderer.dispose();
  };
}

export default function Robot() {
  const canvasRef = useRef(null);
  const bubbleRef = useRef(null);
  useEffect(() => createPip(canvasRef.current, bubbleRef.current), []);
  return (
    <div className="pip-stage">
      <canvas className="pip-canvas" ref={canvasRef} aria-label="Pal, a small robot that follows your cursor. Click him to say hi." />
      <div className="pip-bubble" ref={bubbleRef} role="status" aria-live="polite" />
    </div>
  );
}
