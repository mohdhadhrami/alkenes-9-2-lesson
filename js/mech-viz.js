/**
 * mech-viz.js
 * محاكاة Three.js — آلية إضافة HBr على الإيثيلين (انشطار غير متجانس)
 */
(function () {
  'use strict';

  const ID = 'mechVizContainer';

  const COL = {
    C:      0x4b5563,
    H:      0xd1d5db,
    Br:     0x7c2d12,
    C_cat:  0xf97316,
    Br_neg: 0xdc2626,
    sigma:  0x94a3b8,
    pi:     0x0d9488,
    e_pi:   0x2dd4bf,
    e_hbr:  0xf43f5e,
    new_b:  0x22c55e,
  };

  const SZ = { C: 0.25, H: 0.17, Br: 0.34, e: 0.09, bond: 0.055 };
  const ea = t => t < 0.5 ? 2*t*t : -1+(4-2*t)*t;

  /* ── helpers ─────────────────────────────────────────────── */

  function mkAtom(pos, r, col) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(r, 24, 16),
      new THREE.MeshPhongMaterial({ color: col, emissive: 0x111111, emissiveIntensity: 0.12 })
    );
    if (pos) m.position.copy(pos);
    return m;
  }

  function mkBond(a, b, col, r) {
    r = r || SZ.bond;
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, len, 10),
      new THREE.MeshPhongMaterial({ color: col })
    );
    m.position.addVectors(a, b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return m;
  }

  function mkSprite(text, cssColor, sizePx) {
    const fs = sizePx || 44;
    const cv  = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    ctx.font = `bold ${fs}px Cairo,sans-serif`;
    const tw = Math.ceil(ctx.measureText(text).width);
    cv.width  = tw + 14;
    cv.height = fs + 10;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.font = `bold ${fs}px Cairo,sans-serif`;
    ctx.fillStyle  = cssColor || '#fff';
    ctx.textAlign  = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cv.width / 2, cv.height / 2);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false
    }));
    sp.scale.set(cv.width / 80, cv.height / 80, 1);
    return sp;
  }

  /* ── phase descriptions ──────────────────────────────────── */
  const PHASE_DESC = [
    'الحالة الابتدائية: سحابة π الغنية بالإلكترونات تجذب الإلكتروفيل H⁺',
    'اقتراب H⁺ من سحابة π — الإلكتروفيل يستهدف الكثافة الإلكترونية العالية',
    'انشطار غير متجانس: إلكترونات π → H⁺ &nbsp;|&nbsp; إلكترونات H–Br → Br',
    'تكوّن الكاتيون الكربوني C⁺ ورابطة C–H الجديدة، وتحرّر Br⁻',
  ];

  /* ── main init ───────────────────────────────────────────── */
  function initViz(container) {
    const wrap = container.querySelector('.mech-viz-canvas');
    const descEl = container.querySelector('.mech-viz-phase-desc');
    const W = wrap.clientWidth || 700;
    const H = Math.round(W * 0.52);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H);
    wrap.appendChild(renderer.domElement);

    const cam = new THREE.PerspectiveCamera(44, W / H, 0.1, 100);
    cam.position.set(1.5, 1.4, 7.5);
    cam.lookAt(1.5, 0, 0);

    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const dl = new THREE.DirectionalLight(0xffffff, 0.85);
    dl.position.set(3, 8, 6);
    scene.add(dl);

    /* ── atom positions ── */
    const d = Math.PI / 180;
    const CC = 1.35, CH = 1.08;
    const pC1 = new THREE.Vector3(-CC / 2, 0, 0);
    const pC2 = new THREE.Vector3( CC / 2, 0, 0);

    const pH1a = pC1.clone().add(new THREE.Vector3(Math.cos(150*d)*CH,  Math.sin(150*d)*CH, 0));
    const pH1b = pC1.clone().add(new THREE.Vector3(Math.cos(210*d)*CH,  Math.sin(210*d)*CH, 0));
    const pH2a = pC2.clone().add(new THREE.Vector3(Math.cos( 30*d)*CH,  Math.sin( 30*d)*CH, 0));
    const pH2b = pC2.clone().add(new THREE.Vector3(Math.cos(-30*d)*CH,  Math.sin(-30*d)*CH, 0));

    // HBr local coords inside hbrGroup
    const H_loc  = new THREE.Vector3(0.85, 0, 0);
    const Br_loc = new THREE.Vector3(2.15, 0, 0);

    const HBR_X_START = pC2.x + 1.85;
    const HBR_X_END   = pC2.x + 0.22;   // H ends ≈ 1.07 from C2

    /* ── ethylene group ── */
    const ethG = new THREE.Group();

    const aC1  = mkAtom(pC1,  SZ.C, COL.C);
    const aC2  = mkAtom(pC2,  SZ.C, COL.C);
    const aH1a = mkAtom(pH1a, SZ.H, COL.H);
    const aH1b = mkAtom(pH1b, SZ.H, COL.H);
    const aH2a = mkAtom(pH2a, SZ.H, COL.H);
    const aH2b = mkAtom(pH2b, SZ.H, COL.H);

    const bCC_s = mkBond(pC1, pC2, COL.sigma, SZ.bond * 1.3);

    const OFF = 0.19;
    const bPi1 = mkBond(
      pC1.clone().add(new THREE.Vector3(0,  OFF,  0.12)),
      pC2.clone().add(new THREE.Vector3(0,  OFF,  0.12)),
      COL.pi, SZ.bond * 0.82
    );
    const bPi2 = mkBond(
      pC1.clone().add(new THREE.Vector3(0, -OFF, -0.12)),
      pC2.clone().add(new THREE.Vector3(0, -OFF, -0.12)),
      COL.pi, SZ.bond * 0.82
    );

    const bC1H1a = mkBond(pC1, pH1a, COL.sigma);
    const bC1H1b = mkBond(pC1, pH1b, COL.sigma);
    const bC2H2a = mkBond(pC2, pH2a, COL.sigma);
    const bC2H2b = mkBond(pC2, pH2b, COL.sigma);

    // π cloud lobes
    const mkPiMat = () => new THREE.MeshPhongMaterial({
      color: COL.pi, transparent: true, opacity: 0.28,
      side: THREE.DoubleSide, depthWrite: false,
    });
    const piTop = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 8), mkPiMat());
    piTop.scale.set(2.75, 1.0, 0.6);
    piTop.position.set(0, 0.43, 0);
    const piBot = new THREE.Mesh(piTop.geometry.clone(), mkPiMat());
    piBot.scale.copy(piTop.scale);
    piBot.position.set(0, -0.43, 0);

    // atom labels
    const spC1 = mkSprite('C', '#9ca3af', 30);
    spC1.position.set(pC1.x, pC1.y + 0.52, 0.2);
    const spC2 = mkSprite('C', '#9ca3af', 30);
    spC2.position.set(pC2.x, pC2.y + 0.52, 0.2);

    ethG.add(aC1, aC2, aH1a, aH1b, aH2a, aH2b,
             bCC_s, bPi1, bPi2,
             bC1H1a, bC1H1b, bC2H2a, bC2H2b,
             piTop, piBot, spC1, spC2);
    scene.add(ethG);

    /* ── HBr group ── */
    const hbrG = new THREE.Group();
    hbrG.position.x = HBR_X_START;

    const aH_hbr = mkAtom(H_loc,  SZ.H,  COL.H);
    const aBr    = mkAtom(Br_loc, SZ.Br, COL.Br);
    const bHBr   = mkBond(H_loc, Br_loc, COL.sigma);

    const spDp = mkSprite('δ⁺', '#6ee7b7', 25);
    spDp.position.set(H_loc.x, H_loc.y + 0.43, 0.2);
    const spDm = mkSprite('δ⁻', '#fda4af', 25);
    spDm.position.set(Br_loc.x, Br_loc.y - 0.58, 0.2);
    const spBrLbl = mkSprite('Br', '#fca5a5', 32);
    spBrLbl.position.set(Br_loc.x, Br_loc.y + 0.56, 0.2);

    const spBrN = mkSprite('⁻', '#f87171', 34);
    spBrN.position.set(Br_loc.x + 0.55, Br_loc.y + 0.62, 0.2);
    spBrN.visible = false;

    hbrG.add(aH_hbr, aBr, bHBr, spDp, spDm, spBrLbl, spBrN);
    scene.add(hbrG);

    /* ── carbocation label on C1 ── */
    const spCat = mkSprite('⊕', '#fb923c', 42);
    spCat.position.set(pC1.x - 0.2, pC1.y + 0.65, 0.3);
    spCat.visible = false;
    scene.add(spCat);

    /* ── electron spheres ── */
    const piElec  = [mkAtom(null, SZ.e, COL.e_pi),  mkAtom(null, SZ.e, COL.e_pi)];
    const hbrElec = [mkAtom(null, SZ.e, COL.e_hbr), mkAtom(null, SZ.e, COL.e_hbr)];
    [...piElec, ...hbrElec].forEach(e => { e.visible = false; scene.add(e); });

    /* ── new bond C2–H (formed in phase 3) ── */
    let newBond = null;

    /* ── Bezier curves ── */
    let piCurve, hbrCurve;

    function buildCurves() {
      const hWx  = hbrG.position.x + H_loc.x;
      const brWx = hbrG.position.x + Br_loc.x;
      const midX = (hWx + brWx) / 2;

      // π electrons: from above C=C midpoint → to H position
      piCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.65, 0),
        new THREE.Vector3(pC2.x + 0.55, 1.05, 0),
        new THREE.Vector3(hWx, 0, 0)
      );

      // H–Br electrons: from bond midpoint → to Br
      hbrCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(midX, 0, 0),
        new THREE.Vector3(brWx - 0.35, 0.52, 0),
        new THREE.Vector3(brWx + 0.06, 0.28, 0)
      );
    }

    /* ── phase logic ── */
    let phase = 0, phT = 0;
    const PDUR = [1.7, 1.5, 1.9, 2.1];

    function setPhase(p) {
      phase = p; phT = 0;
      if (descEl) { descEl.innerHTML = PHASE_DESC[p]; }

      if (p === 0) {
        hbrG.position.x = HBR_X_START;
        piTop.material.opacity = piBot.material.opacity = 0.28;
        bPi1.visible = bPi2.visible = true;
        [bPi1, bPi2, bHBr].forEach(b => {
          b.material.transparent = false; b.material.opacity = 1;
        });
        bHBr.visible  = true;
        aH_hbr.visible = true;
        piElec.forEach(e  => e.visible = false);
        hbrElec.forEach(e => e.visible = false);
        spCat.visible = false;
        spBrN.visible = false;
        spDp.visible  = spDm.visible = true;
        if (newBond) { scene.remove(newBond); newBond = null; }
        aC1.material.color.setHex(COL.C);
        aC2.material.color.setHex(COL.C);
        aBr.material.color.setHex(COL.Br);

      } else if (p === 2) {
        buildCurves();
        piElec.forEach(e  => e.visible = true);
        hbrElec.forEach(e => e.visible = true);
        [bPi1, bPi2, bHBr].forEach(b => b.material.transparent = true);

      } else if (p === 3) {
        piElec.forEach(e  => e.visible = false);
        hbrElec.forEach(e => e.visible = false);
        bPi1.visible = bPi2.visible = false;
        bHBr.visible = false;
        aH_hbr.visible = false;
        piTop.material.opacity = piBot.material.opacity = 0;
        spCat.visible = true;
        spBrN.visible = true;
        spDp.visible  = spDm.visible = false;
        aC1.material.color.setHex(COL.C_cat);
        aBr.material.color.setHex(COL.Br_neg);

        const hWx = hbrG.position.x + H_loc.x;
        newBond = mkBond(pC2, new THREE.Vector3(hWx, 0, 0), COL.new_b, SZ.bond * 1.15);
        newBond.material.transparent = true;
        newBond.material.opacity = 0;
        scene.add(newBond);
      }
    }

    /* ── animation loop ── */
    const clk = new THREE.Clock();

    (function loop() {
      requestAnimationFrame(loop);
      const dt  = Math.min(clk.getDelta(), 0.05);
      phT += dt;
      const raw = Math.min(phT / PDUR[phase], 1.0);
      const ep  = ea(raw);

      if (phase === 0) {
        const pulse = 0.18 + 0.13 * Math.sin(clk.getElapsedTime() * 2.0);
        piTop.material.opacity = piBot.material.opacity = pulse;

      } else if (phase === 1) {
        hbrG.position.x = HBR_X_START + (HBR_X_END - HBR_X_START) * ep;
        const pulse = 0.22 + 0.18 * Math.abs(Math.sin(clk.getElapsedTime() * 3.5));
        piTop.material.opacity = piBot.material.opacity = pulse;

      } else if (phase === 2) {
        const p1 = piCurve.getPoint(ep);
        piElec[0].position.copy(p1).add(new THREE.Vector3( 0.07, 0,  0.07));
        piElec[1].position.copy(p1).add(new THREE.Vector3(-0.07, 0, -0.07));

        const p2 = hbrCurve.getPoint(ep);
        hbrElec[0].position.copy(p2).add(new THREE.Vector3( 0.07, 0, 0));
        hbrElec[1].position.copy(p2).add(new THREE.Vector3(-0.07, 0, 0));

        piTop.material.opacity = piBot.material.opacity = 0.28 * (1 - ep);
        bPi1.material.opacity  = bPi2.material.opacity  = 1 - ep;
        bHBr.material.opacity  = 1 - ep;

        // C1 colour → carbocation orange
        const col = new THREE.Color(COL.C).lerp(new THREE.Color(COL.C_cat), ep);
        aC1.material.color.copy(col);

      } else if (phase === 3) {
        if (newBond && newBond.material.opacity < 1)
          newBond.material.opacity = Math.min(1, newBond.material.opacity + dt * 0.9);
      }

      if (raw >= 1.0) setPhase((phase + 1) % 4);
      renderer.render(scene, cam);
    })();

    /* ── resize ── */
    new ResizeObserver(() => {
      const w = wrap.clientWidth;
      if (!w) return;
      const h = Math.round(w * 0.52);
      renderer.setSize(w, h);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }).observe(wrap);

    /* ── replay button ── */
    const btn = container.querySelector('.mech-viz-replay');
    if (btn) btn.addEventListener('click', () => setPhase(0));

    setPhase(0);
  }

  /* ── lazy bootstrap ── */
  function boot() {
    const el = document.getElementById(ID);
    if (!el || typeof THREE === 'undefined') return;
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      initViz(el);
    }, { threshold: 0.1 }).observe(el);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
