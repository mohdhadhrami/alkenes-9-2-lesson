/* ============================================================
   mol3d.js — Three.js Molecular Animation System
   تحريك التفاعلات الكيميائية ثلاثية الأبعاد
   Reactions: halogenation · hydrogenation · hydrohalogenation · hydration
   Depends on: THREE (loaded globally before this script)
   ============================================================ */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────
     Constants
  ───────────────────────────────────────────────────────── */
  const ATOM_PROPS = {
    C:  { color: 0x007a87, emissive: 0x003a40, radius: 0.42 },
    H:  { color: 0xdde3ea, emissive: 0x111111, radius: 0.28 },
    Br: { color: 0xc85318, emissive: 0x5a2008, radius: 0.58 },
    O:  { color: 0xcc2222, emissive: 0x5a0000, radius: 0.44 },
    Cl: { color: 0xb06000, emissive: 0x4a2800, radius: 0.52 },
  };

  const BOND_R      = 0.09;    // single bond radius
  const PI_R        = 0.07;    // pi bond cylinder radius
  const PI_OFF      = 0.28;    // double bond offset
  const COL_SINGLE  = 0x888888;
  const COL_PI      = 0x2a9d8f;
  const COL_FORM    = 0x44dd88; // newly forming bond colour
  const BG_LIGHT    = 0xf0f5f8;
  const BG_DARK     = 0x1a2830;

  const Y_AXIS = new THREE.Vector3(0, 1, 0);
  const Z_AXIS = new THREE.Vector3(0, 0, 1);

  /* ─────────────────────────────────────────────────────────
     Reaction Data
     Each reaction: atoms (before→after same indices), bonds for each state
     Bond: [atomIndex1, atomIndex2, bondOrder(1|2)]
  ───────────────────────────────────────────────────────── */
  const REACTIONS = {

    /* ── 1. Halogenation  CH₂=CH₂ + Br₂ → CH₂Br─CH₂Br ── */
    halogenation: {
      label: 'الهلجنة',
      before: {
        atoms: [
          { el:'C',  p:[-4.5,  0,    0   ] },  // 0 C1 of ethene
          { el:'C',  p:[-2.5,  0,    0   ] },  // 1 C2 of ethene
          { el:'H',  p:[-5.4,  1.55, 0   ] },  // 2 H upper on C1
          { el:'H',  p:[-5.4, -1.55, 0   ] },  // 3 H lower on C1
          { el:'H',  p:[-1.6,  1.55, 0   ] },  // 4 H upper on C2
          { el:'H',  p:[-1.6, -1.55, 0   ] },  // 5 H lower on C2
          { el:'Br', p:[ 2.4,  0,    0   ] },  // 6 Br1 of Br₂
          { el:'Br', p:[ 4.6,  0,    0   ] },  // 7 Br2 of Br₂
        ],
        bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1],[6,7,1]],
      },
      after: {
        atoms: [
          { el:'C',  p:[-1.2,  0,    0   ] },  // 0 C1
          { el:'C',  p:[ 1.2,  0,    0   ] },  // 1 C2
          { el:'H',  p:[-2.1,  1.5,  0.4 ] },  // 2
          { el:'H',  p:[-2.1, -1.5,  0.4 ] },  // 3
          { el:'H',  p:[ 2.1,  1.5, -0.4 ] },  // 4
          { el:'H',  p:[ 2.1, -1.5, -0.4 ] },  // 5
          { el:'Br', p:[-1.2,  0,    2.6 ] },  // 6 Br on C1 ← new bond
          { el:'Br', p:[ 1.2,  0,   -2.6 ] },  // 7 Br on C2 ← new bond
        ],
        bonds: [[0,1,1],[0,2,1],[0,3,1],[1,4,1],[1,5,1],[0,6,1],[1,7,1]],
      },
    },

    /* ── 2. Hydrogenation  CH₂=CH₂ + H₂ → CH₃─CH₃ ── */
    hydrogenation: {
      label: 'الهدرجة',
      before: {
        atoms: [
          { el:'C', p:[-4.5,  0,    0   ] },  // 0 C1
          { el:'C', p:[-2.5,  0,    0   ] },  // 1 C2
          { el:'H', p:[-5.4,  1.55, 0   ] },  // 2
          { el:'H', p:[-5.4, -1.55, 0   ] },  // 3
          { el:'H', p:[-1.6,  1.55, 0   ] },  // 4
          { el:'H', p:[-1.6, -1.55, 0   ] },  // 5
          { el:'H', p:[ 2.4,  0,    0   ] },  // 6 H1 of H₂
          { el:'H', p:[ 4.6,  0,    0   ] },  // 7 H2 of H₂
        ],
        bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1],[6,7,1]],
      },
      after: {
        atoms: [
          { el:'C', p:[-1.5,  0,    0   ] },  // 0 C1
          { el:'C', p:[ 1.5,  0,    0   ] },  // 1 C2
          { el:'H', p:[-2.5,  1.4,  0.5 ] },  // 2
          { el:'H', p:[-2.5, -1.4,  0.5 ] },  // 3
          { el:'H', p:[ 2.5,  1.4, -0.5 ] },  // 4
          { el:'H', p:[ 2.5, -1.4, -0.5 ] },  // 5
          { el:'H', p:[-2.5,  0,   -1.4 ] },  // 6 new H on C1 ← from H₂
          { el:'H', p:[ 2.5,  0,    1.4 ] },  // 7 new H on C2 ← from H₂
        ],
        bonds: [[0,1,1],[0,2,1],[0,3,1],[0,6,1],[1,4,1],[1,5,1],[1,7,1]],
      },
    },

    /* ── 3. Hydrohalogenation  CH₂=CH₂ + HBr → CH₃─CH₂Br ── */
    hydrohalogenation: {
      label: 'إضافة HBr',
      before: {
        atoms: [
          { el:'C',  p:[-4.5,  0,    0   ] },  // 0 C1
          { el:'C',  p:[-2.5,  0,    0   ] },  // 1 C2
          { el:'H',  p:[-5.4,  1.55, 0   ] },  // 2
          { el:'H',  p:[-5.4, -1.55, 0   ] },  // 3
          { el:'H',  p:[-1.6,  1.55, 0   ] },  // 4
          { el:'H',  p:[-1.6, -1.55, 0   ] },  // 5
          { el:'H',  p:[ 2.4,  0,    0   ] },  // 6 H of HBr
          { el:'Br', p:[ 4.6,  0,    0   ] },  // 7 Br of HBr
        ],
        bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1],[6,7,1]],
      },
      after: {
        atoms: [
          { el:'C',  p:[-1.5,  0,    0   ] },  // 0 C1  (→ CH₃)
          { el:'C',  p:[ 1.5,  0,    0   ] },  // 1 C2  (→ CH₂Br)
          { el:'H',  p:[-2.5,  1.4,  0.5 ] },  // 2
          { el:'H',  p:[-2.5, -1.4,  0.5 ] },  // 3
          { el:'H',  p:[ 2.5,  1.5,  0   ] },  // 4
          { el:'H',  p:[ 2.5, -1.5,  0   ] },  // 5
          { el:'H',  p:[-2.5,  0,   -1.4 ] },  // 6 new H on C1 ← from HBr
          { el:'Br', p:[ 1.5,  0,    2.6 ] },  // 7 Br on C2  ← new bond
        ],
        bonds: [[0,1,1],[0,2,1],[0,3,1],[0,6,1],[1,4,1],[1,5,1],[1,7,1]],
      },
    },

    /* ── 4. Hydration  CH₂=CH₂ + H₂O → CH₃─CH₂OH ── */
    hydration: {
      label: 'الإماهة',
      before: {
        atoms: [
          { el:'C', p:[-4.5,  0,    0   ] },  // 0 C1
          { el:'C', p:[-2.5,  0,    0   ] },  // 1 C2
          { el:'H', p:[-5.4,  1.55, 0   ] },  // 2
          { el:'H', p:[-5.4, -1.55, 0   ] },  // 3
          { el:'H', p:[-1.6,  1.55, 0   ] },  // 4
          { el:'H', p:[-1.6, -1.55, 0   ] },  // 5
          { el:'O', p:[ 2.4,  0,    0   ] },  // 6 O of H₂O
          { el:'H', p:[ 3.7,  1.3,  0   ] },  // 7 H on O upper
          { el:'H', p:[ 3.7, -1.3,  0   ] },  // 8 H on O lower
        ],
        bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1],[6,7,1],[6,8,1]],
      },
      after: {
        atoms: [
          { el:'C', p:[-1.5,  0,    0   ] },  // 0 C1  (→ CH₃)
          { el:'C', p:[ 1.5,  0,    0   ] },  // 1 C2  (→ CH₂OH)
          { el:'H', p:[-2.5,  1.4,  0.5 ] },  // 2
          { el:'H', p:[-2.5, -1.4,  0.5 ] },  // 3
          { el:'H', p:[ 2.5,  1.5,  0   ] },  // 4
          { el:'H', p:[ 2.5, -1.5,  0   ] },  // 5
          { el:'O', p:[ 1.5,  0,    2.6 ] },  // 6 O on C2  ← new bond
          { el:'H', p:[-2.5,  0,   -1.4 ] },  // 7 new H on C1 ← from H₂O
          { el:'H', p:[ 2.8,  0.8,  3.6 ] },  // 8 H stays on O
        ],
        bonds: [[0,1,1],[0,2,1],[0,3,1],[0,7,1],[1,4,1],[1,5,1],[1,6,1],[6,8,1]],
      },
    },
  };

  /* ─────────────────────────────────────────────────────────
     Helpers
  ───────────────────────────────────────────────────────── */
  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function isDark() {
    return document.body.dataset.theme === 'dark';
  }

  /* ─────────────────────────────────────────────────────────
     MolAnimation Class
  ───────────────────────────────────────────────────────── */
  class MolAnimation {
    constructor(canvas, reactionId, statusEl) {
      this.canvas    = canvas;
      this.rxId      = reactionId;
      this.rxData    = REACTIONS[reactionId];
      this.statusEl  = statusEl || null;
      if (!this.rxData) { console.error('[mol3d] Unknown reaction:', reactionId); return; }

      /* state machine: 'idle' | 'playing' | 'done' */
      this.state         = 'idle';
      this.t             = 0;          // 0 → 1 animation progress
      this.animDuration  = 2200;       // ms
      this.animStart     = null;
      this._bondSwapped  = false;
      this.paused        = false;
      this.rafId         = null;

      /* three.js objects */
      this.scene         = null;
      this.camera        = null;
      this.renderer      = null;
      this.atomMeshes    = [];         // one Mesh per atom
      this.beforeBonds   = [];         // Group[] for reactant topology
      this.afterBonds    = [];         // Group[] for product topology
      this.orbitAngle    = 0;

      this._setup();
      this._buildAll();
      this._setStatus('المتفاعلات');
      this._startLoop();
    }

    /* ── Scene setup ── */
    _setup() {
      const w = this.canvas.clientWidth  || 600;
      const h = this.canvas.clientHeight || 260;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(isDark() ? BG_DARK : BG_LIGHT);

      this.camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
      this.camera.position.set(0, 3, 13);
      this.camera.lookAt(0, 0, 0);

      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setSize(w, h, false);  // false = don't update canvas CSS

      /* lights */
      this.scene.add(new THREE.AmbientLight(0xffffff, 0.55));
      const sun = new THREE.DirectionalLight(0xffffff, 1.0);
      sun.position.set(7, 10, 8);
      this.scene.add(sun);
      const fill = new THREE.DirectionalLight(0x83c5be, 0.3);
      fill.position.set(-7, -4, -8);
      this.scene.add(fill);

      /* Resize handling */
      const ro = new ResizeObserver(() => {
        const cw = this.canvas.clientWidth;
        const ch = this.canvas.clientHeight;
        this.renderer.setSize(cw, ch, false);
        this.camera.aspect = cw / ch;
        this.camera.updateProjectionMatrix();
      });
      ro.observe(this.canvas);
    }

    /* ── Build all atom spheres and both bond topologies ── */
    _buildAll() {
      this._clearMeshes();
      const bd = this.rxData;

      /* atom spheres: initial positions = 'before' */
      bd.before.atoms.forEach(a => {
        const props = ATOM_PROPS[a.el];
        const geo   = new THREE.SphereGeometry(props.radius, 24, 24);
        const mat   = new THREE.MeshPhongMaterial({
          color: props.color,
          emissive: props.emissive,
          shininess: 90,
          specular: 0x333333,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.fromArray(a.p);
        this.scene.add(mesh);
        this.atomMeshes.push(mesh);
      });

      /* bond groups — 'before' state visible */
      bd.before.bonds.forEach(b => {
        const g = this._makeBondGroup(b[2], false);
        this._updateGroupFromAtoms(g, b[0], b[1], b[2]);
        g.visible = true;
        g._i1 = b[0]; g._i2 = b[1]; g._order = b[2];
        this.scene.add(g);
        this.beforeBonds.push(g);
      });

      /* bond groups — 'after' state hidden */
      bd.after.bonds.forEach(b => {
        const g = this._makeBondGroup(b[2], true);
        this._updateGroupFromAtoms(g, b[0], b[1], b[2]);
        g.visible = false;
        g._i1 = b[0]; g._i2 = b[1]; g._order = b[2];
        this.scene.add(g);
        this.afterBonds.push(g);
      });
    }

    /* ── Create a bond group (1 or 2 cylinders) ── */
    _makeBondGroup(order, isNew) {
      const g = new THREE.Group();
      const color  = isNew ? COL_FORM : (order === 2 ? COL_PI : COL_SINGLE);
      const radius = order === 2 ? PI_R : BOND_R;
      const geo    = new THREE.CylinderGeometry(radius, radius, 1, 10, 1);
      const mat    = new THREE.MeshPhongMaterial({ color, shininess: 25 });

      if (order === 2) {
        g.add(new THREE.Mesh(geo.clone(), mat.clone()));
        g.add(new THREE.Mesh(geo.clone(), mat.clone()));
      } else {
        g.add(new THREE.Mesh(geo.clone(), mat.clone()));
      }
      geo.dispose(); mat.dispose();
      return g;
    }

    /* ── Update bond group cylinder transforms ── */
    _updateGroupFromAtoms(group, i1, i2, order) {
      const p1 = this.atomMeshes[i1].position;
      const p2 = this.atomMeshes[i2].position;
      if (order === 2) {
        this._setCyl(group.children[0], p1, p2,  PI_OFF);
        this._setCyl(group.children[1], p1, p2, -PI_OFF);
      } else {
        this._setCyl(group.children[0], p1, p2, 0);
      }
    }

    _setCyl(cyl, p1, p2, offset) {
      const dir = p2.clone().sub(p1);
      const len = dir.length();
      if (len < 0.001) return;
      const mid = p1.clone().add(p2).multiplyScalar(0.5);

      if (Math.abs(offset) > 0.001) {
        const norm = dir.clone().normalize();
        const perp = new THREE.Vector3().crossVectors(norm, Z_AXIS).normalize();
        if (perp.lengthSq() < 0.01) perp.set(1, 0, 0);
        mid.addScaledVector(perp, offset);
      }

      cyl.position.copy(mid);
      cyl.scale.setY(len);

      const dNorm = dir.clone().normalize();
      const dot   = dNorm.dot(Y_AXIS);
      if (Math.abs(1 - Math.abs(dot)) < 0.0001) {
        cyl.quaternion.identity();
        if (dot < 0) cyl.rotation.z = Math.PI;
      } else {
        cyl.quaternion.setFromUnitVectors(Y_AXIS, dNorm);
      }
    }

    /* ── Animation Control ── */
    play() {
      if (this.state === 'playing') return;
      if (this.state === 'done') { this.reset(); }
      this.state     = 'playing';
      this.animStart = null;
      this.t         = 0;
      this._bondSwapped = false;
      this._setStatus('التفاعل جارٍ…');
    }

    reset() {
      this.state        = 'idle';
      this.t            = 0;
      this.animStart    = null;
      this._bondSwapped = false;
      /* restore atom positions */
      const before = this.rxData.before.atoms;
      this.atomMeshes.forEach((m, i) => m.position.fromArray(before[i].p));
      /* restore bond visibility and positions */
      this.beforeBonds.forEach((g, i) => {
        const b = this.rxData.before.bonds[i];
        this._updateGroupFromAtoms(g, b[0], b[1], b[2]);
        g.visible = true;
      });
      this.afterBonds.forEach((g, i) => {
        const b = this.rxData.after.bonds[i];
        this._updateGroupFromAtoms(g, b[0], b[1], b[2]);
        g.visible = false;
      });
      this._setStatus('المتفاعلات');
    }

    /* ── Status label ── */
    _setStatus(text) {
      if (this.statusEl) this.statusEl.textContent = text;
    }

    /* ── Render loop ── */
    _startLoop() {
      const tick = (ts) => {
        this.rafId = requestAnimationFrame(tick);
        if (!this.paused) this._update(ts);
        this.renderer.render(this.scene, this.camera);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _update(ts) {
      /* auto-orbit camera */
      this.orbitAngle += 0.006;
      const r = 13;
      this.camera.position.x = Math.sin(this.orbitAngle) * r;
      this.camera.position.z = Math.cos(this.orbitAngle) * r;
      this.camera.lookAt(0, 0, 0);

      if (this.state !== 'playing') return;

      /* progress */
      if (!this.animStart) this.animStart = ts;
      this.t = Math.min(1, (ts - this.animStart) / this.animDuration);
      const et = easeInOut(this.t);

      /* interpolate atom positions */
      const bef = this.rxData.before.atoms;
      const aft = this.rxData.after.atoms;
      this.atomMeshes.forEach((mesh, i) => {
        const a = bef[i].p, b = (aft[i] || bef[i]).p;
        mesh.position.set(
          lerp(a[0], b[0], et),
          lerp(a[1], b[1], et),
          lerp(a[2], b[2], et),
        );
      });

      /* swap bond topology at mid-point */
      if (this.t >= 0.5 && !this._bondSwapped) {
        this._bondSwapped = true;
        this.beforeBonds.forEach(g => { g.visible = false; });
        this.afterBonds.forEach(g  => { g.visible = true;  });
      }

      /* update visible bond cylinder transforms each frame */
      const activeBonds = this._bondSwapped ? this.afterBonds  : this.beforeBonds;
      const activeDefs  = this._bondSwapped ? this.rxData.after.bonds : this.rxData.before.bonds;
      activeBonds.forEach((g, i) => {
        const b = activeDefs[i];
        this._updateGroupFromAtoms(g, b[0], b[1], b[2]);
      });

      /* done */
      if (this.t >= 1) {
        this.state = 'done';
        this._setStatus('الناتج ✓');
      }
    }

    /* ── Cleanup ── */
    _clearMeshes() {
      this.atomMeshes.forEach(m => {
        this.scene.remove(m);
        m.geometry.dispose();
        m.material.dispose();
      });
      this.atomMeshes = [];

      [...this.beforeBonds, ...this.afterBonds].forEach(g => {
        this.scene.remove(g);
        g.children.forEach(c => { c.geometry.dispose(); c.material.dispose(); });
      });
      this.beforeBonds = [];
      this.afterBonds  = [];
    }

    destroy() {
      cancelAnimationFrame(this.rafId);
      this._clearMeshes();
      this.renderer.dispose();
    }

    /* theme change */
    updateTheme() {
      if (this.scene) {
        this.scene.background = new THREE.Color(isDark() ? BG_DARK : BG_LIGHT);
      }
    }
  }

  /* ─────────────────────────────────────────────────────────
     Auto-initialise all [data-mol3d] widgets
  ───────────────────────────────────────────────────────── */
  const instances = [];

  function initAll() {
    if (typeof THREE === 'undefined') {
      console.warn('[mol3d] THREE not loaded — skipping 3D animations');
      return;
    }

    document.querySelectorAll('[data-mol3d]').forEach(widget => {
      const rxId     = widget.dataset.mol3d;
      const canvas   = widget.querySelector('canvas.mol3d-canvas');
      const playBtn  = widget.querySelector('[data-mol3d-play]');
      const resetBtn = widget.querySelector('[data-mol3d-reset]');
      const statusEl = widget.querySelector('[data-mol3d-status]');
      if (!canvas || !REACTIONS[rxId]) return;

      /* Lazy-init: only create WebGL context when widget enters viewport */
      let anim = null;

      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting && !anim) {
            anim = new MolAnimation(canvas, rxId, statusEl);
            widget._mol3d = anim;
            instances.push(anim);
          }
          if (anim) anim.paused = !e.isIntersecting;
        });
      }, { threshold: 0.1 });

      observer.observe(widget);

      playBtn?.addEventListener('click', () => {
        if (!anim) {
          anim = new MolAnimation(canvas, rxId, statusEl);
          widget._mol3d = anim;
          instances.push(anim);
        }
        anim.play();
      });

      resetBtn?.addEventListener('click', () => anim?.reset());
    });
  }

  /* Update all scenes on theme toggle */
  const themeMutObs = new MutationObserver(() => {
    instances.forEach(a => a.updateTheme());
  });
  themeMutObs.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  window.MolAnimation = MolAnimation;
  window.REACTIONS    = REACTIONS;
})();
