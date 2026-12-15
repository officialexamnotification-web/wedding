/* Shahi Shaadi Express — Continuous Scroll-Driven 3D Maharaja Express & 5-Station Track Engine */
(function () {
  const THREE = window.__UTSAV_THREE__;
  const RoomEnvironment = THREE && THREE.RoomEnvironment;

  const STATION_COUNT = 5;
  const STATION_STEP = 11.5; // World Z spacing between consecutive wedding stations
  const TOTAL_JOURNEY_Z = (STATION_COUNT - 1) * STATION_STEP; // 46.0
  const TRACK_Z_START = -8.5;
  const TRACK_Z_END = TOTAL_JOURNEY_Z + 9.0; // 55.0

  // Center-corridor aligned continuous railway centerline matching all 5 elevated real venue corridors
  function trackX(z) {
    return Math.sin((z / STATION_STEP) * Math.PI * 1.0 + 0.25) * 0.14;
  }

  function trackSlope(z) {
    const k = Math.PI / STATION_STEP;
    return Math.cos((z / STATION_STEP) * Math.PI * 1.0 + 0.25) * 0.14 * k;
  }

  function detectSoftwareGl() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  }

  function easeOutBack(t) {
    const c1 = 1.38;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  // ---------- Procedural PBR & Illustrated Canvas Textures ----------

  function makeCanvasTex(w, h, drawFn, opts = {}) {
    const { anisotropy = 4, repeatX = 1, repeatY = 1, srgb = true } = opts;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = Math.max(1, Math.min(8, anisotropy || 4));
    if (repeatX > 1 || repeatY > 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.needsUpdate = true;
    return tex;
  }

  function createGlowTexture(innerRgba, midRgba) {
    return makeCanvasTex(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
      g.addColorStop(0, innerRgba);
      g.addColorStop(0.36, midRgba);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }, { anisotropy: 1, srgb: true });
  }

  function createSoftShadowTexture() {
    return makeCanvasTex(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
      g.addColorStop(0, 'rgba(20, 14, 8, 0.5)');
      g.addColorStop(0.55, 'rgba(20, 14, 8, 0.2)');
      g.addColorStop(1, 'rgba(20, 14, 8, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }, { anisotropy: 1, srgb: false });
  }

  function createBallastTexture(aniso) {
    const tex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4c4239';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) {
        const x = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1 * w;
        const y = (((Math.sin(i * 78.233) * 43758.5453) % 1) + 1) % 1 * h;
        const r = 2 + (i % 4);
        const shade = 52 + (i % 7) * 14;
        ctx.fillStyle = `rgb(${shade + 12}, ${shade + 4}, ${shade - 4})`;
        ctx.fillRect(x, y, r, r);
      }
      // Subtle warm darkened center trough under sleepers
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(24, 18, 12, 0.55)');
      g.addColorStop(0.25, 'rgba(24, 18, 12, 0.08)');
      g.addColorStop(0.75, 'rgba(24, 18, 12, 0.08)');
      g.addColorStop(1, 'rgba(24, 18, 12, 0.55)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }, { anisotropy: aniso, repeatX: 1, repeatY: 42, srgb: true });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createWaterRippleTex(aniso) {
    const tex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#133758');
      grad.addColorStop(0.5, '#1D547E');
      grad.addColorStop(1, '#2B6E9A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 42; i++) {
        const rx = (i * 113 + 30) % w;
        const ry = (i * 47 + 22) % h;
        const rw = 36 + (i % 4) * 18;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 226, 158, 0.36)' : 'rgba(184, 226, 255, 0.22)';
        ctx.fillRect(rx, ry, rw, 3);
      }
    }, { anisotropy: aniso, repeatX: 2, repeatY: 2, srgb: true });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createStationBoardTex(nameHi, nameEn, pfLabel) {
    return makeCanvasTex(512, 224, (ctx, w, h) => {
      ctx.fillStyle = '#F7C631';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#1A1612';
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = '#9E1A2A';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      ctx.fillStyle = '#181410';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 44px "Noto Serif Devanagari", Georgia, serif';
      ctx.fillText(nameHi, w / 2, 82, w - 72);

      ctx.font = '800 34px "Cinzel", Georgia, serif';
      ctx.fillText(nameEn.toUpperCase(), w / 2, 138, w - 72);

      if (pfLabel) {
        ctx.fillStyle = '#8E182A';
        drawRoundRect(ctx, w / 2 - 96, 166, 192, 34, 8);
        ctx.fill();
        ctx.fillStyle = '#FDF6E2';
        ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(pfLabel, w / 2, 184);
      }
    }, { anisotropy: 4, srgb: true });
  }

  // ---------- Patrika-Katha Die-Cut Paper-Craft Character Cutouts ----------

  function createStandeeTexture(role, palette, opts = {}) {
    const {
      isSeated = false,
      hasVarmala = false,
      hasTurban = undefined,
      isHaldi = false,
      pose = 'welcome',
      prop = '',
      facing = 1,
      skin = '',
      hasGlasses = false,
      hasBeard = false,
      hairStyle = '',
      outfit = '',
    } = opts;

    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 420, 560);

    const cx = 210;
    const baseY = 532;

    const drawVarmala = (yTop) => {
      for (let v = -4; v <= 4; v++) {
        const t = v / 4;
        ctx.fillStyle = Math.abs(v) % 2 === 0 ? '#D82E42' : '#FFF4DC';
        ctx.beginPath();
        ctx.arc(cx + t * 38, yTop + (1 - t * t) * 34, 8.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawHaldiBowl = (bx, by) => {
      ctx.fillStyle = '#D49A2A';
      ctx.strokeStyle = '#7C5112';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx, by, 22, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F7C927';
      ctx.beginPath();
      ctx.ellipse(bx, by, 21, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EA6E1A';
      ctx.beginPath();
      ctx.arc(bx - 6, by - 3, 4.5, 0, Math.PI * 2);
      ctx.arc(bx + 7, by - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawAartiThali = (tx, ty) => {
      ctx.fillStyle = '#DFAD3C';
      ctx.strokeStyle = '#855A14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tx, ty, 32, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#B84A24';
      ctx.beginPath();
      ctx.arc(tx, ty - 2, 10, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#FFE052';
      ctx.beginPath();
      ctx.ellipse(tx, ty - 14, 5.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E8364A';
      ctx.beginPath();
      ctx.arc(tx - 16, ty - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F59B1A';
      ctx.beginPath();
      ctx.arc(tx + 16, ty - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawFlowerBasket = (bx, by) => {
      ctx.fillStyle = '#B57B3A';
      ctx.strokeStyle = '#6E4518';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(bx, by, 26, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#8D5822';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bx, by - 2, 23, Math.PI, Math.PI * 2);
      ctx.stroke();
      const cols = ['#FF6B8A', '#FFB703', '#FB8500', '#FFF0B8', '#E63946'];
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = cols[(i + 2) % cols.length];
        ctx.beginPath();
        ctx.arc(bx + i * 9, by - 5 - (i % 2 === 0 ? 4 : 0), 7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawKalash = (kx, ky) => {
      ctx.fillStyle = '#2E8B57';
      for (const a of [-0.55, -0.2, 0.2, 0.55]) {
        ctx.beginPath();
        ctx.ellipse(kx + Math.sin(a) * 18, ky - 20, 6, 14, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7A4A24';
      ctx.beginPath();
      ctx.arc(kx, ky - 16, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E0A832';
      ctx.strokeStyle = '#8A5C12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(kx, ky + 6, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C92036';
      ctx.fillRect(kx - 13, ky + 2, 26, 6);
    };

    const drawCamera = (kx, ky) => {
      drawRoundRect(ctx, kx - 28, ky - 16, 56, 36, 8);
      ctx.fillStyle = '#23272E';
      ctx.fill();
      ctx.strokeStyle = '#D8DDE6';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#3B4250';
      ctx.fillRect(kx - 14, ky - 24, 24, 10);
      ctx.fillStyle = '#11161F';
      ctx.beginPath();
      ctx.arc(kx + 2, ky + 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78C2FF';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#E6F5FF';
      ctx.beginPath();
      ctx.arc(kx - 2, ky - 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawSweetsTray = (tx, ty) => {
      ctx.fillStyle = '#DFAD3C';
      ctx.strokeStyle = '#855A14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tx, ty + 4, 34, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const spots = [[-16, -2], [0, -2], [16, -2], [-8, -11], [8, -11], [0, -19]];
      for (let i = 0; i < spots.length; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#F7B728' : '#F28B1A';
        ctx.beginPath();
        ctx.arc(tx + spots[i][0], ty + spots[i][1], 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawGiftBox = (gx, gy) => {
      drawRoundRect(ctx, gx - 26, gy - 20, 52, 42, 6);
      ctx.fillStyle = '#C9203E';
      ctx.fill();
      ctx.strokeStyle = '#FCE08B';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.fillStyle = '#FCE08B';
      ctx.fillRect(gx - 5, gy - 20, 10, 42);
      ctx.fillRect(gx - 26, gy - 4, 52, 9);
      ctx.beginPath();
      ctx.ellipse(gx - 10, gy - 25, 10, 6, -0.35, 0, Math.PI * 2);
      ctx.ellipse(gx + 10, gy - 25, 10, 6, 0.35, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawGarlandProp = (gx, gy) => {
      for (let i = -3; i <= 3; i++) {
        const t = i / 3;
        ctx.fillStyle = Math.abs(i) % 2 === 0 ? '#E62E4D' : '#FFF4DC';
        ctx.beginPath();
        ctx.arc(gx + t * 28, gy + (1 - t * t) * 22, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawRoyalUmbrella = (ux, uy, dir = 1) => {
      ctx.strokeStyle = '#C9963C';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ux, uy + 40);
      ctx.lineTo(ux + dir * 24, uy - 122);
      ctx.stroke();
      const topX = ux + dir * 26;
      const topY = uy - 122;
      ctx.fillStyle = '#D91E5B';
      ctx.strokeStyle = '#FCE08A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(topX, topY + 26, 62, Math.PI * 1.06, Math.PI * 1.94);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F7B728';
      ctx.beginPath();
      ctx.arc(topX, topY + 26, 30, Math.PI * 1.12, Math.PI * 1.88);
      ctx.closePath();
      ctx.fill();
      for (let t = -2; t <= 2; t++) {
        ctx.fillStyle = '#FCE08A';
        ctx.beginPath();
        ctx.arc(topX + t * 22, topY + 28, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawSeatedCushion = (colorMain, trimColor, isOutline) => {
      drawRoundRect(ctx, cx - 108, baseY - 50, 216, 46, 22);
      if (isOutline) {
        ctx.stroke();
        ctx.fill();
      } else {
        ctx.fillStyle = colorMain;
        ctx.fill();
        ctx.strokeStyle = trimColor;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
    };

    const drawCuteFace = (fy, skinColor, optsFace = {}) => {
      const {
        hasBindi = false,
        hasTikka = false,
        hasMustache = false,
        hasTilak = false,
        isElder = false,
        gold = '#F6D57C',
        glasses = false,
        beard = false,
      } = optsFace;
      ctx.fillStyle = skinColor;
      ctx.beginPath();
      ctx.arc(cx, fy, 42, 0, Math.PI * 2);
      ctx.fill();

      if (beard) {
        ctx.fillStyle = isElder ? '#8E8884' : '#2E1E17';
        ctx.beginPath();
        ctx.arc(cx, fy + 6, 41, 0.14 * Math.PI, 0.86 * Math.PI);
        ctx.quadraticCurveTo(cx, fy + 52, cx - 37, fy + 22);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(224, 102, 110, 0.25)';
      ctx.beginPath();
      ctx.ellipse(cx - 24, fy + 10, 8.5, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 24, fy + 10, 8.5, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#2B1B15';
      ctx.beginPath();
      ctx.arc(cx - 14, fy + 2, 5.2, 0, Math.PI * 2);
      ctx.arc(cx + 14, fy + 2, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - 15.6, fy + 0.2, 1.8, 0, Math.PI * 2);
      ctx.arc(cx + 12.4, fy + 0.2, 1.8, 0, Math.PI * 2);
      ctx.fill();

      if (glasses) {
        ctx.strokeStyle = '#C9942E';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cx - 14, fy + 2, 11, 0, Math.PI * 2);
        ctx.moveTo(cx - 3, fy + 2);
        ctx.lineTo(cx + 3, fy + 2);
        ctx.moveTo(cx + 25, fy + 2);
        ctx.arc(cx + 14, fy + 2, 11, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (hasTikka) {
        ctx.strokeStyle = gold;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(cx, fy - 40);
        ctx.lineTo(cx, fy - 24);
        ctx.stroke();
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.arc(cx, fy - 21, 7.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (hasBindi) {
        ctx.fillStyle = '#C62828';
        ctx.beginPath();
        ctx.arc(cx, fy - 8, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (hasTilak) {
        ctx.fillStyle = '#FFF5DC';
        ctx.fillRect(cx - 4, fy - 24, 8, 17);
        ctx.fillStyle = '#E04224';
        ctx.beginPath();
        ctx.arc(cx, fy - 13, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (hasMustache) {
        ctx.strokeStyle = isElder ? '#6A625E' : '#2B1B15';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 17, fy + 16);
        ctx.quadraticCurveTo(cx, fy + 9, cx + 17, fy + 16);
        ctx.stroke();
      }
      ctx.strokeStyle = beard ? '#F6D7C2' : '#8E3838';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, fy + 13, 12.5, 0.16, Math.PI - 0.16);
      ctx.stroke();
    };

    const drawFigure = (isOutline) => {
      ctx.save();
      if (isOutline) {
        ctx.fillStyle = '#FDF9F1';
        ctx.strokeStyle = '#FDF9F1';
        ctx.lineWidth = 32;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
      }

      if (role === 'bride' || role === 'guest_woman' || role === 'elder_woman') {
        const isBride = role === 'bride';
        const isElder = role === 'elder_woman';
        const skirtCol = palette.bSkirt || '#C4314B';
        const topCol = palette.bTop || '#961E34';
        const veilCol = palette.bVeil || '#F38CA2';
        const trimCol = palette.bTrim || '#F3CF74';
        const shoeCol = palette.bShoe || '#751527';

        const footY = isSeated ? baseY - 26 : baseY - 20;
        const skirtTopY = isSeated ? 305 : 284;
        const skirtBotY = isSeated ? baseY - 38 : baseY - 46;
        const torsoY = isSeated ? 228 : 204;
        const headY = isSeated ? 168 : 146;

        if (!isSeated) {
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.ellipse(cx + side * 38, footY, 24, 15, side * 0.12, 0, Math.PI * 2);
            if (isOutline) { ctx.stroke(); ctx.fill(); }
            else {
              ctx.fillStyle = shoeCol; ctx.strokeStyle = trimCol; ctx.lineWidth = 4;
              ctx.fill(); ctx.stroke();
            }
          }
        } else {
          drawSeatedCushion('#F5D782', '#C98A18', isOutline);
        }

        ctx.beginPath();
        ctx.moveTo(cx - 38, torsoY + 6);
        ctx.quadraticCurveTo(cx - 142, torsoY + 64, cx - 122, skirtBotY - 12);
        ctx.quadraticCurveTo(cx - 72, skirtBotY - 26, cx - 44, torsoY + 86);
        ctx.closePath();
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          ctx.fillStyle = veilCol; ctx.strokeStyle = trimCol; ctx.lineWidth = 4.5;
          ctx.fill(); ctx.stroke();
        }

        ctx.beginPath();
        ctx.moveTo(cx - 48, skirtTopY);
        ctx.lineTo(cx + 48, skirtTopY);
        ctx.lineTo(cx + (isSeated ? 116 : 112), skirtBotY);
        ctx.quadraticCurveTo(cx, skirtBotY + 34, cx - (isSeated ? 116 : 112), skirtBotY);
        ctx.closePath();
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          ctx.fillStyle = skirtCol; ctx.strokeStyle = trimCol; ctx.lineWidth = 5;
          ctx.fill(); ctx.stroke();
          for (let p = -2; p <= 2; p++) {
            ctx.strokeStyle = p % 2 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,244,210,0.22)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx + p * 16, skirtTopY + 12);
            ctx.lineTo(cx + p * 34, skirtBotY - 10);
            ctx.stroke();
          }
          ctx.strokeStyle = trimCol;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(cx - (isSeated ? 104 : 98), skirtBotY - 18);
          ctx.quadraticCurveTo(cx, skirtBotY + 10, cx + (isSeated ? 104 : 98), skirtBotY - 18);
          ctx.stroke();
        }

        drawRoundRect(ctx, cx - 48, torsoY, 96, 82, 22);
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          ctx.fillStyle = topCol; ctx.fill();
          ctx.strokeStyle = veilCol; ctx.lineWidth = 18; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx - 38, torsoY + 14);
          ctx.lineTo(cx + 44, torsoY + 78);
          ctx.stroke();
          ctx.strokeStyle = trimCol; ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(cx - 42, torsoY + 8);
          ctx.lineTo(cx + 46, torsoY + 72);
          ctx.stroke();
        }

        const skinTone = skin || '#F2C39E';
        const armY = torsoY + 26;
        ctx.lineCap = 'round';
        if (prop === 'dandiya') {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.quadraticCurveTo(cx - 94, armY - 12, cx - 102, armY - 56);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 94, armY - 12, cx + 102, armY - 56);
          if (isOutline) ctx.stroke();
          else {
            ctx.strokeStyle = skinTone; ctx.lineWidth = 18; ctx.stroke();
            ctx.strokeStyle = '#FF3E78'; ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(cx - 102, armY - 56); ctx.lineTo(cx - 132, armY - 110);
            ctx.moveTo(cx + 102, armY - 56); ctx.lineTo(cx + 132, armY - 110);
            ctx.stroke();
            ctx.strokeStyle = '#FCE08A'; ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx - 112, armY - 74); ctx.lineTo(cx - 122, armY - 92);
            ctx.moveTo(cx + 112, armY - 74); ctx.lineTo(cx + 122, armY - 92);
            ctx.stroke();
          }
        } else if (prop === 'umbrella') {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.lineTo(cx - 82, armY + 52);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 82, armY + 6, cx + 92, armY - 22);
          if (isOutline) ctx.stroke();
          else {
            ctx.strokeStyle = skinTone; ctx.lineWidth = 18; ctx.stroke();
            drawRoyalUmbrella(cx + 92, armY - 22, 1);
          }
        } else if (pose === 'dance' || pose === 'cheer') {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.quadraticCurveTo(cx - 98, armY - 12, cx - 106, armY - 62);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 98, armY - 12, cx + 106, armY - 62);
          if (isOutline) ctx.stroke();
          else {
            ctx.strokeStyle = skinTone; ctx.lineWidth = 18; ctx.stroke();
            ctx.strokeStyle = trimCol; ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(cx - 100, armY - 40); ctx.lineTo(cx - 103, armY - 50);
            ctx.moveTo(cx + 100, armY - 40); ctx.lineTo(cx + 103, armY - 50);
            ctx.stroke();
          }
        } else if (prop === 'aarti' || prop === 'haldi' || prop === 'flower' || prop === 'flower_basket' || prop === 'kalash' || prop === 'sweets' || prop === 'camera') {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.quadraticCurveTo(cx - 56, armY + 42, cx - 16, armY + 52);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 56, armY + 42, cx + 16, armY + 52);
          if (isOutline) ctx.stroke();
          else {
            ctx.strokeStyle = skinTone; ctx.lineWidth = 18; ctx.stroke();
            if (prop === 'aarti') drawAartiThali(cx, armY + 54);
            else if (prop === 'flower_basket') drawFlowerBasket(cx, armY + 56);
            else if (prop === 'kalash') drawKalash(cx, armY + 50);
            else if (prop === 'sweets') drawSweetsTray(cx, armY + 54);
            else if (prop === 'camera') drawCamera(cx, armY + 44);
            else drawHaldiBowl(cx, armY + 54);
          }
        } else if (prop === 'bless' || pose === 'namaste') {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.quadraticCurveTo(cx - 50, armY + 38, cx - 8, armY + 40);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 50, armY + 38, cx + 8, armY + 40);
          if (isOutline) ctx.stroke();
          else { ctx.strokeStyle = skinTone; ctx.lineWidth = 18; ctx.stroke(); }
        } else {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.lineTo(cx - 82, armY + 56);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 88, armY + 18, cx + 114, armY + 26);
          if (isOutline) ctx.stroke();
          else {
            ctx.strokeStyle = skinTone; ctx.lineWidth = 18; ctx.stroke();
            ctx.strokeStyle = trimCol; ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(cx - 72, armY + 42); ctx.lineTo(cx - 76, armY + 48);
            ctx.moveTo(cx + 94, armY + 22); ctx.lineTo(cx + 102, armY + 25);
            ctx.stroke();
            if (isBride) {
              ctx.fillStyle = '#F6D57C';
              ctx.beginPath();
              ctx.arc(cx + 118, armY + 26, 8, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        const hairCol = isElder ? '#58504E' : '#2B1B15';
        const hs = hairStyle || 'bun';
        ctx.beginPath();
        ctx.arc(cx, headY - 6, 51, 0, Math.PI * 2);
        if (hs === 'pigtails') {
          ctx.arc(cx - 52, headY - 22, 19, 0, Math.PI * 2);
          ctx.arc(cx + 52, headY - 22, 19, 0, Math.PI * 2);
        } else if (hs === 'open') {
          ctx.ellipse(cx - 44, headY + 46, 22, 54, 0.14, 0, Math.PI * 2);
          ctx.ellipse(cx + 44, headY + 46, 22, 54, -0.14, 0, Math.PI * 2);
        } else if (hs === 'braid') {
          ctx.ellipse(cx + 46 * facing, headY + 52, 14, 48, -0.18 * facing, 0, Math.PI * 2);
        } else {
          ctx.arc(cx - 48 * facing, headY - 16, 21, 0, Math.PI * 2);
        }
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          ctx.fillStyle = hairCol; ctx.fill();
          if (hs === 'pigtails') {
            ctx.fillStyle = trimCol;
            ctx.beginPath();
            ctx.arc(cx - 40, headY - 22, 7, 0, Math.PI * 2);
            ctx.arc(cx + 40, headY - 22, 7, 0, Math.PI * 2);
            ctx.fill();
          } else if (hs === 'braid') {
            ctx.fillStyle = '#E62E4D';
            ctx.beginPath();
            ctx.arc(cx + 52 * facing, headY + 98, 10, 0, Math.PI * 2);
            ctx.fill();
          } else if (hs === 'bun') {
            ctx.strokeStyle = '#FFF8E6'; ctx.lineWidth = 8.5;
            ctx.beginPath();
            ctx.arc(cx - 42 * facing, headY - 16, 22, facing > 0 ? -1.3 : Math.PI - 1.0, facing > 0 ? 1.1 : Math.PI + 1.3);
            ctx.stroke();
          }
          drawCuteFace(headY + 2, skinTone, { hasBindi: hs !== 'pigtails', hasTikka: isBride, isElder, gold: trimCol, glasses: hasGlasses });
          ctx.fillStyle = hairCol;
          ctx.beginPath();
          ctx.arc(cx, headY - 8, 43, Math.PI * 1.06, Math.PI * 1.94);
          ctx.fill();
          if (isBride) {
            ctx.strokeStyle = trimCol; ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(cx, headY - 46);
            ctx.lineTo(cx, headY - 22);
            ctx.stroke();
            ctx.fillStyle = trimCol;
            ctx.beginPath();
            ctx.arc(cx, headY - 20, 7.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = trimCol; ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.arc(cx, torsoY + 6, 26, 0.2, Math.PI - 0.2);
          ctx.stroke();
          if (hasVarmala) drawVarmala(torsoY + 20);
        }
      } else if (role === 'pandit') {
        const torsoY = 232;
        const headY = 166;
        drawSeatedCushion('#D4661E', '#F6D57C', isOutline);
        ctx.beginPath();
        ctx.moveTo(cx - 52, torsoY + 68);
        ctx.lineTo(cx + 52, torsoY + 68);
        ctx.lineTo(cx + 104, baseY - 38);
        ctx.quadraticCurveTo(cx, baseY - 14, cx - 104, baseY - 38);
        ctx.closePath();
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          ctx.fillStyle = '#FDF4E1'; ctx.strokeStyle = '#E67A1E'; ctx.lineWidth = 6;
          ctx.fill(); ctx.stroke();
        }
        drawRoundRect(ctx, cx - 56, torsoY, 112, 102, 26);
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          ctx.fillStyle = '#E8731E'; ctx.fill();
          ctx.strokeStyle = '#F6D57C'; ctx.lineWidth = 5; ctx.stroke();
          ctx.strokeStyle = '#FCD34D'; ctx.lineWidth = 18;
          ctx.beginPath();
          ctx.moveTo(cx - 40, torsoY + 12);
          ctx.quadraticCurveTo(cx + 6, torsoY + 56, cx + 48, torsoY + 96);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(cx - 52, torsoY + 32);
        ctx.quadraticCurveTo(cx - 64, torsoY + 74, cx - 18, torsoY + 82);
        ctx.moveTo(cx + 52, torsoY + 32);
        ctx.quadraticCurveTo(cx + 64, torsoY + 74, cx + 18, torsoY + 82);
        if (isOutline) ctx.stroke();
        else {
          ctx.strokeStyle = '#E7B48E'; ctx.lineWidth = 18; ctx.stroke();
          drawRoundRect(ctx, cx - 34, torsoY + 66, 68, 36, 6);
          ctx.fillStyle = '#B81F2D'; ctx.fill();
          ctx.strokeStyle = '#F6D57C'; ctx.lineWidth = 4; ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, headY, 44, 0, Math.PI * 2);
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          drawCuteFace(headY, '#EBC09B', { hasTilak: true, hasMustache: true, isElder: true });
          ctx.fillStyle = '#8A817C';
          ctx.beginPath();
          ctx.arc(cx, headY - 8, 44, Math.PI * 1.15, Math.PI * 1.85);
          ctx.fill();
        }
      } else {
        const isGroom = role === 'groom';
        const isElder = role === 'elder_man';
        const isMusician = role === 'musician';
        const robeCol = palette.gRobe || '#FAF2E1';
        const trimCol = palette.gTrim || '#C8963E';
        const stoleCol = palette.gStole || '#D9534F';
        const pantCol = palette.gPant || '#EFE3CB';
        const shoeCol = palette.gShoe || '#7A3F22';
        const turbanCol = hasTurban === false ? null : (palette.gTurban !== undefined ? palette.gTurban : '#E68C2E');

        const torsoY = isSeated ? 226 : 196;
        const robeBotY = isSeated ? baseY - 40 : 398;
        const headY = isSeated ? 166 : 140;

        if (!isSeated) {
          for (const side of [-1, 1]) {
            drawRoundRect(ctx, cx + side * 28 - 18, 378, 36, 128, 14);
            if (isOutline) { ctx.stroke(); ctx.fill(); }
            else {
              ctx.fillStyle = pantCol; ctx.strokeStyle = 'rgba(90,68,44,0.22)'; ctx.lineWidth = 3;
              ctx.fill(); ctx.stroke();
            }
            ctx.beginPath();
            ctx.ellipse(cx + side * 28, baseY - 18, 25, 16, side * 0.1, 0, Math.PI * 2);
            if (isOutline) { ctx.stroke(); ctx.fill(); }
            else {
              ctx.fillStyle = shoeCol; ctx.strokeStyle = trimCol; ctx.lineWidth = 4;
              ctx.fill(); ctx.stroke();
            }
          }
        } else {
          drawSeatedCushion('#F5D782', '#C98A18', isOutline);
          ctx.beginPath();
          ctx.ellipse(cx, baseY - 42, 92, 28, 0, 0, Math.PI * 2);
          if (isOutline) { ctx.stroke(); ctx.fill(); }
          else {
            ctx.fillStyle = pantCol; ctx.strokeStyle = trimCol; ctx.lineWidth = 4;
            ctx.fill(); ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.moveTo(cx - 58, torsoY);
        ctx.quadraticCurveTo(cx, torsoY - 22, cx + 58, torsoY);
        ctx.lineTo(cx + 68, robeBotY);
        ctx.quadraticCurveTo(cx, robeBotY + 22, cx - 68, robeBotY);
        ctx.closePath();
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          ctx.fillStyle = robeCol; ctx.strokeStyle = trimCol; ctx.lineWidth = 5;
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = trimCol; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx, torsoY + 6);
          ctx.lineTo(cx, robeBotY + 6);
          ctx.stroke();
          ctx.fillStyle = trimCol;
          for (let by = torsoY + 28; by <= Math.min(robeBotY - 18, torsoY + 130); by += 28) {
            ctx.beginPath();
            ctx.arc(cx, by, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
          if (outfit === 'nehru_jacket') {
            // Contrasting tailored sleeveless Nehru waistcoat + golden pocket square
            drawRoundRect(ctx, cx - 50, torsoY + 2, 100, 126, 16);
            ctx.fillStyle = stoleCol;
            ctx.fill();
            ctx.strokeStyle = trimCol;
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.fillStyle = trimCol;
            for (let by = torsoY + 24; by <= torsoY + 106; by += 26) {
              ctx.beginPath();
              ctx.arc(cx, by, 4.2, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = '#FFF5D6';
            ctx.beginPath();
            ctx.moveTo(cx + 16, torsoY + 34);
            ctx.lineTo(cx + 34, torsoY + 34);
            ctx.lineTo(cx + 25, torsoY + 22);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.strokeStyle = stoleCol; ctx.lineWidth = 17; ctx.lineCap = 'round';
            if (isHaldi) {
              ctx.setLineDash([12, 10]);
              ctx.beginPath();
              ctx.moveTo(cx - 34, torsoY + 12);
              ctx.quadraticCurveTo(cx, torsoY + 86, cx + 34, torsoY + 12);
              ctx.stroke();
              ctx.setLineDash([]);
            } else {
              ctx.beginPath();
              ctx.moveTo(cx - 44, torsoY + 10);
              ctx.quadraticCurveTo(cx - 4, torsoY + 94, cx + 52, Math.min(robeBotY - 12, torsoY + 150));
              ctx.stroke();
            }
          }
        }

        const manSkin = skin || '#EFC09B';
        const armY = torsoY + 34;
        ctx.lineCap = 'round';
        if (pose === 'dance' || pose === 'cheer') {
          ctx.beginPath();
          ctx.moveTo(cx - 56, armY);
          ctx.quadraticCurveTo(cx - 104, armY - 14, cx - 110, armY - 68);
          ctx.moveTo(cx + 56, armY);
          ctx.quadraticCurveTo(cx + 104, armY - 14, cx + 110, armY - 68);
          if (isOutline) ctx.stroke();
          else { ctx.strokeStyle = manSkin; ctx.lineWidth = 19; ctx.stroke(); }
        } else if (isMusician && prop === 'dholak') {
          ctx.beginPath();
          ctx.moveTo(cx - 56, armY); ctx.lineTo(cx - 48, armY + 56);
          ctx.moveTo(cx + 56, armY); ctx.lineTo(cx + 48, armY + 56);
          if (isOutline) ctx.stroke();
          else {
            ctx.strokeStyle = manSkin; ctx.lineWidth = 19; ctx.stroke();
            drawRoundRect(ctx, cx - 54, armY + 36, 108, 48, 18);
            ctx.fillStyle = '#B82630'; ctx.fill();
            ctx.strokeStyle = '#FDF6E4'; ctx.lineWidth = 5; ctx.stroke();
            ctx.fillStyle = '#FDF6E4';
            ctx.fillRect(cx - 54, armY + 40, 12, 40);
            ctx.fillRect(cx + 42, armY + 40, 12, 40);
          }
        } else if (isMusician && (prop === 'shehnai' || prop === 'band_trumpet')) {
          ctx.beginPath();
          ctx.moveTo(cx - 54, armY);
          ctx.quadraticCurveTo(cx - 34, armY - 12, cx - 10, armY - 18);
          ctx.moveTo(cx + 54, armY);
          ctx.quadraticCurveTo(cx + 34, armY - 12, cx + 10, armY - 18);
          if (isOutline) ctx.stroke();
          else {
            ctx.strokeStyle = manSkin; ctx.lineWidth = 18; ctx.stroke();
            ctx.strokeStyle = prop === 'band_trumpet' ? '#F3C846' : '#D49A28';
            ctx.lineWidth = prop === 'band_trumpet' ? 12 : 10;
            ctx.beginPath();
            ctx.moveTo(cx, headY + 18);
            ctx.lineTo(cx + (prop === 'band_trumpet' ? 68 : 54) * facing, headY + (prop === 'band_trumpet' ? 30 : 58));
            ctx.stroke();
            ctx.fillStyle = '#FFE27A';
            ctx.beginPath();
            ctx.ellipse(
              cx + (prop === 'band_trumpet' ? 74 : 58) * facing,
              headY + (prop === 'band_trumpet' ? 32 : 62),
              prop === 'band_trumpet' ? 18 : 13,
              prop === 'band_trumpet' ? 12 : 8,
              facing * (prop === 'band_trumpet' ? 0.35 : 0.7),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        } else if (prop === 'haldi' || prop === 'camera' || prop === 'gift' || prop === 'garland') {
          ctx.beginPath();
          ctx.moveTo(cx - 54, armY);
          ctx.quadraticCurveTo(cx - 60, armY + 46, cx - 18, armY + 56);
          ctx.moveTo(cx + 54, armY);
          ctx.quadraticCurveTo(cx + 60, armY + 46, cx + 18, armY + 56);
          if (isOutline) ctx.stroke();
          else {
            ctx.strokeStyle = manSkin; ctx.lineWidth = 19; ctx.stroke();
            if (prop === 'camera') drawCamera(cx, armY + 46);
            else if (prop === 'gift') drawGiftBox(cx, armY + 54);
            else if (prop === 'garland') drawGarlandProp(cx, armY + 52);
            else drawHaldiBowl(cx, armY + 56);
          }
        } else if (pose === 'namaste' || pose === 'bless') {
          ctx.beginPath();
          ctx.moveTo(cx - 56, armY);
          ctx.quadraticCurveTo(cx - 54, armY + 40, cx - 10, armY + 40);
          ctx.moveTo(cx + 56, armY);
          ctx.quadraticCurveTo(cx + 54, armY + 40, cx + 10, armY + 40);
          if (isOutline) ctx.stroke();
          else { ctx.strokeStyle = manSkin; ctx.lineWidth = 19; ctx.stroke(); }
        } else {
          ctx.beginPath();
          ctx.moveTo(cx - 56, armY);
          ctx.quadraticCurveTo(cx - 94, armY + 18, cx - 116, armY + 26);
          ctx.moveTo(cx + 56, armY);
          ctx.lineTo(cx + 88, armY + 62);
          if (isOutline) ctx.stroke();
          else { ctx.strokeStyle = manSkin; ctx.lineWidth = 19; ctx.stroke(); }
        }

        ctx.beginPath();
        ctx.arc(cx, headY, 44, 0, Math.PI * 2);
        if (turbanCol) {
          ctx.ellipse(cx, headY - 36, 56, 34, 0, Math.PI * 0.88, Math.PI * 2.12);
        }
        if (isOutline) { ctx.stroke(); ctx.fill(); }
        else {
          drawCuteFace(headY, manSkin, { hasMustache: isElder || isMusician || hasBeard, isElder, gold: trimCol, glasses: hasGlasses, beard: hasBeard });
          if (turbanCol) {
            ctx.fillStyle = turbanCol; ctx.strokeStyle = '#F6D57C'; ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.ellipse(cx, headY - 35, 56, 33, 0, Math.PI * 0.88, Math.PI * 2.12);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            if (isGroom || isMusician) {
              ctx.strokeStyle = '#FCE08B'; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(cx + 16, headY - 56);
              ctx.quadraticCurveTo(cx + 52, headY - 90, cx + 56, headY - 40);
              ctx.stroke();
              ctx.fillStyle = '#D9263C';
              ctx.beginPath();
              ctx.arc(cx + 18, headY - 50, 7, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (hairStyle === 'curly') {
            ctx.fillStyle = '#2B1B15';
            for (const [ox, oy, r] of [[-28, -28, 16], [-10, -38, 18], [10, -38, 18], [28, -28, 16]]) {
              ctx.beginPath();
              ctx.arc(cx + ox, headY + oy, r, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            ctx.fillStyle = isElder ? '#6A625E' : '#2B1B15';
            ctx.beginPath();
            ctx.arc(cx, headY - 10, 45, Math.PI * 1.04, Math.PI * 1.96);
            ctx.fill();
          }
          if (hasVarmala) drawVarmala(torsoY + 22);
        }
      }
      ctx.restore();
    };

    drawFigure(true);
    drawFigure(false);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function createBannerTexture(initials, namesLine, photoImg = null) {
    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#F7EFE0';
    ctx.fillRect(0, 0, 560, 300);
    ctx.strokeStyle = '#C79C4E';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 532, 272);
    ctx.strokeStyle = 'rgba(199, 156, 78, 0.48)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 508, 248);

    if (photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
      ctx.save();
      drawRoundRect(ctx, 42, 42, 188, 216, 12);
      ctx.clip();
      const imgRatio = photoImg.naturalWidth / photoImg.naturalHeight;
      const boxRatio = 188 / 216;
      let sx = 0, sy = 0, sw = photoImg.naturalWidth, sh = photoImg.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = sh * boxRatio;
        sx = (photoImg.naturalWidth - sw) / 2;
      } else {
        sh = sw / boxRatio;
        sy = (photoImg.naturalHeight - sh) / 2;
      }
      ctx.drawImage(photoImg, sx, sy, sw, sh, 42, 42, 188, 216);
      ctx.restore();
      ctx.strokeStyle = '#C79C4E';
      ctx.lineWidth = 3;
      drawRoundRect(ctx, 42, 42, 188, 216, 12);
      ctx.stroke();

      ctx.strokeStyle = '#9D7234';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(384, 114, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#123D2E';
      ctx.font = '600 30px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, 384, 116);

      ctx.fillStyle = '#123D2E';
      ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(namesLine, 384, 194, 240);
      ctx.fillStyle = '#8F6A32';
      ctx.font = '600 14px "Cinzel", Georgia, serif';
      ctx.fillText('SHAHI SHAADI EXPRESS · 108', 384, 232);
    } else {
      ctx.strokeStyle = '#9D7234';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(146, 150, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(157, 114, 52, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(146, 150, 53, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#123D2E';
      ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, 146, 152);

      ctx.fillStyle = '#123D2E';
      ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(namesLine, 376, 134, 265);

      ctx.strokeStyle = '#C79C4E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(286, 168);
      ctx.lineTo(466, 168);
      ctx.stroke();

      ctx.fillStyle = '#8F6A32';
      ctx.font = '600 15px "Cinzel", Georgia, serif';
      ctx.fillText('ALL ABOARD WITH BLESSINGS', 376, 200);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function createCoachWindowPassengerTex(role = 'bride') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Warm sunlit / candlelit golden saloon interior backdrop
    const bg = ctx.createRadialGradient(128, 108, 16, 128, 128, 152);
    bg.addColorStop(0, '#FFF8D6');
    bg.addColorStop(0.55, '#FFD97A');
    bg.addColorStop(1, '#D88B28');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle royal brocade curtain swags at top corners
    ctx.fillStyle = '#8E182A';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(74, 0);
    ctx.quadraticCurveTo(32, 46, 0, 82);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(182, 0);
    ctx.quadraticCurveTo(224, 46, 256, 82);
    ctx.closePath();
    ctx.fill();

    // Gold curtain trim
    ctx.strokeStyle = '#F7DA82';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(74, 0);
    ctx.quadraticCurveTo(32, 46, 0, 82);
    ctx.moveTo(182, 0);
    ctx.quadraticCurveTo(224, 46, 256, 82);
    ctx.stroke();

    const cx = 128;
    const isBride = role === 'bride';

    if (isBride) {
      // Bridal veil / dupatta arch behind head
      ctx.fillStyle = '#C9203E';
      ctx.beginPath();
      ctx.arc(cx, 134, 72, Math.PI, Math.PI * 2);
      ctx.lineTo(cx + 82, 256);
      ctx.lineTo(cx - 82, 256);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FCE08A';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Shoulders / bridal choli
      ctx.fillStyle = '#A61731';
      ctx.beginPath();
      ctx.ellipse(cx, 238, 74, 52, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Gold bridal necklace
      ctx.strokeStyle = '#FCE08A';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, 184, 34, 0.25, Math.PI - 0.25);
      ctx.stroke();

      // Face
      ctx.fillStyle = '#F1C194';
      ctx.beginPath();
      ctx.arc(cx, 136, 46, 0, Math.PI * 2);
      ctx.fill();

      // Hair parting + maang tikka
      ctx.fillStyle = '#241510';
      ctx.beginPath();
      ctx.arc(cx, 128, 46, Math.PI * 1.06, Math.PI * 1.94);
      ctx.fill();
      ctx.fillStyle = '#FCE08A';
      ctx.beginPath();
      ctx.arc(cx, 102, 7, 0, Math.PI * 2);
      ctx.fill();

      // Bindi
      ctx.fillStyle = '#C81E32';
      ctx.beginPath();
      ctx.arc(cx, 122, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Happy smiling eyes + rosy cheeks + warm smile
      ctx.strokeStyle = '#241510';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 17, 136, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 17, 136, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      ctx.fillStyle = 'rgba(225, 92, 112, 0.36)';
      ctx.beginPath();
      ctx.ellipse(cx - 24, 148, 9, 5.5, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 24, 148, 9, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#9E2034';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, 150, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      // Cute waving hand
      ctx.fillStyle = '#F1C194';
      ctx.beginPath();
      ctx.ellipse(cx + 62, 198, 13, 18, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FCE08A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 50, 214);
      ctx.lineTo(cx + 70, 206);
      ctx.stroke();
    } else {
      // Groom ivory sherwani shoulders + crimson stole
      ctx.fillStyle = '#FAF1DC';
      ctx.beginPath();
      ctx.ellipse(cx, 240, 78, 56, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#C9963C';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.fillStyle = '#B81E35';
      ctx.beginPath();
      ctx.moveTo(cx - 56, 194);
      ctx.lineTo(cx - 28, 190);
      ctx.lineTo(cx + 8, 256);
      ctx.lineTo(cx - 32, 256);
      ctx.closePath();
      ctx.fill();

      // Face
      ctx.fillStyle = '#EBBA8C';
      ctx.beginPath();
      ctx.arc(cx, 140, 45, 0, Math.PI * 2);
      ctx.fill();

      // Royal saffron-gold safa turban + kalgi plume
      ctx.fillStyle = '#DF7A1E';
      ctx.strokeStyle = '#FCE08A';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(cx, 102, 56, 32, 0, Math.PI * 0.88, Math.PI * 2.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#FCE08A';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + 16, 82);
      ctx.quadraticCurveTo(cx + 46, 52, cx + 52, 92);
      ctx.stroke();
      ctx.fillStyle = '#C91E36';
      ctx.beginPath();
      ctx.arc(cx + 18, 86, 7.5, 0, Math.PI * 2);
      ctx.fill();

      // Happy smiling eyes + cute moustache + warm smile
      ctx.strokeStyle = '#241510';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 16, 140, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 16, 140, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      ctx.fillStyle = '#241510';
      ctx.beginPath();
      ctx.moveTo(cx, 154);
      ctx.quadraticCurveTo(cx - 12, 148, cx - 22, 156);
      ctx.quadraticCurveTo(cx - 10, 160, cx, 156);
      ctx.quadraticCurveTo(cx + 10, 160, cx + 22, 156);
      ctx.quadraticCurveTo(cx + 12, 148, cx, 154);
      ctx.fill();

      ctx.strokeStyle = '#8F262C';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(cx, 158, 12, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();

      // Cute waving hand
      ctx.fillStyle = '#EBBA8C';
      ctx.beginPath();
      ctx.ellipse(cx - 60, 198, 13, 18, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle brass window divider bar at bottom sill
    ctx.fillStyle = '#9C7126';
    ctx.fillRect(0, 244, 256, 12);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function createBrassBellGeo() {
    const pts = [
      new THREE.Vector2(0.012, 0),
      new THREE.Vector2(0.056, -0.045),
      new THREE.Vector2(0.07, -0.11),
      new THREE.Vector2(0.1, -0.19),
      new THREE.Vector2(0.145, -0.265),
      new THREE.Vector2(0.19, -0.33),
      new THREE.Vector2(0.205, -0.355),
      new THREE.Vector2(0.17, -0.36),
    ];
    return new THREE.LatheGeometry(pts, 18);
  }

  function createCatenaryGarland(p1, p2, sag, count, matA, matB, radius = 0.044) {
    const g = new THREE.Group();
    const geo = new THREE.DodecahedronGeometry(radius, 0);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = THREE.MathUtils.lerp(p1.x, p2.x, t);
      const y = THREE.MathUtils.lerp(p1.y, p2.y, t) - Math.sin(t * Math.PI) * sag;
      const z = THREE.MathUtils.lerp(p1.z, p2.z, t);
      const bead = new THREE.Mesh(geo, i % 2 === 0 ? matA : matB);
      bead.position.set(x, y, z);
      g.add(bead);
    }
    return g;
  }

  const _tmpColor = new THREE.Color();
  const _tmpColor2 = new THREE.Color();
  const _tmpLocalPos = new THREE.Vector3();
  const _dummy = new THREE.Object3D();

  // Lighting moods per station (interpolated continuously as train scrolls!)
  const STATION_MOODS = [
    { keyColor: 0xfff0d4, keyInt: 2.02, hemiInt: 0.68, accentColor: 0xffb84c, accentInt: 0.55, secColor: 0xffe2a8, secInt: 0.14, night: 0.0 },
    { keyColor: 0xffe9b0, keyInt: 2.18, hemiInt: 0.76, accentColor: 0xffb424, accentInt: 0.6, secColor: 0xffe288, secInt: 0.18, night: 0.0 },
    { keyColor: 0xc2d8ff, keyInt: 1.38, hemiInt: 0.52, accentColor: 0xffb848, accentInt: 1.18, secColor: 0xc270ff, secInt: 0.62, night: 1.0 },
    { keyColor: 0xffd2a8, keyInt: 1.48, hemiInt: 0.52, accentColor: 0xff8424, accentInt: 1.38, secColor: 0xff4c6e, secInt: 0.46, night: 1.0 },
    { keyColor: 0xffe4be, keyInt: 1.66, hemiInt: 0.6, accentColor: 0xffc254, accentInt: 1.0, secColor: 0x52c898, secInt: 0.28, night: 0.85 },
  ];

  // ---------- Main Continuous Scroll-Driven 3D Railway Engine ----------

  class ShahiExpress3DEngine {
    constructor(container, callbacks = {}) {
      this.container = container;
      this.callbacks = callbacks;
      this.isSoftwareGl = detectSoftwareGl();

      // Continuous normalized scroll progress [0..1]
      this.targetProgress = 0;
      this.camProgress = 0;
      this.currentPlate = 0;
      this.introProgress = 0;
      this.introDone = false;

      // Scroll-driven train kinematics (ONLY moves when scrolling!)
      this.prevTrainZ = null;
      this.wheelAngle = 0;
      this.moveAmp = 0; // 0 when stopped, ramps to 1 while scrolling
      this.moveDir = 1;
      this.trainSteamBoost = 0;
      this.trainBounceEnergy = 0;

      // Interactive prop animation state
      this.bellAngle = 0;
      this.bellVelocity = 0;
      this.fireBoost = 0;

      // Coach doors & riding-couple window state (for scroll-driven boarding & alighting!)
      this.coachDoorPanels = [];
      this.coachDoorGlows = [];
      this.coachWindowCoupleMats = [];
      this.wasCoupleInTrain = false;
      this.coupleInTrainSmooth = 0;

      this.baseCamDist = 15.5;
      this.baseElevRad = THREE.MathUtils.degToRad(34);
      this.disposed = false;
      this.frameId = 0;
      this.petals = [];
      this.activeTouchProps = [];

      this.meta = {
        city: 'JAIPUR',
        initials: 'A·A',
        coupleLine: 'aarav & ananya',
        photoImg: null,
      };

      this.materials = {};
      this.stations = [];
      this.allPopItems = [];
      this.clickables = [];
      this.raycaster = new THREE.Raycaster();
      this.mouseNdc = new THREE.Vector2();
      this.clock = new THREE.Clock();

      this._initRenderer();
      this._initScene();
      this._initLighting();
      this._initSharedMaterials();
      this._buildContinuousGroundAndTrack();
      this._buildArticulatedRoyalTrain();
      this._buildAllStations();
      this._buildCelebrationPetals();
      this._positionTrainAt(0, 0, 0);
      this._updateCoupleBoardingAndAlighting(0, 0, 0);
      this._updateCamera(0);
      this._bindResize();
      this._startLoop();
    }

    _initRenderer() {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.98;
      this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2.0));
      this.renderer.shadowMap.enabled = !this.isSoftwareGl;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.maxAnisotropy = this.renderer.capabilities ? this.renderer.capabilities.getMaxAnisotropy() : 4;

      const w = Math.max(120, this.container.clientWidth || window.innerWidth || 360);
      const h = Math.max(120, this.container.clientHeight || window.innerHeight || 640);
      this.renderer.setSize(w, h, false);
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.renderer.domElement.style.display = 'block';
      this.renderer.domElement.style.pointerEvents = 'none';
      this.renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); }, false);
      this.container.appendChild(this.renderer.domElement);
    }

    _initScene() {
      this.scene = new THREE.Scene();
      const w = Math.max(120, this.container.clientWidth || window.innerWidth || 360);
      const h = Math.max(120, this.container.clientHeight || window.innerHeight || 640);
      this.camera = new THREE.PerspectiveCamera(29, w / h, 0.2, 120);
      this._updateCameraForAspect(w, h);

      if (RoomEnvironment && typeof THREE.PMREMGenerator === 'function') {
        try {
          const pmrem = new THREE.PMREMGenerator(this.renderer);
          this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
          this.scene.environment = this.envRT.texture;
          this.scene.environmentIntensity = 0.2;
          pmrem.dispose();
        } catch {
          this.envRT = null;
        }
      }

      this.worldRoot = new THREE.Group();
      this.scene.add(this.worldRoot);
    }

    _updateCameraForAspect(w, h) {
      const aspect = Math.max(0.36, w / Math.max(1, h));
      this.camera.aspect = aspect;
      const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
      const tanHalfV = Math.tan(vFovRad / 2);
      const tanHalfH = tanHalfV * aspect;
      const isPortrait = aspect < 0.72;

      // Match the exact 35-degree elevated central-corridor perspective of all 5 real backdrops
      const distForWidth = (4.05 / 2) / tanHalfH;
      const distForHeight = (6.5 / 2) / tanHalfV;
      this.baseCamDist = Math.max(distForWidth, distForHeight);
      this.baseElevRad = THREE.MathUtils.degToRad(isPortrait ? 35 : 33);
      this.camera.updateProjectionMatrix();
    }

    _updateCamera(camZ) {
      if (!this.camera) return;
      const dist = this.baseCamDist || 15.0;
      const elev = this.baseElevRad || 0.6;
      const lookX = trackX(camZ) * 0.25;
      const lookY = 0.32;
      const lookZ = camZ;

      this.camera.position.set(
        lookX,
        lookY + dist * Math.sin(elev),
        lookZ + dist * Math.cos(elev)
      );
      this.camera.lookAt(lookX, lookY, lookZ);

      // Move directional key light & shadow frustum along with the train so shadows stay razor-sharp at all 5 stations!
      if (this.keyLight) {
        this.keyLight.position.set(lookX - 4.4, 11.5, camZ + 5.2);
        this.keyLight.target.position.set(lookX, 0, camZ);
        this.keyLight.target.updateMatrixWorld();
      }
      if (this.accentLight) {
        this.accentLight.position.set(trackX(camZ), 1.6, camZ + 0.4);
      }
      if (this.secondaryLight) {
        this.secondaryLight.position.set(trackX(camZ) + 1.5, 1.8, camZ - 0.8);
      }
    }

    _initLighting() {
      this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x102e23, 0.68);
      this.scene.add(this.hemiLight);

      this.keyLight = new THREE.DirectionalLight(0xfff4df, 2.02);
      this.keyLight.position.set(-4.4, 11.5, 5.2);
      this.keyLight.castShadow = !this.isSoftwareGl;
      this.keyLight.shadow.mapSize.set(2048, 2048);
      this.keyLight.shadow.camera.near = 2;
      this.keyLight.shadow.camera.far = 30;
      const b = 6.2;
      this.keyLight.shadow.camera.left = -b;
      this.keyLight.shadow.camera.right = b;
      this.keyLight.shadow.camera.top = b;
      this.keyLight.shadow.camera.bottom = -b;
      this.keyLight.shadow.bias = -0.00028;
      this.keyLight.shadow.normalBias = 0.015;
      this.keyLight.shadow.radius = 2.0;
      this.scene.add(this.keyLight);
      this.scene.add(this.keyLight.target);

      this.rimLight = new THREE.DirectionalLight(0xdaf3e8, 0.42);
      this.rimLight.position.set(5.2, 6.0, -5.0);
      this.scene.add(this.rimLight);

      this.accentLight = new THREE.PointLight(0xffb84c, 0.55, 9.5, 1.7);
      this.accentLight.position.set(0, 1.6, 0.4);
      this.scene.add(this.accentLight);

      this.secondaryLight = new THREE.PointLight(0x6fa8ff, 0.14, 9.0, 1.7);
      this.secondaryLight.position.set(1.5, 1.8, -0.8);
      this.scene.add(this.secondaryLight);
    }

    _initSharedMaterials() {
      this.softShadowTex = createSoftShadowTexture();
      this.warmGlowTex = createGlowTexture('rgba(255, 240, 185, 0.88)', 'rgba(255, 174, 62, 0.26)');
      this.moonGlowTex = createGlowTexture('rgba(255, 252, 236, 0.62)', 'rgba(216, 234, 255, 0.16)');
      this.greenGlowTex = createGlowTexture('rgba(110, 255, 170, 0.92)', 'rgba(34, 224, 118, 0.28)');
      this.ballastTex = createBallastTexture(this.maxAnisotropy);
      this.waterTex = createWaterRippleTex(this.maxAnisotropy);

      const m = (hex, roughness = 0.84, metalness = 0.02, extra = {}) =>
        new THREE.MeshStandardMaterial({ color: hex, roughness, metalness, ...extra });

      this.materials = {
        trainEmerald: m(0x0f513b, 0.3, 0.26),
        trainEmeraldDark: m(0x092c20, 0.38, 0.24),
        trainCream: m(0xf8edd6, 0.44, 0.08),
        trainCrimson: m(0x981b2c, 0.34, 0.2),
        ironDark: m(0x1f2228, 0.52, 0.56),
        brass: m(0xf0bc48, 0.22, 0.88),
        brassDark: m(0xa47422, 0.34, 0.8),
        railSteel: m(0xe6be68, 0.2, 0.9),
        windowGlow: m(0xfff1ba, 0.18, 0.02, { emissive: 0xffc64b, emissiveIntensity: 1.45 }),
        headlampGlow: m(0xfffbe0, 0.12, 0.0, { emissive: 0xffdf7a, emissiveIntensity: 2.2 }),
        steamWhite: new THREE.MeshStandardMaterial({ color: 0xfefcf6, roughness: 0.95, metalness: 0.0, transparent: true, opacity: 0.82 }),

        ballast: new THREE.MeshStandardMaterial({ map: this.ballastTex, roughness: 0.94, metalness: 0.02 }),
        sleeperWood: m(0x522e19, 0.86, 0.02),
        sandstoneDark: m(0xb86d52, 0.9, 0.01),
        woodDark: m(0x3f2012, 0.84, 0.03),

        crimson: m(0xb31b34, 0.8, 0.02),
        saffron: m(0xf2871a, 0.78, 0.01),
        marigold: m(0xfbc024, 0.76, 0.01),
        mustardBloom: m(0xf7d12e, 0.74, 0.01),
        jasmine: m(0xfdf8ec, 0.84, 0.01),
        emeraldLeaf: m(0x287846, 0.84, 0.01, { flatShading: true }),
        limeLeaf: m(0x5fa044, 0.82, 0.01, { flatShading: true }),
        elephantGrey: m(0x9a9aa4, 0.84, 0.02, { flatShading: true }),
        lampGlow: m(0xfff4be, 0.25, 0.02, { emissive: 0xffc94c, emissiveIntensity: 1.55 }),
        flameGlow: m(0xffdb68, 0.2, 0.0, { emissive: 0xff7414, emissiveIntensity: 2.1 }),
        greenSignal: m(0x52ff9c, 0.2, 0.0, { emissive: 0x22e876, emissiveIntensity: 2.2 }),
        lakeWater: new THREE.MeshStandardMaterial({
          map: this.waterTex,
          color: 0xffffff,
          roughness: 0.36,
          metalness: 0.14,
          transparent: true,
          opacity: 0.76,
        }),
      };
    }

    _makeGlowSprite(tex, scale = 0.34, opacity = 0.4) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.scale.set(scale, scale, 1);
      return sp;
    }

    // ---------- Continuous Unbroken 3D Railway Track ("Patri") Across ALL 5 Events ----------

    _buildContinuousGroundAndTrack() {
      // 1. Transparent Shadow-Catcher Corridor (ZERO white book base, rich grounded contact shadows!)
      const shadowCatcher = new THREE.Mesh(
        new THREE.PlaneGeometry(14, TRACK_Z_END - TRACK_Z_START + 12),
        new THREE.ShadowMaterial({ opacity: 0.44, transparent: true })
      );
      shadowCatcher.rotation.x = -Math.PI / 2;
      shadowCatcher.position.set(0, -0.002, (TRACK_Z_START + TRACK_Z_END) * 0.5);
      shadowCatcher.receiveShadow = true;
      this.worldRoot.add(shadowCatcher);

      // 2. Continuous Curved Crushed-Stone Ballast Embankment Ribbon
      const segs = 260;
      const halfTop = 0.31;
      const halfBot = 0.44;
      const h = 0.044;
      const positions = [];
      const uvs = [];
      const indices = [];

      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const z = THREE.MathUtils.lerp(TRACK_Z_START, TRACK_Z_END, u);
        const cx = trackX(z);
        const slope = trackSlope(z);
        const invLen = 1 / Math.hypot(1, slope);
        // Perpendicular to track tangent (slope, 0, 1) -> normal in XZ is (1, 0, -slope) * invLen
        const nx = invLen;
        const nz = -slope * invLen;

        // 4 profile vertices per cross-section: outer-left, top-left, top-right, outer-right
        positions.push(
          cx - nx * halfBot, 0.0, z - nz * halfBot,
          cx - nx * halfTop, h, z - nz * halfTop,
          cx + nx * halfTop, h, z + nz * halfTop,
          cx + nx * halfBot, 0.0, z + nz * halfBot
        );
        uvs.push(0, u, 0.22, u, 0.78, u, 1, u);

        if (i < segs) {
          const base = i * 4;
          const next = (i + 1) * 4;
          for (let s = 0; s < 3; s++) {
            const a = base + s;
            const b = base + s + 1;
            const c = next + s;
            const d = next + s + 1;
            indices.push(a, c, b, b, c, d);
          }
        }
      }

      const ballastGeo = new THREE.BufferGeometry();
      ballastGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      ballastGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      ballastGeo.setIndex(indices);
      ballastGeo.computeVertexNormals();

      const ballastMesh = new THREE.Mesh(ballastGeo, this.materials.ballast);
      ballastMesh.receiveShadow = true;
      this.worldRoot.add(ballastMesh);

      // 3. Instanced Teakwood Sleepers Laid Perpendicular Along the Entire 5-Station Track!
      const sleeperSpacing = 0.24;
      const sleeperCount = Math.floor((TRACK_Z_END - TRACK_Z_START) / sleeperSpacing) + 1;
      const sleeperGeo = new THREE.BoxGeometry(0.54, 0.028, 0.092);
      const sleepers = new THREE.InstancedMesh(sleeperGeo, this.materials.sleeperWood, sleeperCount);
      sleepers.castShadow = true;
      sleepers.receiveShadow = true;
      sleepers.frustumCulled = false;

      const woodTints = [0x58311b, 0x4b2815, 0x62381f, 0x472512];
      for (let i = 0; i < sleeperCount; i++) {
        const z = TRACK_Z_START + i * sleeperSpacing;
        const cx = trackX(z);
        const yaw = Math.atan2(trackSlope(z), 1);
        _dummy.position.set(cx, 0.056, z);
        _dummy.rotation.set(0, yaw, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        sleepers.setMatrixAt(i, _dummy.matrix);
        sleepers.setColorAt(i, _tmpColor.setHex(woodTints[i % woodTints.length]));
      }
      sleepers.instanceMatrix.needsUpdate = true;
      if (sleepers.instanceColor) sleepers.instanceColor.needsUpdate = true;
      this.worldRoot.add(sleepers);

      // 4. Twin Continuous Gleaming Brass/Steel Rails (CatmullRomCurve3 + TubeGeometry)
      const railHalfGauge = 0.15;
      const railY = 0.084;
      const leftPts = [];
      const rightPts = [];
      const curveSamples = 140;

      for (let i = 0; i <= curveSamples; i++) {
        const z = THREE.MathUtils.lerp(TRACK_Z_START, TRACK_Z_END, i / curveSamples);
        const cx = trackX(z);
        const slope = trackSlope(z);
        const invLen = 1 / Math.hypot(1, slope);
        const nx = invLen;
        const nz = -slope * invLen;
        leftPts.push(new THREE.Vector3(cx - nx * railHalfGauge, railY, z - nz * railHalfGauge));
        rightPts.push(new THREE.Vector3(cx + nx * railHalfGauge, railY, z + nz * railHalfGauge));
      }

      const leftCurve = new THREE.CatmullRomCurve3(leftPts);
      const rightCurve = new THREE.CatmullRomCurve3(rightPts);
      const leftRail = new THREE.Mesh(new THREE.TubeGeometry(leftCurve, 240, 0.02, 6, false), this.materials.railSteel);
      const rightRail = new THREE.Mesh(new THREE.TubeGeometry(rightCurve, 240, 0.02, 6, false), this.materials.railSteel);
      leftRail.castShadow = true;
      rightRail.castShadow = true;
      this.worldRoot.add(leftRail, rightRail);
    }

    // ---------- Articulated Scroll-Driven 3D Maharaja Express (Locomotive + Royal Coach) ----------

    _buildArticulatedRoyalTrain() {
      this.trainWheels = [];
      this.trainRods = [];
      this.trainSteamPuffs = [];

      const wheelGeo = new THREE.CylinderGeometry(0.112, 0.112, 0.038, 16);
      const rimGeo = new THREE.TorusGeometry(0.108, 0.016, 6, 16);
      const hubGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.05, 10);
      const spokeGeo = new THREE.BoxGeometry(0.19, 0.018, 0.044);

      // === A. STEAM LOCOMOTIVE (Oriented with front nose facing +Z forward along the track!) ===
      this.locoGroup = new THREE.Group();
      this.locoBody = new THREE.Group();
      // Build inner geometry along +X, then rotate -PI/2 around Y so front nose points +Z!
      this.locoInner = new THREE.Group();
      this.locoInner.rotation.y = -Math.PI / 2;
      this.locoBody.add(this.locoInner);
      this.locoGroup.add(this.locoBody);

      const loco = this.locoInner;

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.1, 0.4), this.materials.ironDark);
      chassis.position.set(0, 0.16, 0);
      chassis.castShadow = true;
      loco.add(chassis);

      const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.44), this.materials.trainCrimson);
      frontBeam.position.set(0.63, 0.17, 0);
      loco.add(frontBeam);

      // Brass buffers
      for (const bz of [-0.14, 0.14]) {
        const buf = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.08, 10), this.materials.brass);
        buf.rotation.z = Math.PI / 2;
        buf.position.set(0.68, 0.18, bz);
        loco.add(buf);
      }

      // Slatted angled brass cowcatcher
      const catcher = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.26, 4), this.materials.brassDark);
      catcher.rotation.z = -Math.PI / 2;
      catcher.rotation.x = Math.PI / 4;
      catcher.scale.set(0.75, 1, 1.08);
      catcher.position.set(0.73, 0.115, 0);
      catcher.castShadow = true;
      loco.add(catcher);

      // Maharaja Emerald cylindrical Boiler
      const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.86, 20), this.materials.trainEmerald);
      boiler.rotation.z = Math.PI / 2;
      boiler.position.set(0.15, 0.39, 0);
      boiler.castShadow = true;
      loco.add(boiler);

      const smokebox = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.2, 20), this.materials.trainEmeraldDark);
      smokebox.rotation.z = Math.PI / 2;
      smokebox.position.set(0.55, 0.39, 0);
      smokebox.castShadow = true;
      loco.add(smokebox);

      const noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), this.materials.brassDark);
      noseCap.rotation.z = -Math.PI / 2;
      noseCap.position.set(0.64, 0.39, 0);
      loco.add(noseCap);

      // 3 Gleaming Brass Boiler Bands
      const bandGeo = new THREE.TorusGeometry(0.205, 0.015, 8, 22);
      for (const bx of [-0.14, 0.13, 0.4]) {
        const band = new THREE.Mesh(bandGeo, this.materials.brass);
        band.rotation.y = Math.PI / 2;
        band.position.set(bx, 0.39, 0);
        loco.add(band);
      }

      // Brass Steam Dome + Whistle
      const steamDome = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), this.materials.brass);
      steamDome.scale.set(1, 1.25, 1);
      steamDome.position.set(0.06, 0.6, 0);
      steamDome.castShadow = true;
      loco.add(steamDome);

      const whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 10), this.materials.brass);
      whistle.position.set(-0.09, 0.63, 0);
      loco.add(whistle);

      // Flared Brass-Crowned Chimney Smokestack
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.052, 0.3, 14), this.materials.ironDark);
      stack.position.set(0.47, 0.68, 0);
      stack.castShadow = true;
      loco.add(stack);

      const stackCrown = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.019, 8, 16), this.materials.brass);
      stackCrown.rotation.x = Math.PI / 2;
      stackCrown.position.set(0.47, 0.83, 0);
      loco.add(stackCrown);

      // Headlamp + Dynamic Volumetric Light Cone (intensifies automatically on night stations!)
      const lampHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.1, 12), this.materials.brass);
      lampHousing.rotation.z = Math.PI / 2;
      lampHousing.position.set(0.65, 0.56, 0);
      loco.add(lampHousing);

      const lampLens = new THREE.Mesh(new THREE.CircleGeometry(0.054, 12), this.materials.headlampGlow);
      lampLens.rotation.y = Math.PI / 2;
      lampLens.position.set(0.702, 0.56, 0);
      loco.add(lampLens);

      this.headlampHalo = this._makeGlowSprite(this.warmGlowTex, 0.54, 0.45);
      this.headlampHalo.position.set(0.75, 0.56, 0);
      loco.add(this.headlampHalo);

      this.headlampBeamMat = new THREE.MeshBasicMaterial({
        color: 0xffe49e,
        transparent: true,
        opacity: 0.06,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const beam = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.45, 16, 1, true), this.headlampBeamMat);
      beam.rotation.z = Math.PI / 2;
      beam.position.set(1.42, 0.45, 0);
      loco.add(beam);

      // Engineer's Royal Cab
      const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.44), this.materials.trainEmerald);
      cabBody.position.set(-0.39, 0.44, 0);
      cabBody.castShadow = true;
      loco.add(cabBody);

      const cabStripe = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.085, 0.45), this.materials.trainCrimson);
      cabStripe.position.set(-0.39, 0.27, 0);
      loco.add(cabStripe);

      for (const side of [-1, 1]) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.18), this.materials.windowGlow);
        win.position.set(-0.39, 0.49, side * 0.225);
        if (side < 0) win.rotation.y = Math.PI;
        loco.add(win);
      }

      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.055, 0.5), this.materials.trainCrimson);
      cabRoof.position.set(-0.39, 0.7, 0);
      cabRoof.castShadow = true;
      loco.add(cabRoof);

      const cabFinial = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.026, 0.46), this.materials.brass);
      cabFinial.position.set(-0.39, 0.735, 0);
      loco.add(cabFinial);

      // Marigold wedding garland across locomotive nose
      loco.add(createCatenaryGarland(
        new THREE.Vector3(0.6, 0.52, -0.2),
        new THREE.Vector3(0.6, 0.52, 0.2),
        0.15,
        7,
        this.materials.saffron,
        this.materials.marigold,
        0.034
      ));

      // 6 Spoked Brass Locomotive Wheels + Piston Side Rods
      for (const wx of [-0.38, 0.02, 0.38]) {
        for (const side of [-1, 1]) {
          const wGroup = new THREE.Group();
          wGroup.position.set(wx, 0.12, side * 0.168);
          const disc = new THREE.Mesh(wheelGeo, this.materials.trainCrimson);
          disc.rotation.x = Math.PI / 2;
          const rim = new THREE.Mesh(rimGeo, this.materials.brass);
          const hub = new THREE.Mesh(hubGeo, this.materials.brass);
          hub.rotation.x = Math.PI / 2;
          const sp1 = new THREE.Mesh(spokeGeo, this.materials.brass);
          const sp2 = new THREE.Mesh(spokeGeo, this.materials.brass);
          sp2.rotation.z = Math.PI / 2;
          wGroup.add(disc, rim, hub, sp1, sp2);
          loco.add(wGroup);
          this.trainWheels.push(wGroup);
        }
      }

      for (const side of [-1, 1]) {
        const rod = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.026, 0.02), this.materials.brass);
        rod.position.set(0.0, 0.12, side * 0.202);
        loco.add(rod);
        this.trainRods.push(rod);
      }

      // Rising 3D Steam Puffs
      const puffGeo = new THREE.DodecahedronGeometry(0.088, 1);
      for (let i = 0; i < 8; i++) {
        const mat = this.materials.steamWhite.clone();
        const puff = new THREE.Mesh(puffGeo, mat);
        puff.position.set(0.47, 0.88, 0);
        loco.add(puff);
        this.trainSteamPuffs.push({ mesh: puff, phase: i / 8 });
      }

      // === B. ARTICULATED ROYAL MAHARAJA SALOON COACH (Trails behind loco on the curve!) ===
      this.coachGroup = new THREE.Group();
      this.coachBody = new THREE.Group();
      this.coachInner = new THREE.Group();
      this.coachInner.rotation.y = -Math.PI / 2;
      this.coachBody.add(this.coachInner);
      this.coachGroup.add(this.coachBody);

      const coach = this.coachInner;

      const cChassis = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.09, 0.42), this.materials.ironDark);
      cChassis.position.set(0, 0.155, 0);
      cChassis.castShadow = true;
      coach.add(cChassis);

      const cLower = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 0.44), this.materials.trainEmerald);
      cLower.position.set(0, 0.3, 0);
      cLower.castShadow = true;
      coach.add(cLower);

      const cUpper = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.28, 0.43), this.materials.trainCream);
      cUpper.position.set(0, 0.54, 0);
      cUpper.castShadow = true;
      coach.add(cUpper);

      const cBand = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 0.455), this.materials.trainCrimson);
      cBand.position.set(0, 0.405, 0);
      coach.add(cBand);

      const cGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.39, 0.022, 0.46), this.materials.brass);
      cGoldTrim.position.set(0, 0.675, 0);
      coach.add(cGoldTrim);

      const cRoof = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.065, 0.49), this.materials.trainCrimson);
      cRoof.position.set(0, 0.705, 0);
      cRoof.castShadow = true;
      coach.add(cRoof);

      const cClerestory = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.072, 0.24), this.materials.brass);
      cClerestory.position.set(0, 0.765, 0);
      coach.add(cClerestory);

      const brideWinTex = createCoachWindowPassengerTex('bride');
      const groomWinTex = createCoachWindowPassengerTex('groom');
      brideWinTex.anisotropy = this.maxAnisotropy || 4;
      groomWinTex.anisotropy = this.maxAnisotropy || 4;

      for (const side of [-1, 1]) {
        // Center Royal Saloon Sliding Double Doors + Warm Golden Interior Glow + Brass Step
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.44, 0.022), this.materials.brass);
        doorFrame.position.set(0, 0.42, side * 0.222);
        coach.add(doorFrame);

        const doorBackGlow = new THREE.Mesh(
          new THREE.PlaneGeometry(0.22, 0.38),
          new THREE.MeshBasicMaterial({ color: 0xffdf7e })
        );
        doorBackGlow.position.set(0, 0.42, side * 0.227);
        if (side < 0) doorBackGlow.rotation.y = Math.PI;
        coach.add(doorBackGlow);

        const doorLeafGeo = new THREE.BoxGeometry(0.112, 0.39, 0.016);
        const leftLeaf = new THREE.Mesh(doorLeafGeo, this.materials.trainCrimson);
        leftLeaf.position.set(-0.056, 0.42, side * 0.236);
        const rightLeaf = new THREE.Mesh(doorLeafGeo, this.materials.trainCrimson);
        rightLeaf.position.set(0.056, 0.42, side * 0.236);
        coach.add(leftLeaf, rightLeaf);
        this.coachDoorPanels.push({ left: leftLeaf, right: rightLeaf });

        // Brass boarding footboard step below each royal door
        const doorStep = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.026, 0.075), this.materials.brass);
        doorStep.position.set(0, 0.165, side * 0.255);
        coach.add(doorStep);

        // Warm golden aura sprite right outside the doorway when couple boards / steps out
        const doorGlow = this._makeGlowSprite(this.warmGlowTex, 0.72, 0.0);
        doorGlow.position.set(0, 0.44, side * 0.32);
        coach.add(doorGlow);
        this.coachDoorGlows.push(doorGlow);

        // 4 Panoramic Saloon Windows flanking the center doors (inner 2 show Bride & Groom riding!)
        const winConfigs = [
          { wx: -0.5, w: 0.14, h: 0.155, passenger: null },
          { wx: -0.28, w: 0.17, h: 0.17, passenger: 'bride' },
          { wx: 0.28, w: 0.17, h: 0.17, passenger: 'groom' },
          { wx: 0.5, w: 0.14, h: 0.155, passenger: null },
        ];
        for (const wc of winConfigs) {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(wc.w + 0.042, wc.h + 0.042, 0.02), this.materials.brass);
          frame.position.set(wc.wx, 0.54, side * 0.218);
          coach.add(frame);

          const pane = new THREE.Mesh(new THREE.PlaneGeometry(wc.w, wc.h), this.materials.windowGlow);
          pane.position.set(wc.wx, 0.54, side * 0.232);
          if (side < 0) pane.rotation.y = Math.PI;
          coach.add(pane);

          if (wc.passenger) {
            const pMat = new THREE.MeshBasicMaterial({
              map: wc.passenger === 'bride' ? brideWinTex : groomWinTex,
              transparent: true,
              opacity: 0,
              depthWrite: false,
            });
            const pPlane = new THREE.Mesh(new THREE.PlaneGeometry(wc.w * 0.96, wc.h * 0.96), pMat);
            pPlane.position.set(wc.wx, 0.54, side * 0.237);
            if (side < 0) pPlane.rotation.y = Math.PI;
            coach.add(pPlane);
            this.coachWindowCoupleMats.push(pMat);
          }
        }
        coach.add(createCatenaryGarland(
          new THREE.Vector3(-0.6, 0.68, side * 0.24),
          new THREE.Vector3(0.6, 0.68, side * 0.24),
          0.095,
          9,
          this.materials.saffron,
          this.materials.marigold,
          0.028
        ));
      }

      for (const wx of [-0.48, -0.22, 0.22, 0.48]) {
        for (const side of [-1, 1]) {
          const wGroup = new THREE.Group();
          wGroup.position.set(wx, 0.112, side * 0.168);
          const disc = new THREE.Mesh(wheelGeo, this.materials.ironDark);
          disc.scale.set(0.88, 1, 0.88);
          disc.rotation.x = Math.PI / 2;
          const rim = new THREE.Mesh(rimGeo, this.materials.brass);
          rim.scale.setScalar(0.88);
          const sp1 = new THREE.Mesh(spokeGeo, this.materials.brass);
          sp1.scale.setScalar(0.85);
          wGroup.add(disc, rim, sp1);
          coach.add(wGroup);
          this.trainWheels.push(wGroup);
        }
      }

      // Royal Open-Air Maharaja Observation Balcony & Riding Bride-Groom (Clearly visible from 35° camera while travelling!)
      const balconyRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.06, 0.025),
        this.materials.brass
      );
      balconyRail.position.set(0, 0.81, 0.24);
      this.coachBody.add(balconyRail);

      this.coachRidingCouple = new THREE.Group();
      this.coachRidingCouple.position.set(0, 0.72, -0.04);
      const ridePal = {
        bSkirt: '#C42847', bTop: '#961A34', bVeil: '#F598AC', bTrim: '#F5D376',
        gRobe: '#FAF1DE', gTrim: '#C9963C', gStole: '#B81E35', gTurban: '#DF7E22',
      };
      const ridingBride = this._createStandee('bride', ridePal, { pose: 'welcome', facing: 1 }, 0.56);
      ridingBride.position.set(-0.145, 0, 0.03);
      const ridingGroom = this._createStandee('groom', ridePal, { pose: 'welcome', hasTurban: true }, 0.58);
      ridingGroom.position.set(0.145, 0, 0.03);
      // Remove ground contact shadow plane from rooftop riding couple so nothing floats on the coach roof
      if (ridingBride.children.length > 2) ridingBride.children[2].visible = false;
      if (ridingGroom.children.length > 2) ridingGroom.children[2].visible = false;
      this.coachRidingCouple.add(ridingBride, ridingGroom);
      this.coachRidingCouple.visible = false;
      this.coachBody.add(this.coachRidingCouple);

      // Live Articulated Brass Coupler Bar connecting Loco & Coach around curves
      this.couplerBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.34), this.materials.brassDark);
      this.worldRoot.add(this.couplerBar);

      // Grounded soft contact shadows directly under Locomotive & Royal Coach so train sits 100% flush on tracks
      const locoShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 1.65),
        new THREE.MeshBasicMaterial({ map: this.softShadowTex, transparent: true, opacity: 0.68, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
      );
      locoShadow.rotation.x = -Math.PI / 2;
      locoShadow.position.set(0, -0.075, 0.08);
      this.locoGroup.add(locoShadow);

      const coachShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 1.72),
        new THREE.MeshBasicMaterial({ map: this.softShadowTex, transparent: true, opacity: 0.64, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
      );
      coachShadow.rotation.x = -Math.PI / 2;
      coachShadow.position.set(0, -0.075, 0);
      this.coachGroup.add(coachShadow);

      // Register both locomotive & coach for interactive tapping (steam whistle + petals!)
      this.locoGroup.userData.touchType = 'train';
      this.coachGroup.userData.touchType = 'train';
      this.locoGroup.traverse((c) => { if (c.isMesh) c.userData.popOwner = this.locoGroup; });
      this.coachGroup.traverse((c) => { if (c.isMesh) c.userData.popOwner = this.locoGroup; });
      this.allPopItems.push(this.locoGroup, this.coachGroup);

      this.worldRoot.add(this.locoGroup, this.coachGroup);
    }

    _positionTrainAt(camZ, dt, elapsed) {
      // Hero train glides forward along the continuous track strictly driven by scroll (camZ)!
      const locoZ = camZ + 1.15;
      const coachZ = locoZ - 1.54;
      const railTopY = 0.095;

      const locoX = trackX(locoZ);
      const locoYaw = Math.atan2(trackSlope(locoZ), 1);

      const coachX = trackX(coachZ);
      const coachYaw = Math.atan2(trackSlope(coachZ), 1);

      // Compute strictly scroll-driven travel delta
      const deltaZ = this.prevTrainZ === null ? 0 : (locoZ - this.prevTrainZ);
      this.prevTrainZ = locoZ;

      const speed = dt > 0.0001 ? Math.abs(deltaZ) / dt : 0;
      if (Math.abs(deltaZ) > 0.0002) {
        this.moveDir = deltaZ >= 0 ? 1 : -1;
      }

      // Smooth motion envelope: ramps up while scrolling, settles cleanly to 0 when stopped!
      const targetAmp = THREE.MathUtils.clamp(speed / 3.2, 0, 1);
      const ampRate = targetAmp > this.moveAmp ? 12 : 6.5;
      this.moveAmp += (targetAmp - this.moveAmp) * (1 - Math.exp(-ampRate * Math.max(dt, 0.001)));

      this.trainSteamBoost = Math.max(0, this.trainSteamBoost - dt * 0.9);
      this.trainBounceEnergy = Math.max(0, this.trainBounceEnergy - dt * 1.4);

      // Spin spoked wheels & pump brass piston rods STRICTLY by scroll distance!
      const wheelRadius = 0.112;
      this.wheelAngle += deltaZ / wheelRadius;
      for (let i = 0; i < this.trainWheels.length; i++) {
        this.trainWheels[i].rotation.z = -this.wheelAngle;
      }
      for (let i = 0; i < this.trainRods.length; i++) {
        this.trainRods[i].position.y = 0.12 + Math.sin(this.wheelAngle) * 0.028;
        this.trainRods[i].position.x = Math.cos(this.wheelAngle) * 0.034;
      }

      // Gentle steam-chug bounce ONLY while moving (plus celebratory hop on tap!)
      const chugBob = this.moveAmp * Math.abs(Math.sin(this.wheelAngle * 1.5)) * 0.015;
      const tapHop = Math.sin((1 - this.trainBounceEnergy) * Math.PI) * this.trainBounceEnergy * 0.14;
      const sway = this.moveAmp * Math.sin(this.wheelAngle * 0.75) * 0.018;

      this.locoGroup.position.set(locoX, railTopY + chugBob + tapHop, locoZ);
      this.locoGroup.rotation.set(0, locoYaw, sway);

      this.coachGroup.position.set(coachX, railTopY + chugBob * 0.7 + tapHop * 0.45, coachZ);
      this.coachGroup.rotation.set(0, coachYaw, -sway * 0.75);

      // Update live coupler bar between loco & coach
      const midX = (locoX + coachX) * 0.5;
      const midZ = (locoZ + coachZ) * 0.5;
      this.couplerBar.position.set(midX, railTopY + 0.17, midZ);
      this.couplerBar.rotation.y = Math.atan2(locoX - coachX, locoZ - coachZ);

      // Rising 3D steam puffs: brisk billowing trail while scrolling, gentle wispy idle shimmer when parked!
      const steamSpeed = 0.24 + this.moveAmp * 0.95 + this.trainSteamBoost * 0.9;
      const trailBack = 0.12 + this.moveAmp * 0.88 + this.trainSteamBoost * 0.35;
      for (let i = 0; i < this.trainSteamPuffs.length; i++) {
        const pf = this.trainSteamPuffs[i];
        pf.phase = (pf.phase + dt * steamSpeed) % 1;
        const p = pf.phase;
        pf.mesh.position.set(
          0.47 - p * trailBack * this.moveDir,
          0.86 + p * (0.62 + this.moveAmp * 0.32 + this.trainSteamBoost * 0.35),
          Math.sin(elapsed * 2.4 + i) * 0.06 * p
        );
        const s = (0.36 + p * (0.9 + this.moveAmp * 0.85)) * (1 + this.trainSteamBoost * 0.32);
        pf.mesh.scale.setScalar(s);
        pf.mesh.material.opacity = Math.sin(p * Math.PI) * (0.34 + this.moveAmp * 0.48 + this.trainSteamBoost * 0.2);
      }
    }

    // ---------- Reusable Swarna Parinay 3D Foreground Props ----------

    _registerProp(stationList, obj, stationZ, localDelay = 0, touchType = 'prop') {
      obj.userData.popDelay = localDelay;
      obj.userData.touchType = touchType;
      obj.userData.stationZ = stationZ;
      obj.userData.basePosX = obj.position.x || 0;
      obj.userData.basePosY = obj.position.y || 0;
      obj.userData.basePosZ = obj.position.z || 0;
      obj.userData.baseRotX = obj.rotation.x || 0;
      obj.userData.baseRotY = obj.rotation.y || 0;
      obj.userData.baseRotZ = obj.rotation.z || 0;
      obj.userData.baseScaleX = obj.scale.x || 1;
      obj.userData.baseScaleY = obj.scale.y || 1;
      obj.userData.baseScaleZ = obj.scale.z || 1;
      obj.userData.touchEnergy = 0;
      obj.userData.touchPhase = 0;
      obj.userData.touchDecay = 1.2;
      obj.userData.spinBoost = 0;
      obj.traverse((child) => {
        if (child.isMesh) child.userData.popOwner = obj;
      });
      stationList.push(obj);
      this.allPopItems.push(obj);
      return obj;
    }

    _createStandee(role, palette, opts = {}, scale = 1) {
      const group = new THREE.Group();
      const tex = createStandeeTexture(role, palette, opts);
      const w = 0.82 * scale;
      const h = 1.1 * scale;

      const frontMat = new THREE.MeshStandardMaterial({
        map: tex, transparent: true, alphaTest: 0.3, roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide,
      });
      const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), frontMat);
      card.position.y = h * 0.5 + 0.005;
      card.castShadow = true;
      group.add(card);

      const backMat = new THREE.MeshStandardMaterial({
        map: tex, color: 0xe6dac0, transparent: true, alphaTest: 0.3, roughness: 0.9, side: THREE.DoubleSide,
      });
      const backCard = new THREE.Mesh(new THREE.PlaneGeometry(w, h), backMat);
      backCard.position.set(0, h * 0.5 + 0.005, -0.016);
      group.add(backCard);

      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 0.9, 0.36),
        new THREE.MeshBasicMaterial({ map: this.softShadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0.04, 0.006, 0.04);
      group.add(sh);
      return group;
    }

    _buildStationBoard(nameHi, nameEn, pfLabel, scale = 0.82) {
      const g = new THREE.Group();
      const boardTex = createStationBoardTex(nameHi, nameEn, pfLabel);
      const faceMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.46, metalness: 0.04 });

      for (const px of [-0.36, 0.36]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.72, 8), this.materials.ironDark);
        post.position.set(px, 0.36, 0);
        post.castShadow = true;
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.08), this.materials.brassDark);
        base.position.set(px, 0.025, 0);
        g.add(post, base);
      }

      const backing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.42, 0.036), this.materials.ironDark);
      backing.position.set(0, 0.56, 0);
      backing.castShadow = true;
      const front = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.38), faceMat);
      front.position.set(0, 0.56, 0.02);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.38), faceMat);
      back.rotation.y = Math.PI;
      back.position.set(0, 0.56, -0.02);
      g.add(backing, front, back);
      g.scale.setScalar(scale);
      return g;
    }

    _buildSemaphoreSignal(scale = 0.86) {
      const g = new THREE.Group();
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), this.materials.sandstoneDark);
      plinth.position.y = 0.06;
      g.add(plinth);
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024, 0.028, 0.2, 8),
          i % 2 === 0 ? this.materials.jasmine : this.materials.ironDark
        );
        seg.position.y = 0.22 + i * 0.2;
        seg.castShadow = true;
        g.add(seg);
      }
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.12, 8), this.materials.brass);
      finial.position.y = 1.38;
      g.add(finial);

      const armPivot = new THREE.Group();
      armPivot.position.set(0, 1.18, 0.02);
      armPivot.rotation.z = 0.42;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.075, 0.018), this.materials.crimson);
      blade.position.x = -0.17;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.078, 0.022), this.materials.jasmine);
      stripe.position.x = -0.24;
      armPivot.add(blade, stripe);
      g.add(armPivot);

      const box = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.09), this.materials.ironDark);
      box.position.set(0.055, 1.16, 0);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), this.materials.greenSignal);
      lamp.position.set(0.055, 1.16, 0.048);
      const greenGlow = this._makeGlowSprite(this.greenGlowTex, 0.38, 0.72);
      greenGlow.position.set(0.055, 1.16, 0.06);
      g.add(box, lamp, greenGlow);
      g.scale.setScalar(scale);
      return g;
    }

    _buildHeritageLamp(height = 0.85) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.08, 8), this.materials.brassDark);
      base.position.y = 0.04;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, height, 8), this.materials.ironDark);
      pole.position.y = height / 2 + 0.06;
      pole.castShadow = true;
      const globe = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 1), this.materials.lampGlow);
      globe.position.y = height + 0.12;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.08, 6), this.materials.brass);
      cap.position.y = height + 0.21;
      const halo = this._makeGlowSprite(this.warmGlowTex, 0.48, 0.48);
      halo.position.y = height + 0.12;
      g.add(base, pole, globe, cap, halo);
      return g;
    }

    _buildPalmTree(scale = 0.85, leanDir = 1) {
      const g = new THREE.Group();
      let cy = 0, cx = 0;
      for (let i = 0; i < 3; i++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.046 - i * 0.008, 0.062 - i * 0.008, 0.34, 7), this.materials.woodDark);
        seg.position.set(cx + leanDir * i * 0.034, cy + 0.16, 0);
        seg.rotation.z = -leanDir * (0.08 + i * 0.05);
        seg.castShadow = true;
        g.add(seg);
        cy += 0.3;
        cx += leanDir * 0.045;
      }
      const crown = new THREE.Group();
      crown.position.set(cx + leanDir * 0.02, cy + 0.02, 0);
      for (let tier = 0; tier < 2; tier++) {
        const count = tier === 0 ? 5 : 4;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + tier * 0.4;
          const fg = new THREE.Group();
          fg.position.set(0, tier * 0.05, 0);
          fg.rotation.y = a;
          const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 4), tier === 0 ? this.materials.emeraldLeaf : this.materials.limeLeaf);
          f1.scale.set(1, 1, 0.18);
          f1.rotation.z = -1.04 - tier * 0.18;
          f1.position.set(0.22, 0.05 - tier * 0.03, 0);
          f1.castShadow = true;
          fg.add(f1);
          crown.add(fg);
        }
      }
      g.add(crown);
      g.scale.setScalar(scale);
      return g;
    }

    _buildSarsonCluster(scale = 1) {
      const g = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = 0.05 + (i % 2) * 0.08;
        const h = 0.34 + (i % 3) * 0.08;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, h, 5), this.materials.emeraldLeaf);
        stem.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
        stem.rotation.z = Math.cos(a) * 0.14;
        const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.068, 0), i % 2 === 0 ? this.materials.mustardBloom : this.materials.marigold);
        bloom.position.set(Math.cos(a) * (r + 0.02), h + 0.03, Math.sin(a) * r);
        bloom.castShadow = true;
        g.add(stem, bloom);
      }
      g.scale.setScalar(scale);
      return g;
    }

    _buildDholak() {
      const g = new THREE.Group();
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.38, 14), this.materials.crimson);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.y = 0.15;
      barrel.castShadow = true;
      g.add(barrel);
      for (const sx of [-0.19, 0.19]) {
        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 14), this.materials.jasmine);
        head.rotation.z = Math.PI / 2;
        head.position.set(sx, 0.15, 0);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 6, 14), this.materials.brass);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(sx * 0.96, 0.15, 0);
        g.add(head, ring);
      }
      return g;
    }

    _buildBrassUrli(scale = 1) {
      const g = new THREE.Group();
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), this.materials.brass);
      bowl.position.y = 0.22;
      bowl.castShadow = true;
      const water = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), this.materials.lakeWater);
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.21;
      g.add(bowl, water);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), i % 2 === 0 ? this.materials.marigold : this.materials.saffron);
        fl.position.set(Math.cos(a) * 0.11, 0.225, Math.sin(a) * 0.11);
        g.add(fl);
      }
      g.scale.setScalar(scale);
      return g;
    }

    _buildDiya(scale = 1.1) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.045, 0.04, 10), this.materials.brass);
      base.position.y = 0.02;
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.1, 8), this.materials.flameGlow);
      flame.position.y = 0.085;
      const glow = this._makeGlowSprite(this.warmGlowTex, 0.3, 0.56);
      glow.position.y = 0.1;
      g.add(base, flame, glow);
      g.userData.flame = flame;
      g.scale.setScalar(scale);
      return g;
    }

    _buildSkyLantern(scale = 0.8) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.24, 10), this.materials.lampGlow);
      body.position.y = 0.12;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.01, 6, 12), this.materials.brass);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.01;
      const halo = this._makeGlowSprite(this.warmGlowTex, 0.46, 0.5);
      halo.position.y = 0.12;
      g.add(body, rim, halo);
      g.scale.setScalar(scale);
      return g;
    }

    _buildRoyalElephant(facingDir = 1, scale = 0.96) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.3), this.materials.elephantGrey);
      body.position.set(0, 0.32, 0);
      body.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), this.materials.elephantGrey);
      head.position.set(facingDir * 0.32, 0.42, 0);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.056, 0.28, 8), this.materials.elephantGrey);
      trunk.position.set(facingDir * 0.44, 0.31, 0);
      trunk.rotation.z = facingDir * 0.35;
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.33), this.materials.crimson);
      blanket.position.set(0, 0.44, 0);
      const howdah = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), this.materials.brass);
      howdah.position.set(0, 0.58, 0);
      g.add(body, head, trunk, blanket, howdah);
      for (const lx of [-0.18, 0.18]) {
        for (const lz of [-0.1, 0.1]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.22, 8), this.materials.elephantGrey);
          leg.position.set(lx, 0.11, lz);
          leg.castShadow = true;
          g.add(leg);
        }
      }
      g.userData.facingDir = facingDir;
      g.scale.setScalar(scale);
      return g;
    }

    _buildLuggageStack(scale = 0.85) {
      const g = new THREE.Group();
      const trunk1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.22), this.materials.trainCrimson);
      trunk1.position.y = 0.08;
      trunk1.castShadow = true;
      const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.03, 0.23), this.materials.brass);
      strap1.position.y = 0.08;
      const trunk2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.18), this.materials.trainEmerald);
      trunk2.position.set(0.02, 0.225, 0);
      trunk2.rotation.y = 0.18;
      trunk2.castShadow = true;
      const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.026, 0.19), this.materials.brass);
      strap2.position.set(0.02, 0.225, 0);
      strap2.rotation.y = 0.18;
      g.add(trunk1, strap1, trunk2, strap2);
      g.scale.setScalar(scale);
      return g;
    }

    // Helper: place object cleanly beside the continuous curving railway track (guaranteed zero track collision!)
    _placeBesideTrack(obj, z, sideOffset, y = 0) {
      obj.position.set(trackX(z) + sideOffset, y, z);
      return obj;
    }

    // ---------- Build All 5 Wedding Event Stations Along the Continuous Railway Track ----------

    _buildAllStations() {
      this.stations = [
        this._buildStationSwagat(0 * STATION_STEP),
        this._buildStationHaldi(1 * STATION_STEP),
        this._buildStationSangeet(2 * STATION_STEP),
        this._buildStationVivah(3 * STATION_STEP),
        this._buildStationAashirwad(4 * STATION_STEP),
      ];
      for (const st of this.stations) {
        this.worldRoot.add(st.root);
      }
    }

    // STATION 1 (z = 0): SWAGAT JUNCTION
    _buildStationSwagat(sz) {
      const root = new THREE.Group();
      const items = [];

      const board = this._placeBesideTrack(this._buildStationBoard('स्वागत जंक्शन', 'SWAGAT JUNCTION', 'PLATFORM 1', 0.84), sz - 1.55, -1.24);
      board.rotation.y = 0.22;
      root.add(this._registerProp(items, board, sz, 0.0, 'haveli'));

      const signal = this._placeBesideTrack(this._buildSemaphoreSignal(0.88), sz - 1.45, 1.24);
      root.add(this._registerProp(items, signal, sz, 0.04, 'haveli'));

      // Freestanding Antique Brass Station Bell Stand (tap to ring & start ride!)
      const bellStand = new THREE.Group();
      for (const sx of [-0.26, 0.26]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.92, 8), this.materials.ironDark);
        post.position.set(sx, 0.46, 0);
        post.castShadow = true;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), this.materials.brass);
        cap.position.set(sx, 0.94, 0);
        bellStand.add(post, cap);
      }
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 8), this.materials.brass);
      beam.rotation.z = Math.PI / 2;
      beam.position.set(0, 0.9, 0);
      bellStand.add(beam);
      bellStand.add(createCatenaryGarland(new THREE.Vector3(-0.26, 0.89, 0.03), new THREE.Vector3(0.26, 0.89, 0.03), 0.1, 6, this.materials.saffron, this.materials.marigold, 0.026));

      this.bellPivot = new THREE.Group();
      this.bellPivot.position.set(0, 0.89, 0);
      const bellChain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), this.materials.brass);
      bellChain.position.y = -0.07;
      const bellBody = new THREE.Mesh(createBrassBellGeo(), this.materials.brass);
      bellBody.position.y = -0.13;
      bellBody.castShadow = true;
      this.bellPivot.add(bellChain, bellBody);
      bellStand.add(this.bellPivot);

      const bellHit = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      bellHit.position.set(0, 0.7, 0.08);
      bellHit.userData.isStationBell = true;
      bellStand.add(bellHit);
      this.clickables.push(bellHit);

      this._placeBesideTrack(bellStand, sz - 0.85, -1.32);
      bellStand.rotation.y = 0.25;
      root.add(this._registerProp(items, bellStand, sz, 0.08, 'bell'));

      // Heritage Lamps, Palms & Luggage flanking the track
      root.add(this._registerProp(items, this._placeBesideTrack(this._buildHeritageLamp(0.84), sz - 2.3, 1.38), sz, 0.1, 'lamp'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._buildPalmTree(0.86, -1), sz - 2.6, -1.62), sz, 0.12, 'tree'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._buildPalmTree(0.86, 1), sz - 2.6, 1.68), sz, 0.14, 'tree'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._buildLuggageStack(0.88), sz - 0.75, 1.3), sz, 0.16, 'prop'));

      // Bride & Groom right beside the Royal Saloon Coach (they walk TOGETHER into the train as you scroll!)
      const couplePal = { bSkirt: '#C42847', bTop: '#961A34', bVeil: '#F598AC', bTrim: '#F5D376', gRobe: '#FAF1DE', gTrim: '#C9963C', gStole: '#B81E35', gTurban: '#DF7E22' };
      const bride = this._registerProp(items, this._placeBesideTrack(this._createStandee('bride', couplePal, { pose: 'welcome', facing: 1 }, 0.98), sz + 0.45, -1.04), sz, 0.18, 'bride');
      const groom = this._registerProp(items, this._placeBesideTrack(this._createStandee('groom', couplePal, { pose: 'welcome', hasTurban: true }, 1.0), sz + 0.45, 1.04), sz, 0.2, 'groom');
      bride.userData.isBoardingCouple = true;
      bride.userData.coupleSide = -1;
      groom.userData.isBoardingCouple = true;
      groom.userData.coupleSide = 1;
      root.add(bride, groom);

      // 5 Distinct Welcome Guests (besides Bride & Groom) framed cleanly inside portrait viewport:
      // 1. Dadi with Aarti, 2. Dada in Nehru Jacket, 3. Sister with Flower Basket, 4. Baraat Trumpeter, 5. Chacha with Laddoo Sweets!
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('elder_woman', { bSkirt: '#176E54', bTop: '#0F4D3A', bVeil: '#F6CA64', bTrim: '#F6D57C' }, { prop: 'aarti', facing: -1, hasGlasses: true, skin: '#ECC09B' }, 0.84), sz + 1.88, -1.08), sz, 0.22, 'elder'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('elder_man', { gRobe: '#F6EAD2', gStole: '#9E1A32', gTurban: '#E07A20' }, { pose: 'namaste', hasTurban: true, outfit: 'nehru_jacket', hasBeard: true, hasGlasses: true, skin: '#E4B28A' }, 0.86), sz + 1.88, 1.08), sz, 0.24, 'elder'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_woman', { bSkirt: '#D92E72', bTop: '#A61B54', bVeil: '#FFD4E6', bTrim: '#FCE08A' }, { prop: 'flower_basket', hairStyle: 'open', facing: 1, skin: '#F5C9A6' }, 0.82), sz + 1.12, -1.42), sz, 0.26, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('musician', { gRobe: '#115E6B', gStole: '#D9263C', gTurban: '#C82236', gTrim: '#FCE08A' }, { prop: 'band_trumpet', hasTurban: true, facing: -1, skin: '#DFAB82' }, 0.84), sz + 1.12, 1.42), sz, 0.28, 'musician'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_man', { gRobe: '#E8A824', gStole: '#1E3C72', gTurban: '#B81C32' }, { prop: 'sweets', hasTurban: true, facing: 1, skin: '#E7B68E' }, 0.83), sz - 0.32, -1.34), sz, 0.3, 'guest'));

      return { root, z: sz, items, bride, groom, animate: () => {} };
    }

    // STATION 2 (z = 11.5): SARSON & HALDI HALT
    _buildStationHaldi(sz) {
      const root = new THREE.Group();
      const items = [];
      const sarsonBeds = [];

      const board = this._placeBesideTrack(this._buildStationBoard('हल्दी हॉल्ट', 'HALDI HALT', 'PLATFORM 2', 0.84), sz - 1.65, 1.24);
      board.rotation.y = -0.22;
      root.add(this._registerProp(items, board, sz, 0.0, 'haveli'));

      const signal = this._placeBesideTrack(this._buildSemaphoreSignal(0.88), sz - 1.55, -1.24);
      root.add(this._registerProp(items, signal, sz, 0.04, 'haveli'));

      for (const [dz, dx] of [[-2.4, -1.48], [-2.2, 1.52], [-0.4, -1.56], [-0.3, 1.56], [2.2, -1.52], [2.2, 1.52]]) {
        const sc = this._placeBesideTrack(this._buildSarsonCluster(1.12), sz + dz, dx);
        root.add(this._registerProp(items, sc, sz, 0.08, 'flower'));
        sarsonBeds.push(sc);
      }

      const urli = this._placeBesideTrack(this._buildBrassUrli(0.96), sz - 0.88, -1.2);
      root.add(this._registerProp(items, urli, sz, 0.12, 'urli'));

      const dholak = this._placeBesideTrack(this._buildDholak(), sz - 0.88, 1.2);
      dholak.rotation.y = -0.35;
      root.add(this._registerProp(items, dholak, sz, 0.14, 'dholak'));

      // Haldi Bride & Groom step OUT of the Royal Coach together & walk back IN when Haldi ends!
      const haldiPal = { bSkirt: '#F5C428', bTop: '#E59C16', bVeil: '#FFE88A', bTrim: '#FFFFFF', gRobe: '#F8D448', gTrim: '#D67C16', gStole: '#F28218' };
      const bride = this._registerProp(items, this._placeBesideTrack(this._createStandee('bride', haldiPal, { isHaldi: true, pose: 'welcome', facing: 1 }, 0.98), sz + 0.42, -1.04), sz, 0.18, 'bride');
      const groom = this._registerProp(items, this._placeBesideTrack(this._createStandee('groom', haldiPal, { isHaldi: true, hasTurban: false, pose: 'welcome' }, 1.0), sz + 0.42, 1.04), sz, 0.2, 'groom');
      bride.userData.isBoardingCouple = true;
      bride.userData.coupleSide = -1;
      groom.userData.isBoardingCouple = true;
      groom.userData.coupleSide = 1;
      root.add(bride, groom);

      // 5 Distinct Haldi Guests (besides Bride & Groom) framed cleanly inside portrait viewport:
      // 1. Bua with Haldi Bowl, 2. Dholak Player, 3. Cute Flower Girl Kid, 4. Cousin Photographer, 5. Masi with Kalash!
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_woman', { bSkirt: '#EA7B20', bTop: '#C45312', bVeil: '#FDE084', bTrim: '#FFF4C4' }, { isSeated: true, prop: 'haldi', hairStyle: 'braid', facing: 1, skin: '#E9BA94' }, 0.84), sz + 1.88, -1.08), sz, 0.22, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('musician', { gRobe: '#F6C22E', gStole: '#C62436', gTurban: '#E86C1A' }, { prop: 'dholak', hasTurban: true, skin: '#DEA87E' }, 0.84), sz + 1.88, 1.08), sz, 0.24, 'musician'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_woman', { bSkirt: '#38A148', bTop: '#247530', bVeil: '#FFE87A', bTrim: '#FFF5C2' }, { prop: 'flower_basket', hairStyle: 'pigtails', skin: '#F6CCA8' }, 0.7), sz + 1.12, -1.42), sz, 0.26, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_man', { gRobe: '#FCE37A', gStole: '#136B6E', gTrim: '#E89B1E' }, { prop: 'camera', outfit: 'nehru_jacket', hasTurban: false, hairStyle: 'curly', skin: '#E5B48C' }, 0.85), sz + 1.12, 1.42), sz, 0.28, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('elder_woman', { bSkirt: '#C83242', bTop: '#941E2B', bVeil: '#FFD768', bTrim: '#FFF0B0' }, { prop: 'kalash', hasGlasses: true, facing: -1, skin: '#ECC09B' }, 0.83), sz - 0.34, 1.34), sz, 0.3, 'elder'));

      return {
        root,
        z: sz,
        items,
        bride,
        groom,
        animate: (t) => {
          for (let i = 0; i < sarsonBeds.length; i++) {
            sarsonBeds[i].rotation.z = Math.sin(t * 2.1 + i * 1.1) * 0.045;
          }
        },
      };
    }

    // STATION 3 (z = 23.0): SANGEET NIGHT BAZAAR
    _buildStationSangeet(sz) {
      const root = new THREE.Group();
      const items = [];
      const fairyBulbs = [];
      const skyLanterns = [];

      const board = this._placeBesideTrack(this._buildStationBoard('संगीत बाज़ार', 'SANGEET BAZAAR', 'PLATFORM 3', 0.84), sz - 1.65, -1.24);
      board.rotation.y = 0.22;
      root.add(this._registerProp(items, board, sz, 0.0, 'haveli'));

      const signal = this._placeBesideTrack(this._buildSemaphoreSignal(0.88), sz - 1.55, 1.24);
      root.add(this._registerProp(items, signal, sz, 0.04, 'haveli'));

      // Heritage lamps + overhead twinkling fairy-light arch spanning HIGH across the railway track!
      const archZ = sz - 0.5;
      const cx = trackX(archZ);
      root.add(this._registerProp(items, this._placeBesideTrack(this._buildHeritageLamp(1.18), archZ, -1.5), sz, 0.08, 'lamp'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._buildHeritageLamp(1.18), archZ, 1.5), sz, 0.08, 'lamp'));

      const bulbGeo = new THREE.SphereGeometry(0.036, 8, 8);
      const fairyGroup = new THREE.Group();
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const bx = cx + THREE.MathUtils.lerp(-1.45, 1.45, u);
        const by = 1.42 - Math.sin(u * Math.PI) * 0.22;
        const bulb = new THREE.Mesh(bulbGeo, this.materials.lampGlow);
        bulb.position.set(bx, by, archZ);
        fairyGroup.add(bulb);
        fairyBulbs.push(bulb);
      }
      root.add(fairyGroup);

      // Dancing Sapphire-Gold Couple step OUT of the Royal Coach & board back IN for Vivah!
      const sangeetPal = { bSkirt: '#1E469C', bTop: '#132C66', bVeil: '#F6D37C', bTrim: '#FCE39C', gRobe: '#142B5E', gTrim: '#F5CF72', gStole: '#D42E58' };
      const bride = this._registerProp(items, this._placeBesideTrack(this._createStandee('bride', sangeetPal, { pose: 'dance', facing: 1 }, 0.98), sz + 0.42, -1.04), sz, 0.16, 'bride');
      const groom = this._registerProp(items, this._placeBesideTrack(this._createStandee('groom', sangeetPal, { pose: 'dance', hasTurban: false }, 1.0), sz + 0.42, 1.04), sz, 0.18, 'groom');
      bride.userData.isBoardingCouple = true;
      bride.userData.coupleSide = -1;
      groom.userData.isBoardingCouple = true;
      groom.userData.coupleSide = 1;
      root.add(bride, groom);

      // 5 Distinct Sangeet Performers & Guests (besides Bride & Groom) framed cleanly inside portrait viewport:
      // 1. Dholak Maestro, 2. Shehnai Ustad, 3. Dandiya Sister, 4. Bhangra Best Friend, 5. Cheering Glamorous Aunt!
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('musician', { gRobe: '#A61F48', gStole: '#F6C84C', gTurban: '#E69A24' }, { prop: 'dholak', hasTurban: true, hasBeard: true, skin: '#DDA67C' }, 0.84), sz + 1.88, -1.08), sz, 0.22, 'musician'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('musician', { gRobe: '#146E78', gStole: '#F6C84C', gTurban: '#D93B4E' }, { prop: 'shehnai', hasTurban: true, facing: -1, skin: '#E9BA92' }, 0.84), sz + 1.88, 1.08), sz, 0.24, 'musician'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_woman', { bSkirt: '#6E28A8', bTop: '#4A1878', bVeil: '#FF98D0', bTrim: '#FCE39C' }, { prop: 'dandiya', hairStyle: 'open', skin: '#F4C8A4' }, 0.84), sz + 1.12, -1.42), sz, 0.26, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_man', { gRobe: '#0E4C3E', gStole: '#D9A436', gTrim: '#FCE39C' }, { pose: 'dance', outfit: 'nehru_jacket', hasTurban: false, hairStyle: 'curly', skin: '#E6B48E' }, 0.86), sz + 1.12, 1.42), sz, 0.28, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_woman', { bSkirt: '#C92862', bTop: '#8C1742', bVeil: '#FCE09C', bTrim: '#FFF2C2' }, { pose: 'cheer', hasGlasses: true, hairStyle: 'bun', facing: 1, skin: '#EDC09A' }, 0.82), sz - 0.34, -1.32), sz, 0.3, 'guest'));

      // Floating 3D Sky Lanterns drifting over Sangeet Night Bazaar
      for (let i = 0; i < 8; i++) {
        const sl = this._buildSkyLantern(0.75 + (i % 3) * 0.12);
        const bx = cx - 1.65 + (i / 7) * 3.3;
        const bz = sz - 2.2 + (i % 3) * 1.4;
        sl.position.set(bx, 1.4 + (i % 4) * 0.45, bz);
        sl.userData.baseX = bx;
        sl.userData.phase = i * 0.13;
        root.add(sl);
        skyLanterns.push(sl);
      }

      return {
        root,
        z: sz,
        items,
        bride,
        groom,
        animate: (t) => {
          for (let i = 0; i < skyLanterns.length; i++) {
            const sl = skyLanterns[i];
            const p = (t * 0.1 + sl.userData.phase) % 1;
            sl.position.y = 1.15 + p * 2.15;
            sl.position.x = sl.userData.baseX + Math.sin(t * 0.85 + i * 1.4) * 0.16;
          }
          for (let i = 0; i < fairyBulbs.length; i++) {
            fairyBulbs[i].scale.setScalar(0.85 + Math.sin(t * 4.5 + i * 0.9) * 0.25);
          }
        },
      };
    }

    // STATION 4 (z = 34.5): VIVAH PALACE TERMINAL
    _buildStationVivah(sz) {
      const root = new THREE.Group();
      const items = [];
      const diyas = [];

      const board = this._placeBesideTrack(this._buildStationBoard('विवाह टर्मिनल', 'VIVAH TERMINAL', 'PLATFORM 4', 0.84), sz - 1.65, 1.24);
      board.rotation.y = -0.22;
      root.add(this._registerProp(items, board, sz, 0.0, 'haveli'));

      const signal = this._placeBesideTrack(this._buildSemaphoreSignal(0.88), sz - 1.55, -1.24);
      root.add(this._registerProp(items, signal, sz, 0.04, 'haveli'));

      // Sacred 3D Havan Kund with Live Flickering Agni Fire right beside the tracks (warm crimson-gold vedi, ZERO white slab!)
      const havanSet = new THREE.Group();
      const havanTrim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.62), this.materials.brass);
      havanTrim.position.y = 0.009;
      const havanCarpet = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.58), this.materials.crimson);
      havanCarpet.position.y = 0.015;
      havanCarpet.receiveShadow = true;
      const kund = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.34), this.materials.sandstoneDark);
      kund.position.y = 0.1;
      const flame1 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), this.materials.flameGlow);
      flame1.position.y = 0.32;
      const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.25, 7), this.materials.lampGlow);
      flame2.position.set(0.04, 0.3, 0.04);
      const fireHalo = this._makeGlowSprite(this.warmGlowTex, 0.9, 0.68);
      fireHalo.position.set(0, 0.4, 0);
      havanSet.add(havanTrim, havanCarpet, kund, flame1, flame2, fireHalo);
      this._placeBesideTrack(havanSet, sz - 0.85, -1.26);
      root.add(this._registerProp(items, havanSet, sz, 0.08, 'mandap'));

      // Pandit Ji seated beside the opposite flank with glowing brass diyas lining the track
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('pandit', {}, { isSeated: true }, 0.88), sz - 0.85, 1.24), sz, 0.12, 'pandit'));

      for (const [dz, dx] of [[-1.35, -0.78], [-1.35, 0.78], [1.9, -0.78], [1.9, 0.78]]) {
        const d = this._placeBesideTrack(this._buildDiya(1.15), sz + dz, dx);
        root.add(this._registerProp(items, d, sz, 0.14, 'diya'));
        diyas.push(d);
      }

      // Sindoor-Red Bride & Cream Sherwani Groom with Varmala step OUT of train & board back IN for Aashirwad!
      const vivahPal = { bSkirt: '#BD1A2F', bTop: '#8C1022', bVeil: '#F26B7A', bTrim: '#F8DA7A', gRobe: '#FAF1DE', gTrim: '#D49E3B', gStole: '#B81C2F', gTurban: '#C82236' };
      const bride = this._registerProp(items, this._placeBesideTrack(this._createStandee('bride', vivahPal, { hasVarmala: true, pose: 'welcome', facing: 1 }, 1.0), sz + 0.42, -1.04), sz, 0.18, 'bride');
      const groom = this._registerProp(items, this._placeBesideTrack(this._createStandee('groom', vivahPal, { hasVarmala: true, hasTurban: true, pose: 'welcome' }, 1.02), sz + 0.42, 1.04), sz, 0.2, 'groom');
      bride.userData.isBoardingCouple = true;
      bride.userData.coupleSide = -1;
      groom.userData.isBoardingCouple = true;
      groom.userData.coupleSide = 1;
      root.add(bride, groom);

      // 5 Distinct Vivah Family & Ritual People (besides Bride & Groom): Pandit Ji + Mother with Kalash + Father Blessing + Chhatri Sister + Garland Cousin!
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('elder_woman', { bSkirt: '#981F44', bTop: '#6C122F', bVeil: '#F8D88A', bTrim: '#F6D57C' }, { prop: 'kalash', facing: 1, skin: '#EFC29E' }, 0.83), sz + 1.88, -1.08), sz, 0.22, 'elder'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('elder_man', { gRobe: '#F2E5C8', gStole: '#B81C2F', gTurban: '#E68A24' }, { pose: 'bless', hasTurban: true, hasGlasses: true, skin: '#E5B48C' }, 0.85), sz + 1.88, 1.08), sz, 0.24, 'elder'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_woman', { bSkirt: '#16859C', bTop: '#0E5C6E', bVeil: '#FFE084', bTrim: '#FCE39C' }, { prop: 'umbrella', hairStyle: 'braid', facing: 1, skin: '#F5C9A6' }, 0.84), sz + 1.12, -1.42), sz, 0.26, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_man', { gRobe: '#FAF1DE', gStole: '#6E1832', gTurban: '#C82236' }, { prop: 'garland', outfit: 'nehru_jacket', hasTurban: false, hasBeard: true, skin: '#DFA980' }, 0.84), sz + 1.12, 1.42), sz, 0.28, 'guest'));

      // Live 3D Starburst Fireworks overhead in Vivah Sky!
      const fwColors = [0xffd85c, 0xff5a76, 0x5effc6];
      const fwGeo = new THREE.SphereGeometry(0.036, 6, 6);
      const bursts = [];
      const cx = trackX(sz);
      for (let b = 0; b < 3; b++) {
        const particles = [];
        const bGroup = new THREE.Group();
        const col = fwColors[b % fwColors.length];
        for (let p = 0; p < 16; p++) {
          const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0 });
          const m = new THREE.Mesh(fwGeo, mat);
          const theta = (p / 16) * Math.PI * 2;
          const phi = Math.acos(1 - 2 * ((p + 0.5) / 16));
          const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
          bGroup.add(m);
          particles.push({ mesh: m, dir });
        }
        root.add(bGroup);
        bursts.push({
          particles,
          origin: new THREE.Vector3(cx - 1.25 + b * 1.25, 2.35 + (b % 2) * 0.25, sz - 2.4),
          phase: b * 0.33,
        });
      }

      return {
        root,
        z: sz,
        items,
        bride,
        groom,
        animate: (t, dt) => {
          this.fireBoost = Math.max(0, this.fireBoost - dt * 1.3);
          const fScale = 1 + this.fireBoost * 0.9 + Math.sin(t * 11) * 0.14;
          flame1.scale.set(1, fScale, 1);
          flame2.scale.set(1, 0.85 + Math.cos(t * 13) * 0.18 + this.fireBoost * 0.6, 1);
          fireHalo.scale.setScalar(0.9 + Math.sin(t * 9) * 0.1 + this.fireBoost * 0.45);

          for (let i = 0; i < diyas.length; i++) {
            const fl = diyas[i].userData.flame;
            if (fl) fl.scale.y = 0.9 + Math.sin(t * 8.5 + i) * 0.18;
          }

          for (let b = 0; b < bursts.length; b++) {
            const burst = bursts[b];
            const cycle = (t * 0.48 + burst.phase) % 1;
            const radius = easeOutCubic(cycle) * 0.78;
            const alpha = cycle < 0.15 ? cycle / 0.15 : Math.max(0, 1 - (cycle - 0.15) / 0.85);
            const drop = cycle * cycle * 0.36;
            for (let p = 0; p < burst.particles.length; p++) {
              const pt = burst.particles[p];
              pt.mesh.position.set(
                burst.origin.x + pt.dir.x * radius,
                burst.origin.y + pt.dir.y * radius - drop,
                burst.origin.z + pt.dir.z * radius
              );
              pt.mesh.material.opacity = alpha * 0.95;
              pt.mesh.scale.setScalar(0.55 + alpha * 0.75);
            }
          }
        },
      };
    }

    // STATION 5 (z = 46.0): AASHIRWAD TERMINUS
    _buildStationAashirwad(sz) {
      const root = new THREE.Group();
      const items = [];
      const lanterns = [];

      const board = this._placeBesideTrack(this._buildStationBoard('आशीर्वाद टर्मिनस', 'AASHIRWAD TERMINUS', 'ROYAL TERMINUS', 0.84), sz - 1.65, -1.24);
      board.rotation.y = 0.22;
      root.add(this._registerProp(items, board, sz, 0.0, 'haveli'));

      const signal = this._placeBesideTrack(this._buildSemaphoreSignal(0.88), sz - 1.55, 1.24);
      root.add(this._registerProp(items, signal, sz, 0.04, 'haveli'));

      // Freestanding Gilded Couple Crest Easel Stand
      const crestStand = new THREE.Group();
      this.finaleBannerMat = new THREE.MeshStandardMaterial({
        map: createBannerTexture(this.meta.initials, this.meta.coupleLine, this.meta.photoImg),
        roughness: 0.56,
        metalness: 0.06,
      });
      for (const sx of [-0.46, 0.46]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.68, 8), this.materials.brass);
        leg.position.set(sx, 0.34, 0);
        crestStand.add(leg);
      }
      const frameBack = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.64, 0.045), this.materials.brass);
      frameBack.position.set(0, 0.6, 0.02);
      frameBack.castShadow = true;
      const bannerPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.56), this.finaleBannerMat);
      bannerPlane.position.set(0, 0.6, 0.048);
      crestStand.add(frameBack, bannerPlane);
      this._placeBesideTrack(crestStand, sz - 0.9, 1.34);
      crestStand.rotation.y = -0.26;
      root.add(this._registerProp(items, crestStand, sz, 0.08, 'banner'));

      // Spinning Brass Urli on opposite flank
      const urli = this._placeBesideTrack(this._buildBrassUrli(1.05), sz - 0.9, -1.22);
      root.add(this._registerProp(items, urli, sz, 0.12, 'urli'));

      // Bride & Groom step OUT of the Royal Coach onto Aashirwad Terminus courtyard!
      const finPal = { bSkirt: '#A81C38', bTop: '#7D1228', bVeil: '#F8D482', bTrim: '#FCE39C', gRobe: '#114231', gTrim: '#F6CF74', gStole: '#D42842', gTurban: '#E69A24' };
      const bride = this._registerProp(items, this._placeBesideTrack(this._createStandee('bride', finPal, { pose: 'welcome', facing: 1 }, 0.98), sz + 0.42, -1.04), sz, 0.16, 'bride');
      const groom = this._registerProp(items, this._placeBesideTrack(this._createStandee('groom', finPal, { pose: 'welcome', hasTurban: true }, 1.0), sz + 0.42, 1.04), sz, 0.18, 'groom');
      bride.userData.isBoardingCouple = true;
      bride.userData.coupleSide = -1;
      groom.userData.isBoardingCouple = true;
      groom.userData.coupleSide = 1;
      root.add(bride, groom);

      // 5 Distinct Aashirwad Guests (besides Bride, Groom & Twin Royal Elephants) framed cleanly inside portrait viewport:
      // 1. Mausi with Laddoo Tray, 2. Chacha with Shagun Gift, 3. Cheering Boy Kid, 4. Photographer Friend, 5. Nanaji Blessing!
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_woman', { bSkirt: '#E04D64', bTop: '#AD2B42', bVeil: '#FFE0A4', bTrim: '#FCE39C' }, { prop: 'sweets', hasGlasses: true, facing: 1, skin: '#EEC09B' }, 0.82), sz + 1.28, -1.36), sz, 0.2, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_man', { gRobe: '#FAF0DC', gStole: '#1E3C72', gTurban: '#D93B6E' }, { prop: 'gift', outfit: 'nehru_jacket', hasTurban: true, hasBeard: true, skin: '#E2AF86' }, 0.84), sz + 1.28, 1.36), sz, 0.22, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_man', { gRobe: '#F29B24', gStole: '#C62436', gTrim: '#FFF3C4' }, { pose: 'cheer', hasTurban: false, hairStyle: 'curly', skin: '#F5C9A6' }, 0.7), sz - 0.08, -1.42), sz, 0.24, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('guest_woman', { bSkirt: '#1E8A6E', bTop: '#125E4A', bVeil: '#FCE09C', bTrim: '#FFF2C2' }, { prop: 'camera', hairStyle: 'open', facing: -1, skin: '#E8B892' }, 0.82), sz - 0.08, 1.42), sz, 0.26, 'guest'));
      root.add(this._registerProp(items, this._placeBesideTrack(this._createStandee('elder_man', { gRobe: '#F4E4C2', gStole: '#0F4C38', gTurban: '#DF7A20' }, { pose: 'bless', hasTurban: true, hasGlasses: true, hasBeard: true, skin: '#E4B28A' }, 0.84), sz - 0.44, 1.12), sz, 0.27, 'elder'));

      const eleL = this._placeBesideTrack(this._buildRoyalElephant(1, 0.96), sz + 2.25, -1.32);
      eleL.rotation.y = 0.28;
      root.add(this._registerProp(items, eleL, sz, 0.28, 'elephant'));

      const eleR = this._placeBesideTrack(this._buildRoyalElephant(-1, 0.96), sz + 2.25, 1.32);
      eleR.rotation.y = -0.28;
      root.add(this._registerProp(items, eleR, sz, 0.3, 'elephant'));

      const cx = trackX(sz);
      for (let i = 0; i < 6; i++) {
        const sl = this._buildSkyLantern(0.78);
        const bx = cx - 1.55 + (i / 5) * 3.1;
        sl.position.set(bx, 1.2 + (i % 3) * 0.45, sz - 2.0 + (i % 2) * 1.4);
        sl.userData.baseX = bx;
        sl.userData.phase = i * 0.17;
        root.add(sl);
        lanterns.push(sl);
      }

      return {
        root,
        z: sz,
        items,
        bride,
        groom,
        animate: (t, dt) => {
          urli.rotation.y += dt * (0.35 + (urli.userData.spinBoost || 0) * 4.5);
          urli.userData.spinBoost = Math.max(0, (urli.userData.spinBoost || 0) - dt * 1.1);
          for (let i = 0; i < lanterns.length; i++) {
            const sl = lanterns[i];
            const p = (t * 0.1 + sl.userData.phase) % 1;
            sl.position.y = 1.05 + p * 2.05;
            sl.position.x = sl.userData.baseX + Math.sin(t * 0.75 + i) * 0.15;
          }
        },
      };
    }

    // ---------- Celebration Petals ----------

    _buildCelebrationPetals() {
      const petalGeo = new THREE.PlaneGeometry(0.12, 0.16);
      const colors = [0xfdc42c, 0xf58c1e, 0xd83244, 0xfdf2d4, 0xff88b4];
      this.petalGroup = new THREE.Group();
      for (let i = 0; i < 36; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, transparent: true, opacity: 0 });
        const mesh = new THREE.Mesh(petalGeo, mat);
        this.petalGroup.add(mesh);
        this.petals.push({ mesh, vel: new THREE.Vector3(), spin: new THREE.Vector3(), life: 0, maxLife: 1 });
      }
      this.worldRoot.add(this.petalGroup);
    }

    _burstPetals(originX, originY, originZ, power = 1.0) {
      for (const p of this.petals) {
        p.mesh.position.set(originX + (Math.random() - 0.5) * 0.9, originY + Math.random() * 0.4, originZ + (Math.random() - 0.5) * 0.6);
        p.vel.set((Math.random() - 0.5) * 2.4 * power, (1.2 + Math.random() * 1.6) * power, (Math.random() - 0.5) * 1.4 * power);
        p.spin.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        p.life = 1.0;
        p.maxLife = 1.2 + Math.random() * 0.6;
        p.mesh.material.opacity = 1;
      }
    }

    // ---------- Public Scroll & Interaction API ----------

    setScrollProgress(p) {
      this.targetProgress = THREE.MathUtils.clamp(Number(p) || 0, 0, 1);
    }

    getScrollProgress() {
      return this.camProgress;
    }

    ringBell() {
      this.bellVelocity = 9.2;
      this.trainSteamBoost = 1.25;
      this.trainBounceEnergy = 0.85;
      this._burstPetals(trackX(0), 1.1, 0.2, 1.05);
      if (this.callbacks.onBellRing) this.callbacks.onBellRing();
    }

    handleTap(clientX, clientY) {
      if (this.disposed || !this.renderer) return false;
      const rect = this.renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      this.mouseNdc.set(nx, ny);
      this.raycaster.setFromCamera(this.mouseNdc, this.camera);

      // 1. Check Station Bell first
      if (this.clickables.length) {
        const bellHits = this.raycaster.intersectObjects(this.clickables, false);
        if (bellHits.length > 0) {
          this.ringBell();
          return true;
        }
      }

      // 2. Check Train + Active Visible Props
      const hits = this.raycaster.intersectObjects(this.allPopItems, true);
      if (!hits.length) return false;
      for (let i = 0; i < hits.length; i++) {
        if (!this._isChainVisible(hits[i].object)) continue;
        let cur = hits[i].object;
        while (cur) {
          if (cur.userData && cur.userData.popOwner) {
            this._triggerPropTouchEffect(cur.userData.popOwner, hits[i].point);
            return true;
          }
          cur = cur.parent;
        }
      }
      return false;
    }

    _isChainVisible(obj) {
      let cur = obj;
      while (cur) {
        if (cur.visible === false) return false;
        cur = cur.parent;
      }
      return true;
    }

    handleHover(clientX, clientY) {
      if (this.disposed || !this.renderer) return false;
      const rect = this.renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      this.mouseNdc.set(nx, ny);
      this.raycaster.setFromCamera(this.mouseNdc, this.camera);
      if (this.clickables.length && this.raycaster.intersectObjects(this.clickables, false).length > 0) return true;
      const hits = this.raycaster.intersectObjects(this.allPopItems, true);
      for (let i = 0; i < hits.length; i++) {
        if (this._isChainVisible(hits[i].object)) return true;
      }
      return false;
    }

    _triggerPropTouchEffect(propObj, hitWorldPoint) {
      if (!propObj) return;
      const touchType = propObj.userData.touchType || 'prop';

      if (touchType === 'bell') {
        this.ringBell();
        return;
      }

      if (touchType === 'train') {
        this.trainSteamBoost = 1.35;
        this.trainBounceEnergy = 1.0;
        const p = this.locoGroup.position;
        this._burstPetals(p.x, 1.0, p.z, 0.95);
        if (this.callbacks.onTrainWhistle) this.callbacks.onTrainWhistle(this.currentPlate);
        return;
      }

      propObj.userData.touchEnergy = 1.0;
      propObj.userData.touchPhase = 0;
      propObj.userData.touchDecay = touchType === 'bride' || touchType === 'elephant' ? 1.0 : 1.25;
      if (!this.activeTouchProps.includes(propObj)) this.activeTouchProps.push(propObj);

      if (touchType === 'mandap') {
        this.fireBoost = 1.25;
        this._burstPetals(propObj.position.x, 1.1, propObj.position.z, 0.95);
        if (this.callbacks.onFireworkTap) this.callbacks.onFireworkTap();
      } else if (touchType === 'urli') {
        propObj.userData.spinBoost = 1.0;
      }

      if (this.callbacks.onPropTouch) {
        const pos = hitWorldPoint ? _tmpLocalPos.copy(hitWorldPoint) : propObj.position;
        this.callbacks.onPropTouch({ plate: this.currentPlate, touchType, x: pos.x, y: pos.y });
      }
    }

    updateCustomization(meta = {}) {
      let needsBannerTex = false;
      if (meta.city && meta.city !== this.meta.city) this.meta.city = meta.city;
      if (meta.initials && meta.initials !== this.meta.initials) {
        this.meta.initials = meta.initials;
        needsBannerTex = true;
      }
      if (meta.coupleLine && meta.coupleLine !== this.meta.coupleLine) {
        this.meta.coupleLine = meta.coupleLine;
        needsBannerTex = true;
      }
      if (meta.couplePhotoUrl !== undefined && meta.couplePhotoUrl !== this._lastPhotoUrl) {
        this._lastPhotoUrl = meta.couplePhotoUrl;
        if (meta.couplePhotoUrl) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => { this.meta.photoImg = img; this._refreshFinaleBanner(); };
          img.onerror = () => { this.meta.photoImg = null; this._refreshFinaleBanner(); };
          img.src = meta.couplePhotoUrl;
        } else {
          this.meta.photoImg = null;
          needsBannerTex = true;
        }
      }
      if (needsBannerTex) this._refreshFinaleBanner();
    }

    _refreshFinaleBanner() {
      if (!this.finaleBannerMat) return;
      if (this.finaleBannerMat.map) this.finaleBannerMat.map.dispose();
      this.finaleBannerMat.map = createBannerTexture(this.meta.initials, this.meta.coupleLine, this.meta.photoImg);
      this.finaleBannerMat.needsUpdate = true;
    }

    // ---------- Continuous Lighting Blend & Scroll-Proximity Pop-Up ----------

    _applyBlendedMood(progress) {
      const f = THREE.MathUtils.clamp(progress * (STATION_COUNT - 1), 0, STATION_COUNT - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(STATION_COUNT - 1, i0 + 1);
      const t = easeInOutCubic(f - i0);
      const m0 = STATION_MOODS[i0];
      const m1 = STATION_MOODS[i1];

      this.keyLight.color.setHex(m0.keyColor).lerp(_tmpColor.setHex(m1.keyColor), t);
      this.keyLight.intensity = THREE.MathUtils.lerp(m0.keyInt, m1.keyInt, t);
      this.hemiLight.intensity = THREE.MathUtils.lerp(m0.hemiInt, m1.hemiInt, t);
      this.accentLight.color.setHex(m0.accentColor).lerp(_tmpColor2.setHex(m1.accentColor), t);
      this.accentLight.intensity = THREE.MathUtils.lerp(m0.accentInt, m1.accentInt, t);
      this.secondaryLight.color.setHex(m0.secColor).lerp(_tmpColor.setHex(m1.secColor), t);
      this.secondaryLight.intensity = THREE.MathUtils.lerp(m0.secInt, m1.secInt, t);

      const nightMix = THREE.MathUtils.lerp(m0.night, m1.night, t);
      if (this.headlampBeamMat) {
        this.headlampBeamMat.opacity = 0.04 + nightMix * 0.16;
      }
      if (this.headlampHalo) {
        this.headlampHalo.material.opacity = 0.34 + nightMix * 0.34;
      }
    }

    _updateStationVisibilityAndPop(camZ, elapsed, dt) {
      for (let s = 0; s < this.stations.length; s++) {
        const st = this.stations[s];
        const dist = Math.abs(camZ - st.z);
        const visible = dist < STATION_STEP * 1.45;
        st.root.visible = visible;
        if (!visible) continue;

        // Smooth scroll-proximity pop-up for Swarna Parinay feel as train rolls into each station
        const rawProx = THREE.MathUtils.clamp(1 - Math.max(0, dist - 3.6) / 6.2, 0, 1);
        const popBase = s === 0 ? Math.min(rawProx, this.introProgress) : rawProx;

        for (let i = 0; i < st.items.length; i++) {
          const obj = st.items[i];
          if (obj.userData.isBoardingCouple) continue;
          if ((obj.userData.touchEnergy || 0) > 0.005) continue;
          const delay = obj.userData.popDelay || 0;
          const localT = THREE.MathUtils.clamp((popBase - delay * 0.35) / Math.max(0.3, 1 - delay * 0.35), 0, 1);
          const sprung = localT > 0 ? Math.max(0.001, easeOutBack(localT)) : 0.001;
          obj.scale.set(
            obj.userData.baseScaleX,
            obj.userData.baseScaleY * Math.min(1.08, sprung),
            obj.userData.baseScaleZ
          );
        }

        if (st.animate) st.animate(elapsed, dt);
      }
    }

    // ---------- Scroll-Driven Bride & Groom Boarding & Alighting Across All 5 Events ----------
    // Event 1: Stand welcoming -> board train together as scroll begins
    // Events 2, 3, 4: Step OUT of coach together on arrival -> celebrate -> walk back IN together on departure
    // Event 5: Step OUT of coach together onto grand Aashirwad Terminus courtyard!
    _updateCoupleBoardingAndAlighting(camProgress, dt, elapsed) {
      if (!this.coachGroup || !this.stations.length) return;
      const s = THREE.MathUtils.clamp(camProgress * (STATION_COUNT - 1), 0, STATION_COUNT - 1);
      const smooth01 = (a, b, x) => easeInOutCubic(THREE.MathUtils.clamp((x - a) / (b - a), 0, 1));

      const coachX = this.coachGroup.position.x;
      const coachY = this.coachGroup.position.y;
      const coachZ = this.coachGroup.position.z;
      const coachYaw = this.coachGroup.rotation.y;
      const cosYaw = Math.cos(coachYaw);
      const sinYaw = Math.sin(coachYaw);

      let maxOutsidePresence = 0;
      let maxDoorActivity = 0;

      for (let i = 0; i < this.stations.length; i++) {
        const st = this.stations[i];
        const couple = [st.bride, st.groom];
        if (!st.bride || !st.groom) continue;

        const localS = s - i;
        let visible = false;
        let walkT = 1; // 0 = standing on platform, 1 = inside royal coach

        if (i === 0) {
          // Event 1 (Swagat): Start welcoming on platform -> board train together (0.04..0.26)
          if (localS <= 0.04) {
            visible = true;
            walkT = 0;
          } else if (localS < 0.26) {
            visible = true;
            walkT = smooth01(0.04, 0.26, localS);
          } else {
            visible = false;
            walkT = 1;
          }
        } else if (i < STATION_COUNT - 1) {
          // Events 2, 3, 4 (Haldi, Sangeet, Vivah): Alight on entry -> celebrate -> re-board on exit
          if (localS <= -0.32) {
            visible = false;
            walkT = 1;
          } else if (localS < -0.06) {
            visible = true;
            walkT = 1 - smooth01(-0.32, -0.06, localS);
          } else if (localS <= 0.08) {
            visible = true;
            walkT = 0;
          } else if (localS < 0.28) {
            visible = true;
            walkT = smooth01(0.08, 0.28, localS);
          } else {
            visible = false;
            walkT = 1;
          }
        } else {
          // Event 5 (Aashirwad Terminus): Step OUT of train together & stay for blessings!
          if (localS <= -0.32) {
            visible = false;
            walkT = 1;
          } else if (localS < -0.06) {
            visible = true;
            walkT = 1 - smooth01(-0.32, -0.06, localS);
          } else {
            visible = true;
            walkT = 0;
          }
        }

        if (visible) {
          const outsideAmt = 1 - smooth01(0.7, 1.0, walkT);
          if (outsideAmt > maxOutsidePresence) maxOutsidePresence = outsideAmt;
          if (walkT > 0.01 && walkT < 0.99) {
            const dAct = Math.min(1, Math.sin(walkT * Math.PI) * 1.45);
            if (dAct > maxDoorActivity) maxDoorActivity = dAct;
          }
        }

        for (let c = 0; c < couple.length; c++) {
          const obj = couple[c];
          const ud = obj.userData;
          const side = ud.coupleSide || (c === 0 ? -1 : 1);
          obj.visible = visible;
          if (!visible) {
            ud.touchEnergy = 0;
            continue;
          }

          if (walkT <= 0.002) {
            // Standing proudly at the event platform
            if ((ud.touchEnergy || 0) <= 0.005) {
              const introScale = i === 0 ? Math.max(0.001, easeOutBack(this.introProgress)) : 1;
              obj.position.set(ud.basePosX, ud.basePosY, ud.basePosZ);
              obj.rotation.set(
                ud.baseRotX,
                ud.baseRotY,
                ud.baseRotZ + Math.sin(elapsed * 2.2 + side) * 0.022
              );
              obj.scale.set(
                ud.baseScaleX,
                ud.baseScaleY * Math.min(1.06, introScale),
                ud.baseScaleZ
              );
            }
          } else {
            // Walking together smoothly into or out of the live Royal Saloon Coach doors!
            ud.touchEnergy = 0;
            const doorSideOffset = side * 0.23;
            const doorX = coachX + cosYaw * doorSideOffset;
            const doorZ = coachZ - sinYaw * doorSideOffset;
            const doorY = coachY + 0.19;

            const px = THREE.MathUtils.lerp(ud.basePosX, doorX, walkT);
            const pz = THREE.MathUtils.lerp(ud.basePosZ, doorZ, walkT);
            const env = Math.sin(walkT * Math.PI);
            const stepWave = Math.sin(walkT * Math.PI * 5);
            const footBounce = Math.abs(stepWave) * 0.13 * env;
            const py = THREE.MathUtils.lerp(ud.basePosY, doorY, smooth01(0.45, 0.96, walkT)) + footBounce;

            const waddle = stepWave * 0.095 * env;
            const turnTowardCoach = -side * 0.36 * env;
            const doorScale = 1 - smooth01(0.74, 1.0, walkT) * 0.95;

            obj.position.set(px, py, pz);
            obj.rotation.set(0, ud.baseRotY + turnTowardCoach, waddle);
            obj.scale.set(
              ud.baseScaleX * doorScale,
              ud.baseScaleY * doorScale,
              ud.baseScaleZ * doorScale
            );
          }
        }
      }

      // Smoothly transition couple visibility inside the glowing Royal Saloon Coach windows!
      const targetInTrain = 1 - maxOutsidePresence;
      this.coupleInTrainSmooth += (targetInTrain - this.coupleInTrainSmooth) * (1 - Math.exp(-14 * Math.max(dt, 0.001)));

      // Trigger celebratory marigold petal shimmer when couple completes boarding or alighting
      const isInTrainNow = targetInTrain > 0.5;
      if (this.introDone && isInTrainNow !== this.wasCoupleInTrain) {
        this.wasCoupleInTrain = isInTrainNow;
        this._burstPetals(coachX, 0.82, coachZ, 0.65);
      } else if (!this.introDone) {
        this.wasCoupleInTrain = isInTrainNow;
      }

      // Animate Royal Coach sliding double doors & warm golden doorway aura
      const doorSlide = maxDoorActivity * 0.088;
      for (let i = 0; i < this.coachDoorPanels.length; i++) {
        this.coachDoorPanels[i].left.position.x = -0.056 - doorSlide;
        this.coachDoorPanels[i].right.position.x = 0.056 + doorSlide;
      }
      for (let i = 0; i < this.coachDoorGlows.length; i++) {
        this.coachDoorGlows[i].material.opacity = maxDoorActivity * 0.72;
        this.coachDoorGlows[i].scale.setScalar(0.55 + maxDoorActivity * 0.38);
      }

      // Show Bride & Groom smiling warmly inside the coach windows & riding in the Royal Saloon balcony!
      for (let i = 0; i < this.coachWindowCoupleMats.length; i++) {
        this.coachWindowCoupleMats[i].opacity = this.coupleInTrainSmooth;
      }
      if (this.coachRidingCouple) {
        const showRider = this.coupleInTrainSmooth > 0.02;
        this.coachRidingCouple.visible = showRider;
        if (showRider) {
          const pop = easeOutBack(Math.min(1, this.coupleInTrainSmooth));
          const rideBob = Math.abs(Math.sin(elapsed * 4.4)) * 0.024 * (0.35 + this.moveAmp * 0.65);
          const rideSway = Math.sin(elapsed * 2.8) * 0.045;
          this.coachRidingCouple.position.y = THREE.MathUtils.lerp(0.54, 0.72, this.coupleInTrainSmooth) + rideBob;
          this.coachRidingCouple.scale.setScalar(Math.max(0.01, Math.min(1.04, pop)));
          this.coachRidingCouple.rotation.z = rideSway;
        }
      }
    }

    // ---------- Resize & Animation Loop ----------

    _bindResize() {
      this._onResize = () => {
        if (this.disposed) return;
        const w = Math.max(120, this.container.clientWidth || window.innerWidth || 360);
        const h = Math.max(120, this.container.clientHeight || window.innerHeight || 640);
        this._updateCameraForAspect(w, h);
        this.renderer.setSize(w, h, false);
      };
      if (typeof ResizeObserver === 'function') {
        this._resizeObserver = new ResizeObserver(() => this._onResize());
        this._resizeObserver.observe(this.container);
      }
      this._layoutSync1 = window.setTimeout(() => this._onResize(), 120);
      this._layoutSync2 = window.setTimeout(() => this._onResize(), 420);
      window.addEventListener('resize', this._onResize, { passive: true });
    }

    _afterSoftwareDraw(cb) {
      const gl = this.renderer.getContext();
      if (!gl || typeof gl.fenceSync !== 'function') {
        this.frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 16);
    }

    _startLoop() {
      const tick = () => {
        if (this.disposed) return;
        const dt = Math.min(this.clock.getDelta(), 0.05);
        const elapsed = this.clock.elapsedTime;
        this._updateAnimation(dt, elapsed);
        this.renderer.render(this.scene, this.camera);
        if (this.isSoftwareGl) this._afterSoftwareDraw(tick);
        else this.frameId = window.requestAnimationFrame(tick);
      };
      tick();
    }

    _updateAnimation(dt, elapsed) {
      if (!this.introDone) {
        this.introProgress = Math.min(1, this.introProgress + dt * 1.45);
        if (this.introProgress >= 1) {
          this.introDone = true;
          this._burstPetals(trackX(0), 1.25, 0.2, 0.72);
        }
      }

      // Smoothly damp camera & train progress toward native scroll position
      const damp = 1 - Math.exp(-12.5 * dt);
      this.camProgress += (this.targetProgress - this.camProgress) * damp;
      if (Math.abs(this.targetProgress - this.camProgress) < 0.00008) {
        this.camProgress = this.targetProgress;
      }

      const camZ = this.camProgress * TOTAL_JOURNEY_Z;
      this._updateCamera(camZ);
      this._positionTrainAt(camZ, dt, elapsed);
      this._applyBlendedMood(this.camProgress);
      this._updateStationVisibilityAndPop(camZ, elapsed, dt);
      this._updateCoupleBoardingAndAlighting(this.camProgress, dt, elapsed);

      // Sync real photo strip & real-time train motion soundscape pixel-for-pixel!
      if (this.callbacks.onFrameProgress) {
        this.callbacks.onFrameProgress(this.camProgress, this.moveAmp, dt);
      }

      // Detect active station index (0..4) for top HUD & gentle arrival whistle
      const nextPlate = THREE.MathUtils.clamp(Math.round(this.camProgress * (STATION_COUNT - 1)), 0, STATION_COUNT - 1);
      if (nextPlate !== this.currentPlate) {
        this.currentPlate = nextPlate;
        if (this.callbacks.onPlateChange) this.callbacks.onPlateChange(this.currentPlate);
      }

      // Brass Station Bell spring pendulum
      if (this.bellPivot) {
        const idleBreath = Math.sin(elapsed * 2.0) * 0.05;
        const springAcc = -48 * this.bellAngle - 3.8 * this.bellVelocity;
        this.bellVelocity += springAcc * dt;
        this.bellAngle += this.bellVelocity * dt;
        this.bellPivot.rotation.z = this.bellAngle + idleBreath;
      }

      // Interactive prop tap kinematics
      if (this.activeTouchProps.length > 0) {
        for (let i = this.activeTouchProps.length - 1; i >= 0; i--) {
          const obj = this.activeTouchProps[i];
          const ud = obj.userData;
          const type = ud.touchType || 'prop';
          ud.touchPhase += dt * 14.0;
          ud.touchEnergy = Math.max(0, ud.touchEnergy - dt * (ud.touchDecay || 1.25));
          const e = ud.touchEnergy;
          const prog = 1 - e;
          const bx = ud.baseScaleX || 1, by = ud.baseScaleY || 1, bz = ud.baseScaleZ || 1;
          const baseY = ud.basePosY || 0;
          const rx = ud.baseRotX || 0, ry = ud.baseRotY || 0, rz = ud.baseRotZ || 0;

          if (e <= 0.005) {
            if (type !== 'urli') { obj.position.y = baseY; obj.rotation.y = ry; }
            obj.scale.set(bx, by, bz);
            obj.rotation.x = rx;
            obj.rotation.z = rz;
            this.activeTouchProps.splice(i, 1);
            continue;
          }

          const archBell = Math.sin(prog * Math.PI);
          if (type === 'bride') {
            obj.position.y = baseY + archBell * 0.24;
            obj.rotation.y = ry + easeInOutCubic(prog) * Math.PI * 2;
            obj.rotation.z = rz + Math.sin(prog * Math.PI * 2) * 0.11 * e;
            obj.scale.set(bx * (1 + archBell * 0.07), by * (1 + archBell * 0.09), bz * (1 + archBell * 0.07));
          } else if (type === 'groom' || type === 'elder' || type === 'pandit') {
            obj.position.y = baseY + archBell * 0.12;
            obj.rotation.x = rx + archBell * 0.26;
            obj.scale.set(bx * (1 + archBell * 0.07), by * (1 + archBell * 0.07), bz * (1 + archBell * 0.07));
          } else if (type === 'elephant') {
            obj.position.y = baseY + archBell * 0.18;
            obj.rotation.z = rz + Math.sin(ud.touchPhase * 0.7) * 0.14 * e;
            obj.scale.set(bx * (1 + archBell * 0.08), by * (1 + archBell * 0.08), bz * (1 + archBell * 0.08));
          } else {
            obj.position.y = baseY + archBell * 0.14;
            obj.rotation.z = rz + Math.sin(ud.touchPhase) * 0.08 * e;
            obj.scale.set(bx * (1 + archBell * 0.07), by * (1 + archBell * 0.09), bz * (1 + archBell * 0.07));
          }
        }
      }

      // Falling celebratory marigold petals
      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i];
        if (p.life <= 0) continue;
        p.life -= dt / p.maxLife;
        if (p.life <= 0) {
          p.mesh.material.opacity = 0;
          continue;
        }
        p.vel.y -= 2.4 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += p.spin.x * dt;
        p.mesh.rotation.y += p.spin.y * dt;
        p.mesh.rotation.z += p.spin.z * dt;
        p.mesh.material.opacity = Math.min(1, p.life * 1.4);
      }
    }

    dispose() {
      this.disposed = true;
      window.cancelAnimationFrame(this.frameId);
      window.clearTimeout(this.frameId);
      window.clearTimeout(this._layoutSync1);
      window.clearTimeout(this._layoutSync2);
      if (this._resizeObserver) this._resizeObserver.disconnect();
      window.removeEventListener('resize', this._onResize);
      if (this.envRT) this.envRT.dispose();
      if (this.renderer) this.renderer.dispose();
    }
  }

  window.ShahiExpress3DEngine = ShahiExpress3DEngine;
})();
