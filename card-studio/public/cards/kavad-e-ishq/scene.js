/* Kavad-e-Ishq — Walk-Through 3D Chittorgarh Accordion Kavad Palace Corridor */
(function (global) {
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }
  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function sampleSpline(arr, contIdx) {
    const i = clamp(Math.floor(contIdx), 0, arr.length - 2);
    const f = smoothstep(0, 1, clamp(contIdx - i, 0, 1));
    return arr[i] + (arr[i + 1] - arr[i]) * f;
  }

  async function createEngine(container, opts = {}) {
    const yieldForInput = () => global.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve, 0));
    const THREE = global.__UTSAV_THREE__ || global.THREE;
    if (!THREE || !container) return null;

    // ── Software WebGL Guard ──
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
    if (!context) return null;
    const ext = context.getExtension('WEBGL_debug_renderer_info');
    const gpu = context.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : context.RENDERER);
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    await yieldForInput();

    const scene = new THREE.Scene();

    const w = Math.max(160, container.clientWidth || window.innerWidth || 390);
    const h = Math.max(160, container.clientHeight || window.innerHeight || 844);
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.08, 68);
    camera.position.set(0, 0.14, w / h < 0.72 ? 6.9 : 4.5);

    const renderer = new THREE.WebGLRenderer({
      canvas, context,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    // Supersample the fine jewellery, strings and painted relief even when
    // desktop zoom reports a devicePixelRatio below 1. Bound GPU memory.
    function sizeScene(width, height) {
      const native = window.devicePixelRatio || 1;
      const target = isSoftwareGl ? 1.5 : Math.max(width <= 400 ? 2.5 : 2, Math.min(3, native));
      const budget = isSoftwareGl ? 900000 : 2800000;
      const scale = Math.min(target, Math.max(1, Math.sqrt(budget / (width * height))));
      renderer.setDrawingBufferSize(width, height, scale);
    }
    sizeScene(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = !isSoftwareGl && w >= 480;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy
      ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
      : 4;

    // Direct lights keep the brass highlights without baking a reflection
    // map and compiling the PMREM shaders on every invitation open.
    scene.add(new THREE.AmbientLight(0xfff1e0, 0.39));

    // ── Tracking Courtyard Lighting (Moves along with viewer into every room!) ──
    const hemi = new THREE.HemisphereLight(0xffe7c2, 0x260c08, 0.36);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffdfb0, 1.52);
    keyLight.position.set(3.2, 5.2, 5.6);
    keyLight.castShadow = renderer.shadowMap.enabled;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.0;
    keyLight.shadow.camera.right = 4.0;
    keyLight.shadow.camera.top = 4.0;
    keyLight.shadow.camera.bottom = -4.0;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.DirectionalLight(0xff9c66, 0.9);
    rimLight.position.set(-4.5, 2.8, -2.5);
    scene.add(rimLight);
    scene.add(rimLight.target);

    const diyaLight = new THREE.PointLight(0xffaa38, 1.9, 5.2);
    diyaLight.position.set(0.74, -1.04, 0.7);
    scene.add(diyaLight);

    const chamberLight = new THREE.PointLight(0xffcf72, 2.1, 10.5);
    chamberLight.position.set(0, 0.45, 0.5);
    scene.add(chamberLight);

    // ── Organic Procedural Materials & Textures ──
    function createSheeshamGrainAlbedo(baseHex, darkHex, highlightHex) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, baseHex);
      grad.addColorStop(0.55, darkHex);
      grad.addColorStop(1, baseHex);
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 512);

      for (let i = 0; i < 140; i++) {
        const y0 = Math.random() * 512;
        const cpY = y0 + (Math.random() - 0.5) * 42;
        g.strokeStyle = i % 3 === 0 ? highlightHex : 'rgba(14, 4, 2, 0.22)';
        g.lineWidth = 0.8 + Math.random() * 2.2;
        g.beginPath();
        g.moveTo(0, y0);
        g.quadraticCurveTo(256, cpY, 512, y0 + (Math.random() - 0.5) * 26);
        g.stroke();
      }
      for (let k = 0; k < 220; k++) {
        g.fillStyle = k % 2 === 0 ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 210, 160, 0.03)';
        g.fillRect(Math.random() * 512, Math.random() * 512, 10 + Math.random() * 34, 1.5);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = maxAniso;
      return tex;
    }

    function createFineWoodBump() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#808080';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 110; i++) {
        const y = Math.random() * 256;
        const v = Math.floor(110 + Math.random() * 34);
        g.strokeStyle = `rgba(${v},${v},${v},0.45)`;
        g.lineWidth = 1 + Math.random() * 1.5;
        g.beginPath();
        g.moveTo(0, y);
        g.quadraticCurveTo(128, y + (Math.random() - 0.5) * 18, 256, y);
        g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      return tex;
    }

    function createStoneGrainBump() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#808080';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2400; i++) {
        const v = Math.floor(96 + Math.random() * 60);
        g.fillStyle = `rgba(${v},${v},${v},0.4)`;
        g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      return tex;
    }

    function createSandstoneAshlarTex(baseHex, groutHex, varLight, varDark) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = baseHex;
      g.fillRect(0, 0, 512, 512);
      const rows = 6;
      const rh = 512 / rows;
      for (let r = 0; r < rows; r++) {
        const cols = 4;
        const cw = 512 / cols;
        const off = (r % 2) * (cw * 0.5);
        for (let cl = -1; cl <= cols; cl++) {
          const x = cl * cw + off;
          const y = r * rh;
          g.fillStyle = (r + cl) % 2 === 0 ? varLight : varDark;
          g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
          // Natural sandstone speckling
          for (let s = 0; s < 90; s++) {
            g.fillStyle = s % 2 === 0 ? 'rgba(255, 240, 210, 0.08)' : 'rgba(52, 24, 8, 0.1)';
            g.fillRect(x + 4 + Math.random() * (cw - 8), y + 4 + Math.random() * (rh - 8), 2 + Math.random() * 5, 2);
          }
          g.strokeStyle = groutHex;
          g.lineWidth = 3;
          g.strokeRect(x + 1, y + 1, cw - 2, rh - 2);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.anisotropy = maxAniso;
      return tex;
    }

    function createZariBrocadeTex(baseHex, zariHex, accentHex) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = baseHex;
      g.fillRect(0, 0, 512, 512);
      // Subtle silk weave lines
      for (let i = 0; i < 128; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(255,235,190,0.035)' : 'rgba(0,0,0,0.045)';
        g.fillRect(0, i * 4, 512, 2);
      }
      // Intricate diamond zari trellis & central lotus motifs
      const step = 64;
      g.strokeStyle = zariHex;
      g.lineWidth = 2;
      for (let y = 0; y <= 512; y += step) {
        for (let x = 0; x <= 512; x += step) {
          g.beginPath();
          g.moveTo(x, y - step * 0.5);
          g.lineTo(x + step * 0.5, y);
          g.lineTo(x, y + step * 0.5);
          g.lineTo(x - step * 0.5, y);
          g.closePath();
          g.stroke();

          g.fillStyle = zariHex;
          g.beginPath();
          g.arc(x, y, 5.5, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = accentHex;
          g.beginPath();
          g.arc(x, y, 2.8, 0, Math.PI * 2);
          g.fill();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.anisotropy = maxAniso;
      return tex;
    }

    function createWaterRippleBump() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#808080';
      g.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 22; r++) {
        const cx = Math.random() * 256;
        const cy = Math.random() * 256;
        const rad = 10 + Math.random() * 28;
        g.strokeStyle = 'rgba(215, 215, 215, 0.35)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(cx, cy, rad, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = 'rgba(45, 45, 45, 0.3)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(cx, cy, rad + 3, 0, Math.PI * 2);
        g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 2);
      return tex;
    }

    function createCarpetTexture(primary, borderCol, accent) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = primary;
      g.fillRect(0, 0, 512, 512);
      // Fine woven texture
      for (let i = 0; i < 180; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(255,230,180,0.03)' : 'rgba(0,0,0,0.05)';
        g.fillRect(0, i * 3, 512, 1.5);
      }
      g.strokeStyle = borderCol;
      g.lineWidth = 28;
      g.strokeRect(20, 20, 472, 472);
      g.strokeStyle = '#ebc15f';
      g.lineWidth = 4;
      g.strokeRect(42, 42, 428, 428);
      g.strokeRect(14, 14, 484, 484);
      // Scalloped border dots
      g.fillStyle = '#f4d378';
      for (let p = 56; p < 460; p += 28) {
        g.beginPath(); g.arc(p, 20, 4.5, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(p, 492, 4.5, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(20, p, 4.5, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(492, p, 4.5, 0, Math.PI * 2); g.fill();
      }
      g.save();
      g.translate(256, 256);
      // Outer mandala ring
      g.strokeStyle = '#e8b954';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, 128, 0, Math.PI * 2);
      g.stroke();
      for (let i = 0; i < 16; i++) {
        g.rotate(Math.PI / 8);
        g.fillStyle = i % 2 === 0 ? accent : '#dfa83e';
        g.beginPath();
        g.ellipse(0, -76, 15, 44, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#f5d57d';
        g.lineWidth = 1.5;
        g.stroke();
      }
      g.fillStyle = primary;
      g.beginPath();
      g.arc(0, 0, 34, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#f0c869';
      g.lineWidth = 3;
      g.stroke();
      g.restore();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      return tex;
    }

    function createVeinedMarbleTexture(baseHex, veinHex, altVeinHex) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = baseHex;
      g.fillRect(0, 0, 512, 512);
      for (let v = 0; v < 34; v++) {
        g.strokeStyle = v % 3 === 0 && altVeinHex ? altVeinHex : veinHex;
        g.lineWidth = 0.7 + Math.random() * 2.1;
        g.beginPath();
        let x = Math.random() * 512;
        let y = 0;
        g.moveTo(x, y);
        while (y < 512) {
          y += 22;
          x += (Math.random() - 0.5) * 44;
          g.lineTo(x, y);
        }
        g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = maxAniso;
      return tex;
    }

    function createFlameGlowSpriteTex() {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(64, 64, 2, 64, 64, 60);
      rg.addColorStop(0, 'rgba(255, 248, 210, 0.98)');
      rg.addColorStop(0.28, 'rgba(255, 178, 56, 0.65)');
      rg.addColorStop(0.62, 'rgba(255, 92, 18, 0.2)');
      rg.addColorStop(1, 'rgba(255, 65, 10, 0.0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function createHeritageKavadWingTex(cfg) {
      const {
        woodHex = '#3E120C',
        nicheHex = '#591610',
        goldHex = '#DDA944',
        accentHex = '#1B573C',
        motif = 'kalash',
        side = 'L',
      } = cfg;

      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 2048;
      const g = c.getContext('2d');
      g.scale(2, 2);
      const cw = 512;
      const ch = 1024;

      const bg = g.createLinearGradient(0, 0, 0, ch);
      bg.addColorStop(0, woodHex);
      bg.addColorStop(0.5, nicheHex);
      bg.addColorStop(1, '#200704');
      g.fillStyle = bg;
      g.fillRect(0, 0, cw, ch);

      for (let i = 0; i < 120; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(255, 210, 140, 0.025)' : 'rgba(10, 2, 1, 0.12)';
        g.fillRect(Math.random() * cw, 0, 2 + Math.random() * 4, ch);
      }

      g.strokeStyle = goldHex;
      g.lineWidth = 10;
      g.strokeRect(20, 20, cw - 40, ch - 40);
      g.strokeStyle = '#F5DCA0';
      g.lineWidth = 2.5;
      g.strokeRect(36, 36, cw - 72, ch - 72);

      for (let y = 62; y <= ch - 62; y += ch - 124) {
        for (let x = 58; x < cw - 58; x += 36) {
          g.strokeStyle = goldHex;
          g.lineWidth = 2;
          g.beginPath();
          g.arc(x + 18, y, 10, 0, Math.PI * 2);
          g.stroke();
          g.fillStyle = Math.floor(x / 36) % 2 === 0 ? '#AD2A20' : accentHex;
          g.beginPath();
          g.arc(x + 18, y, 6, 0, Math.PI * 2);
          g.fill();
        }
      }

      const regH = 264;
      for (let r = 0; r < 3; r++) {
        const rx = 56;
        const ry = 104 + r * (regH + 16);
        const rw = cw - 112;

        const innerG = g.createRadialGradient(
          rx + rw / 2,
          ry + regH / 2,
          14,
          rx + rw / 2,
          ry + regH / 2,
          rw * 0.72
        );
        innerG.addColorStop(0, 'rgba(220, 155, 65, 0.14)');
        innerG.addColorStop(1, 'rgba(18, 4, 2, 0.42)');
        g.fillStyle = innerG;
        g.fillRect(rx, ry, rw, regH);

        g.strokeStyle = goldHex;
        g.lineWidth = 3.5;
        g.strokeRect(rx, ry, rw, regH);

        g.beginPath();
        g.moveTo(rx + 8, ry + 70);
        for (let s = 1; s <= 4; s++) {
          const sx = rx + 8 + ((s - 0.5) / 4) * (rw - 16);
          const ex = rx + 8 + (s / 4) * (rw - 16);
          const apexDrop = Math.sin((s / 4) * Math.PI) * 28;
          g.quadraticCurveTo(sx, ry + 26 - apexDrop * 0.4, ex, ry + 70 - apexDrop);
        }
        g.strokeStyle = '#F3CE76';
        g.lineWidth = 4;
        g.stroke();

        const cx = rx + rw / 2;
        const cy = ry + regH * 0.62;
        g.save();
        g.translate(cx, cy);
        if (side === 'R') g.scale(-1, 1);

        if ((motif === 'peacock' && r === 1) || r === 0) {
          for (let f = -4; f <= 4; f++) {
            g.strokeStyle = goldHex;
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(0, 6);
            g.quadraticCurveTo(-48, -10 + f * 12, -84, -18 + f * 15);
            g.stroke();
            g.fillStyle = f % 2 === 0 ? accentHex : '#1A3E73';
            g.beginPath();
            g.arc(-84, -18 + f * 15, 7, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = '#F6D982';
            g.beginPath();
            g.arc(-84, -18 + f * 15, 2.5, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = goldHex;
          g.beginPath();
          g.ellipse(10, 14, 24, 15, -0.25, 0, Math.PI * 2);
          g.fill();
          g.beginPath();
          g.moveTo(22, 6);
          g.quadraticCurveTo(40, -24, 28, -42);
          g.lineWidth = 9;
          g.strokeStyle = goldHex;
          g.stroke();
          g.beginPath();
          g.arc(30, -44, 8, 0, Math.PI * 2);
          g.fill();
        } else if (r === 1) {
          for (let p = -3; p <= 3; p++) {
            g.fillStyle = p === 0 ? '#B52A25' : '#8D1E18';
            g.strokeStyle = goldHex;
            g.lineWidth = 2.5;
            g.beginPath();
            g.ellipse(p * 14, -8 + Math.abs(p) * 5, 13, 38, p * 0.24, 0, Math.PI * 2);
            g.fill();
            g.stroke();
          }
          g.strokeStyle = '#6FA87C';
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(0, 32, 48, 9, 0, 0, Math.PI * 2);
          g.stroke();
        } else {
          for (let l = -2; l <= 2; l++) {
            g.fillStyle = accentHex;
            g.strokeStyle = goldHex;
            g.lineWidth = 1.8;
            g.beginPath();
            g.ellipse(l * 15, -36, 9, 25, l * 0.34, 0, Math.PI * 2);
            g.fill();
            g.stroke();
          }
          g.fillStyle = '#5C2C14';
          g.beginPath();
          g.arc(0, -34, 15, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = goldHex;
          g.beginPath();
          g.ellipse(0, 8, 34, 29, 0, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = '#6B120C';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(-26, 8);
          g.lineTo(26, 8);
          g.stroke();
        }
        g.restore();
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      return tex;
    }

    await yieldForInput();
    const woodBump = createFineWoodBump();
    const stoneBump = createStoneGrainBump();
    const waterRippleBump = createWaterRippleBump();
    const rosewoodAlbedo = createSheeshamGrainAlbedo('#3a160e', '#1f0905', 'rgba(135, 62, 30, 0.16)');
    const geruAlbedo = createSheeshamGrainAlbedo('#58130e', '#360a07', 'rgba(165, 50, 26, 0.14)');
    await yieldForInput();
    const honeyStoneTex = createSandstoneAshlarTex('#ba8c59', 'rgba(84, 52, 24, 0.42)', '#c99b66', '#b1814d');
    const creamStoneTex = createSandstoneAshlarTex('#d1be9a', 'rgba(116, 96, 66, 0.35)', '#d9c7a6', '#c5b08c');
    const redTempleTex = createSandstoneAshlarTex('#743a24', 'rgba(42, 16, 9, 0.5)', '#82432a', '#65311e');
    const shamianaTex = createZariBrocadeTex('#6b0b18', 'rgba(232, 184, 82, 0.65)', '#c92e3b');
    const glowSpriteTex = createFlameGlowSpriteTex();

    const rosewoodMat = new THREE.MeshStandardMaterial({
      map: rosewoodAlbedo,
      roughness: 0.42,
      metalness: 0.08,
      bumpMap: woodBump,
      bumpScale: 0.016,
    });
    const geruRedMat = new THREE.MeshStandardMaterial({
      map: geruAlbedo,
      roughness: 0.46,
      metalness: 0.06,
      bumpMap: woodBump,
      bumpScale: 0.014,
    });
    const darkWalnutMat = new THREE.MeshStandardMaterial({
      color: 0x240b06,
      roughness: 0.54,
      metalness: 0.05,
      bumpMap: woodBump,
      bumpScale: 0.015,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6b64c,
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.58,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.9,
    });
    const copperMat = new THREE.MeshPhysicalMaterial({
      color: 0xc26e3a,
      metalness: 0.9,
      roughness: 0.24,
      clearcoat: 0.38,
      envMapIntensity: 1.7,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xe4b64f,
      metalness: 0.88,
      roughness: 0.22,
      envMapIntensity: 1.65,
    });
    const velvetMat = new THREE.MeshStandardMaterial({
      map: shamianaTex,
      roughness: 0.84,
      metalness: 0.08,
      envMapIntensity: 0.22,
    });
    const sandstoneMat = new THREE.MeshStandardMaterial({
      map: honeyStoneTex,
      roughness: 0.88,
      metalness: 0.02,
      bumpMap: stoneBump,
      bumpScale: 0.032,
      envMapIntensity: 0.22,
    });
    const creamSandstoneMat = new THREE.MeshStandardMaterial({
      map: creamStoneTex,
      roughness: 0.85,
      metalness: 0.02,
      bumpMap: stoneBump,
      bumpScale: 0.028,
      envMapIntensity: 0.22,
    });
    const redSandstoneMat = new THREE.MeshStandardMaterial({
      map: redTempleTex,
      roughness: 0.84,
      metalness: 0.03,
      bumpMap: stoneBump,
      bumpScale: 0.036,
      envMapIntensity: 0.2,
    });
    const whiteMarbleMat = new THREE.MeshPhysicalMaterial({
      map: createVeinedMarbleTexture('#e2d4bc', 'rgba(122, 102, 78, 0.36)', 'rgba(168, 146, 112, 0.24)'),
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.16,
      envMapIntensity: 0.42,
    });
    const darkMarbleMat = new THREE.MeshPhysicalMaterial({
      map: createVeinedMarbleTexture('#120c09', 'rgba(208, 162, 102, 0.32)', 'rgba(125, 88, 52, 0.24)'),
      roughness: 0.16,
      metalness: 0.12,
      clearcoat: 0.88,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.28,
    });
    const mauliMat = new THREE.MeshStandardMaterial({
      color: 0xcf1f21,
      roughness: 0.78,
      emissive: 0x200303,
    });

    // ── Exact Full-Resolution UV-Sliced cover_kavad.jpg Textures (Zero Blurry Downscale!) ──
    // One photograph, one texture. The frame and hinged panels share exact UV edges.
    let coverReady = false;
    const cover = document.querySelector('[data-layer="0"] img');
    const paint = cover ? new THREE.Texture(cover) :
      new THREE.TextureLoader().load('https://kavad44.wedding-media-3ks.pages.dev/assets/cover_kavad.jpg', () => { coverReady = true; });
    if (cover) {
      const useCover = () => {
        if (cover.naturalWidth) {
          paint.needsUpdate = true;
          coverReady = true;
        }
      };
      if (cover.complete) useCover();
      else cover.addEventListener('load', useCover, {once:true});
    }
    paint.colorSpace = THREE.SRGBColorSpace;
    paint.anisotropy = maxAniso;
    function cropFace(mesh, left, top, right, bottom) {
      const uv = mesh.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, left + uv.getX(i) * (right-left), 1-bottom + uv.getY(i) * (bottom-top));
      }
      uv.needsUpdate = true;
    }

    // ── Artisanal Geometry Builders ──
    function makeOrganicFlame(height = 0.14, radius = 0.036, coreColor = 0xfff3b8, outerColor = 0xff8d18) {
      const grp = new THREE.Group();
      const outerPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(radius * 0.92, height * 0.18),
        new THREE.Vector2(radius, height * 0.38),
        new THREE.Vector2(radius * 0.65, height * 0.66),
        new THREE.Vector2(radius * 0.18, height * 0.88),
        new THREE.Vector2(0.0, height),
      ];
      const outer = new THREE.Mesh(
        new THREE.LatheGeometry(outerPts, 14),
        new THREE.MeshBasicMaterial({ color: outerColor, transparent: true, opacity: 0.9 })
      );
      grp.add(outer);

      const corePts = outerPts.map((p) => new THREE.Vector2(p.x * 0.52, p.y * 0.66 + 0.004));
      const core = new THREE.Mesh(new THREE.LatheGeometry(corePts, 12), new THREE.MeshBasicMaterial({ color: coreColor }));
      grp.add(core);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowSpriteTex,
          color: 0xffb347,
          transparent: true,
          opacity: 0.62,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.scale.set(height * 1.9, height * 2.1, 1);
      halo.position.y = height * 0.42;
      grp.add(halo);

      return { grp, outer, core, halo };
    }

    function makeFlowerCluster(radius, colA, colB) {
      const grp = new THREE.Group();
      const basePetalMat = new THREE.MeshStandardMaterial({ color: colA, roughness: 0.56 });
      const innerPetalMat = new THREE.MeshStandardMaterial({ color: colB, roughness: 0.52 });
      const mainBall = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), basePetalMat);
      mainBall.scale.set(1, 0.78, 1);
      grp.add(mainBall);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.44, 7, 6), i % 2 === 0 ? basePetalMat : innerPetalMat);
        puff.position.set(Math.cos(a) * radius * 0.55, radius * 0.14, Math.sin(a) * radius * 0.55);
        grp.add(puff);
      }
      return grp;
    }

    function makeBrassUrli(radius = 0.18, height = 0.11, flowerColorA = 0xffa71a, flowerColorB = 0xd93040) {
      const grp = new THREE.Group();
      const pts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(radius * 0.54, 0.0),
        new THREE.Vector2(radius * 0.74, height * 0.24),
        new THREE.Vector2(radius * 1.0, height * 0.78),
        new THREE.Vector2(radius * 1.09, height),
        new THREE.Vector2(radius * 0.92, height),
        new THREE.Vector2(radius * 0.82, height * 0.34),
        new THREE.Vector2(0.0, height * 0.28),
      ];
      const vessel = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), brassMat);
      vessel.castShadow = !isSoftwareGl;
      vessel.receiveShadow = true;
      grp.add(vessel);

      const waterDisc = new THREE.Mesh(
        new THREE.CircleGeometry(radius * 0.88, 18),
        new THREE.MeshPhysicalMaterial({ color: 0x3b2210, roughness: 0.08, clearcoat: 1 })
      );
      waterDisc.rotation.x = -Math.PI / 2;
      waterDisc.position.y = height * 0.8;
      grp.add(waterDisc);

      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const dist = i === 0 ? 0 : radius * 0.46;
        const fl = makeFlowerCluster(radius * 0.19, flowerColorA, flowerColorB);
        fl.position.set(Math.cos(ang) * dist, height * 0.84, Math.sin(ang) * dist);
        grp.add(fl);
      }
      return grp;
    }

    function makeBrassKalash(scale = 1) {
      const grp = new THREE.Group();
      grp.scale.setScalar(scale);
      const pts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.058, 0.0),
        new THREE.Vector2(0.098, 0.065),
        new THREE.Vector2(0.09, 0.125),
        new THREE.Vector2(0.044, 0.165),
        new THREE.Vector2(0.068, 0.198),
        new THREE.Vector2(0.056, 0.198),
        new THREE.Vector2(0.036, 0.165),
      ];
      grp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), brassMat));

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x1b663a, roughness: 0.54 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 6), leafMat);
        leaf.scale.set(0.75, 1.9, 0.25);
        leaf.position.set(Math.cos(a) * 0.042, 0.208, Math.sin(a) * 0.042);
        leaf.rotation.set(Math.sin(a) * 0.55, a, -Math.cos(a) * 0.55);
        grp.add(leaf);
      }
      const coco = new THREE.Mesh(
        new THREE.SphereGeometry(0.044, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x6b3a17, roughness: 0.84 })
      );
      coco.scale.set(1, 1.18, 1);
      coco.position.y = 0.222;
      grp.add(coco);
      return grp;
    }

    function makeTurnedDiya(scale = 1) {
      const grp = new THREE.Group();
      grp.scale.setScalar(scale);
      const pts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.11, 0.0),
        new THREE.Vector2(0.095, 0.032),
        new THREE.Vector2(0.04, 0.09),
        new THREE.Vector2(0.044, 0.14),
        new THREE.Vector2(0.145, 0.202),
        new THREE.Vector2(0.155, 0.222),
        new THREE.Vector2(0.125, 0.222),
        new THREE.Vector2(0.02, 0.172),
        new THREE.Vector2(0.0, 0.166),
      ];
      const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), brassMat);
      bowl.castShadow = !isSoftwareGl;
      grp.add(bowl);

      const ghee = new THREE.Mesh(
        new THREE.CircleGeometry(0.115, 16),
        new THREE.MeshStandardMaterial({ color: 0xe6951a, roughness: 0.16, emissive: 0x3b1800 })
      );
      ghee.rotation.x = -Math.PI / 2;
      ghee.position.y = 0.198;
      grp.add(ghee);

      const flame = makeOrganicFlame(0.13, 0.034);
      flame.grp.position.set(0.038, 0.195, 0.038);
      grp.add(flame.grp);

      return { grp, flame };
    }

    function makeDiyaStambh(height = 0.86) {
      const grp = new THREE.Group();
      const pts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.105, 0.0),
        new THREE.Vector2(0.075, 0.05),
        new THREE.Vector2(0.03, height * 0.15),
        new THREE.Vector2(0.024, height * 0.45),
        new THREE.Vector2(0.082, height * 0.48),
        new THREE.Vector2(0.02, height * 0.51),
        new THREE.Vector2(0.018, height * 0.80),
        new THREE.Vector2(0.065, height * 0.83),
        new THREE.Vector2(0.016, height * 0.86),
        new THREE.Vector2(0.014, height),
      ];
      grp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 18), brassMat));
      [height * 0.49, height * 0.84, height + 0.01].forEach((ly, tier) => {
        const count = tier === 2 ? 1 : 4;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + tier;
          const r = tier === 2 ? 0 : tier === 0 ? 0.068 : 0.052;
          const fl = makeOrganicFlame(0.055, 0.015);
          fl.grp.position.set(Math.cos(a) * r, ly, Math.sin(a) * r);
          grp.add(fl.grp);
        }
      });
      return grp;
    }

    function makeHangingLantern() {
      const lant = new THREE.Group();
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.22, 6), brassMat);
      chain.position.y = 0.11;
      lant.add(chain);
      const cage = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.0, 0.02),
          new THREE.Vector2(0.044, 0.0),
          new THREE.Vector2(0.058, -0.055),
          new THREE.Vector2(0.042, -0.105),
          new THREE.Vector2(0.0, -0.138),
        ], 8),
        brassMat
      );
      lant.add(cage);
      const warmCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.033, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffdf85 })
      );
      warmCore.position.y = -0.058;
      lant.add(warmCore);
      return lant;
    }

    function makeCuspedMehrabArch(width, height, stoneMat) {
      const grp = new THREE.Group();
      const postX = width * 0.5;
      [-postX, postX].forEach((px) => {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), stoneMat);
        base.position.set(px, 0.06, 0);
        grp.add(base);

        const shaft = new THREE.Mesh(
          new THREE.LatheGeometry([
            new THREE.Vector2(0.056, 0),
            new THREE.Vector2(0.048, (height - 0.34) * 0.2),
            new THREE.Vector2(0.044, (height - 0.34) * 0.82),
            new THREE.Vector2(0.058, height - 0.34),
          ], 14),
          stoneMat
        );
        shaft.position.set(px, 0.12, 0);
        shaft.castShadow = !isSoftwareGl;
        grp.add(shaft);

        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.048, 0.08, 12), goldTrimMat);
        cap.position.set(px, height - 0.21, 0);
        grp.add(cap);
      });

      const wHalf = width * 0.5 + 0.07;
      const archH = 0.28;
      const archShape = new THREE.Shape();
      archShape.moveTo(-wHalf, 0);
      archShape.lineTo(-wHalf, archH);
      archShape.lineTo(wHalf, archH);
      archShape.lineTo(wHalf, 0);

      const steps = 5;
      const innerHalf = width * 0.45;
      for (let i = steps - 1; i >= 0; i--) {
        const x0 = -innerHalf + ((i + 1) / steps) * (innerHalf * 2);
        const x1 = -innerHalf + (i / steps) * (innerHalf * 2);
        const xm = (x0 + x1) * 0.5;
        const arcLift = Math.sin(((i + 0.5) / steps) * Math.PI) * 0.16;
        archShape.quadraticCurveTo(xm, 0.06 + arcLift, x1, Math.sin((i / steps) * Math.PI) * 0.1);
      }
      archShape.lineTo(-wHalf, 0);

      const archMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(archShape, {
          depth: 0.12,
          bevelEnabled: true,
          bevelSize: 0.012,
          bevelThickness: 0.012,
          bevelSegments: 2,
        }),
        stoneMat
      );
      archMesh.position.set(0, height - 0.19, -0.06);
      grp.add(archMesh);

      const friezeBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, 0.025, 0.15), goldTrimMat);
      friezeBar.position.set(0, height + 0.095, 0);
      grp.add(friezeBar);

      return grp;
    }

    function buildCarvedWoodDoor(optsDoor) {
      const {
        wDoor,
        hDoor,
        thick = 0.08,
        side = 'L',
        frontTex,
        innerTex,
        frameColor = 0x36110a,
        hasHinges = true,
        cleanFace = false,
      } = optsDoor;

      const pivot = new THREE.Group();
      const sign = side === 'L' ? 1 : -1;

      const body = new THREE.Group();
      body.position.x = sign * (wDoor * 0.5);
      pivot.add(body);

      const coreMat = new THREE.MeshStandardMaterial({
        color: frameColor,
        roughness: 0.48,
        metalness: 0.06,
        bumpMap: woodBump,
        bumpScale: 0.014,
      });

      const core = new THREE.Mesh(new THREE.BoxGeometry(wDoor, hDoor, thick), coreMat);
      core.castShadow = !isSoftwareGl;
      core.receiveShadow = true;
      body.add(core);

      if (frontTex) {
        const frontMat = cleanFace
          ? new THREE.MeshBasicMaterial({ map: frontTex, toneMapped: false })
          : new THREE.MeshStandardMaterial({
              map: frontTex,
              roughness: 0.46,
              metalness: 0.04,
              bumpMap: woodBump,
              bumpScale: 0.008,
            });
        const frontPlate = new THREE.Mesh(
          new THREE.PlaneGeometry(cleanFace ? wDoor : wDoor * 0.96, cleanFace ? hDoor : hDoor * 0.97),
          frontMat
        );
        frontPlate.position.z = thick * 0.5 + 0.002;
        body.add(frontPlate);
      }

      if (innerTex) {
        const innerPlate = new THREE.Mesh(
          new THREE.PlaneGeometry(cleanFace ? wDoor : wDoor * 0.96, cleanFace ? hDoor : hDoor * 0.97),
          new THREE.MeshStandardMaterial({
            map: innerTex,
            roughness: 0.46,
            metalness: 0.04,
            bumpMap: woodBump,
            bumpScale: 0.008,
          })
        );
        innerPlate.rotation.y = Math.PI;
        innerPlate.position.z = -thick * 0.5 - 0.002;
        body.add(innerPlate);
      }

      if (!cleanFace) {
        const stile = new THREE.Mesh(new THREE.BoxGeometry(0.036, hDoor * 0.98, thick + 0.016), coreMat);
        stile.position.x = sign * (wDoor * 0.478);
        body.add(stile);

        const brassFillet = new THREE.Mesh(new THREE.BoxGeometry(0.012, hDoor * 0.96, thick + 0.018), goldTrimMat);
        brassFillet.position.x = sign * (wDoor * 0.456);
        body.add(brassFillet);

        [-hDoor * 0.482, hDoor * 0.482].forEach((ry) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(wDoor * 0.98, 0.04, thick + 0.016), coreMat);
          rail.position.y = ry;
          body.add(rail);
        });
      }

      if (hasHinges && !cleanFace) {
        [-hDoor * 0.34, 0, hDoor * 0.34].forEach((hy) => {
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 12), brassMat);
          barrel.position.set(0, hy, thick * 0.38);
          pivot.add(barrel);
        });
      }

      return { pivot, body };
    }

    const interactables = [];
    function registerHit(obj, kind, payload = {}) {
      obj.userData.kavadHit = { kind, ...payload };
      interactables.push(obj);
    }

    // ════════════════════════════════════════════════════════════════
    // ZONE 0: EXACT REAL CHITTORGARH KAVAD GATE (Zero Blurry Overlay!)
    // Matches exact aspect ratio of painted cabinet in cover_kavad.jpg (605 x 867 => 0.698)
    // ════════════════════════════════════════════════════════════════
    const imageH = 2 * (6.9 - 0.072) * Math.tan(Math.PI / 9);
    const imageW = imageH * 768 / 1376;
    const jamb = 0.155, lintel = 0.188, sill = 0.762;
    const kH = imageH * (sill - lintel);
    const kW = imageW * (1 - 2*jamb);
    const kD = 0.62;
    const FLOOR_Y = -1.46;

    const kavadExterior = new THREE.Group();
    kavadExterior.position.set(0, 0.08, 0);
    scene.add(kavadExterior);

    // Subtle hidden diya flame shimmer aligned cleanly over the real brass diya (no blocking fake altar box!)
    const diyaObj = makeTurnedDiya(0.62);
    diyaObj.grp.position.set(0.86, FLOOR_Y + 0.06, 0.25);
    diyaObj.grp.visible = false;
    kavadExterior.add(diyaObj.grp);

    // Shrine Shell (Only real full-res painted door wings + slim dark walnut side depth revealed while swinging open!)
    const shrineShell = new THREE.Group();
    shrineShell.position.set(0, FLOOR_Y + kH / 2 - kavadExterior.position.y, 0);
    kavadExterior.add(shrineShell);

    await yieldForInput();
    const inner0L = createHeritageKavadWingTex({ woodHex: '#4F140E', nicheHex: '#691A12', accentHex: '#236647', motif: 'kalash', side: 'L' });
    const inner0R = createHeritageKavadWingTex({ woodHex: '#4F140E', nicheHex: '#691A12', accentHex: '#236647', motif: 'kalash', side: 'R' });

    const door0LObj = buildCarvedWoodDoor({
      wDoor: kW * 0.5,
      hDoor: kH,
      thick: 0.06,
      side: 'L',
      frontTex: paint,
      innerTex: inner0L,
      frameColor: 0x2b1108,
      hasHinges: false,
      cleanFace: true,
    });
    door0LObj.pivot.position.set(-kW * 0.5, 0, 0.04);
    shrineShell.add(door0LObj.pivot);

    const door0RObj = buildCarvedWoodDoor({
      wDoor: kW * 0.5,
      hDoor: kH,
      thick: 0.06,
      side: 'R',
      frontTex: paint,
      innerTex: inner0R,
      frameColor: 0x2b1108,
      hasHinges: false,
      cleanFace: true,
    });
    door0RObj.pivot.position.set(kW * 0.5, 0, 0.04);
    shrineShell.add(door0RObj.pivot);

    function framePiece(left, top, right, bottom) {
      const trim = new THREE.Mesh(
        new THREE.PlaneGeometry(imageW * (right-left), imageH * (bottom-top)),
        new THREE.MeshBasicMaterial({map: paint, toneMapped: false})
      );
      cropFace(trim, left, top, right, bottom);
      trim.position.set(imageW * ((left+right)/2 - 0.5), imageH * (lintel+sill-top-bottom)/2, 0.072);
      shrineShell.add(trim);
    }
    framePiece(0, 0, 1, lintel);
    framePiece(0, sill, 1, 1);
    framePiece(0, lintel, jamb, sill);
    framePiece(1-jamb, lintel, 1, sill);
    [door0LObj, door0RObj].forEach(({pivot}, index) => {
      pivot.traverse(mesh => {
        if (mesh.material?.map === paint) cropFace(mesh, index ? 0.5 : jamb, lintel, index ? 1-jamb : 0.5, sill);
      });
    });

    registerHit(door0LObj.pivot, 'door');
    registerHit(door0RObj.pivot, 'door');

    // Subtle delicate warm-gold shimmer ring over the real brass peacock lock (hidden once doors start opening)
    const latchPivot = new THREE.Group();
    latchPivot.position.set(0, -0.02, 0.12);
    const latchHitDisk = new THREE.Mesh(
      new THREE.CircleGeometry(0.45, 24),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
    );
    latchPivot.add(latchHitDisk);
    const latchRingMat = new THREE.MeshBasicMaterial({
      color: 0xf6c963,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const latchRing = new THREE.Mesh(new THREE.RingGeometry(0.145, 0.165, 36), latchRingMat);
    latchPivot.add(latchRing);
    registerHit(latchPivot, 'latch');
    shrineShell.add(latchPivot);

    // Dummy invisible mauli ribbon ref kept for clean progress animation compatibility
    const mauliRibbon = new THREE.Group();
    mauliRibbon.visible = false;
    shrineShell.add(mauliRibbon);

    // ════════════════════════════════════════════════════════════════
    // 4 INDIVIDUAL ROYAL COURTYARD STAGES + PORTAL TRANSITION GATES
    // ════════════════════════════════════════════════════════════════
    const corridorGroup = new THREE.Group();
    corridorGroup.position.set(0, 0.08, 0);
    corridorGroup.visible = false;
    scene.add(corridorGroup);

    // Painted Kavad Folding Wing & Courtyard Carpet Textures
    await yieldForInput();
    const emeraldTexL = createHeritageKavadWingTex({ woodHex: '#103626', nicheHex: '#184F37', goldHex: '#E5B856', accentHex: '#94211D', motif: 'lotus', side: 'L' });
    const emeraldTexR = createHeritageKavadWingTex({ woodHex: '#103626', nicheHex: '#184F37', goldHex: '#E5B856', accentHex: '#94211D', motif: 'lotus', side: 'R' });
    const indigoTexL = createHeritageKavadWingTex({ woodHex: '#101E44', nicheHex: '#192C61', goldHex: '#F0C45C', accentHex: '#9E1E2E', motif: 'peacock', side: 'L' });
    const indigoTexR = createHeritageKavadWingTex({ woodHex: '#101E44', nicheHex: '#192C61', goldHex: '#F0C45C', accentHex: '#9E1E2E', motif: 'peacock', side: 'R' });
    const sanctumTexL = createHeritageKavadWingTex({ woodHex: '#4E0E13', nicheHex: '#6F141C', goldHex: '#F7D26F', accentHex: '#1F6342', motif: 'kalash', side: 'L' });
    const sanctumTexR = createHeritageKavadWingTex({ woodHex: '#4E0E13', nicheHex: '#6F141C', goldHex: '#F7D26F', accentHex: '#1F6342', motif: 'kalash', side: 'R' });

    await yieldForInput();
    const haldiWalkTex = createCarpetTexture('#A84F0F', '#DFAA34', '#8B1A16');
    const mehendiWalkTex = createCarpetTexture('#164B34', '#DFAA34', '#9E1E2E');
    const sangeetWalkTex = createCarpetTexture('#5B0F1A', '#13224F', '#DFAC45');
    const vivahWalkTex = createCarpetTexture('#751313', '#F0C45C', '#1D5C3E');

    const stageGroundShadowTex = (() => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(128, 128, 28, 128, 128, 126);
      rg.addColorStop(0, 'rgba(14, 5, 3, 0.72)');
      rg.addColorStop(0.58, 'rgba(14, 5, 3, 0.42)');
      rg.addColorStop(0.84, 'rgba(14, 5, 3, 0.14)');
      rg.addColorStop(1, 'rgba(14, 5, 3, 0.0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();

    // Helper: Seamless Soft Feathered Alpha Mask so carpets/floors blend naturally into every real photograph!
    const featheredAlphaTex = (() => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(128, 128, 42, 128, 128, 126);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.68, '#f0f0f0');
      rg.addColorStop(0.88, '#555555');
      rg.addColorStop(1, '#000000');
      g.fillStyle = rg;
      g.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    })();

    const havanGlowFloorTex = (() => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(128, 128, 8, 128, 128, 124);
      rg.addColorStop(0, 'rgba(255, 165, 58, 0.58)');
      rg.addColorStop(0.45, 'rgba(255, 106, 22, 0.24)');
      rg.addColorStop(1, 'rgba(255, 65, 10, 0.0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();

    // Seamless Image-Matched Solid 3D Courtyard Platforms (Grounded Floors + Stepped Risers + Contact Shadows!)
    function addDeckCornerDiya(parent, x, y, z, scale = 0.55) {
      const d = new THREE.Group();
      d.position.set(x, y, z);
      d.scale.setScalar(scale);
      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.075, 0.045, 14),
        brassMat
      );
      dish.position.y = 0.022;
      d.add(dish);
      const ghee = new THREE.Mesh(
        new THREE.CircleGeometry(0.088, 12),
        new THREE.MeshBasicMaterial({ color: 0xf4a832 })
      );
      ghee.rotation.x = -Math.PI / 2;
      ghee.position.y = 0.046;
      d.add(ghee);
      const fl = makeOrganicFlame(0.09, 0.024);
      fl.grp.position.y = 0.046;
      d.add(fl.grp);
      parent.add(d);
    }

    function addDeckCornerBollard(parent, x, y, z, stoneMat, h = 0.14) {
      const b = new THREE.Group();
      b.position.set(x, y, z);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.11, h * 0.4, 0.11), stoneMat);
      plinth.position.y = h * 0.2;
      b.add(plinth);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.088, h * 0.55, 0.088), stoneMat);
      body.position.y = h * 0.65;
      b.add(body);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), goldTrimMat);
      cap.scale.set(1, 0.72, 1);
      cap.position.y = h * 0.98;
      b.add(cap);
      parent.add(b);
    }

    function attachCourtyardPlatform(chamberGrp, plinthMat, carpetTex, _texL, _texR, platformScaleZ = 1.0, mode = 'rug') {
      const isVivah = mode === 'dark-marble';
      const isMehendi = mode === 'water-edge';
      const isSangeet = mode === 'sangeet';

      const deckW = isVivah ? 2.24 : isSangeet ? 2.26 : isMehendi ? 2.22 : 2.10;
      const deckD = (isVivah ? 1.66 : 1.62) * platformScaleZ;
      const deckH = isSangeet ? 0.08 : isVivah ? 0.07 : isMehendi ? 0.085 : 0.05;
      const centerZ = 0.10;
      const frontZ = centerZ + deckD * 0.5;

      // Grounded directional shadow texture for seamless base fusion into the real photo floor
      const baseShadowMat = new THREE.MeshBasicMaterial({
        map: stageGroundShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: isVivah ? 0.85 : isSangeet ? 0.78 : isMehendi ? 0.68 : 0.62,
      });
      const dropShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(deckW + 1.05, deckD + 1.05),
        baseShadowMat
      );
      dropShadow.rotation.x = -Math.PI / 2;
      dropShadow.position.set(0, -deckH - 0.014, centerZ + 0.12);
      chamberGrp.add(dropShadow);

      // Tight dark ambient occlusion lip right under the front edge so slab looks heavy & planted
      const aoLip = new THREE.Mesh(
        new THREE.PlaneGeometry(deckW + 0.24, 0.42),
        new THREE.MeshBasicMaterial({
          map: stageGroundShadowTex,
          transparent: true,
          depthWrite: false,
          opacity: isVivah ? 0.9 : 0.72,
        })
      );
      aoLip.rotation.x = -Math.PI / 2;
      aoLip.position.set(0, -deckH - 0.01, frontZ + 0.08);
      chamberGrp.add(aoLip);

      // Photo-matched solid deck material (prevents bright floating grey/white slab contrast!)
      const vivahSlabMat = new THREE.MeshPhysicalMaterial({
        map: createVeinedMarbleTexture('#0b0705', 'rgba(186, 138, 72, 0.26)', 'rgba(92, 62, 34, 0.22)'),
        roughness: 0.18,
        metalness: 0.12,
        clearcoat: 0.82,
        clearcoatRoughness: 0.14,
        envMapIntensity: 0.16,
      });
      const sangeetSlabMat = new THREE.MeshStandardMaterial({
        map: createVeinedMarbleTexture('#b49b76', 'rgba(84, 62, 36, 0.34)', 'rgba(148, 120, 78, 0.24)'),
        roughness: 0.46,
        metalness: 0.05,
        envMapIntensity: 0.24,
      });
      const slabMat = isVivah
        ? vivahSlabMat
        : isSangeet
          ? sangeetSlabMat
          : isMehendi
            ? creamSandstoneMat
            : sandstoneMat;

      const mainDeck = new THREE.Mesh(
        new THREE.BoxGeometry(deckW, deckH, deckD),
        slabMat
      );
      mainDeck.position.set(0, -deckH * 0.5, centerZ);
      mainDeck.receiveShadow = true;
      chamberGrp.add(mainDeck);

      // Subtle molded stone base skirting recessed slightly beneath slab (grounds without bulky floating box look)
      const apronH = isMehendi ? 0.048 : 0.028;
      const apronMat = isVivah
        ? new THREE.MeshStandardMaterial({ color: 0x1e0e08, roughness: 0.72, metalness: 0.05 })
        : isSangeet
          ? new THREE.MeshStandardMaterial({ color: 0x4c3620, roughness: 0.76, metalness: 0.06 })
          : isMehendi
            ? new THREE.MeshStandardMaterial({ color: 0x2c473e, roughness: 0.72, metalness: 0.06 })
            : new THREE.MeshStandardMaterial({ color: 0x7c5530, roughness: 0.88, metalness: 0.02 });
      const apron = new THREE.Mesh(
        new THREE.BoxGeometry(deckW + 0.04, apronH, deckD + 0.04),
        apronMat
      );
      apron.position.set(0, -deckH - apronH * 0.45, centerZ);
      apron.receiveShadow = true;
      chamberGrp.add(apron);

      // Fine antique brass inlay fillet along the upper rim of the platform
      const rimFillet = new THREE.Mesh(
        new THREE.BoxGeometry(deckW + 0.018, 0.012, deckD + 0.018),
        goldTrimMat
      );
      rimFillet.position.set(0, -0.007, centerZ);
      chamberGrp.add(rimFillet);

      // Single sleek carved front step connecting deck smoothly down onto the real floor plane
      const stepMat = isVivah ? vivahSlabMat : isSangeet ? sangeetSlabMat : isMehendi ? creamSandstoneMat : sandstoneMat;
      const step1 = new THREE.Mesh(
        new THREE.BoxGeometry(isVivah ? 1.48 : 1.42, deckH * 0.62, 0.18),
        stepMat
      );
      step1.position.set(0, -deckH * 0.72, frontZ + 0.09);
      step1.receiveShadow = true;
      chamberGrp.add(step1);

      const step1Trim = new THREE.Mesh(
        new THREE.BoxGeometry(isVivah ? 1.50 : 1.44, 0.01, 0.19),
        goldTrimMat
      );
      step1Trim.position.set(0, -deckH * 0.42, frontZ + 0.09);
      chamberGrp.add(step1Trim);

      if (isVivah) {
        // Vivah: Ceremonial crimson-gold mat centered under havan & couple, exposing glossy dark temple marble around sides & pillars!
        const rug = new THREE.Mesh(
          new THREE.PlaneGeometry(1.48, 1.12 * platformScaleZ),
          new THREE.MeshStandardMaterial({
            map: carpetTex,
            roughness: 0.9,
            metalness: 0.04,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          })
        );
        rug.rotation.x = -Math.PI / 2;
        rug.position.set(0, 0.002, centerZ + 0.04);
        rug.receiveShadow = true;
        chamberGrp.add(rug);

        const fireFloorBounce = new THREE.Mesh(
          new THREE.PlaneGeometry(1.9, 1.55),
          new THREE.MeshBasicMaterial({
            map: havanGlowFloorTex,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            opacity: 0.62,
          })
        );
        fireFloorBounce.rotation.x = -Math.PI / 2;
        fireFloorBounce.position.set(0, 0.003, centerZ + 0.16);
        chamberGrp.add(fireFloorBounce);

        // Warm vertical fire-reflection streak spilling gently forward across the real glossy temple marble floor!
        const floorStreak = new THREE.Mesh(
          new THREE.PlaneGeometry(1.15, 0.85),
          new THREE.MeshBasicMaterial({
            map: havanGlowFloorTex,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            opacity: 0.42,
          })
        );
        floorStreak.rotation.x = -Math.PI / 2;
        floorStreak.position.set(0, -deckH - 0.012, frontZ + 0.34);
        chamberGrp.add(floorStreak);

        addDeckCornerDiya(chamberGrp, -deckW * 0.44, 0, frontZ - 0.12, 0.52);
        addDeckCornerDiya(chamberGrp, deckW * 0.44, 0, frontZ - 0.12, 0.52);
      } else if (isMehendi) {
        // Mehendi: Crisp woven emerald floral runner atop cream sandstone ghat-bridge deck anchored by two stone side piers dipping into the pool!
        const rug = new THREE.Mesh(
          new THREE.PlaneGeometry(1.88, 1.32 * platformScaleZ),
          new THREE.MeshStandardMaterial({
            map: carpetTex,
            roughness: 0.92,
            metalness: 0.02,
            opacity: 0.9,
            transparent: true,
          })
        );
        rug.rotation.x = -Math.PI / 2;
        rug.position.set(0, 0.002, centerZ);
        rug.receiveShadow = true;
        chamberGrp.add(rug);

        const waterEdgeGlow = new THREE.Mesh(
          new THREE.PlaneGeometry(deckW + 0.56, deckD + 0.52),
          new THREE.MeshBasicMaterial({
            color: 0x083d3a,
            alphaMap: featheredAlphaTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.48,
          })
        );
        waterEdgeGlow.rotation.x = -Math.PI / 2;
        waterEdgeGlow.position.set(0, -deckH - 0.032, centerZ + 0.10);
        chamberGrp.add(waterEdgeGlow);

        addDeckCornerBollard(chamberGrp, -deckW * 0.47, 0, frontZ - 0.08, creamSandstoneMat, 0.13);
        addDeckCornerBollard(chamberGrp, deckW * 0.47, 0, frontZ - 0.08, creamSandstoneMat, 0.13);
      } else if (isSangeet) {
        // Sangeet: Deep crimson-indigo zari carpet framed by warm candlelit marble border matching the real palace dais
        const rug = new THREE.Mesh(
          new THREE.PlaneGeometry(1.94, 1.34 * platformScaleZ),
          new THREE.MeshStandardMaterial({
            map: carpetTex,
            roughness: 0.88,
            metalness: 0.06,
          })
        );
        rug.rotation.x = -Math.PI / 2;
        rug.position.set(0, 0.002, centerZ);
        rug.receiveShadow = true;
        chamberGrp.add(rug);

        addDeckCornerDiya(chamberGrp, -deckW * 0.45, 0, frontZ - 0.1, 0.56);
        addDeckCornerDiya(chamberGrp, deckW * 0.45, 0, frontZ - 0.1, 0.56);
      } else {
        // Haldi: Woven saffron-terracotta dhurrie resting squarely on warm honey-sandstone courtyard platform
        const rug = new THREE.Mesh(
          new THREE.PlaneGeometry(1.78, 1.28 * platformScaleZ),
          new THREE.MeshStandardMaterial({
            map: carpetTex,
            roughness: 0.92,
            metalness: 0.02,
          })
        );
        rug.rotation.x = -Math.PI / 2;
        rug.position.set(0, 0.002, centerZ);
        rug.receiveShadow = true;
        chamberGrp.add(rug);

        addDeckCornerBollard(chamberGrp, -deckW * 0.46, 0, frontZ - 0.08, sandstoneMat, 0.1);
        addDeckCornerBollard(chamberGrp, deckW * 0.46, 0, frontZ - 0.08, sandstoneMat, 0.1);
        [-0.74, -0.54, 0.54, 0.74].forEach((mx, mi) => {
          const fl = makeFlowerCluster(0.025, mi % 2 === 0 ? 0xff9a16 : 0xffcb24, 0xd83226);
          fl.position.set(mx, 0.016, frontZ - 0.06);
          chamberGrp.add(fl);
        });
      }
    }

    // Build Transition Double-Gates (Only summoned while stepping forward between ceremonies!)
    const gateH = 2.86;
    const gateW = (gateH - 0.08) * 9/16;
    const gateTextures = [];
    const gateLoader = new THREE.TextureLoader();
    const gateBase = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
      ? '/cards/kavad-e-ishq/gates/'
      : 'https://kavad-gates.wedding-media-3ks.pages.dev/';
    function makeCorridorDoubleGate(gateZ, frameCol, texL, texR, runnerTex, artwork) {
      const gate = new THREE.Group();
      gate.position.set(0, FLOOR_Y + gateH * 0.5, gateZ);

      const frameMat = new THREE.MeshStandardMaterial({
        color: frameCol,
        roughness: 0.68,
        metalness: 0.02,
        bumpMap: woodBump,
        bumpScale: 0.014,
      });

      // Extend the jambs into a continuous wall with a stepped stone threshold.
      function trim(x, y, z, width, height, depth, material) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
        mesh.position.set(x,y,z);
        gate.add(mesh);
      }
      const floor = -gateH / 2;
      const stone = new THREE.MeshStandardMaterial({color: 0x965833, roughness: 0.84});
      const shadow = new THREE.MeshBasicMaterial({color: 0x2a100a});
      for (const side of [-1,1]) {
        trim(side*(gateW/2+2.1),0,-0.09,4,gateH,0.15,frameMat);
        trim(side*(gateW/2+0.15),0,0.03,0.022,gateH,0.2,goldTrimMat);
        trim(side*(gateW/2+0.26),0,0.02,0.045,gateH,0.15,goldTrimMat);
      }
      trim(0,gateH/2+2,-0.08,10,4,0.14,frameMat);
      trim(0,gateH/2+0.16,0,10,0.035,0.24,goldTrimMat);
      trim(0,floor-0.055,0,10,0.12,0.44,stone);
      trim(0,floor-0.006,0,10,0.018,0.045,goldTrimMat);
      trim(0,floor-0.11,0.13,10,0.04,0.74,shadow);
      trim(0,floor-0.18,0.18,10,0.11,0.95,stone);
      trim(0,floor-0.25,0.23,10,0.04,1.1,shadow);

      const frameHeader = new THREE.Mesh(new THREE.BoxGeometry(gateW + 0.36, 0.14, 0.24), frameMat);
      frameHeader.position.set(0, gateH * 0.5 + 0.04, 0);
      gate.add(frameHeader);

      const headerGold = new THREE.Mesh(new THREE.BoxGeometry(gateW + 0.38, 0.025, 0.26), goldTrimMat);
      headerGold.position.set(0, gateH * 0.5 - 0.03, 0);
      gate.add(headerGold);

      [-gateW * 0.5 - 0.08, gateW * 0.5 + 0.08].forEach((px) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, gateH + 0.1, 0.22), frameMat);
        post.position.set(px, 0, 0);
        gate.add(post);
      });

      // The jambs and both leaves sample one continuous picture. Keep the
      // original entrance visible as a fallback while the new JPEG loads.
      const height = gateH - 0.08;
      const faceZ = 0.072;
      const inset = 0.014;
      const span = 1 - 2*inset;
      const frontMaterials = [];
      const texture = gateLoader.load(gateBase + artwork + '.jpg', ready => {
        for (const material of frontMaterials) {
          material.map = ready;
          material.color.set(0xf4e2ce);
        }
      });
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAniso;
      gateTextures.push(texture);
      function wing(left, innerTex) {
        const { pivot } = buildCarvedWoodDoor({
          wDoor: gateW / 2, hDoor: height, thick: 0.09,
          side: left ? 'L' : 'R', frameColor: 0x381c0e,
          frontTex: paint, innerTex, cleanFace: true, hasHinges: false,
        });
        pivot.position.set((left ? -1 : 1) * gateW / 2, 0, faceZ - 0.047);
        pivot.traverse(mesh => {
          if (mesh.material?.map === paint) {
            frontMaterials.push(mesh.material);
            cropFace(mesh, left ? inset : 0.5, inset, left ? 0.5 : 1-inset, 1-inset);
          }
        });
        gate.add(pivot);
        registerHit(pivot, 'door');
        return pivot;
      }
      const dL = wing(true, texL);
      const dR = wing(false, texR);
      function casing(l,t,r,b) {
        const edge = new THREE.Mesh(new THREE.PlaneGeometry(gateW*(r-l)/span, height*(b-t)/span),
          new THREE.MeshBasicMaterial({map:paint, toneMapped:false}));
        frontMaterials.push(edge.material);
        cropFace(edge,l,t,r,b);
        edge.position.set(gateW*((l+r)/2-0.5)/span, height*(1-t-b)/(2*span), 0.135);
        gate.add(edge);
      }
      casing(0,0,1,inset);
      casing(0,inset,inset,1-inset);
      casing(1-inset,inset,1,1-inset);
      casing(0,1-inset,1,1);

      const runner = new THREE.Mesh(new THREE.PlaneGeometry(gateW, 12),
        new THREE.MeshStandardMaterial({map: runnerTex, roughness: 0.96}));
      runner.rotation.x = -Math.PI/2;
      runner.position.set(0,FLOOR_Y+0.012,gateZ-2);
      runner.receiveShadow = true;
      corridorGroup.add(runner);
      gate.visible = false;
      corridorGroup.add(gate);
      return { gate, dL, dR, runner };
    }

    const gate1 = makeCorridorDoubleGate(-13.8, 0x0f3223, emeraldTexL, emeraldTexR, mehendiWalkTex, 'mehendi');
    const gate2 = makeCorridorDoubleGate(-25.8, 0x0f1b3d, indigoTexL, indigoTexR, sangeetWalkTex, 'sangeet');
    const gate3 = makeCorridorDoubleGate(-37.8, 0x450c11, sanctumTexL, sanctumTexR, vivahWalkTex, 'vivah');

    // ════════════════════════════════════════════════════════════════
    // 3D ARTISANAL RAJASTHANI CHARACTER BUILDER (Bride, Groom & 6-8 Family/Folk)
    // ════════════════════════════════════════════════════════════════
    const charHairMat = new THREE.MeshStandardMaterial({ color: 0x16100e, roughness: 0.78 });
    const charWhiteHairMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.72 });
    const charEyeMat = new THREE.MeshStandardMaterial({ color: 0x140c0a, roughness: 0.25 });
    const charLipMat = new THREE.MeshStandardMaterial({ color: 0xa63c3a, roughness: 0.55 });
    const charBindiMat = new THREE.MeshStandardMaterial({ color: 0xc91a24, roughness: 0.4 });
    const charTilakMat = new THREE.MeshStandardMaterial({ color: 0xee8f1a, roughness: 0.48 });
    const charGajraMat = new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.62 });
    const charChuridarMat = new THREE.MeshStandardMaterial({ color: 0xf2e4ca, roughness: 0.76 });
    const charShadowGeo = new THREE.CircleGeometry(0.165, 18);
    const charShadowMat = new THREE.MeshBasicMaterial({ map: stageGroundShadowTex, transparent: true, depthWrite: false, opacity: 0.84 });
    const charJoints = { haldiActors: [], mehendiActors: [], sangeetActors: [], vivahActors: [] };

    function buildRajasthaniFigure(cfg) {
      const {
        gender = 'female', // 'female' | 'male'
        role = 'guest', // 'bride' | 'groom' | 'pandit' | 'elder' | 'musician' | 'guest'
        pose = 'standing', // 'standing' | 'seated'
        primaryCol = 0xa81c28,
        secondaryCol = 0xf2b428,
        turbanCol = 0xd6361c,
        skinCol = 0xd29468,
        armStyle = 'namaste', // 'namaste' | 'blessing' | 'apply' | 'tray' | 'drum' | 'bow' | 'dance' | 'clap' | 'aahuti' | 'relaxed'
        varmala = false,
        elderHair = false,
        scale = 1.0,
        hitKind = 'couple',
        hitMeta = null,
      } = cfg;

      const root = new THREE.Group();
      root.scale.setScalar(scale);

      const skinMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.74, metalness: 0.0, envMapIntensity: 0.25 });
      const outfitMat = new THREE.MeshStandardMaterial({
        color: primaryCol,
        roughness: 0.72,
        metalness: 0.05,
        bumpMap: stoneBump,
        bumpScale: 0.005,
        envMapIntensity: 0.25,
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: secondaryCol,
        roughness: 0.54,
        metalness: 0.24,
        envMapIntensity: 0.55,
      });
      const safaMat = new THREE.MeshStandardMaterial({
        color: turbanCol,
        roughness: 0.72,
        metalness: 0.04,
        envMapIntensity: 0.22,
      });

      const contact = new THREE.Mesh(charShadowGeo, charShadowMat);
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = 0.004;
      root.add(contact);

      let waistY = 0.42;
      let shoulderY = 0.57;
      let headY = 0.685;

      if (pose === 'standing') {
        if (gender === 'female') {
          // Flowing flared Zari Lehenga / Saree skirt
          const skirt = new THREE.Mesh(
            new THREE.LatheGeometry([
              new THREE.Vector2(0.0, 0.0),
              new THREE.Vector2(0.155, 0.0),
              new THREE.Vector2(0.132, 0.16),
              new THREE.Vector2(0.095, 0.32),
              new THREE.Vector2(0.072, 0.43),
            ], 18),
            outfitMat
          );
          skirt.castShadow = !isSoftwareGl;
          root.add(skirt);

          const hemZari = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.013, 8, 22), goldTrimMat);
          hemZari.rotation.x = Math.PI / 2;
          hemZari.position.y = 0.015;
          root.add(hemZari);

          const midZari = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.008, 6, 20), accentMat);
          midZari.rotation.x = Math.PI / 2;
          midZari.position.y = 0.16;
          root.add(midZari);

          // Choli torso
          const choli = new THREE.Mesh(
            new THREE.LatheGeometry([
              new THREE.Vector2(0.068, 0.42),
              new THREE.Vector2(0.082, 0.5),
              new THREE.Vector2(0.074, 0.575),
              new THREE.Vector2(0.032, 0.6),
            ], 16),
            role === 'bride' ? outfitMat : accentMat
          );
          root.add(choli);

          // Diagonal Saree / Odhni drape across torso & shoulder
          const drapeCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.075, 0.36, 0.045),
            new THREE.Vector3(0.0, 0.49, 0.072),
            new THREE.Vector3(0.068, 0.585, 0.01),
            new THREE.Vector3(0.045, 0.44, -0.072),
          ]);
          root.add(new THREE.Mesh(new THREE.TubeGeometry(drapeCurve, 14, 0.022, 8, false), accentMat));
          waistY = 0.43;
          shoulderY = 0.56;
          headY = 0.665;
        } else {
          // Churidar legs + Royal Sherwani / Achkan coat
          [-0.04, 0.04].forEach((lx) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.24, 10), charChuridarMat);
            leg.position.set(lx, 0.12, 0);
            root.add(leg);
            const mojari = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 0.078), goldTrimMat);
            mojari.position.set(lx, 0.014, 0.015);
            root.add(mojari);
          });

          const coat = new THREE.Mesh(
            new THREE.LatheGeometry([
              new THREE.Vector2(0.115, 0.14),
              new THREE.Vector2(0.092, 0.34),
              new THREE.Vector2(0.08, 0.42),
              new THREE.Vector2(0.094, 0.54),
              new THREE.Vector2(0.078, 0.6),
              new THREE.Vector2(0.034, 0.625),
            ], 16),
            outfitMat
          );
          coat.castShadow = !isSoftwareGl;
          root.add(coat);

          const kamarbandh = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.086, 0.046, 16), accentMat);
          kamarbandh.position.y = 0.415;
          root.add(kamarbandh);

          const buttonPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.2, 0.015), goldTrimMat);
          buttonPlacket.position.set(0, 0.5, 0.084);
          root.add(buttonPlacket);

          const stoleCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.075, 0.605, 0.0),
            new THREE.Vector3(-0.035, 0.52, 0.085),
            new THREE.Vector3(0.055, 0.39, 0.08),
            new THREE.Vector3(0.082, 0.25, 0.04),
          ]);
          root.add(new THREE.Mesh(new THREE.TubeGeometry(stoleCurve, 14, 0.02, 8, false), accentMat));
          waistY = 0.42;
          shoulderY = 0.575;
          headY = 0.695;
        }
      } else {
        // Cross-legged seated silhouette (flush at y = 0 on Patla / Jhoola / Masnad / Floor)
        const baseRadius = gender === 'female' ? 0.165 : 0.145;
        const seatedSkirt = new THREE.Mesh(
          new THREE.LatheGeometry([
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(baseRadius, 0.0),
            new THREE.Vector2(baseRadius * 0.94, 0.075),
            new THREE.Vector2(0.075, 0.135),
          ], 16),
          gender === 'female' ? outfitMat : (role === 'pandit' ? accentMat : charChuridarMat)
        );
        root.add(seatedSkirt);

        if (gender === 'female') {
          const lapZari = new THREE.Mesh(new THREE.TorusGeometry(baseRadius * 0.95, 0.011, 8, 20), goldTrimMat);
          lapZari.rotation.x = Math.PI / 2;
          lapZari.position.y = 0.016;
          root.add(lapZari);
        }

        const torsoMat = role === 'pandit' ? skinMat : outfitMat;
        const torso = new THREE.Mesh(
          new THREE.LatheGeometry([
            new THREE.Vector2(0.072, 0.12),
            new THREE.Vector2(0.086, 0.22),
            new THREE.Vector2(0.078, 0.305),
            new THREE.Vector2(0.032, 0.335),
          ], 16),
          torsoMat
        );
        root.add(torso);

        // Seated Dupatta / Angavastram drape
        const sDrape = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.075, 0.31, 0.0),
          new THREE.Vector3(0.0, 0.23, 0.08),
          new THREE.Vector3(0.075, 0.14, 0.065),
        ]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(sDrape, 12, 0.02, 7, false), role === 'pandit' ? outfitMat : accentMat));

        if (role === 'pandit') {
          const janeu = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.005, 6, 18), charGajraMat);
          janeu.rotation.set(0.35, 0.4, 0.72);
          janeu.position.y = 0.22;
          root.add(janeu);
        }
        waistY = 0.13;
        shoulderY = 0.285;
        headY = 0.405;
      }

      // Neck & Head Group
      const headGrp = new THREE.Group();
      headGrp.position.set(0, headY, 0.005);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.052, 10), skinMat);
      neck.position.y = -0.058;
      headGrp.add(neck);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.066, 16, 14), skinMat);
      head.scale.set(0.95, 1.05, 0.98);
      head.castShadow = !isSoftwareGl;
      headGrp.add(head);

      // Expressive sculpted face details (Almond Eyes w/ Sclera + Catchlight, Ears, Soft Nose, Smile)
      const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.25 });
      const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      [-0.021, 0.021].forEach((ex) => {
        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), scleraMat);
        sclera.scale.set(1.25, 0.85, 0.5);
        sclera.position.set(ex, 0.007, 0.056);
        headGrp.add(sclera);
        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0058, 8, 6), charEyeMat);
        iris.position.set(ex, 0.007, 0.0605);
        headGrp.add(iris);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0018, 5, 4), glintMat);
        glint.position.set(ex + 0.002, 0.009, 0.0655);
        headGrp.add(glint);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.0036, 0.005), elderHair ? charWhiteHairMat : charHairMat);
        brow.position.set(ex, 0.019, 0.059);
        headGrp.add(brow);
      });
      [-0.061, 0.061].forEach((earX) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.011, 7, 6), skinMat);
        ear.scale.set(0.55, 1.15, 0.72);
        ear.position.set(earX, -0.002, 0.002);
        headGrp.add(ear);
      });
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 8, 6), skinMat);
      nose.scale.set(0.7, 1.15, 1.25);
      nose.position.set(0, -0.004, 0.064);
      headGrp.add(nose);
      const smile = new THREE.Mesh(new THREE.TorusGeometry(0.0105, 0.0028, 6, 10, Math.PI), charLipMat);
      smile.rotation.z = Math.PI;
      smile.position.set(0, -0.021, 0.056);
      headGrp.add(smile);

      if (gender === 'female') {
        const bindi = new THREE.Mesh(new THREE.CircleGeometry(0.0065, 10), charBindiMat);
        bindi.position.set(0, 0.024, 0.064);
        headGrp.add(bindi);

        const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.069, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), elderHair ? charWhiteHairMat : charHairMat);
        hairCap.rotation.x = -0.35;
        hairCap.position.set(0, 0.006, -0.008);
        headGrp.add(hairCap);

        const juda = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), elderHair ? charWhiteHairMat : charHairMat);
        juda.position.set(0, -0.012, -0.068);
        headGrp.add(juda);
        const gajra = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.009, 6, 12), charGajraMat);
        gajra.position.set(0, -0.012, -0.064);
        headGrp.add(gajra);

        if (role === 'bride') {
          const tikka = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), goldTrimMat);
          tikka.position.set(0, 0.038, 0.061);
          headGrp.add(tikka);
          [-0.064, 0.064].forEach((jx) => {
            const jhumka = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.022, 8), brassMat);
            jhumka.position.set(jx, -0.025, 0.01);
            headGrp.add(jhumka);
          });
          // Bridal Ghoonghat Veil flowing gracefully behind head
          const veil = new THREE.Mesh(
            new THREE.SphereGeometry(0.095, 14, 10, 0, Math.PI, 0, Math.PI * 0.72),
            new THREE.MeshStandardMaterial({ color: primaryCol, roughness: 0.62, side: THREE.DoubleSide })
          );
          veil.rotation.y = Math.PI;
          veil.rotation.x = 0.25;
          veil.position.set(0, -0.02, -0.015);
          headGrp.add(veil);
        }
      } else {
        const tilak = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.02, 0.005), role === 'pandit' ? charTilakMat : charBindiMat);
        tilak.position.set(0, 0.025, 0.064);
        headGrp.add(tilak);

        if (role === 'groom' || role === 'elder' || role === 'musician') {
          const stache = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0038, 6, 10, Math.PI * 0.85), elderHair ? charWhiteHairMat : charHairMat);
          stache.rotation.z = 0.22;
          stache.position.set(0, -0.018, 0.061);
          headGrp.add(stache);
        }

        if (role !== 'pandit') {
          // Layered Rajasthani Safa / Pagdi Turban
          const safaBase = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.026, 10, 18), safaMat);
          safaBase.rotation.set(Math.PI / 2 - 0.14, 0, 0.08);
          safaBase.position.set(0, 0.044, -0.004);
          headGrp.add(safaBase);

          const safaCrown = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), safaMat);
          safaCrown.scale.set(1.04, 0.68, 1.04);
          safaCrown.position.set(0, 0.056, -0.004);
          headGrp.add(safaCrown);

          const safaRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.007, 6, 18), goldTrimMat);
          safaRibbon.rotation.set(Math.PI / 2 - 0.14, 0, -0.1);
          safaRibbon.position.set(0, 0.046, 0);
          headGrp.add(safaRibbon);

          if (role === 'groom') {
            const sarpech = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), brassMat);
            sarpech.position.set(0.012, 0.066, 0.064);
            headGrp.add(sarpech);
            const kalgi = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.058, 8), charGajraMat);
            kalgi.rotation.z = -0.22;
            kalgi.position.set(0.016, 0.1, 0.058);
            headGrp.add(kalgi);
          }
        } else {
          // Pandit Shikha crown tuft
          const panditCap = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), charWhiteHairMat);
          panditCap.position.y = 0.005;
          headGrp.add(panditCap);
          const shikha = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.036, 8), charWhiteHairMat);
          shikha.position.set(0, 0.065, -0.035);
          shikha.rotation.x = -0.5;
          headGrp.add(shikha);
        }
      }
      root.add(headGrp);

      // Haar / Bridal Necklace & Optional Varmala Wedding Garland
      const haar = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.0085, 7, 16), goldTrimMat);
      haar.rotation.x = Math.PI / 2 - 0.25;
      haar.position.set(0, shoulderY + 0.015, 0.034);
      root.add(haar);

      if (varmala) {
        const vmGroup = new THREE.Group();
        for (let vi = 0; vi < 11; vi++) {
          const t = (vi / 10) * Math.PI;
          const vx = Math.cos(t) * 0.068;
          const vy = shoulderY - 0.01 - Math.sin(t) * 0.105;
          const vz = 0.055 + Math.sin(t) * 0.038;
          const fb = new THREE.Mesh(
            new THREE.SphereGeometry(0.017, 6, 5),
            new THREE.MeshStandardMaterial({ color: vi % 2 === 0 ? 0xff9b18 : 0xd92544, roughness: 0.56 })
          );
          fb.position.set(vx, vy, vz);
          vmGroup.add(fb);
        }
        root.add(vmGroup);
      }

      // Articulated Arms (Sleeves + Forearms + Palms + Held Props!)
      const leftArmPivot = new THREE.Group();
      leftArmPivot.position.set(-0.088, shoulderY, 0);
      const rightArmPivot = new THREE.Group();
      rightArmPivot.position.set(0.088, shoulderY, 0);

      function buildArmMeshes(pivot, isLeft) {
        const armSleeveMat = role === 'pandit' ? skinMat : outfitMat;
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.02, 0.115, 8), armSleeveMat);
        upper.position.y = -0.055;
        pivot.add(upper);

        const forePivot = new THREE.Group();
        forePivot.position.y = -0.11;
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.105, 8), skinMat);
        forearm.position.y = -0.05;
        forePivot.add(forearm);

        if (gender === 'female') {
          const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 6, 12), role === 'bride' ? charBindiMat : goldTrimMat);
          bangle.rotation.x = Math.PI / 2;
          bangle.position.y = -0.085;
          forePivot.add(bangle);
        }
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 7), skinMat);
        hand.position.y = -0.108;
        forePivot.add(hand);
        pivot.add(forePivot);
        return { forePivot, hand };
      }
      const lArm = buildArmMeshes(leftArmPivot, true);
      const rArm = buildArmMeshes(rightArmPivot, false);

      // Pose Arm Kinematics & Hand-Held Props
      if (armStyle === 'namaste') {
        leftArmPivot.rotation.set(-0.62, 0, -0.34);
        lArm.forePivot.rotation.set(-0.85, 0, 0.55);
        rightArmPivot.rotation.set(-0.62, 0, 0.34);
        rArm.forePivot.rotation.set(-0.85, 0, -0.55);
      } else if (armStyle === 'blessing') {
        leftArmPivot.rotation.set(-0.22, 0, -0.16);
        lArm.forePivot.rotation.set(-0.55, 0, 0.25);
        rightArmPivot.rotation.set(-1.12, 0, 0.14);
        rArm.forePivot.rotation.set(-0.35, 0, -0.1);
      } else if (armStyle === 'apply') {
        leftArmPivot.rotation.set(-0.35, 0, -0.2);
        lArm.forePivot.rotation.set(-0.65, 0, 0.3);
        rightArmPivot.rotation.set(-1.18, 0, 0.12);
        rArm.forePivot.rotation.set(-0.18, 0, 0);
        const durbha = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.085, 6), charTilakMat);
        durbha.position.set(0, -0.135, 0.015);
        durbha.rotation.x = 0.5;
        rArm.forePivot.add(durbha);
      } else if (armStyle === 'tray') {
        leftArmPivot.rotation.set(-0.68, 0, -0.18);
        lArm.forePivot.rotation.set(-0.62, 0, 0.32);
        rightArmPivot.rotation.set(-0.68, 0, 0.18);
        rArm.forePivot.rotation.set(-0.62, 0, -0.32);
        const miniThali = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.012, 14), brassMat);
        miniThali.position.set(0, shoulderY - 0.12, 0.145);
        root.add(miniThali);
        const miniKatori = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.022, 10), charTilakMat);
        miniKatori.position.set(0, shoulderY - 0.105, 0.145);
        root.add(miniKatori);
      } else if (armStyle === 'drum') {
        leftArmPivot.rotation.set(-0.78, 0, -0.22);
        lArm.forePivot.rotation.set(-0.55, 0, 0.15);
        rightArmPivot.rotation.set(-0.78, 0, 0.22);
        rArm.forePivot.rotation.set(-0.55, 0, -0.15);
      } else if (armStyle === 'bow') {
        leftArmPivot.rotation.set(-0.85, 0, -0.24);
        lArm.forePivot.rotation.set(-0.45, 0, 0.12);
        rightArmPivot.rotation.set(-0.62, 0, 0.35);
        rArm.forePivot.rotation.set(-0.72, 0, -0.25);
      } else if (armStyle === 'dance') {
        leftArmPivot.rotation.set(-0.25, 0, -0.78);
        lArm.forePivot.rotation.set(-0.45, 0, -0.2);
        rightArmPivot.rotation.set(-2.25, 0, 0.48);
        rArm.forePivot.rotation.set(-0.55, 0, 0.45);
      } else if (armStyle === 'clap') {
        leftArmPivot.rotation.set(-0.85, 0, -0.35);
        lArm.forePivot.rotation.set(-0.65, 0, 0.45);
        rightArmPivot.rotation.set(-0.85, 0, 0.35);
        rArm.forePivot.rotation.set(-0.65, 0, -0.45);
      } else if (armStyle === 'aahuti') {
        leftArmPivot.rotation.set(-0.48, 0, -0.22);
        lArm.forePivot.rotation.set(-0.75, 0, 0.35);
        rightArmPivot.rotation.set(-0.96, 0, 0.12);
        rArm.forePivot.rotation.set(-0.32, 0, -0.15);
        const sruva = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.12, 6), brassMat);
        sruva.rotation.x = Math.PI / 2;
        sruva.position.set(0, -0.11, 0.05);
        rArm.forePivot.add(sruva);
      } else {
        leftArmPivot.rotation.set(-0.25, 0, -0.14);
        rightArmPivot.rotation.set(-0.25, 0, 0.14);
      }

      root.add(leftArmPivot);
      root.add(rightArmPivot);
      registerHit(root, hitKind, hitMeta || {});
      return { root, headGrp, leftArmPivot, rightArmPivot, lFore: lArm.forePivot, rFore: rArm.forePivot, baseWaistY: waistY };
    }

    // ── Procedural High-DPI Indian Wedding Stage Backdrop Banner Builder ──
    const BANNER_THEMES = {
      haldi: {
        bgTop: '#7D2806', bgMid: '#C76506', bgBot: '#5E1B03',
        border: '#FFD873', accent: '#FFE8A3', petal: '#FFB822', ribbon: 'rgba(64,18,2,0.82)',
        kickerEn: '॥ SHUBH HALDI ॥', kickerHi: '॥ शुभ हल्दी एवं कंकू तिलक ॥',
        titleEn: 'Haldi & Kanku Tilak', titleHi: 'हल्दी एवं कंकू तिलक',
        dateEn: 'Fri, 12 Feb 2027', dateHi: 'शुक्रवार, 12 फ़रवरी 2027',
        timeEn: '11:00 AM Onwards', timeHi: 'प्रातः 11:00 बजे से',
        venueEn: 'Surya Chowk Courtyard', venueHi: 'सूर्य चौक आँगन, उदयपुर',
        motif: 'marigold',
      },
      mehendi: {
        bgTop: '#083324', bgMid: '#136044', bgBot: '#052218',
        border: '#F3CB6E', accent: '#FFF0C2', petal: '#F47BA4', ribbon: 'rgba(4,28,20,0.84)',
        kickerEn: '॥ SHUBH MEHENDI ॥', kickerHi: '॥ शुभ मेहंदी उत्सव ॥',
        titleEn: 'Mehendi & Floral Jhoola', titleHi: 'मेहंदी एवं पुष्प झूला',
        dateEn: 'Sat, 13 Feb 2027', dateHi: 'शनिवार, 13 फ़रवरी 2027',
        timeEn: '1:30 PM – 4:30 PM', timeHi: 'दोपहर 1:30 – 4:30 बजे',
        venueEn: 'Bageecha Jal Mahal Lawn', venueHi: 'बगीचा जल महल प्रांगण',
        motif: 'lotus',
      },
      sangeet: {
        bgTop: '#0F1842', bgMid: '#1E3378', bgBot: '#090F2A',
        border: '#F5CE71', accent: '#FFF1CA', petal: '#FFD875', ribbon: 'rgba(8,12,36,0.86)',
        kickerEn: '॥ ROYAL SANGEET NIGHT ॥', kickerHi: '॥ शाही संगीत संध्या ॥',
        titleEn: 'Sangeet & Ravanhatha Night', titleHi: 'संगीत एवं रावणहत्था महफ़िल',
        dateEn: 'Sat, 13 Feb 2027', dateHi: 'शनिवार, 13 फ़रवरी 2027',
        timeEn: '7:30 PM Onwards', timeHi: 'रात्रि 7:30 बजे से',
        venueEn: 'Chandra Darbar Hall', venueHi: 'चंद्र दरबार हॉल, उदयपुर',
        motif: 'stars',
      },
      vivah: {
        bgTop: '#560A13', bgMid: '#941521', bgBot: '#3C060C',
        border: '#F7D275', accent: '#FFF0C4', petal: '#FF9B26', ribbon: 'rgba(52,5,10,0.86)',
        kickerEn: '॥ SHUBH VIVAH · SAAT PHERE ॥', kickerHi: '॥ शुभ विवाह एवं सप्तपदी ॥',
        titleEn: 'Sacred Vivah Mandap', titleHi: 'पावन विवाह मंडप एवं फेरे',
        dateEn: 'Sun, 14 Feb 2027', dateHi: 'रविवार, 14 फ़रवरी 2027',
        timeEn: '6:45 PM Muhurat', timeHi: 'सायं 6:45 शुभ मुहूर्त',
        venueEn: 'Garbhagriha Sandstone Mandap', venueHi: 'गर्भगृह लाल पाषाण मंडप',
        motif: 'kalash',
      },
    };

    const eventBanners = [];
    // At reading distance draw live text in CSS pixels, outside WebGL's mipmap
    // and antialiasing passes. The painted face stays in place behind doors.
    const projectionSize = new THREE.Vector2();
    const corner = new THREE.Vector3();
    const measure = document.createElement('canvas').getContext('2d');
    function positionEventLabels() {
      const stage = Math.round(currentProgress * 4);
      const { x:vw, y:vh } = renderer.getSize(projectionSize);
      for (const entry of eventBanners) {
        const {label,face,stageIdx,width,height} = entry;
        if (stage !== stageIdx || Math.abs(currentProgress * 4 - stage) > 0.28) {
          if (!label.hidden) label.hidden = true;
          continue;
        }
        const point = (x,y) => corner.set(x,y,0).applyMatrix4(face.matrixWorld).project(camera);
        const top = (1-point(0,height/2).y)*vh/2;
        const bottom = (1-point(0,-height/2).y)*vh/2;
        const left = (1+point(-width/2,0).x)*vw/2;
        const right = (1+point(width/2,0).x)*vw/2;
        const w = Math.round((right-left)*0.91);
        const h = Math.round((bottom-top)*0.84);
        if (w < 80 || h < 32 || bottom < 0 || top > vh || w > vw*1.15) {
          label.hidden = true;
          continue;
        }
        label.hidden = false;
        label.style.left = Math.round((left+right-w)/2)+'px';
        label.style.top = Math.round((top+bottom-h)/2)+'px';
        if (entry.size === w+'x'+h) continue;
        entry.size = w+'x'+h;
        label.style.width = w+'px';
        label.style.height = h+'px';
        const ratios = label.lang === 'hi' ? [0.112,0.192,0.145,0.128,0.128] : [0.115,0.218,0.159,0.137,0.137];
        Array.from(label.children).forEach((line,i) => {
          const family = i === 1 ? 'Georgia, serif' : 'Arial, sans-serif';
          const weight = i === 4 ? 500 : 700;
          measure.font = weight+' 100px '+family;
          const fit = (w-12)*100/Math.max(1,measure.measureText(line.textContent).width);
          line.style.font = weight+' '+Math.min(ratios[i]*h,fit).toFixed(2)+'px/1.1 '+family;
        });
      }
    }
    function drawWeddingBanner(entry, info) {
      const { ctx, canvas, texture, theme, stageIdx } = entry;
      const W = canvas.width;
      const H = canvas.height;
      const hi = info?.lang === 'hi';
      const ev = (info?.events && info.events[stageIdx - 1]) || null;

      const groom = String((hi ? (info?.groomHi || info?.groom) : info?.groom) || (hi ? 'आरव' : 'Aarav')).trim();
      const bride = String((hi ? (info?.brideHi || info?.bride) : info?.bride) || (hi ? 'मीरा' : 'Meera')).trim();
      const title = String((hi ? (ev?.titleHi ?? theme.titleHi) : (ev?.titleEn ?? theme.titleEn)) || '').trim();
      const dateStr = String((hi ? (ev?.dateHi ?? theme.dateHi) : (ev?.dateEn ?? theme.dateEn)) || '').trim();
      const timeStr = String((hi ? (ev?.timeHi ?? theme.timeHi) : (ev?.timeEn ?? theme.timeEn)) || '').trim();
      const venueStr = String((hi ? (ev?.venueHi ?? theme.venueHi) : (ev?.venueEn ?? theme.venueEn)) || '').trim();
      const kicker = ev ? (hi ? 'कार्यक्रम ' : 'EVENT ') + stageIdx : (hi ? theme.kickerHi : theme.kickerEn);

      ctx.clearRect(0, 0, W, H);

      // Rich ceremony fabric gradient
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, theme.bgTop);
      bg.addColorStop(0.5, theme.bgMid);
      bg.addColorStop(1, theme.bgBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle silk damask diagonal weave
      ctx.save();
      ctx.strokeStyle = 'rgba(255,228,158,0.06)';
      ctx.lineWidth = 2;
      for (let x = -H; x < W + H; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + H, H);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + H, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      ctx.restore();

      // Double ornate gold zari border
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 10;
      ctx.strokeRect(12, 12, W - 24, H - 24);
      ctx.lineWidth = 2.5;
      ctx.strokeRect(26, 26, W - 52, H - 52);

      // Decorative top & bottom scalloped garland dots
      for (let dx = 48; dx <= W - 48; dx += 32) {
        ctx.fillStyle = ((dx / 32) % 2 === 0) ? theme.border : theme.petal;
        ctx.beginPath();
        ctx.arc(dx, 26, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dx, H - 26, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Corner lotus/rosette medallions
      const corners = [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]];
      corners.forEach(([cx, cy]) => {
        ctx.fillStyle = theme.border;
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = theme.petal;
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fill();
      });

      // Side arch pillars / decorative fairy motifs inside banner
      if (theme.motif === 'stars') {
        ctx.fillStyle = 'rgba(255,238,175,0.45)';
        for (let i = 0; i < 18; i++) {
          const sx = 86 + ((i * 197) % (W - 172));
          const sy = 56 + ((i * 89) % (H - 140));
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3 === 0 ? 3.2 : 2.1), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Auspicious top center Kicker
      const serifFont = hi ? '"Noto Serif Devanagari", "Tiro Devanagari Hindi", Georgia, serif' : 'Cinzel, "Cormorant Garamond", Georgia, serif';
      const sansFont = hi ? '"Noto Serif Devanagari", "Tiro Devanagari Hindi", sans-serif' : '"Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 2;
      ctx.shadowOffsetY = 2;

      ctx.fillStyle = theme.border;
      ctx.font = `700 ${hi ? 25 : 22}px ${serifFont}`;
      ctx.fillText(kicker, W / 2, 74, W - 180);

      // Decorative thin divider with central diamond under kicker
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(247,210,117,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 220, 102);
      ctx.lineTo(W / 2 - 18, 102);
      ctx.moveTo(W / 2 + 18, 102);
      ctx.lineTo(W / 2 + 220, 102);
      ctx.stroke();
      ctx.fillStyle = theme.border;
      ctx.beginPath();
      ctx.moveTo(W / 2, 94);
      ctx.lineTo(W / 2 + 10, 102);
      ctx.lineTo(W / 2, 110);
      ctx.lineTo(W / 2 - 10, 102);
      ctx.closePath();
      ctx.fill();

      // Main Event Title
      ctx.shadowColor = 'rgba(0,0,0,0.75)';
      ctx.shadowBlur = 2;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#FFF9EC';
      ctx.font = `700 ${hi ? 52 : 56}px ${hi ? serifFont : '"Cormorant Garamond", Cinzel, Georgia, serif'}`;
      ctx.fillText(title, W / 2, 162, W - 130);

      // Couple Names Line
      ctx.fillStyle = theme.border;
      ctx.font = `700 ${hi ? 38 : 42}px ${hi ? serifFont : '"Cormorant Garamond", Georgia, serif'}`;
      const coupleLine = `${groom}  ${hi ? 'संग' : '♥'}  ${bride}`;
      ctx.fillText(coupleLine, W / 2, 232, W - 150);

      // Event Details Ribbon Strip (Date • Time • Venue)
      const detailParts = [dateStr, timeStr, venueStr].filter(Boolean);
      const lines = [kicker,title,coupleLine,[dateStr,timeStr].filter(Boolean).join(' · '),venueStr];
      entry.label.lang = hi ? 'hi' : 'en';
      lines.forEach((value,i) => entry.label.children[i].textContent = value);
      entry.size = '';
      const detailText = detailParts.join('  •  ');
      ctx.shadowBlur = 0;
      const ribW = W - 110;
      const ribH = 60;
      const ribX = (W - ribW) / 2;
      const ribY = 282;
      ctx.fillStyle = theme.ribbon;
      ctx.fillRect(ribX, ribY, ribW, ribH);
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(ribX, ribY, ribW, ribH);

      ctx.fillStyle = '#FFF6DE';
      ctx.font = `600 ${hi ? 24 : 25}px ${sansFont}`;
      ctx.fillText(detailText, W / 2, ribY + ribH / 2 + 1, ribW - 32);

      texture.needsUpdate = true;
    }

    function buildEventBanner(parentStage, cfg) {
      const { stageIdx, themeKey, y, z, width = 2.34, height = 0.88, postSpread = 1.12 } = cfg;
      const theme = BANNER_THEMES[themeKey] || BANNER_THEMES.haldi;
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 384;
      const ctx = canvas.getContext('2d');
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAniso;

      const grp = new THREE.Group();
      grp.position.set(0, 0, z);

      // Slim vertical brass/sheesham support poles grounded solidly on the floor
      [-postSpread, postSpread].forEach((px) => {
        const postH = y + height * 0.5 + 0.08;
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.022, postH, 10),
          brassMat
        );
        post.position.set(px, postH * 0.5, -0.02);
        grp.add(post);
        const finial = makeBrassKalash(0.32);
        finial.position.set(px, postH, -0.02);
        grp.add(finial);
      });

      // Ornate carved frame backing board
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.09, height + 0.09, 0.042),
        rosewoodMat
      );
      frame.position.set(0, y, -0.024);
      grp.add(frame);

      const goldRim = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.04, height + 0.04, 0.046),
        goldTrimMat
      );
      goldRim.position.set(0, y, -0.02);
      grp.add(goldRim);

      // Crisp painted wedding banner face
      const faceMat = new THREE.MeshBasicMaterial({ map: texture });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
      face.position.set(0, y, 0.008);
      grp.add(face);

      // Delicate hanging marigold/blossom toran clusters along top corners of the banner
      [-width * 0.44, -width * 0.22, 0, width * 0.22, width * 0.44].forEach((tx, ti) => {
        const fl = makeFlowerCluster(
          0.036,
          themeKey === 'mehendi' ? 0xf47ca4 : themeKey === 'sangeet' ? 0xffd56a : 0xff9a16,
          themeKey === 'mehendi' ? 0x1e6b47 : 0xc92a2a
        );
        fl.position.set(tx, y + height * 0.5 + 0.035, 0.032 + (ti === 2 ? 0.008 : 0));
        grp.add(fl);
      });

      registerHit(face, 'banner', {
        stage: stageIdx,
        roleKey: 'banner',
        nameEn: theme.titleEn,
        nameHi: theme.titleHi,
        relationEn: `Ceremony 0${stageIdx} · Event Details`,
        relationHi: `समारोह 0${stageIdx} · कार्यक्रम विवरण`,
        actionEn: `${theme.dateEn} · ${theme.timeEn} · ${theme.venueEn}`,
        actionHi: `${theme.dateHi} · ${theme.timeHi} · ${theme.venueHi}`,
      });

      const label = document.createElement('div');
      label.className = 'event-board';
      label.hidden = true;
      label.style.setProperty('--edge',theme.border);
      label.style.background = 'linear-gradient('+theme.bgTop+', '+theme.bgMid+' 52%, '+theme.bgBot+')';
      for (let i=0;i<5;i++) label.appendChild(document.createElement('span'));
      container.appendChild(label);
      const entry = { ctx, canvas, texture, theme, stageIdx, faceMat, label, face, width, height };
      drawWeddingBanner(entry, opts.initialEventDetails || null);
      eventBanners.push(entry);
      parentStage.add(grp);
      return entry;
    }

    let bannerKey = JSON.stringify(opts.initialEventDetails);
    function updateEventDetails(payload) {
      const nextKey = JSON.stringify(payload);
      if (nextKey === bannerKey) return;
      bannerKey = nextKey;
      const max = Math.min(1, payload.events.length / 4);
      currentProgress = Math.min(currentProgress,max);
      targetProgress = Math.min(targetProgress,max);
      for (let i = 0; i < eventBanners.length; i++) {
        drawWeddingBanner(eventBanners[i], payload);
      }
    }

    // ── CHAMBER 01 (-10.0): HALDI & KANKU TILAK COURTYARD ──
    await yieldForInput();
    const chamber1 = new THREE.Group();
    chamber1.position.set(0, FLOOR_Y + 0.22, -10.0);
    attachCourtyardPlatform(chamber1, sandstoneMat, haldiWalkTex, inner0L, inner0R, 1.0, 'rug');
    const haldiStage = new THREE.Group();
    haldiStage.scale.setScalar(0.74);
    chamber1.add(haldiStage);
    corridorGroup.add(chamber1);

    // Slender wide brass toran posts anchoring the overhead marigold garland cleanly to the sandstone floor
    [-1.16, 1.16].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.018, 1.48, 10), brassMat);
      post.position.set(px, 0.74, -0.26);
      haldiStage.add(post);
      const finial = makeBrassKalash(0.28);
      finial.position.set(px, 1.47, -0.26);
      haldiStage.add(finial);
    });
    const toranCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.16, 1.46, -0.26),
      new THREE.Vector3(-0.56, 1.28, -0.24),
      new THREE.Vector3(0, 1.22, -0.22),
      new THREE.Vector3(0.56, 1.28, -0.24),
      new THREE.Vector3(1.16, 1.46, -0.26),
    ]);
    haldiStage.add(new THREE.Mesh(new THREE.TubeGeometry(toranCurve, 22, 0.007, 6, false), mauliMat));
    for (let m = 0; m <= 12; m++) {
      const pt = toranCurve.getPoint(m / 12);
      const fl = makeFlowerCluster(0.032, m % 2 === 0 ? 0xff9412 : 0xffc820, 0xd83226);
      fl.position.copy(pt);
      haldiStage.add(fl);
    }

    // Bride & Groom Haldi Takht Patlas with turned legs, quilted cushions & carved backrests
    const haldiSeatRefs = [];
    [-0.46, 0.46].forEach((cx, ci) => {
      const seatGrp = new THREE.Group();
      seatGrp.position.set(cx, 0, 0.08);
      [[-0.17, -0.14], [0.17, -0.14], [-0.17, 0.14], [0.17, 0.14]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.075, 8), rosewoodMat);
        leg.position.set(lx, 0.037, lz);
        seatGrp.add(leg);
      });
      const chowki = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.052, 0.34), rosewoodMat);
      chowki.position.set(0, 0.095, 0);
      chowki.castShadow = !isSoftwareGl;
      seatGrp.add(chowki);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.015, 0.35), goldTrimMat);
      trim.position.set(0, 0.123, 0);
      seatGrp.add(trim);
      const cushion = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.05, 0.28),
        new THREE.MeshStandardMaterial({ color: ci === 0 ? 0xf2b51a : 0xd43822, roughness: 0.72 })
      );
      cushion.position.set(0, 0.153, 0.01);
      seatGrp.add(cushion);
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.034), rosewoodMat);
      backrest.position.set(0, 0.215, -0.145);
      seatGrp.add(backrest);
      const backGold = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.02, 0.04), goldTrimMat);
      backGold.position.set(0, 0.295, -0.145);
      seatGrp.add(backGold);
      const bolster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.26, 10),
        new THREE.MeshStandardMaterial({ color: ci === 0 ? 0xc2272d : 0xf4a818, roughness: 0.68 })
      );
      bolster.rotation.z = Math.PI / 2;
      bolster.position.set(0, 0.198, -0.09);
      seatGrp.add(bolster);
      registerHit(seatGrp, 'couple', ci === 0 ? {
        id: 'haldi_groom_seat', stage: 1, roleKey: 'groom',
        nameEn: 'Aarav', nameHi: 'आरव',
        relationEn: 'Groom (Dulha)', relationHi: 'वर (दूल्हा)',
        actionEn: 'Receiving golden haldi blessings', actionHi: 'हल्दी एवं तिलक की शुभ रस्म में',
      } : {
        id: 'haldi_bride_seat', stage: 1, roleKey: 'bride',
        nameEn: 'Meera', nameHi: 'मीरा',
        relationEn: 'Bride (Dulhan)', relationHi: 'वधू (दुल्हन)',
        actionEn: 'Glowing in turmeric & marigold petals', actionHi: 'केसर-हल्दी की चमक में विराजमान',
      });
      haldiSeatRefs.push(seatGrp);
      haldiStage.add(seatGrp);
    });

    // Foreground Carved Haldi Bajot Table + Brass Haldi-Kanku Thaal & Mango-Leaf Kalash
    const haldiBajot = new THREE.Group();
    haldiBajot.position.set(0, 0, 0.78);
    haldiBajot.scale.setScalar(0.8);
    const bajotTop = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.048, 8), rosewoodMat);
    bajotTop.position.y = 0.14;
    haldiBajot.add(bajotTop);
    const bajotRim = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.011, 8, 16), goldTrimMat);
    bajotRim.rotation.x = Math.PI / 2;
    bajotRim.position.y = 0.162;
    haldiBajot.add(bajotRim);
    for (let li = 0; li < 4; li++) {
      const la = (li / 4) * Math.PI * 2 + Math.PI / 4;
      const bLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.016, 0.13, 8), rosewoodMat);
      bLeg.position.set(Math.cos(la) * 0.18, 0.065, Math.sin(la) * 0.18);
      haldiBajot.add(bLeg);
    }
    const haldiThaal = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.18, 0.0),
        new THREE.Vector2(0.23, 0.032),
        new THREE.Vector2(0.21, 0.032),
        new THREE.Vector2(0.0, 0.01),
      ], 24),
      brassMat
    );
    haldiThaal.position.y = 0.168;
    haldiBajot.add(haldiThaal);
    [[-0.08, 0xf4b414, 0.062], [0.085, 0xc21e28, 0.052]].forEach(([kx, kcol, krad]) => {
      const katori = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(krad * 0.72, 0.0),
          new THREE.Vector2(krad * 1.12, 0.038),
          new THREE.Vector2(krad * 0.96, 0.038),
          new THREE.Vector2(0.0, 0.01),
        ], 16),
        brassMat
      );
      katori.position.set(kx, 0.178, 0.04);
      haldiBajot.add(katori);
      const paste = new THREE.Mesh(
        new THREE.SphereGeometry(krad * 0.88, 12, 8),
        new THREE.MeshStandardMaterial({ color: kcol, roughness: 0.52 })
      );
      paste.scale.set(1, 0.62, 1);
      paste.position.set(kx, 0.212, 0.04);
      haldiBajot.add(paste);
    });
    const tableKalash = makeBrassKalash(0.58);
    tableKalash.position.set(0, 0.178, -0.075);
    haldiBajot.add(tableKalash);
    registerHit(haldiBajot, 'havan', {
      id: 'haldiBajot', stage: 1, roleKey: 'prop',
      nameEn: 'Haldi & Kanku Thaal', nameHi: 'हल्दी एवं कंकू थाल',
      relationEn: 'Ceremonial Bajot', relationHi: 'पूजा बाजोट एवं कलश',
      actionEn: 'Saffron turmeric paste & auspicious kumkum', actionHi: 'शुभ हल्दी, कुंकुम एवं मंगल कलश',
    });
    haldiStage.add(haldiBajot);

    // Woven Cane Marigold Tokri Baskets (scaled cleanly & spaced wide)
    const tokriMat = new THREE.MeshStandardMaterial({ color: 0x9c652f, roughness: 0.85, bumpMap: stoneBump, bumpScale: 0.015 });
    [-0.56, 0.56].forEach((tx, ti) => {
      const tokri = new THREE.Group();
      tokri.position.set(tx, 0.005, 0.78);
      tokri.scale.setScalar(0.74);
      const basket = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.11, 0.0),
          new THREE.Vector2(0.165, 0.12),
          new THREE.Vector2(0.145, 0.125),
          new THREE.Vector2(0.0, 0.025),
        ], 18),
        tokriMat
      );
      tokri.add(basket);
      for (let f = 0; f < 8; f++) {
        const fa = (f / 8) * Math.PI * 2;
        const fr = f === 0 ? 0 : (f % 2 === 0 ? 0.068 : 0.105);
        const fl = makeFlowerCluster(0.045, (f + ti) % 2 === 0 ? 0xff9d12 : 0xffcb24, 0xd83226);
        fl.position.set(Math.cos(fa) * fr, f === 0 ? 0.14 : 0.12, Math.sin(fa) * fr);
        tokri.add(fl);
      }
      haldiStage.add(tokri);
    });

    // Minimal tasteful pair of flanking Brass Urlis (clear of actors' feet!)
    [[-0.96, 0.28], [0.96, 0.28]].forEach(([ux, uz]) => {
      const ur = makeBrassUrli(0.125, 0.078, 0xffa619, 0xd83226);
      ur.position.set(ux, 0.005, uz);
      haldiStage.add(ur);
    });

    // ── HALDI 3D BACK BANNER (Traditional Indian Wedding Banner) ──
    buildEventBanner(haldiStage, { stageIdx: 1, themeKey: 'haldi', y: 2.02, z: -0.58, width: 2.3, height: 0.88, postSpread: 1.1 });

    // ── HALDI 3D CAST (Bride, Groom + 6 Family/Saheli Members = 8 People, Zero Overlap!) ──
    const haldiGroom = buildRajasthaniFigure({
      gender: 'male', role: 'groom', pose: 'seated',
      primaryCol: 0xf2b51a, secondaryCol: 0xc2272d, turbanCol: 0xe68416,
      armStyle: 'namaste', scale: 0.96, hitKind: 'couple',
      hitMeta: {
        id: 'haldi_groom', stage: 1, roleKey: 'groom',
        nameEn: 'Aarav', nameHi: 'आरव',
        relationEn: 'Groom (Dulha)', relationHi: 'वर (दूल्हा)',
        actionEn: 'Receiving golden haldi blessings', actionHi: 'हल्दी एवं तिलक की शुभ रस्म में',
      },
    });
    haldiGroom.root.position.set(-0.46, 0.178, 0.08);
    haldiGroom.root.rotation.y = 0.22;
    haldiStage.add(haldiGroom.root);
    haldiSeatRefs[0].userData.kavadHit._anchorObj = haldiGroom.root;

    const haldiBride = buildRajasthaniFigure({
      gender: 'female', role: 'bride', pose: 'seated',
      primaryCol: 0xf5be22, secondaryCol: 0xb81b28, skinCol: 0xda9d72,
      armStyle: 'namaste', scale: 0.92, hitKind: 'couple',
      hitMeta: {
        id: 'haldi_bride', stage: 1, roleKey: 'bride',
        nameEn: 'Meera', nameHi: 'मीरा',
        relationEn: 'Bride (Dulhan)', relationHi: 'वधू (दुल्हन)',
        actionEn: 'Glowing in turmeric & marigold petals', actionHi: 'केसर-हल्दी की चमक में विराजमान',
      },
    });
    haldiBride.root.position.set(0.46, 0.178, 0.08);
    haldiBride.root.rotation.y = -0.22;
    haldiStage.add(haldiBride.root);
    haldiSeatRefs[1].userData.kavadHit._anchorObj = haldiBride.root;

    const haldiMaa = buildRajasthaniFigure({
      gender: 'female', role: 'elder', pose: 'standing',
      primaryCol: 0xa61922, secondaryCol: 0xf0aa24, elderHair: true,
      armStyle: 'apply', scale: 0.92, hitKind: 'havan',
      hitMeta: {
        id: 'haldi_groom_mom', stage: 1, roleKey: 'groomMother',
        nameEn: 'Smt. Padmavati', nameHi: 'श्रीमती पद्मावती',
        relationEn: "Groom's Mother · Maataji", relationHi: 'वर की माताजी',
        actionEn: 'Applying auspicious haldi tilak', actionHi: 'शुभ हल्दी का तिलक लगाती हुईं',
      },
    });
    haldiMaa.root.position.set(-0.18, 0.012, 0.18);
    haldiMaa.root.rotation.y = -0.58;
    haldiStage.add(haldiMaa.root);

    const haldiSaheli1 = buildRajasthaniFigure({
      gender: 'female', role: 'guest', pose: 'standing',
      primaryCol: 0x1b6e44, secondaryCol: 0xf46086, skinCol: 0xd6996d,
      armStyle: 'apply', scale: 0.9, hitKind: 'couple',
      hitMeta: {
        id: 'haldi_saheli', stage: 1, roleKey: 'family',
        nameEn: 'Ananya Verma', nameHi: 'अनन्या वर्मा',
        relationEn: "Bride's Best Friend · Saheli", relationHi: 'दुल्हन की सहेली',
        actionEn: 'Playfully applying saffron haldi', actionHi: 'हँसते हुए हल्दी लगाती हुईं',
      },
    });
    haldiSaheli1.root.position.set(0.18, 0.012, 0.18);
    haldiSaheli1.root.rotation.y = 0.58;
    haldiStage.add(haldiSaheli1.root);

    const haldiPitaji = buildRajasthaniFigure({
      gender: 'male', role: 'elder', pose: 'standing',
      primaryCol: 0xead8b8, secondaryCol: 0xb8241d, turbanCol: 0xbd211c, elderHair: true,
      armStyle: 'blessing', scale: 0.94, hitKind: 'couple',
      hitMeta: {
        id: 'haldi_groom_dad', stage: 1, roleKey: 'groomFather',
        nameEn: 'Shri Suryavanshi Rathore', nameHi: 'श्री सूर्यवंशी राठौड़',
        relationEn: "Groom's Father · Pitaji", relationHi: 'वर के पिताजी',
        actionEn: 'Showering heartfelt blessings', actionHi: 'मंगल आशीर्वाद प्रदान करते हुए',
      },
    });
    haldiPitaji.root.position.set(-0.82, 0.012, -0.22);
    haldiPitaji.root.rotation.y = 0.38;
    haldiStage.add(haldiPitaji.root);

    const haldiBua = buildRajasthaniFigure({
      gender: 'female', role: 'guest', pose: 'standing',
      primaryCol: 0xd64818, secondaryCol: 0xf2c23a,
      armStyle: 'tray', scale: 0.9, hitKind: 'havan',
      hitMeta: {
        id: 'haldi_bua', stage: 1, roleKey: 'family',
        nameEn: 'Smt. Meenakshi Bua Ji', nameHi: 'श्रीमती मीनाक्षी बुआजी',
        relationEn: 'Paternal Aunt · Bua Ji', relationHi: 'वर की बुआजी',
        actionEn: 'Bringing the haldi & flower thaal', actionHi: 'मंगल हल्दी व फूलों का थाल लिए हुए',
      },
    });
    haldiBua.root.position.set(0.82, 0.012, -0.22);
    haldiBua.root.rotation.y = -0.38;
    haldiStage.add(haldiBua.root);

    const haldiSister = buildRajasthaniFigure({
      gender: 'female', role: 'guest', pose: 'standing',
      primaryCol: 0xc22258, secondaryCol: 0xf7cf56,
      armStyle: 'clap', scale: 0.88, hitKind: 'couple',
      hitMeta: {
        id: 'haldi_sister', stage: 1, roleKey: 'family',
        nameEn: 'Kavya Rathore', nameHi: 'काव्या राठौड़',
        relationEn: 'Elder Sister · Didi', relationHi: 'दीदी (बहन)',
        actionEn: 'Singing traditional Rajasthani haldi geet', actionHi: 'पारंपरिक हल्दी लोकगीत गाती हुईं',
      },
    });
    haldiSister.root.position.set(-1.02, 0.012, 0.42);
    haldiSister.root.rotation.y = 0.56;
    haldiStage.add(haldiSister.root);

    const haldiBrother = buildRajasthaniFigure({
      gender: 'male', role: 'guest', pose: 'standing',
      primaryCol: 0xd98e1b, secondaryCol: 0x8f1a22, turbanCol: 0xf26f24,
      armStyle: 'clap', scale: 0.92, hitKind: 'couple',
      hitMeta: {
        id: 'haldi_brother', stage: 1, roleKey: 'family',
        nameEn: 'Rohan Singhania', nameHi: 'रोहन सिंघानिया',
        relationEn: 'Brother · Bhaiya', relationHi: 'भैया (भाई)',
        actionEn: 'Cheering & showering marigold petals', actionHi: 'उल्लास से गेंदे के फूल बरसाते हुए',
      },
    });
    haldiBrother.root.position.set(1.02, 0.012, 0.42);
    haldiBrother.root.rotation.y = -0.56;
    haldiStage.add(haldiBrother.root);

    charJoints.haldiActors.push(
      { actor: haldiMaa, mode: 'apply', phase: 0.0 },
      { actor: haldiSaheli1, mode: 'apply', phase: 1.4 },
      { actor: haldiSister, mode: 'clap', phase: 0.6 },
      { actor: haldiBrother, mode: 'clap', phase: 2.1 }
    );

    // ── CHAMBER 02 (-22.0): MEHENDI BAGH & MARBLE KUND JHOOLA ──
    await yieldForInput();
    const chamber2 = new THREE.Group();
    chamber2.position.set(0, FLOOR_Y + 0.22, -22.0);
    attachCourtyardPlatform(chamber2, creamSandstoneMat, mehendiWalkTex, emeraldTexL, emeraldTexR, 1.0, 'water-edge');
    const mehendiStage = new THREE.Group();
    mehendiStage.scale.setScalar(0.74);
    chamber2.add(mehendiStage);
    corridorGroup.add(chamber2);

    const emeraldLeafMat = new THREE.MeshStandardMaterial({ color: 0x185234, roughness: 0.56 });
    const poolGroup = new THREE.Group();
    poolGroup.position.set(0, 0, 0.48);
    poolGroup.scale.setScalar(0.88);
    const poolRimFront = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.036, 0.072), creamSandstoneMat);
    poolRimFront.position.set(0, 0.018, 0.32);
    poolGroup.add(poolRimFront);
    const poolRimBack = poolRimFront.clone();
    poolRimBack.position.set(0, 0.018, -0.32);
    poolGroup.add(poolRimBack);
    [-0.54, 0.54].forEach((px) => {
      const sideRim = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.036, 0.7), creamSandstoneMat);
      sideRim.position.set(px, 0.018, 0);
      poolGroup.add(sideRim);
    });
    const poolWater = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 0.58),
      new THREE.MeshPhysicalMaterial({
        color: 0x0a5a54,
        roughness: 0.06,
        metalness: 0.24,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        bumpMap: waterRippleBump,
        bumpScale: 0.012,
        transparent: true,
        opacity: 0.58,
      })
    );
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(0, 0.028, 0);
    poolGroup.add(poolWater);

    [[-0.26, -0.02], [0.24, 0.08], [0.0, -0.1]].forEach(([lx, lz]) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.008, 14), emeraldLeafMat);
      pad.position.set(lx, 0.05, lz);
      poolGroup.add(pad);
      for (let p = 0; p < 7; p++) {
        const pa = (p / 7) * Math.PI * 2;
        const pet = new THREE.Mesh(
          new THREE.SphereGeometry(0.022, 7, 6),
          new THREE.MeshStandardMaterial({ color: 0xf47fa4, roughness: 0.44 })
        );
        pet.scale.set(0.75, 1.4, 0.35);
        pet.position.set(lx + Math.cos(pa) * 0.024, 0.068, lz + Math.sin(pa) * 0.024);
        pet.rotation.set(Math.sin(pa) * 0.6, pa, -Math.cos(pa) * 0.6);
        poolGroup.add(pet);
      }
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xffd24d, roughness: 0.5 })
      );
      center.position.set(lx, 0.072, lz);
      poolGroup.add(center);
    });
    // Floating golden diya flames inside the emerald pool
    [-0.14, 0.14].forEach((fx) => {
      const fl = makeOrganicFlame(0.06, 0.018);
      fl.grp.position.set(fx, 0.052, 0.14);
      poolGroup.add(fl.grp);
    });
    mehendiStage.add(poolGroup);

    // Floral Swing Jhoola behind the Lotus Kund (wider & slenderer so couple shines clearly)
    const swingFrame = new THREE.Group();
    swingFrame.position.set(0, 0, -0.24);
    [-0.64, 0.64].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.36, 12), rosewoodMat);
      post.position.set(px, 0.68, 0);
      post.castShadow = !isSoftwareGl;
      swingFrame.add(post);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.012, 8, 16), brassMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(px, 1.28, 0);
      swingFrame.add(collar);
      const topFinial = makeBrassKalash(0.36);
      topFinial.position.set(px, 1.36, 0);
      swingFrame.add(topFinial);
    });
    const crossBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.44, 14), brassMat);
    crossBeam.rotation.z = Math.PI / 2;
    crossBeam.position.set(0, 1.34, 0);
    swingFrame.add(crossBeam);

    const swingSeatPivot = new THREE.Group();
    swingSeatPivot.position.set(0, 1.36, 0);
    [-0.43, 0.43].forEach((sx) => {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.96, 8), brassMat);
      chain.position.set(sx, -0.48, 0);
      swingSeatPivot.add(chain);
      for (let f = 0; f < 6; f++) {
        const fl = makeFlowerCluster(0.036, f % 2 === 0 ? 0xff8c12 : 0xffcb24, 0xd83226);
        fl.position.set(sx, -0.14 - f * 0.145, 0.012);
        swingSeatPivot.add(fl);
      }
    });
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.058, 0.34), rosewoodMat);
    plank.position.set(0, -0.96, 0);
    swingSeatPivot.add(plank);
    const jhoolaCushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.052, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xc92659, roughness: 0.72 })
    );
    jhoolaCushion.position.set(0, -0.91, 0);
    swingSeatPivot.add(jhoolaCushion);
    [-0.37, 0.37].forEach((bx) => {
      const bolster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0x1e6b47, roughness: 0.68 })
      );
      bolster.rotation.x = Math.PI / 2;
      bolster.position.set(bx, -0.87, 0);
      swingSeatPivot.add(bolster);
    });

    // ── MEHENDI 3D BACK BANNER (Traditional Indian Wedding Banner) ──
    buildEventBanner(mehendiStage, { stageIdx: 2, themeKey: 'mehendi', y: 2.04, z: -0.62, width: 2.3, height: 0.88, postSpread: 1.1 });

    // Bride & Groom swinging gently together on the Floral Jhoola!
    const mehendiBride = buildRajasthaniFigure({
      gender: 'female', role: 'bride', pose: 'seated',
      primaryCol: 0x186e46, secondaryCol: 0xf47ca4, skinCol: 0xda9d72,
      armStyle: 'namaste', scale: 0.94, hitKind: 'couple',
      hitMeta: {
        id: 'mehendi_bride', stage: 2, roleKey: 'bride',
        nameEn: 'Meera', nameHi: 'मीरा',
        relationEn: 'Bride (Dulhan)', relationHi: 'वधू (दुल्हन)',
        actionEn: 'Swinging on the floral Mehendi jhoola', actionHi: 'पुष्प झूले पर मेहंदी रचाती हुईं',
      },
    });
    mehendiBride.root.position.set(-0.17, -0.885, 0.02);
    mehendiBride.root.rotation.y = 0.16;
    swingSeatPivot.add(mehendiBride.root);

    const mehendiGroom = buildRajasthaniFigure({
      gender: 'male', role: 'groom', pose: 'seated',
      primaryCol: 0xeedfc1, secondaryCol: 0x1a6b45, turbanCol: 0xd93a58,
      armStyle: 'relaxed', scale: 0.98, hitKind: 'couple',
      hitMeta: {
        id: 'mehendi_groom', stage: 2, roleKey: 'groom',
        nameEn: 'Aarav', nameHi: 'आरव',
        relationEn: 'Groom (Dulha)', relationHi: 'वर (दूल्हा)',
        actionEn: 'Beside the bride on the marigold swing', actionHi: 'दुल्हन संग फूलों के झूले पर विराजमान',
      },
    });
    mehendiGroom.root.position.set(0.17, -0.885, 0.02);
    mehendiGroom.root.rotation.y = -0.16;
    swingSeatPivot.add(mehendiGroom.root);

    registerHit(swingSeatPivot, 'couple', {
      id: 'swingSeatPivot', stage: 2, roleKey: 'prop',
      nameEn: 'Floral Mehendi Jhoola', nameHi: 'पुष्प मेहंदी झूला',
      relationEn: 'Marigold & Rosewood Swing', relationHi: 'गेंदे के फूलों से सजा झूला',
      actionEn: 'Traditional emerald bagh swing for the couple', actionHi: 'वर-वधू के लिए सजा हरित प्रांगण झूला',
    });
    swingFrame.add(swingSeatPivot);
    mehendiStage.add(swingFrame);

    // Foreground Left Mehendi Henna Cones & Brass Platter Patla (scaled & airy)
    const mehendiPatla = new THREE.Group();
    mehendiPatla.position.set(-0.56, 0, 0.96);
    mehendiPatla.scale.setScalar(0.8);
    const mPatlaSlab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.32), rosewoodMat);
    mPatlaSlab.position.y = 0.05;
    mehendiPatla.add(mPatlaSlab);
    const mThaal = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.13, 0.0),
        new THREE.Vector2(0.16, 0.024),
        new THREE.Vector2(0.145, 0.024),
        new THREE.Vector2(0.0, 0.008),
      ], 20),
      brassMat
    );
    mThaal.position.y = 0.082;
    mehendiPatla.add(mThaal);
    const hennaPaste = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x1f5222, roughness: 0.56 })
    );
    hennaPaste.scale.set(1, 0.55, 1);
    hennaPaste.position.set(-0.04, 0.1, 0.02);
    mehendiPatla.add(hennaPaste);
    for (let c = 0; c < 4; c++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.015, 0.11, 8),
        new THREE.MeshStandardMaterial({ color: c % 2 === 0 ? 0x1c663e : 0xd69628, roughness: 0.45 })
      );
      cone.position.set(0.055, 0.115, -0.04 + c * 0.026);
      cone.rotation.z = -0.78;
      cone.rotation.y = (c - 1.5) * 0.3;
      mehendiPatla.add(cone);
    }
    registerHit(mehendiPatla, 'havan', {
      id: 'mehendiPatla', stage: 2, roleKey: 'prop',
      nameEn: 'Henna & Cones Thaal', nameHi: 'मेहंदी एवं कोन थाल',
      relationEn: 'Bridal Mehendi Patla', relationHi: 'सोजत मेहंदी पटला',
      actionEn: 'Fresh organic Sojat henna cones', actionHi: 'ताज़ी सोजत मेहंदी की कोन',
    });
    mehendiStage.add(mehendiPatla);

    // Foreground Right Mehendi Dholki & Brass Manjeera Cushion Patla
    const dholkiPatla = new THREE.Group();
    dholkiPatla.position.set(0.56, 0, 0.96);
    dholkiPatla.scale.setScalar(0.8);
    const dCushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.21, 0.065, 16),
      new THREE.MeshStandardMaterial({ color: 0x9e1e48, roughness: 0.78 })
    );
    dCushion.position.y = 0.032;
    dholkiPatla.add(dCushion);
    const mDrum = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.056, -0.12),
        new THREE.Vector2(0.084, 0.0),
        new THREE.Vector2(0.058, 0.12),
      ], 16),
      rosewoodMat
    );
    mDrum.rotation.z = Math.PI / 2;
    mDrum.rotation.y = -0.35;
    mDrum.position.set(0, 0.125, 0);
    dholkiPatla.add(mDrum);
    registerHit(dholkiPatla, 'dholak', {
      id: 'dholkiPatla', stage: 2, roleKey: 'prop',
      nameEn: 'Mehendi Dholki', nameHi: 'मेहंदी ढोलकी',
      relationEn: 'Folk Rhythm Drum', relationHi: 'पारंपरिक लोक वाद्य',
      actionEn: 'Playing wedding banna-banni folk songs', actionHi: 'बन्ना-बन्नी गीतों की थाप',
    });
    mehendiStage.add(dholkiPatla);

    // Just 2 tasteful flanking Courtyard Terracotta Planters (no crowding!)
    [[-1.02, -0.34], [1.02, -0.34]].forEach(([px, pz]) => {
      const pot = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.055, 0.0),
          new THREE.Vector2(0.082, 0.1),
          new THREE.Vector2(0.095, 0.13),
          new THREE.Vector2(0.07, 0.13),
          new THREE.Vector2(0.0, 0.09),
        ], 14),
        redSandstoneMat
      );
      pot.position.set(px, 0.005, pz);
      mehendiStage.add(pot);
      for (let f = 0; f < 5; f++) {
        const fa = (f / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(0.044, 7, 6),
          new THREE.MeshStandardMaterial({ color: f % 2 === 0 ? 0x1e6b3d : 0x2c824e, roughness: 0.72 })
        );
        leaf.scale.set(0.6, 1.85, 0.22);
        leaf.position.set(px + Math.cos(fa) * 0.04, 0.14, pz + Math.sin(fa) * 0.04);
        leaf.rotation.set(Math.sin(fa) * 0.65, fa, -Math.cos(fa) * 0.65);
        mehendiStage.add(leaf);
      }
    });

    // ── MEHENDI FAMILY & SAHELI CAST (+6 Members = 8 People Total, Generous Spacing!) ──
    const mehendiArtist = buildRajasthaniFigure({
      gender: 'female', role: 'guest', pose: 'seated',
      primaryCol: 0xd62468, secondaryCol: 0xf4c23d, skinCol: 0xd19165,
      armStyle: 'apply', scale: 0.9, hitKind: 'havan',
      hitMeta: {
        id: 'mehendi_artist', stage: 2, roleKey: 'musician',
        nameEn: 'Rekha Mehendi Artist', nameHi: 'रेखा जी (मेहंदी कलाकार)',
        relationEn: 'Henna Artisan', relationHi: 'मारवाड़ी मेहंदी कलाकार',
        actionEn: 'Drawing bridal peacock & groom name motif', actionHi: 'दुल्हन की हथेली पर मोर व वर का नाम रचती हुईं',
      },
    });
    mehendiArtist.root.position.set(-0.48, 0.012, 0.78);
    mehendiArtist.root.rotation.y = 0.42;
    mehendiStage.add(mehendiArtist.root);

    const mehendiDholkiLady = buildRajasthaniFigure({
      gender: 'female', role: 'musician', pose: 'seated',
      primaryCol: 0x267549, secondaryCol: 0xf28d22,
      armStyle: 'drum', scale: 0.9, hitKind: 'dholak',
      hitMeta: {
        id: 'mehendi_dholki', stage: 2, roleKey: 'musician',
        nameEn: 'Kamla Dadi (Dholki)', nameHi: 'कमला जी (ढोलकी)',
        relationEn: 'Folk Singer · Dholki Player', relationHi: 'लोक गायिका एवं ढोलकी वादिका',
        actionEn: 'Singing traditional Mewari banni songs', actionHi: 'पारंपरिक मेवाड़ी बन्नी गीत गाती हुईं',
      },
    });
    mehendiDholkiLady.root.position.set(0.48, 0.012, 0.78);
    mehendiDholkiLady.root.rotation.y = -0.42;
    mehendiStage.add(mehendiDholkiLady.root);

    const mehendiMausi = buildRajasthaniFigure({
      gender: 'female', role: 'elder', pose: 'standing',
      primaryCol: 0x9c1e34, secondaryCol: 0xf4c44e, elderHair: true,
      armStyle: 'clap', scale: 0.9, hitKind: 'couple',
      hitMeta: {
        id: 'mehendi_mausi', stage: 2, roleKey: 'family',
        nameEn: 'Smt. Sunita Mausi Ji', nameHi: 'श्रीमती सुनीता मौसीजी',
        relationEn: 'Maternal Aunt · Mausi Ji', relationHi: 'वधू की मौसीजी',
        actionEn: 'Clapping joyfully to the dholki beat', actionHi: 'ढोलकी की थाप पर तालियाँ बजाती हुईं',
      },
    });
    mehendiMausi.root.position.set(-1.04, 0.012, 0.28);
    mehendiMausi.root.rotation.y = 0.62;
    mehendiStage.add(mehendiMausi.root);

    const mehendiSaheli2 = buildRajasthaniFigure({
      gender: 'female', role: 'guest', pose: 'standing',
      primaryCol: 0xe6841c, secondaryCol: 0x1e6b47,
      armStyle: 'tray', scale: 0.88, hitKind: 'couple',
      hitMeta: {
        id: 'mehendi_saheli2', stage: 2, roleKey: 'family',
        nameEn: 'Neha Joshi', nameHi: 'नेहा जोशी',
        relationEn: 'Cousin Sister · Saheli', relationHi: 'बहन एवं सहेली',
        actionEn: 'Serving rose sherbet & henna thaal', actionHi: 'गुलाब शरबत व मेहंदी थाल लाती हुईं',
      },
    });
    mehendiSaheli2.root.position.set(1.04, 0.012, 0.28);
    mehendiSaheli2.root.rotation.y = -0.62;
    mehendiStage.add(mehendiSaheli2.root);

    const mehendiCousin = buildRajasthaniFigure({
      gender: 'male', role: 'guest', pose: 'standing',
      primaryCol: 0x1b5944, secondaryCol: 0xf0be54, turbanCol: 0xd9446e,
      armStyle: 'clap', scale: 0.92, hitKind: 'couple',
      hitMeta: {
        id: 'mehendi_cousin', stage: 2, roleKey: 'family',
        nameEn: 'Dev Singhania', nameHi: 'देव सिंघानिया',
        relationEn: 'Cousin Brother · Bhaiya', relationHi: 'चचेरे भाई',
        actionEn: 'Celebrating by the emerald pool', actionHi: 'मेहंदी महफ़िल में खुशियाँ मनाते हुए',
      },
    });
    mehendiCousin.root.position.set(-0.78, 0.012, -0.26);
    mehendiCousin.root.rotation.y = 0.44;
    mehendiStage.add(mehendiCousin.root);

    const mehendiDadi = buildRajasthaniFigure({
      gender: 'female', role: 'elder', pose: 'standing',
      primaryCol: 0xf2e4ce, secondaryCol: 0x8f1a24, elderHair: true,
      armStyle: 'blessing', scale: 0.9, hitKind: 'couple',
      hitMeta: {
        id: 'mehendi_dadi', stage: 2, roleKey: 'family',
        nameEn: 'Smt. Gayatri Devi (Dadi Ji)', nameHi: 'श्रीमती गायत्री देवी (दादीजी)',
        relationEn: 'Grandmother · Dadi Ji', relationHi: 'दादीजी',
        actionEn: 'Blessing dark, rich bridal mehendi colour', actionHi: 'गहरी मेहंदी व अखंड सौभाग्य का आशीर्वाद',
      },
    });
    mehendiDadi.root.position.set(0.78, 0.012, -0.26);
    mehendiDadi.root.rotation.y = -0.44;
    mehendiStage.add(mehendiDadi.root);

    charJoints.mehendiActors.push(
      { actor: mehendiDholkiLady, mode: 'drum', phase: 0.0 },
      { actor: mehendiMausi, mode: 'clap', phase: 0.8 },
      { actor: mehendiCousin, mode: 'clap', phase: 1.9 },
      { actor: mehendiArtist, mode: 'apply', phase: 0.4 }
    );

    // ── CHAMBER 03 (-34.0): STARLIT SANGEET SHAMIYANA DARBAR ──
    await yieldForInput();
    const chamber3 = new THREE.Group();
    chamber3.position.set(0, FLOOR_Y + 0.20, -34.0);
    attachCourtyardPlatform(chamber3, darkMarbleMat, sangeetWalkTex, indigoTexL, indigoTexR, 1.0, 'sangeet');
    corridorGroup.add(chamber3);

    const shamiyanaGroup = new THREE.Group();
    shamiyanaGroup.position.set(0, 0, 0);
    shamiyanaGroup.scale.setScalar(0.74);
    const fairyBulbGeo = new THREE.SphereGeometry(0.013, 6, 5);
    const fairyBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    [[-0.86, -0.42], [0.86, -0.42], [-0.86, 0.46], [0.86, 0.46]].forEach(([px, pz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1.44, 12), brassMat);
      pole.position.set(px, 0.72, pz);
      shamiyanaGroup.add(pole);
      for (let b = 0; b < 8; b++) {
        const ba = b * 1.15;
        const by = 0.2 + b * 0.145;
        const bulb = new THREE.Mesh(fairyBulbGeo, fairyBulbMat);
        bulb.position.set(px + Math.cos(ba) * 0.028, by, pz + Math.sin(ba) * 0.028);
        shamiyanaGroup.add(bulb);
      }
    });

    const canopyPts = [
      new THREE.Vector2(0.0, 0.4),
      new THREE.Vector2(0.22, 0.34),
      new THREE.Vector2(0.54, 0.22),
      new THREE.Vector2(0.92, 0.1),
      new THREE.Vector2(1.12, 0.0),
    ];
    const canopyDome = new THREE.Mesh(
      new THREE.LatheGeometry(canopyPts, 16),
      velvetMat
    );
    canopyDome.scale.set(0.92, 1, 0.65);
    canopyDome.position.set(0, 1.44, 0.02);
    shamiyanaGroup.add(canopyDome);

    const canopyFinial = makeBrassKalash(0.38);
    canopyFinial.position.set(0, 1.84, 0.02);
    shamiyanaGroup.add(canopyFinial);

    const canopyValance = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 0.96), velvetMat);
    canopyValance.position.set(0, 1.39, 0.02);
    shamiyanaGroup.add(canopyValance);
    const valanceGold = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.02, 0.98), goldTrimMat);
    valanceGold.position.set(0, 1.34, 0.02);
    shamiyanaGroup.add(valanceGold);
    for (let ti = -6; ti <= 6; ti++) {
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.06, 6), goldTrimMat);
      tassel.rotation.x = Math.PI;
      tassel.position.set(ti * 0.135, 1.31, 0.5);
      shamiyanaGroup.add(tassel);
    }

    [-0.48, 0, 0.48].forEach((lx) => {
      const lant = makeHangingLantern();
      lant.position.set(lx, 1.24, 0.2);
      shamiyanaGroup.add(lant);
    });

    [-1.08, 1.08].forEach((dx) => {
      const st = makeDiyaStambh(0.8);
      st.position.set(dx, 0.005, 0.72);
      shamiyanaGroup.add(st);
    });

    const masnadSeat = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.08, 0.36), velvetMat);
    masnadSeat.position.set(0, 0.04, -0.24);
    shamiyanaGroup.add(masnadSeat);
    const masnadBack = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.16, 0.04), rosewoodMat);
    masnadBack.position.set(0, 0.13, -0.4);
    shamiyanaGroup.add(masnadBack);
    [-0.51, 0.51].forEach((bx) => {
      const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 12), geruRedMat);
      bolster.rotation.x = Math.PI / 2;
      bolster.position.set(bx, 0.105, -0.24);
      shamiyanaGroup.add(bolster);
    });

    const ravanhathaGrp = new THREE.Group();
    ravanhathaGrp.position.set(-0.36, 0.13, 0.36);
    const cocoBowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x4f2812, roughness: 0.7 })
    );
    cocoBowl.scale.set(1, 0.85, 0.85);
    ravanhathaGrp.add(cocoBowl);
    const skinHead = new THREE.Mesh(
      new THREE.CircleGeometry(0.078, 14),
      new THREE.MeshStandardMaterial({ color: 0xe8d5b2, roughness: 0.8 })
    );
    skinHead.position.z = 0.074;
    ravanhathaGrp.add(skinHead);
    const neckStick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.64, 10), rosewoodMat);
    neckStick.position.set(0.08, 0.25, 0);
    neckStick.rotation.z = -0.3;
    ravanhathaGrp.add(neckStick);
    const bowArc = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.22, -0.05, 0.09),
          new THREE.Vector3(0.0, 0.05, 0.12),
          new THREE.Vector3(0.24, 0.02, 0.09),
        ]),
        12,
        0.008,
        6,
        false
      ),
      brassMat
    );
    ravanhathaGrp.add(bowArc);
    registerHit(ravanhathaGrp, 'ravanhatha', {
      id: 'ravanhathaGrp', stage: 3, roleKey: 'prop',
      nameEn: 'Rajasthani Ravanhatha', nameHi: 'राजस्थानी रावणहत्था',
      relationEn: 'Ancient Bowed Folk Fiddle', relationHi: 'पारंपरिक लोक सारंगी वाद्य',
      actionEn: 'Soulful Mewar desert melody', actionHi: 'मेवाड़ की सुरीली लोक धुन',
    });
    shamiyanaGroup.add(ravanhathaGrp);

    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd9c298, roughness: 0.86 });
    const dholakGrp = new THREE.Group();
    dholakGrp.position.set(0.34, 0.11, 0.38);
    const drumPts = [
      new THREE.Vector2(0.078, -0.17),
      new THREE.Vector2(0.112, 0.0),
      new THREE.Vector2(0.082, 0.17),
    ];
    const drumShell = new THREE.Mesh(new THREE.LatheGeometry(drumPts, 20), rosewoodMat);
    drumShell.rotation.z = Math.PI / 2;
    dholakGrp.add(drumShell);
    // Authentic laced cotton baddhi tuning ropes around the Dholak
    for (let ri = 0; ri < 8; ri++) {
      const ra = (ri / 8) * Math.PI * 2;
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.33, 5), ropeMat);
      strap.rotation.z = Math.PI / 2;
      strap.position.set(0, Math.cos(ra) * 0.098, Math.sin(ra) * 0.098);
      dholakGrp.add(strap);
    }
    [-0.172, 0.172].forEach((dx) => {
      const head = new THREE.Mesh(
        new THREE.CircleGeometry(dx < 0 ? 0.078 : 0.082, 16),
        new THREE.MeshStandardMaterial({ color: 0xeed9b5, roughness: 0.78 })
      );
      head.rotation.y = dx < 0 ? -Math.PI / 2 : Math.PI / 2;
      head.position.x = dx;
      dholakGrp.add(head);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 8, 18), brassMat);
      hoop.rotation.y = Math.PI / 2;
      hoop.position.x = dx * 0.96;
      dholakGrp.add(hoop);
    });
    registerHit(dholakGrp, 'dholak', {
      id: 'dholakGrp', stage: 3, roleKey: 'prop',
      nameEn: 'Sheesham Dholak', nameHi: 'शीशम ढोलक',
      relationEn: 'Rhythmic Wedding Drum', relationHi: 'उत्सव की थाप',
      actionEn: 'Heartbeat of the Sangeet dance floor', actionHi: 'संगीत संध्या की मधुर ताल',
    });
    shamiyanaGroup.add(dholakGrp);

    // Foreground Pair of Tabla Drums (Hammered Copper Bayan + Sheesham Dayan w/ rope lacings)
    const tablaGroup = new THREE.Group();
    tablaGroup.position.set(0, 0, 0.86);
    [[-0.14, 0.105, 0.17, copperMat], [0.14, 0.078, 0.19, rosewoodMat]].forEach(([tx, tr, th, tmat]) => {
      const bira = new THREE.Mesh(
        new THREE.TorusGeometry(tr * 0.92, 0.024, 10, 18),
        new THREE.MeshStandardMaterial({ color: 0x8a1520, roughness: 0.8 })
      );
      bira.rotation.x = Math.PI / 2;
      bira.position.set(tx, 0.025, 0);
      tablaGroup.add(bira);
      const shell = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(tr * 0.65, 0.0),
          new THREE.Vector2(tr * 1.05, th * 0.55),
          new THREE.Vector2(tr, th),
        ], 20),
        tmat
      );
      shell.position.set(tx, 0.025, 0);
      tablaGroup.add(shell);
      // Tension rope lacing around Tabla body
      for (let ti = 0; ti < 6; ti++) {
        const ta = (ti / 6) * Math.PI * 2;
        const lace = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, th * 0.88, 5), ropeMat);
        lace.position.set(tx + Math.cos(ta) * (tr * 0.94), 0.025 + th * 0.48, Math.sin(ta) * (tr * 0.94));
        tablaGroup.add(lace);
      }
      const pudi = new THREE.Mesh(
        new THREE.CircleGeometry(tr * 0.96, 16),
        new THREE.MeshStandardMaterial({ color: 0xf1dec0, roughness: 0.72 })
      );
      pudi.rotation.x = -Math.PI / 2;
      pudi.position.set(tx, 0.026 + th, 0);
      tablaGroup.add(pudi);
      const syahi = new THREE.Mesh(
        new THREE.CircleGeometry(tr * 0.42, 14),
        new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.52 })
      );
      syahi.rotation.x = -Math.PI / 2;
      syahi.position.set(tx, 0.028 + th, 0);
      tablaGroup.add(syahi);
    });
    registerHit(tablaGroup, 'dholak', {
      id: 'tablaGroup', stage: 3, roleKey: 'prop',
      nameEn: 'Copper Tabla Jodi', nameHi: 'ताम्र तबला जोड़ी',
      relationEn: 'Classical Percussion', relationHi: 'शास्त्रीय संगत वाद्य',
      actionEn: 'Live teen-taal accompaniment', actionHi: 'संगीत महफ़िल की तीनताल संगत',
    });
    tablaGroup.position.set(0, 0, 0.88);
    tablaGroup.scale.setScalar(0.84);
    ravanhathaGrp.position.set(-0.5, 0.13, 0.42);
    ravanhathaGrp.scale.setScalar(0.84);
    dholakGrp.position.set(0.5, 0.11, 0.42);
    dholakGrp.scale.setScalar(0.84);
    shamiyanaGroup.add(tablaGroup);

    // ── SANGEET 3D BACK BANNER (Traditional Indian Wedding Banner) ──
    buildEventBanner(shamiyanaGroup, { stageIdx: 3, themeKey: 'sangeet', y: 2.40, z: -0.68, width: 2.32, height: 0.88, postSpread: 1.12 });

    // ── SANGEET 3D CAST (Bride, Groom Dancing + Parents + 3 Musicians + 2 Guests = 9 People, Airy Spacing!) ──
    const sangeetGroom = buildRajasthaniFigure({
      gender: 'male', role: 'groom', pose: 'standing',
      primaryCol: 0x162963, secondaryCol: 0xf0be4d, turbanCol: 0xb81a28,
      armStyle: 'dance', scale: 0.96, hitKind: 'couple',
      hitMeta: {
        id: 'sangeet_groom', stage: 3, roleKey: 'groom',
        nameEn: 'Aarav', nameHi: 'आरव',
        relationEn: 'Groom (Dulha)', relationHi: 'वर (दूल्हा)',
        actionEn: 'Dancing under the starlit shamiyana', actionHi: 'तारों भरे शामियाने में नृत्य करते हुए',
      },
    });
    sangeetGroom.root.position.set(-0.2, 0.012, 0.14);
    sangeetGroom.root.rotation.y = 0.22;
    shamiyanaGroup.add(sangeetGroom.root);

    const sangeetBride = buildRajasthaniFigure({
      gender: 'female', role: 'bride', pose: 'standing',
      primaryCol: 0xb31936, secondaryCol: 0xf7cf65, skinCol: 0xda9d72,
      armStyle: 'dance', scale: 0.92, hitKind: 'couple',
      hitMeta: {
        id: 'sangeet_bride', stage: 3, roleKey: 'bride',
        nameEn: 'Meera', nameHi: 'मीरा',
        relationEn: 'Bride (Dulhan)', relationHi: 'वधू (दुल्हन)',
        actionEn: 'Performing a graceful royal Ghoomar', actionHi: 'शाही घूमर नृत्य प्रस्तुत करती हुईं',
      },
    });
    sangeetBride.root.position.set(0.2, 0.012, 0.14);
    sangeetBride.root.rotation.y = -0.22;
    shamiyanaGroup.add(sangeetBride.root);

    const sangeetTablaUstad = buildRajasthaniFigure({
      gender: 'male', role: 'musician', pose: 'seated',
      primaryCol: 0x1a2654, secondaryCol: 0xe6a832, turbanCol: 0xb31c24,
      armStyle: 'drum', scale: 0.88, hitKind: 'dholak',
      hitMeta: {
        id: 'sangeet_tabla', stage: 3, roleKey: 'musician',
        nameEn: 'Ustad Anwar Khan', nameHi: 'उस्ताद अनवर ख़ाँ',
        relationEn: 'Tabla Maestro', relationHi: 'तबला वादक (संगीतकार)',
        actionEn: 'Leading the live Sangeet rhythm', actionHi: 'संगीत महफ़िल में तबले की लय देते हुए',
      },
    });
    sangeetTablaUstad.root.position.set(0.0, 0.012, 0.66);
    shamiyanaGroup.add(sangeetTablaUstad.root);

    const sangeetRavanhathaUstad = buildRajasthaniFigure({
      gender: 'male', role: 'musician', pose: 'seated',
      primaryCol: 0xa61d24, secondaryCol: 0xf0be4d, turbanCol: 0xe68416, elderHair: true,
      armStyle: 'bow', scale: 0.88, hitKind: 'ravanhatha',
      hitMeta: {
        id: 'sangeet_ravanhatha', stage: 3, roleKey: 'musician',
        nameEn: 'Ustad Bhawani Manganiyar', nameHi: 'उस्ताद भवानी मंगणियार',
        relationEn: 'Ravanhatha Artist', relationHi: 'रावणहत्था कलाकार',
        actionEn: 'Playing heritage folk ragas', actionHi: 'राजस्थानी लोक राग की मधुर धुन',
      },
    });
    sangeetRavanhathaUstad.root.position.set(-0.62, 0.012, 0.48);
    sangeetRavanhathaUstad.root.rotation.y = 0.42;
    shamiyanaGroup.add(sangeetRavanhathaUstad.root);

    const sangeetDholakVadak = buildRajasthaniFigure({
      gender: 'male', role: 'musician', pose: 'seated',
      primaryCol: 0x165e3f, secondaryCol: 0xf4b62a, turbanCol: 0xd93a58,
      armStyle: 'drum', scale: 0.88, hitKind: 'dholak',
      hitMeta: {
        id: 'sangeet_dholak', stage: 3, roleKey: 'musician',
        nameEn: 'Ramesh Dholak Vadak', nameHi: 'रमेश जी (ढोलक वादक)',
        relationEn: 'Folk Percussionist', relationHi: 'ढोलक वादक',
        actionEn: 'Keeping the courtyard dancing', actionHi: 'ढोलक की थाप से महफ़िल जमाते हुए',
      },
    });
    sangeetDholakVadak.root.position.set(0.62, 0.012, 0.48);
    sangeetDholakVadak.root.rotation.y = -0.42;
    shamiyanaGroup.add(sangeetDholakVadak.root);

    const sangeetFather = buildRajasthaniFigure({
      gender: 'male', role: 'elder', pose: 'seated',
      primaryCol: 0xf0dec0, secondaryCol: 0x8f1a24, turbanCol: 0xc22222, elderHair: true,
      armStyle: 'clap', scale: 0.9, hitKind: 'couple',
      hitMeta: {
        id: 'sangeet_bride_dad', stage: 3, roleKey: 'brideFather',
        nameEn: 'Shri Vikram Singhania', nameHi: 'श्री विक्रम सिंघानिया',
        relationEn: "Bride's Father · Pitaji", relationHi: 'वधू के पिताजी',
        actionEn: 'Applauding the couple from the masnad', actionHi: 'मसनद से बच्चों का उत्साह बढ़ाते हुए',
      },
    });
    sangeetFather.root.position.set(-0.44, 0.082, -0.24);
    shamiyanaGroup.add(sangeetFather.root);

    const sangeetMother = buildRajasthaniFigure({
      gender: 'female', role: 'elder', pose: 'seated',
      primaryCol: 0x8f1a36, secondaryCol: 0xf2c249, elderHair: true,
      armStyle: 'clap', scale: 0.88, hitKind: 'couple',
      hitMeta: {
        id: 'sangeet_bride_mom', stage: 3, roleKey: 'brideMother',
        nameEn: 'Smt. Vasundhara', nameHi: 'श्रीमती वसुंधरा',
        relationEn: "Bride's Mother · Maataji", relationHi: 'वधू की माताजी',
        actionEn: 'Smiling proudly during the dance', actionHi: 'प्रसन्नतापूर्वक नृत्य निहारती हुईं',
      },
    });
    sangeetMother.root.position.set(0.44, 0.082, -0.24);
    shamiyanaGroup.add(sangeetMother.root);

    const sangeetSaheliDancer = buildRajasthaniFigure({
      gender: 'female', role: 'guest', pose: 'standing',
      primaryCol: 0x186e68, secondaryCol: 0xf45d8e,
      armStyle: 'dance', scale: 0.88, hitKind: 'couple',
      hitMeta: {
        id: 'sangeet_saheli', stage: 3, roleKey: 'family',
        nameEn: 'Priya Rathore', nameHi: 'प्रिया राठौड़',
        relationEn: 'Sister-in-Law · Bhabhi Ji', relationHi: 'भाभीजी (परिवार सदस्य)',
        actionEn: 'Leading the Kalbeliya group dance', actionHi: 'संगीत नृत्य में रंग जमाती हुईं',
      },
    });
    sangeetSaheliDancer.root.position.set(-0.98, 0.012, -0.02);
    sangeetSaheliDancer.root.rotation.y = 0.48;
    shamiyanaGroup.add(sangeetSaheliDancer.root);

    const sangeetBaarati = buildRajasthaniFigure({
      gender: 'male', role: 'guest', pose: 'standing',
      primaryCol: 0xd98a1e, secondaryCol: 0x1b2f6e, turbanCol: 0xe84d7a,
      armStyle: 'clap', scale: 0.92, hitKind: 'couple',
      hitMeta: {
        id: 'sangeet_baarati', stage: 3, roleKey: 'family',
        nameEn: 'Vikrant Jija Ji', nameHi: 'विक्रांत जीजाजी',
        relationEn: 'Brother-in-Law · Jija Ji', relationHi: 'जीजाजी (बाराती परिवार)',
        actionEn: 'Cheering the royal performance', actionHi: 'शाही संगीत में जोश बढ़ाते हुए',
      },
    });
    sangeetBaarati.root.position.set(0.98, 0.012, -0.02);
    sangeetBaarati.root.rotation.y = -0.48;
    shamiyanaGroup.add(sangeetBaarati.root);

    charJoints.sangeetActors.push(
      { actor: sangeetGroom, mode: 'dance', phase: 0.0 },
      { actor: sangeetBride, mode: 'dance', phase: 1.1 },
      { actor: sangeetTablaUstad, mode: 'drum', phase: 0.0 },
      { actor: sangeetRavanhathaUstad, mode: 'bow', phase: 0.5 },
      { actor: sangeetDholakVadak, mode: 'drum', phase: 0.8 },
      { actor: sangeetSaheliDancer, mode: 'dance', phase: 2.0 },
      { actor: sangeetBaarati, mode: 'clap', phase: 1.4 }
    );

    chamber3.add(shamiyanaGroup);

    // ── CHAMBER 04 (-46.0): INNER GARBHAGRIHA VIVAH MANDAP SANCTUM ──
    await yieldForInput();
    const chamber4 = new THREE.Group();
    chamber4.position.set(0, FLOOR_Y + 0.20, -46.0);
    attachCourtyardPlatform(chamber4, redSandstoneMat, vivahWalkTex, sanctumTexL, sanctumTexR, 1.0, 'dark-marble');
    corridorGroup.add(chamber4);

    const mandapGroup = new THREE.Group();
    mandapGroup.position.set(0, 0.005, -0.04);
    mandapGroup.scale.setScalar(0.74);

    [[-0.82, -0.46], [0.82, -0.46], [-0.82, 0.46], [0.82, 0.46]].forEach(([px, pz]) => {
      const plinthP = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.14), redSandstoneMat);
      plinthP.position.set(px, 0.045, pz);
      mandapGroup.add(plinthP);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 1.44, 14), redSandstoneMat);
      pillar.position.set(px, 0.78, pz);
      pillar.castShadow = !isSoftwareGl;
      mandapGroup.add(pillar);

      for (let g = 0; g < 2; g++) {
        const ringY = 0.56 + g * 0.48;
        for (let b = 0; b < 7; b++) {
          const ba = (b / 7) * Math.PI * 2;
          const bloom = new THREE.Mesh(
            new THREE.SphereGeometry(0.021, 6, 5),
            new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? 0xff9a16 : 0xf4e3cc, roughness: 0.56 })
          );
          bloom.position.set(px + Math.cos(ba) * 0.052, ringY, pz + Math.sin(ba) * 0.052);
          mandapGroup.add(bloom);
        }
      }
    });

    const mandapCornice = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.064, 1.08), redSandstoneMat);
    mandapCornice.position.set(0, 1.52, 0);
    mandapGroup.add(mandapCornice);

    const corniceGold = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.018, 1.1), goldTrimMat);
    corniceGold.position.set(0, 1.482, 0);
    mandapGroup.add(corniceGold);

    // Open carved temple toran garland across the Mandap cornice so the real golden idol shines unobstructed behind!
    const mToranCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 1.48, 0.47),
      new THREE.Vector3(-0.38, 1.36, 0.48),
      new THREE.Vector3(0, 1.32, 0.48),
      new THREE.Vector3(0.38, 1.36, 0.48),
      new THREE.Vector3(0.78, 1.48, 0.47),
    ]);
    mandapGroup.add(new THREE.Mesh(new THREE.TubeGeometry(mToranCurve, 22, 0.008, 6, false), mauliMat));
    for (let m = 0; m <= 12; m++) {
      const mp = mToranCurve.getPoint(m / 12);
      const mf = makeFlowerCluster(0.032, m % 2 === 0 ? 0xff9412 : 0xf4e4c8, 0xd83226);
      mf.position.copy(mp);
      mandapGroup.add(mf);
    }

    // Sleek open finial crest instead of heavy opaque dome roof
    const mandapKalash = makeBrassKalash(0.48);
    mandapKalash.position.set(0, 1.55, 0.42);
    mandapGroup.add(mandapKalash);

    // Dedicated warm glowing Havan fire PointLight bathing Couple, Pandit Ji & dark marble floor
    const havanLight = new THREE.PointLight(0xff7218, 1.35, 4.2);
    havanLight.position.set(0, 0.36, 0.16);
    mandapGroup.add(havanLight);

    const bellPivot = new THREE.Group();
    bellPivot.position.set(0, 1.5, 0.18);
    const bellChain = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 6), brassMat);
    bellChain.position.y = -0.06;
    bellPivot.add(bellChain);
    const bellCup = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.042, 0.0),
        new THREE.Vector2(0.056, -0.07),
        new THREE.Vector2(0.092, -0.14),
        new THREE.Vector2(0.084, -0.14),
        new THREE.Vector2(0.0, -0.098),
      ], 18),
      brassMat
    );
    bellCup.position.y = -0.11;
    bellPivot.add(bellCup);
    registerHit(bellPivot, 'bell', {
      id: 'bellPivot', stage: 4, roleKey: 'prop',
      nameEn: 'Sacred Temple Ghanti', nameHi: 'पावन मंदिर घंटी',
      relationEn: 'Brass Mandap Bell', relationHi: 'पीतल की मंगल घंटी',
      actionEn: 'Ring for auspicious blessings', actionHi: 'शुभ आशीर्वाद हेतु घंटी बजाएँ',
    });
    mandapGroup.add(bellPivot);

    // Bridal & Groom Silk Patla Ceremonial Seats flanking the Sacred Havan
    const vivahSeatRefs = [];
    [-0.48, 0.48].forEach((sx, si) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.28), rosewoodMat);
      seat.position.set(sx, 0.03, 0.08);
      mandapGroup.add(seat);
      const seatPad = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.04, 0.24),
        new THREE.MeshStandardMaterial({ color: si === 0 ? 0xf2b51a : 0xa11722, roughness: 0.72 })
      );
      seatPad.position.set(sx, 0.078, 0.08);
      mandapGroup.add(seatPad);
      registerHit(seat, 'couple', si === 0 ? {
        id: 'vivah_bride_seat', stage: 4, roleKey: 'bride',
        nameEn: 'Meera', nameHi: 'मीरा',
        relationEn: 'Bride (Dulhan)', relationHi: 'वधू (दुल्हन)',
        actionEn: 'Taking the sacred Saat Phere vows', actionHi: 'पावन सप्तपदी फेरों के बंधन में',
      } : {
        id: 'vivah_groom_seat', stage: 4, roleKey: 'groom',
        nameEn: 'Aarav', nameHi: 'आरव',
        relationEn: 'Groom (Dulha)', relationHi: 'वर (दूल्हा)',
        actionEn: 'United in sacred Vedic wedlock', actionHi: 'पावन विवाह बंधन में विराजमान',
      });
      vivahSeatRefs.push(seat);
    });

    const havanStep1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.048, 0.42), sandstoneMat);
    havanStep1.position.set(0, 0.024, 0.02);
    mandapGroup.add(havanStep1);
    const havanStep2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.055, 0.3), redSandstoneMat);
    havanStep2.position.set(0, 0.075, 0.02);
    mandapGroup.add(havanStep2);
    const havanEmbers = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.03, 0.2),
      new THREE.MeshBasicMaterial({ color: 0xff5a14 })
    );
    havanEmbers.position.set(0, 0.105, 0.02);
    mandapGroup.add(havanEmbers);
    [-0.04, 0.04].forEach((lx, li) => {
      const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.19, 7), darkWalnutMat);
      twig.rotation.z = Math.PI / 2 - (li === 0 ? 0.24 : -0.24);
      twig.rotation.y = li === 0 ? 0.6 : -0.6;
      twig.position.set(lx * 0.4, 0.118, 0.02);
      mandapGroup.add(twig);
    });

    const havanFlames = [];
    for (let f = 0; f < 4; f++) {
      const fl = makeOrganicFlame(0.22 - f * 0.02, 0.038 - f * 0.004);
      fl.grp.position.set((f - 1.5) * 0.028, 0.114, 0.02 + (f % 2 === 0 ? 0.016 : -0.016));
      mandapGroup.add(fl.grp);
      havanFlames.push(fl);
    }
    registerHit(havanStep1, 'havan', {
      id: 'havanStep1', stage: 4, roleKey: 'prop',
      nameEn: 'Sacred Havan Kund', nameHi: 'पावन हवन कुंड',
      relationEn: 'Vedic Agni Witness', relationHi: 'सप्तपदी साक्षी अग्निदेव',
      actionEn: 'Seven sacred vows around the holy fire', actionHi: 'अग्नि को साक्षी मानकर सात फेरे',
    });

    [-0.44, 0.44].forEach((kx) => {
      const kal = makeBrassKalash(0.64);
      kal.position.set(kx, 0.0, 0.44);
      mandapGroup.add(kal);
    });
    const gathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.21, 0.44),
      new THREE.Vector3(0, 0.14, 0.5),
      new THREE.Vector3(0.42, 0.21, 0.44),
    ]);
    mandapGroup.add(new THREE.Mesh(new THREE.TubeGeometry(gathCurve, 14, 0.012, 8, false), mauliMat));

    // Foreground Brass Aarti Thali Stand & Shankh in front of Havan Kund
    const aartiStand = new THREE.Group();
    aartiStand.position.set(0, 0, 0.88);
    aartiStand.scale.setScalar(0.8);
    const aartiBase = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.11, 0.0),
        new THREE.Vector2(0.04, 0.08),
        new THREE.Vector2(0.18, 0.13),
        new THREE.Vector2(0.22, 0.16),
        new THREE.Vector2(0.2, 0.16),
        new THREE.Vector2(0.0, 0.138),
      ], 20),
      brassMat
    );
    aartiStand.add(aartiBase);
    const aartiDiya = makeTurnedDiya(0.45);
    aartiDiya.grp.position.set(-0.07, 0.145, 0.02);
    aartiStand.add(aartiDiya.grp);
    const shankh = new THREE.Mesh(
      new THREE.ConeGeometry(0.042, 0.13, 12),
      new THREE.MeshPhysicalMaterial({ color: 0xf6eedf, roughness: 0.25, clearcoat: 0.65 })
    );
    shankh.rotation.z = -Math.PI * 0.42;
    shankh.rotation.y = 0.5;
    shankh.position.set(0.075, 0.17, 0.02);
    aartiStand.add(shankh);
    registerHit(aartiStand, 'bell', {
      id: 'aartiStand', stage: 4, roleKey: 'prop',
      nameEn: 'Aarti Thali & Shankh', nameHi: 'आरती थाली एवं शंख',
      relationEn: 'Brass Puja Stand', relationHi: 'मंगल आरती एवं शंखनाद',
      actionEn: 'Auspicious conch & glowing brass diya', actionHi: 'शुभ शंखनाद एवं अखंड ज्योति',
    });
    mandapGroup.add(aartiStand);

    // ── VIVAH 3D BACK BANNER (Traditional Indian Wedding Banner) ──
    buildEventBanner(mandapGroup, { stageIdx: 4, themeKey: 'vivah', y: 2.16, z: -0.64, width: 2.32, height: 0.88, postSpread: 1.12 });

    // ── VIVAH MANDAP 3D CAST (Bride, Groom, Pandit Ji + 6 Parents/Siblings = 9 People, Zero Clipping!) ──
    const vivahBride = buildRajasthaniFigure({
      gender: 'female', role: 'bride', pose: 'seated',
      primaryCol: 0xb31420, secondaryCol: 0xf7cf5c, skinCol: 0xda9d72,
      armStyle: 'namaste', varmala: true, scale: 0.92, hitKind: 'couple',
      hitMeta: {
        id: 'vivah_bride', stage: 4, roleKey: 'bride',
        nameEn: 'Meera', nameHi: 'मीरा',
        relationEn: 'Bride (Dulhan)', relationHi: 'वधू (दुल्हन)',
        actionEn: 'Taking the sacred Saat Phere vows', actionHi: 'पावन सप्तपदी फेरों के बंधन में',
      },
    });
    vivahBride.root.position.set(-0.48, 0.1, 0.08);
    vivahBride.root.rotation.y = 0.4;
    mandapGroup.add(vivahBride.root);
    vivahSeatRefs[0].userData.kavadHit._anchorObj = vivahBride.root;

    const vivahGroom = buildRajasthaniFigure({
      gender: 'male', role: 'groom', pose: 'seated',
      primaryCol: 0xf2e3c2, secondaryCol: 0xb51924, turbanCol: 0xc41a24,
      armStyle: 'namaste', varmala: true, scale: 0.96, hitKind: 'couple',
      hitMeta: {
        id: 'vivah_groom', stage: 4, roleKey: 'groom',
        nameEn: 'Aarav', nameHi: 'आरव',
        relationEn: 'Groom (Dulha)', relationHi: 'वर (दूल्हा)',
        actionEn: 'United in sacred Vedic wedlock', actionHi: 'पावन विवाह बंधन में विराजमान',
      },
    });
    vivahGroom.root.position.set(0.48, 0.1, 0.08);
    vivahGroom.root.rotation.y = -0.4;
    mandapGroup.add(vivahGroom.root);
    vivahSeatRefs[1].userData.kavadHit._anchorObj = vivahGroom.root;

    const sacredTie = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.38, 0.22, -0.02),
          new THREE.Vector3(0.0, 0.18, -0.15),
          new THREE.Vector3(0.38, 0.22, -0.02),
        ]),
        14,
        0.01,
        6,
        false
      ),
      new THREE.MeshStandardMaterial({ color: 0xf2b428, roughness: 0.65 })
    );
    mandapGroup.add(sacredTie);

    const vivahPandit = buildRajasthaniFigure({
      gender: 'male', role: 'pandit', pose: 'seated',
      primaryCol: 0xb8241d, secondaryCol: 0xf4a618, elderHair: true,
      armStyle: 'aahuti', scale: 0.9, hitKind: 'havan',
      hitMeta: {
        id: 'vivah_pandit', stage: 4, roleKey: 'pandit',
        nameEn: 'Pandit Acharya Devdutt Shastri', nameHi: 'आचार्य देवदत्त शास्त्री',
        relationEn: 'Officiating Priest · Pandit Ji', relationHi: 'विवाह आचार्य / पंडितजी',
        actionEn: 'Chanting sacred Vedic mantras & offering aahuti', actionHi: 'वैदिक मंत्रोच्चार एवं हवन आहुति देते हुए',
      },
    });
    vivahPandit.root.position.set(0.0, 0.005, -0.36);
    mandapGroup.add(vivahPandit.root);

    const vivahBrideFather = buildRajasthaniFigure({
      gender: 'male', role: 'elder', pose: 'standing',
      primaryCol: 0xeddcc0, secondaryCol: 0xa81b22, turbanCol: 0xd99018, elderHair: true,
      armStyle: 'blessing', scale: 0.9, hitKind: 'couple',
      hitMeta: {
        id: 'vivah_bride_dad', stage: 4, roleKey: 'brideFather',
        nameEn: 'Shri Vikram Singhania', nameHi: 'श्री विक्रम सिंघानिया',
        relationEn: "Bride's Father · Pitaji", relationHi: 'वधू के पिताजी',
        actionEn: 'Blessing the sacred union of both families', actionHi: 'कन्यादान एवं मंगल आशीर्वाद प्रदान करते हुए',
      },
    });
    vivahBrideFather.root.position.set(-0.28, 0.005, -0.46);
    vivahBrideFather.root.rotation.y = 0.22;
    mandapGroup.add(vivahBrideFather.root);

    const vivahBrideMother = buildRajasthaniFigure({
      gender: 'female', role: 'elder', pose: 'standing',
      primaryCol: 0x1a5e42, secondaryCol: 0xf4c44e, elderHair: true,
      armStyle: 'tray', scale: 0.88, hitKind: 'havan',
      hitMeta: {
        id: 'vivah_bride_mom', stage: 4, roleKey: 'brideMother',
        nameEn: 'Smt. Vasundhara', nameHi: 'श्रीमती वसुंधरा',
        relationEn: "Bride's Mother · Maataji", relationHi: 'वधू की माताजी',
        actionEn: 'Holding the sacred aarti & kalash thaal', actionHi: 'मंगल आरती एवं पूजन थाल लिए हुए',
      },
    });
    vivahBrideMother.root.position.set(-0.78, 0.005, -0.22);
    vivahBrideMother.root.rotation.y = 0.44;
    mandapGroup.add(vivahBrideMother.root);

    const vivahGroomFather = buildRajasthaniFigure({
      gender: 'male', role: 'elder', pose: 'standing',
      primaryCol: 0xe6cda6, secondaryCol: 0xb31b22, turbanCol: 0xa81b22, elderHair: true,
      armStyle: 'blessing', scale: 0.92, hitKind: 'couple',
      hitMeta: {
        id: 'vivah_groom_dad', stage: 4, roleKey: 'groomFather',
        nameEn: 'Shri Suryavanshi Rathore', nameHi: 'श्री सूर्यवंशी राठौड़',
        relationEn: "Groom's Father · Pitaji", relationHi: 'वर के पिताजी',
        actionEn: 'Welcoming the bride with open arms', actionHi: 'पुत्रवधू का सस्नेह स्वागत व आशीर्वाद',
      },
    });
    vivahGroomFather.root.position.set(0.28, 0.005, -0.46);
    vivahGroomFather.root.rotation.y = -0.22;
    mandapGroup.add(vivahGroomFather.root);

    const vivahGroomMother = buildRajasthaniFigure({
      gender: 'female', role: 'elder', pose: 'standing',
      primaryCol: 0x9c1626, secondaryCol: 0xf5ca58, elderHair: true,
      armStyle: 'blessing', scale: 0.88, hitKind: 'couple',
      hitMeta: {
        id: 'vivah_groom_mom', stage: 4, roleKey: 'groomMother',
        nameEn: 'Smt. Padmavati', nameHi: 'श्रीमती पद्मावती',
        relationEn: "Groom's Mother · Maataji", relationHi: 'वर की माताजी',
        actionEn: 'Showering love & auspicious blessings', actionHi: 'वर-वधू को स्नेहिल आशीर्वाद देती हुईं',
      },
    });
    vivahGroomMother.root.position.set(0.78, 0.005, -0.22);
    vivahGroomMother.root.rotation.y = -0.44;
    mandapGroup.add(vivahGroomMother.root);

    const vivahSister = buildRajasthaniFigure({
      gender: 'female', role: 'guest', pose: 'standing',
      primaryCol: 0xd93a6e, secondaryCol: 0xf7cf5c,
      armStyle: 'clap', scale: 0.82, hitKind: 'couple',
      hitMeta: {
        id: 'vivah_sister', stage: 4, roleKey: 'family',
        nameEn: 'Kavya Rathore', nameHi: 'काव्या राठौड़',
        relationEn: 'Sister · Didi', relationHi: 'दीदी (बहन)',
        actionEn: 'Tying the sacred gathbandhan knot', actionHi: 'शुभ गठबंधन की गाँठ बाँधती हुईं',
      },
    });
    vivahSister.root.position.set(-1.04, 0.005, 0.44);
    vivahSister.root.rotation.y = 0.58;
    mandapGroup.add(vivahSister.root);

    const vivahBrother = buildRajasthaniFigure({
      gender: 'male', role: 'guest', pose: 'standing',
      primaryCol: 0x1a336b, secondaryCol: 0xf2b528, turbanCol: 0xe67c1c,
      armStyle: 'clap', scale: 0.84, hitKind: 'couple',
      hitMeta: {
        id: 'vivah_brother', stage: 4, roleKey: 'family',
        nameEn: 'Rohan Singhania', nameHi: 'रोहन सिंघानिया',
        relationEn: 'Brother · Bhaiya', relationHi: 'भैया (भाई)',
        actionEn: 'Offering puffed rice for Laaja Homam', actionHi: 'लाजा होम हेतु खील प्रदान करते हुए',
      },
    });
    vivahBrother.root.position.set(1.04, 0.005, 0.44);
    vivahBrother.root.rotation.y = -0.58;
    mandapGroup.add(vivahBrother.root);

    charJoints.vivahActors.push(
      { actor: vivahPandit, mode: 'aahuti', phase: 0.0 },
      { actor: vivahSister, mode: 'clap', phase: 0.5 },
      { actor: vivahBrother, mode: 'clap', phase: 1.7 }
    );

    chamber4.add(mandapGroup);

    // ── Rising Rose & Marigold Petals (Tracked around Viewer!) ──
    const PETAL_COUNT = 38;
    const petalGroup = new THREE.Group();
    const petals = [];
    const petalGeo = new THREE.CircleGeometry(0.03, 6);
    for (let i = 0; i < PETAL_COUNT; i++) {
      const col = i % 3 === 0 ? 0xf6c959 : i % 3 === 1 ? 0xe64667 : 0xff9326;
      const pm = new THREE.Mesh(
        petalGeo,
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      pm.position.set((Math.random() - 0.5) * 3.0, Math.random() * 3.6 - 1.2, (Math.random() - 0.5) * 3.4);
      petalGroup.add(pm);
      petals.push({ mesh: pm, vy: 0.2 + Math.random() * 0.24, phase: Math.random() * Math.PI * 2 });
    }
    scene.add(petalGroup);

    const STAGE_MOODS = [
      { key: new THREE.Color(0xffdba0), sky: new THREE.Color(0xffdfb8), ground: new THREE.Color(0x280a07), rim: new THREE.Color(0xff9c6b), fog: new THREE.Color(0x160504), keyInt: 1.25 },
      // Haldi: warm golden afternoon sandstone sun matching kavad_1_haldi.jpg
      { key: new THREE.Color(0xffd78c), sky: new THREE.Color(0xffd4a0), ground: new THREE.Color(0x522c0c), rim: new THREE.Color(0xffaa38), fog: new THREE.Color(0x341b08), keyInt: 1.42 },
      // Mehendi: crisp daylight blue sky + emerald pool bounce matching kavad_2_mehendi.jpg
      { key: new THREE.Color(0xffeacc), sky: new THREE.Color(0x9bd7eb), ground: new THREE.Color(0x0c382a), rim: new THREE.Color(0x45c49e), fog: new THREE.Color(0x0b2217), keyInt: 1.38 },
      // Sangeet: deep midnight starlit indigo sky + warm amber lantern rim matching kavad_3_sangeet.jpg
      { key: new THREE.Color(0xffba60), sky: new THREE.Color(0x2e458c), ground: new THREE.Color(0x120816), rim: new THREE.Color(0xff8a24), fog: new THREE.Color(0x090f24), keyInt: 0.96 },
      // Vivah: intimate dark temple candlelight + blazing havan glow matching kavad_4_vivah.jpg
      { key: new THREE.Color(0xffa448), sky: new THREE.Color(0x6e3a1c), ground: new THREE.Color(0x180704), rim: new THREE.Color(0xff6b22), fog: new THREE.Color(0x1b0704), keyInt: 0.98 },
    ];
    const _colA = new THREE.Color();

    // Spatial Corridor Keyframes for Seamless Room-by-Room Entry (balanced framing for smaller airy 3D tableaus)
    const LOOK_Z_STAGES = [0.0, -10.0, -22.0, -34.0, -46.0];
    const CAM_Z_PORTRAIT = [6.9, -4.4, -16.4, -28.4, -40.4];
    const CAM_Z_LANDSCAPE = [4.5, -5.4, -17.4, -29.4, -41.4];

    let targetProgress = 0;
    let currentProgress = 0;
    let prevProgress = 0;
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragMoved = false;
    let dragStartProg = 0;
    let lastNotifiedStage = 0;
    let bellRingImpulse = 0;
    let petalBurstBoost = 0;
    let disposed = false;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    function burstCelebration() {
      petalBurstBoost = 1.6;
      bellRingImpulse = 1.4;
    }

    function setProgress(val) {
      targetProgress = clamp(Number(val) || 0, 0, 1);
    }

    function getCurrentStage(p) {
      if (p < 0.125) return 0;
      if (p < 0.375) return 1;
      if (p < 0.625) return 2;
      if (p < 0.875) return 3;
      return 4;
    }

    function onPointerDown(e) {
      const ev = e.touches ? e.touches[0] : e;
      isDragging = true;
      dragMoved = false;
      dragStartX = ev.clientX;
      dragStartY = ev.clientY;
      dragStartProg = targetProgress;
      renderer.domElement.style.cursor = 'grabbing';
      if (typeof opts.onInteract === 'function') opts.onInteract();
      else if (global.KavadAudio) global.KavadAudio.unlock();
    }

    const PERSON_ROLES = new Set([
      'groom', 'bride', 'groomMother', 'groomFather',
      'brideMother', 'brideFather', 'pandit', 'family', 'musician',
    ]);

    function resolveHitForStage(rawHits, activeStage) {
      if (!rawHits || !rawHits.length) return null;
      const seen = new Set();
      const stageHits = [];
      for (let i = 0; i < rawHits.length; i++) {
        let obj = rawHits[i].object;
        while (obj && !obj.userData?.kavadHit) obj = obj.parent;
        const hit = obj?.userData?.kavadHit;
        if (!hit || seen.has(obj)) continue;
        seen.add(obj);
        if (activeStage === 0) {
          if (hit.kind === 'latch' || hit.kind === 'door') {
            stageHits.push({ obj, hit, dist: rawHits[i].distance });
          }
        } else if (hit.stage === activeStage) {
          stageHits.push({ obj, hit, dist: rawHits[i].distance });
        }
      }
      if (!stageHits.length) return null;
      // Prefer actual person characters over nearby props/seats/banners along the same ray
      const first = stageHits[0];
      if (!PERSON_ROLES.has(first.hit.roleKey)) {
        const nearbyPerson = stageHits.find(
          (entry) => PERSON_ROLES.has(entry.hit.roleKey) && (entry.dist - first.dist) < 0.85
        );
        if (nearbyPerson) return nearbyPerson;
      }
      return first;
    }

    function onPointerMove(e) {
      const ev = e.touches ? e.touches[0] : e;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerX = clamp(((ev.clientX - rect.left) / (rect.width || 1)) * 2 - 1, -1, 1);
      pointerY = clamp(-(((ev.clientY - rect.top) / (rect.height || 1)) * 2 - 1), -1, 1);

      if (!isDragging) {
        if (e.target === renderer.domElement) {
          ndc.x = pointerX;
          ndc.y = pointerY;
          raycaster.setFromCamera(ndc, camera);
          const hoverHits = raycaster.intersectObjects(interactables, true);
          const resolved = resolveHitForStage(hoverHits, getCurrentStage(currentProgress));
          renderer.domElement.style.cursor = resolved ? 'pointer' : 'grab';
        }
        return;
      }

      const dx = ev.clientX - dragStartX;
      const dy = ev.clientY - dragStartY;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dragMoved = true;
      const deltaProg = Math.abs(dy) >= Math.abs(dx) ? -dy / 320 : dx / 320;
      const next = clamp(dragStartProg + deltaProg, 0, 1);
      if (typeof opts.onManualScrub === 'function') {
        opts.onManualScrub(next);
      } else {
        targetProgress = next;
      }
    }

    const tappedPulses = [];
    function triggerTapPulse(obj) {
      if (!obj || obj.userData?.kavadHit?.kind === 'banner') return;
      if (obj.userData._baseScaleX === undefined) {
        obj.userData._baseScaleX = obj.scale.x;
        obj.userData._baseScaleY = obj.scale.y;
        obj.userData._baseScaleZ = obj.scale.z;
      }
      tappedPulses.push({ obj, t: 0 });
    }

    function onPointerUp(e) {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
      if (dragMoved) return;

      const ev = e.changedTouches ? e.changedTouches[0] : e;
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((ev.clientX - rect.left) / (rect.width || 1)) * 2 - 1;
      ndc.y = -(((ev.clientY - rect.top) / (rect.height || 1)) * 2 - 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(interactables, true);
      const activeStage = Math.abs(targetProgress - currentProgress) < 0.06
        ? getCurrentStage(currentProgress)
        : getCurrentStage(targetProgress);
      const resolved = resolveHitForStage(hits, activeStage);
      if (resolved) {
        const { obj, hit } = resolved;
        if (hit.kind === 'latch') {
          if (global.KavadAudio) global.KavadAudio.playBrassLatch();
          if (typeof opts.onStageSelect === 'function') opts.onStageSelect(1);
          return;
        }
        if (hit.kind === 'door') {
          const nextSt = activeStage < 4 ? activeStage + 1 : 0;
          if (global.KavadAudio) global.KavadAudio.playWoodCreak(nextSt > activeStage ? 1 : -1, activeStage);
          if (typeof opts.onStageSelect === 'function') opts.onStageSelect(nextSt);
          return;
        }
        // Fire joyful speech-bubble notification anchored directly above the tapped person's head!
        if ((hit.nameEn || hit.nameHi) && typeof opts.onPropSelect === 'function') {
          let anchorX = ev.clientX;
          let anchorY = ev.clientY;
          const anchorTarget = hit._anchorObj || obj;
          if (hit.kind !== 'banner' && anchorTarget) {
            const box = new THREE.Box3().setFromObject(anchorTarget);
            if (!box.isEmpty()) {
              const topCenter = new THREE.Vector3(
                (box.min.x + box.max.x) * 0.5,
                box.max.y + 0.05,
                (box.min.z + box.max.z) * 0.5
              );
              topCenter.project(camera);
              anchorX = rect.left + (topCenter.x * 0.5 + 0.5) * rect.width;
              anchorY = rect.top + (-topCenter.y * 0.5 + 0.5) * rect.height;
            }
          }
          if (castHint) castHint.hidden = true;
          hintDone = true;
          opts.onPropSelect(hit, { x: anchorX, y: anchorY });
        }
        triggerTapPulse(hit._anchorObj || obj);
        if (hit.kind === 'bell') {
          bellRingImpulse = 1.6;
          if (global.KavadAudio) global.KavadAudio.playMandapBell();
          return;
        }
        if (hit.kind === 'havan' || hit.kind === 'couple') {
          burstCelebration();
          if (global.KavadAudio) global.KavadAudio.playPropChime(hit.kind);
          return;
        }
        if (hit.kind !== 'banner' && global.KavadAudio) global.KavadAudio.playPropChime(hit.kind);
      }
    }

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    function onResize() {
      if (disposed) return;
      const rw = Math.max(160, container.clientWidth || window.innerWidth || 390);
      const rh = Math.max(160, container.clientHeight || window.innerHeight || 844);
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      sizeScene(rw, rh);
    }
    window.addEventListener('resize', onResize);

    let lastFrameMs = performance.now();
    let elapsedTime = 0;
    let frameId = 0;

    function afterSoftwareDraw(cb) {
      try {
        const gl = renderer.getContext();
        const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
        if (!sync) {
          frameId = setTimeout(cb, 80);
          return;
        }
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = setTimeout(poll, 4);
          } else {
            gl.deleteSync(sync);
            frameId = setTimeout(cb, 16);
          }
        };
        frameId = setTimeout(poll, 4);
      } catch (_) {
        frameId = setTimeout(cb, 16);
      }
    }

    function updateScene(dt, elapsed) {
      // Smooth continuous walk stride dampening
      currentProgress = THREE.MathUtils.damp(currentProgress, targetProgress, 8.8, dt);
      if (Math.abs(targetProgress - currentProgress) < 0.0008) currentProgress = targetProgress;
      const speed = Math.abs(currentProgress - prevProgress) / Math.max(dt, 0.001);
      prevProgress = currentProgress;

      const contStage = clamp(currentProgress * 4, 0, 4);
      const idxA = Math.min(3, Math.floor(contStage));
      const idxB = Math.min(4, idxA + 1);
      const blendT = smoothstep(0, 1, contStage - idxA);

      const mA = STAGE_MOODS[idxA];
      const mB = STAGE_MOODS[idxB];
      keyLight.color.copy(mA.key).lerp(mB.key, blendT);
      keyLight.intensity = THREE.MathUtils.lerp(mA.keyInt, mB.keyInt, blendT);
      hemi.color.copy(mA.sky).lerp(mB.sky, blendT);
      hemi.groundColor.copy(mA.ground).lerp(mB.ground, blendT);
      rimLight.color.copy(mA.rim).lerp(mB.rim, blendT);

      if (typeof opts.onProgressFrame === 'function') {
        opts.onProgressFrame(currentProgress, contStage, pointerX, pointerY, coverReady);
      }

      const stage = getCurrentStage(currentProgress);
      if (stage !== lastNotifiedStage) {
        const prevSt = lastNotifiedStage;
        lastNotifiedStage = stage;
        if (global.KavadAudio) {
          if (stage === 1 && prevSt === 0) global.KavadAudio.playBrassLatch();
          else if (stage === 4) global.KavadAudio.playSanctumReveal();
          else global.KavadAudio.playWoodCreak(stage > prevSt ? 1 : -1, stage);
          setTimeout(() => {
            if (global.KavadAudio && stage > 0) global.KavadAudio.playRavanhathaPhrase(stage);
          }, 180);
        }
        if (typeof opts.onStageChange === 'function') {
          opts.onStageChange(stage);
        }
      }
      if (global.KavadAudio) {
        global.KavadAudio.updateHingeMotion(speed * 0.9, stage);
      }

      // Swing inward around fixed jambs. Reverse scroll retraces the same arc.
      const swing = smoothstep(0.062, 0.148, currentProgress) * Math.PI / 2;
      door0LObj.pivot.rotation.y = swing;
      door0RObj.pivot.rotation.y = -swing;
      latchPivot.visible = currentProgress < 0.062;
      latchRingMat.opacity = 0.12 + Math.sin(elapsed * 3) * 0.08;
      corridorGroup.visible = currentProgress > 0.001;


      // 2. First-Person Walk-Through Camera & Frustum Cleanup
      const isPortrait = camera.aspect < 0.72;
      const walk = smoothstep(0.096, 0.25, currentProgress);
      const track = isPortrait ? CAM_Z_PORTRAIT : CAM_Z_LANDSCAPE;
      const startZ = 0.072 + (6.9 - 0.072) * Math.min(1, (768/1376) / camera.aspect);
      const approach = smoothstep(0, 0.055, currentProgress);
      const entranceZ = 0.072 + 0.49 * Math.min(kH, kW/camera.aspect) / Math.tan(Math.PI/9);
      const targetCamZ = contStage < 1 ? THREE.MathUtils.lerp(THREE.MathUtils.lerp(startZ, entranceZ, approach), track[1], walk) : sampleSpline(track, contStage);
      const targetLookZ = sampleSpline(LOOK_Z_STAGES, contStage);

      // Gentle subtle architectural stride cadence & threshold doorway lens breath while walking
      const moveWeight = smoothstep(0.04, 0.35, speed);
      const stepBob = Math.sin(currentProgress * Math.PI * 22) * 0.032 * moveWeight;
      const doorwayPulse = Math.pow(Math.abs(Math.sin(contStage * Math.PI)), 1.6) * 2.2;
      const targetFov = 40 + doorwayPulse * walk;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7.0, dt);
        camera.updateProjectionMatrix();
      }

      const eye = FLOOR_Y + kH/2 - imageH * (1-lintel-sill)/2 * (1-approach);
      const targetCamY = THREE.MathUtils.lerp(eye, -0.2 + stepBob - pointerY * 0.12, walk);
      camera.position.z = targetCamZ;
      // Frame the closed gate before opening, including wide full previews.
      // Camera distance drives the hinges in both scroll directions.
      let align = contStage < 1 ? approach * (1-smoothstep(0, 0.68, walk)) : 0;
      // Fit narrow cards without cutting off the outer relief on either leaf.
      const frameWidth = Math.min(gateW, (gateH - 0.08) * Math.max(0.39, camera.aspect));
      const fit = Math.min(gateH - 0.08, frameWidth / camera.aspect) /
        (2 * Math.tan(camera.fov * Math.PI / 360));
      for (const entry of [gate1,gate2,gate3]) {
        entry.gate.scale.x = entry.runner.scale.x = frameWidth / gateW;
        const distance = targetCamZ - entry.gate.position.z - 0.072;
        const angle = (1 - smoothstep(0.09 * fit, 0.985 * fit, distance)) * Math.PI/2;
        entry.dL.rotation.y = angle;
        entry.dR.rotation.y = -angle;
        align = Math.max(align, (1-smoothstep(fit,fit+1.6,distance))*smoothstep(-1.6,0,distance));
      }
      const gateEye = FLOOR_Y + (contStage < 1 ? kH : gateH)/2;
      camera.position.y = THREE.MathUtils.lerp(targetCamY, gateEye, align);
      camera.position.x = pointerX * 0.28 * walk * (1-align);
      camera.lookAt(pointerX * -0.04 * walk * (1-align), THREE.MathUtils.lerp(THREE.MathUtils.lerp(eye, -0.36, walk), gateEye, align), targetLookZ);

      // Strict Room-by-Room Isolation:
      // 1) When settled in ANY event, NO closed/next gate photobombs the background!
      // 2) Next gate appears & swings open ONLY when stepping forward out of current event, and hides once passed!
      const cz = camera.position.z;
      kavadExterior.visible = coverReady && cz > 0.075;
      diyaLight.visible = kavadExterior.visible;

      chamber1.visible = currentProgress > 0.001 && cz > -7.8;
      // Keep the carpet underfoot after the camera passes the jamb.
      for (const {gate, runner} of [gate1, gate2, gate3]) {
        const distance = cz - gate.position.z;
        runner.visible = distance < 6.2 && distance > -8;
      }
      gate1.gate.visible = cz < -7.6 && cz > -13.8;

      chamber2.visible = cz < -8.0 && cz > -19.8;
      gate2.gate.visible = cz < -19.6 && cz > -25.8;

      chamber3.visible = cz < -20.0 && cz > -31.8;
      gate3.gate.visible = cz < -31.6 && cz > -37.8;

      chamber4.visible = cz < -32.0;

      // Track Key/Chamber Lighting & Petal Rain along the walk corridor
      keyLight.position.set(3.2, 5.2, targetLookZ + 5.6);
      keyLight.target.position.set(0, -0.3, targetLookZ);
      keyLight.target.updateMatrixWorld();

      rimLight.position.set(-4.5, 2.8, targetLookZ - 2.5);
      rimLight.target.position.set(0, -0.3, targetLookZ);
      rimLight.target.updateMatrixWorld();

      chamberLight.position.set(0, 0.45, targetLookZ + 1.4);
      chamberLight.intensity = 0.85 + (stage === 1 || stage === 2 ? 0.35 : 0.18);

      petalGroup.position.z = targetLookZ + 1.2;

      // 3. Living Ceremonial Props & Candlelight
      const flick = 1 + Math.sin(elapsed * 11) * 0.12 + Math.cos(elapsed * 17) * 0.08;
      diyaObj.flame.grp.scale.set(1, flick, 1);
      diyaLight.intensity = 1.7 + Math.sin(elapsed * 9.5) * 0.32;

      havanFlames.forEach((fl, fi) => {
        fl.grp.scale.y = 0.85 + Math.sin(elapsed * (10 + fi * 2.3) + fi) * 0.26;
      });
      function animateCastList(list) {
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          const a = item.actor;
          const ph = elapsed * 3.8 + item.phase;
          if (item.mode === 'apply') {
            a.rightArmPivot.rotation.x = -1.18 + Math.sin(ph * 0.8) * 0.14;
            a.headGrp.rotation.x = Math.sin(ph * 0.5) * 0.05;
          } else if (item.mode === 'clap') {
            const c = Math.sin(ph * 2.2) * 0.16;
            a.leftArmPivot.rotation.z = -0.35 + c;
            a.rightArmPivot.rotation.z = 0.35 - c;
          } else if (item.mode === 'drum') {
            a.lFore.rotation.x = -0.55 + Math.sin(ph * 2.8) * 0.22;
            a.rFore.rotation.x = -0.55 + Math.cos(ph * 2.8) * 0.22;
            a.headGrp.rotation.z = Math.sin(ph * 1.4) * 0.05;
          } else if (item.mode === 'bow') {
            a.rightArmPivot.rotation.z = 0.35 + Math.sin(ph * 1.8) * 0.18;
            a.headGrp.rotation.z = Math.sin(ph * 0.9) * 0.06;
          } else if (item.mode === 'dance') {
            if (item.baseRotY === undefined) item.baseRotY = a.root.rotation.y;
            a.root.rotation.y = item.baseRotY + Math.sin(ph * 0.7) * 0.2;
            a.rightArmPivot.rotation.x = -2.25 + Math.sin(ph * 1.4) * 0.16;
            a.leftArmPivot.rotation.z = -0.78 + Math.cos(ph * 1.4) * 0.14;
          } else if (item.mode === 'aahuti') {
            a.rightArmPivot.rotation.x = -0.96 + Math.sin(ph * 0.7) * 0.12;
            a.headGrp.rotation.x = 0.06 + Math.sin(ph * 0.7) * 0.06;
          }
        }
      }
      if (chamber1.visible) animateCastList(charJoints.haldiActors);
      if (chamber2.visible) {
        swingSeatPivot.rotation.x = Math.sin(elapsed * 2.1) * 0.095;
        waterRippleBump.offset.x = elapsed * 0.035;
        waterRippleBump.offset.y = Math.sin(elapsed * 0.4) * 0.04;
        animateCastList(charJoints.mehendiActors);
      }
      if (chamber3.visible) {
        ravanhathaGrp.rotation.z = Math.sin(elapsed * 1.8) * 0.035;
        animateCastList(charJoints.sangeetActors);
      }
      if (chamber4.visible) {
        havanLight.intensity = 1.25 + Math.sin(elapsed * 12.5) * 0.28 + Math.cos(elapsed * 19.2) * 0.12;
        animateCastList(charJoints.vivahActors);
      }

      bellRingImpulse = Math.max(0, bellRingImpulse - dt * 0.85);
      bellPivot.rotation.z = Math.sin(elapsed * 14) * bellRingImpulse * 0.36;

      // Subtle tactile bounce when guest taps any 3D figure or prop
      for (let pi = tappedPulses.length - 1; pi >= 0; pi--) {
        const p = tappedPulses[pi];
        p.t += dt * 3.8;
        const o = p.obj;
        if (p.t >= 1) {
          o.scale.set(o.userData._baseScaleX, o.userData._baseScaleY, o.userData._baseScaleZ);
          tappedPulses.splice(pi, 1);
        } else {
          const boost = 1 + Math.sin(p.t * Math.PI) * 0.14;
          o.scale.set(
            o.userData._baseScaleX * boost,
            o.userData._baseScaleY * boost,
            o.userData._baseScaleZ * boost
          );
        }
      }

      petalBurstBoost = Math.max(0, petalBurstBoost - dt * 0.8);
      const petalOpacityScale = 0.22 + smoothstep(0.1, 0.85, currentProgress) * 0.78;
      petals.forEach((pt) => {
        pt.mesh.position.y -= dt * pt.vy * (1 + petalBurstBoost);
        pt.mesh.position.x += Math.sin(elapsed * 1.4 + pt.phase) * dt * 0.2;
        pt.mesh.rotation.x += dt * 1.1;
        pt.mesh.rotation.y += dt * 0.85;
        pt.mesh.material.opacity = 0.82 * petalOpacityScale;
        if (pt.mesh.position.y < -1.8) {
          pt.mesh.position.y = 2.2 + Math.random() * 0.6;
          pt.mesh.position.x = (Math.random() - 0.5) * 3.0;
        }
      });
    }

    const castHint = document.getElementById('castHint');
    const hintPoint = new THREE.Vector3();
    let hintDone = false;
    function positionCastHint() {
      if (!castHint || hintDone) return;
      if (!chamber1.visible || Math.abs(currentProgress - .25) > .045) {
        if (!castHint.hidden) castHint.hidden = true;
        return;
      }
      haldiGroom.headGrp.getWorldPosition(hintPoint).project(camera);
      castHint.style.left = ((1 + hintPoint.x) * 50).toFixed(2) + '%';
      castHint.style.top = ((1 - hintPoint.y) * 50).toFixed(2) + '%';
      if (castHint.hidden) castHint.hidden = false;
    }

    function tick() {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min((nowMs - lastFrameMs) / 1000, 0.05);
      lastFrameMs = nowMs;
      elapsedTime += dt;
      updateScene(dt, elapsedTime);
      renderer.render(scene, camera);
      positionEventLabels();
      positionCastHint();
      if (isSoftwareGl) afterSoftwareDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (renderer.compileAsync) {
      // Compile the entrance and Haldi while the HTML cover remains interactive.
      corridorGroup.visible = true;
      chamber2.visible = chamber3.visible = chamber4.visible = false;
      try {
        await renderer.compileAsync(scene, camera);
      } catch (error) {
        console.warn('Kavad shader warmup skipped', error);
      }
    }
    tick();

    return {
      setProgress,
      burstCelebration,
      updateEventDetails,
      getStage: () => getCurrentStage(currentProgress),
      dispose: () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        dom.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('resize', onResize);
        eventBanners.forEach((b) => {
          b.label.remove();
          b.texture.dispose();
          b.faceMat.dispose();
        });

        paint.dispose();
        gateTextures.forEach(texture => texture.dispose());
        renderer.dispose();
        if (dom.parentNode) dom.parentNode.removeChild(dom);
      },
    };
  }

  global.Kavad3DEngine = { createEngine };
})(window);
