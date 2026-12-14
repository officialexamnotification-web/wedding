(function () {
  const THREE = window.__UTSAV_THREE__;
  const RoomEnvironment = THREE && THREE.RoomEnvironment;

  const HALF_W = 2.52;
  const HALF_D = 2.34;
  const FULL_W = HALF_W * 2;
  const FULL_D = HALF_D * 2;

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

  // Exact height of the arched page bed at a given local z so nothing ever sinks or Z-fights
  function pageSurfaceY(z) {
    const t = THREE.MathUtils.clamp(Math.abs(z) / HALF_D, 0, 1);
    return 0.009 + Math.sin(t * Math.PI) * 0.017;
  }

  // ---------- Procedural PBR Color + Bump + Glow Textures ----------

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
      g.addColorStop(0, 'rgba(24, 14, 6, 0.46)');
      g.addColorStop(0.55, 'rgba(24, 14, 6, 0.18)');
      g.addColorStop(1, 'rgba(24, 14, 6, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }, { anisotropy: 1, srgb: false });
  }

  function createSandstoneMaps(aniso) {
    // Authentic Jaipur Pink-City Terracotta-Rose Sandstone with crisp white lime-mortar courses
    const drawBlocks = (ctx, w, h) => {
      ctx.fillStyle = '#E4A88B';
      ctx.fillRect(0, 0, w, h);
      const rows = 10;
      const rh = h / rows;
      const cw = w / 6;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= 6; c++) {
          const shade = ((r * 5 + c * 11) % 5) * 3 - 6;
          ctx.fillStyle = `rgb(${226 + shade}, ${164 + shade}, ${136 + shade})`;
          ctx.fillRect(c * cw + offset + 1.5, r * rh + 1.5, cw - 3, rh - 3);
        }
        ctx.fillStyle = 'rgba(255, 244, 232, 0.34)';
        ctx.fillRect(0, r * rh, w, 1.5);
      }
    };
    return {
      map: makeCanvasTex(512, 512, drawBlocks, { anisotropy: aniso, repeatX: 2, repeatY: 2, srgb: true }),
    };
  }

  function createMarbleMaps(aniso) {
    const drawVeins = (ctx, w, h) => {
      ctx.fillStyle = '#F9F4E8';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(182, 166, 140, 0.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        let y = (i * 64 + 18) % h;
        ctx.moveTo(0, y);
        for (let x = 32; x <= w; x += 32) {
          y += Math.sin(x * 0.025 + i * 1.7) * 8;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };
    return {
      map: makeCanvasTex(512, 512, drawVeins, { anisotropy: aniso, srgb: true }),
    };
  }

  function createWoodMaps(aniso) {
    const drawGrain = (ctx, w, h) => {
      ctx.fillStyle = '#6B341B';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 8) {
        const v = Math.sin(x * 0.09) * 8;
        ctx.fillStyle = `rgb(${108 + Math.round(v)}, ${52 + Math.round(v * 0.5)}, ${27 + Math.round(v * 0.3)})`;
        ctx.fillRect(x, 0, 8, h);
      }
      ctx.strokeStyle = 'rgba(38, 15, 6, 0.48)';
      ctx.lineWidth = 3;
      for (let p = 128; p < w; p += 128) {
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(218, 174, 88, 0.22)';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, w - 40, h - 40);
    };
    return {
      map: makeCanvasTex(512, 512, drawGrain, { anisotropy: aniso, srgb: true }),
    };
  }

  function createLeatherMaps(aniso) {
    const drawCover = (ctx, w, h) => {
      ctx.fillStyle = '#712F1A';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(42, 14, 6, 0.25)';
      ctx.lineWidth = 2;
      for (let i = 0; i < w; i += 16) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
      }
    };
    return {
      map: makeCanvasTex(256, 256, drawCover, { anisotropy: aniso, repeatX: 2, repeatY: 2, srgb: true }),
    };
  }

  function createWaterRippleBump(aniso) {
    const tex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#2275A2');
      grad.addColorStop(0.5, '#3392BE');
      grad.addColorStop(1, '#49AAD2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 36; i++) {
        const rx = (i * 113 + 30) % w;
        const ry = (i * 47 + 22) % h;
        const rw = 36 + (i % 4) * 18;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 240, 198, 0.34)' : 'rgba(210, 242, 255, 0.22)';
        ctx.fillRect(rx, ry, rw, 3);
      }
    }, { anisotropy: aniso, repeatX: 2, repeatY: 2, srgb: true });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createPaperTexture(drawFn, maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 832;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, canvas.width, canvas.height);

    ctx.save();
    ctx.globalAlpha = 0.035;
    for (let i = 0; i < 2600; i++) {
      const x = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1 * canvas.width;
      const y = (((Math.sin(i * 78.233) * 43758.5453) % 1) + 1) % 1 * canvas.height;
      ctx.fillStyle = i % 2 === 0 ? '#5c462e' : '#ffffff';
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.max(1, Math.min(8, maxAnisotropy || 4));
    tex.needsUpdate = true;
    return tex;
  }

  function drawBakedAO(ctx, cx, cy, rx, ry, alpha = 0.24) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.14, 0, 0, rx);
    g.addColorStop(0, `rgba(42, 26, 12, ${alpha})`);
    g.addColorStop(0.68, `rgba(42, 26, 12, ${alpha * 0.45})`);
    g.addColorStop(1, 'rgba(42, 26, 12, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPageMarginFrame(ctx, w, h, isTop, innerFill) {
    ctx.fillStyle = '#F6EEDB';
    ctx.fillRect(0, 0, w, h);
    const mx = 34;
    const myTop = isTop ? 30 : 0;
    const myBottom = isTop ? 0 : 76;
    if (innerFill) {
      ctx.fillStyle = innerFill;
      ctx.fillRect(mx, myTop, w - mx * 2, h - myTop - myBottom);
    }
  }

  function drawCornerTypography(ctx, w, h, leftText, plateNum, color = 'rgba(116, 60, 44, 0.88)') {
    const romans = ['I', 'II', 'III', 'IV', 'V'];
    ctx.save();
    ctx.font = '600 22px "Cinzel", Georgia, serif';
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(String(leftText || '').toUpperCase().slice(0, 42), 36, h - 36, Math.max(200, w - 250));
    ctx.textAlign = 'right';
    ctx.fillText(`FOLIO ${romans[(plateNum - 1) % 5] || plateNum}`, w - 36, h - 36);
    ctx.restore();
  }

  function drawPaperBorder(ctx, w, h, color = 'rgba(180, 140, 74, 0.52)', isTop = false) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    const mx = 34;
    ctx.beginPath();
    if (isTop) {
      ctx.moveTo(mx, h);
      ctx.lineTo(mx, 30);
      ctx.lineTo(w - mx, 30);
      ctx.lineTo(w - mx, h);
    } else {
      ctx.moveTo(mx, 0);
      ctx.lineTo(mx, h - 76);
      ctx.lineTo(w - mx, h - 76);
      ctx.lineTo(w - mx, 0);
    }
    ctx.stroke();
    ctx.restore();
  }

  // ---------- Patrika-Katha-Style Paper-Craft Character Cutouts (Bride, Groom, Family, Guests, Musicians & Pandit) ----------

  function createStandeeTexture(role, palette, opts = {}) {
    const {
      isSeated = false,
      hasVarmala = false,
      hasTurban = undefined,
      isHaldi = false,
      pose = 'welcome', // 'welcome' | 'haldi' | 'dance' | 'cheer' | 'namaste' | 'bless'
      prop = '',        // 'aarti' | 'haldi' | 'flower' | 'bless' | 'dholak' | 'shehnai' | 'pothi'
      facing = 1,       // 1 or -1 subtle orientation bias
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
      // Small clay diya & bright flame
      ctx.fillStyle = '#B84A24';
      ctx.beginPath();
      ctx.arc(tx, ty - 2, 10, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#FFE052';
      ctx.beginPath();
      ctx.ellipse(tx, ty - 14, 5.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      // Marigold petals on plate
      ctx.fillStyle = '#E8364A';
      ctx.beginPath();
      ctx.arc(tx - 16, ty - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F59B1A';
      ctx.beginPath();
      ctx.arc(tx + 16, ty - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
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
      } = optsFace;
      ctx.fillStyle = skinColor;
      ctx.beginPath();
      ctx.arc(cx, fy, 42, 0, Math.PI * 2);
      ctx.fill();

      // Rosy warm cheeks
      ctx.fillStyle = 'rgba(224, 102, 110, 0.25)';
      ctx.beginPath();
      ctx.ellipse(cx - 24, fy + 10, 8.5, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 24, fy + 10, 8.5, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp Patrika-Katha dark eyes with bright catchlight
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
      // Warm cheerful smile
      ctx.strokeStyle = '#8E3838';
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
        const skirtCol = palette.bSkirt || palette.brideMain || '#C4314B';
        const topCol = palette.bTop || palette.brideDark || '#961E34';
        const veilCol = palette.bVeil || palette.brideAccent || '#F38CA2';
        const trimCol = palette.bTrim || palette.gold || '#F3CF74';
        const shoeCol = palette.bShoe || '#751527';

        const footY = isSeated ? baseY - 26 : baseY - 20;
        const skirtTopY = isSeated ? 305 : 284;
        const skirtBotY = isSeated ? baseY - 38 : baseY - 46;
        const torsoY = isSeated ? 228 : 204;
        const headY = isSeated ? 168 : 146;

        // Visible embroidered Jutti feet when standing, or folded seated Haldi mat!
        if (!isSeated) {
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.ellipse(cx + side * 38, footY, 24, 15, side * 0.12, 0, Math.PI * 2);
            if (isOutline) {
              ctx.stroke(); ctx.fill();
            } else {
              ctx.fillStyle = shoeCol;
              ctx.strokeStyle = trimCol;
              ctx.lineWidth = 4;
              ctx.fill(); ctx.stroke();
            }
          }
        } else {
          drawSeatedCushion('#F5D782', '#C98A18', isOutline);
        }

        // Patrika-Katha fluttering side Dupatta / Saree Pallu
        ctx.beginPath();
        ctx.moveTo(cx - 38, torsoY + 6);
        ctx.quadraticCurveTo(cx - 142, torsoY + 64, cx - 122, skirtBotY - 12);
        ctx.quadraticCurveTo(cx - 72, skirtBotY - 26, cx - 44, torsoY + 86);
        ctx.closePath();
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          ctx.fillStyle = veilCol;
          ctx.strokeStyle = trimCol;
          ctx.lineWidth = 4.5;
          ctx.fill(); ctx.stroke();
        }

        // Flared Patrika-Katha Lehenga / Saree Drape
        ctx.beginPath();
        ctx.moveTo(cx - 48, skirtTopY);
        ctx.lineTo(cx + 48, skirtTopY);
        ctx.lineTo(cx + (isSeated ? 116 : 112), skirtBotY);
        ctx.quadraticCurveTo(cx, skirtBotY + 34, cx - (isSeated ? 116 : 112), skirtBotY);
        ctx.closePath();
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          ctx.fillStyle = skirtCol;
          ctx.strokeStyle = trimCol;
          ctx.lineWidth = 5;
          ctx.fill(); ctx.stroke();

          // Soft lehenga/saree pleats
          for (let p = -2; p <= 2; p++) {
            ctx.strokeStyle = p % 2 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,244,210,0.22)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx + p * 16, skirtTopY + 12);
            ctx.lineTo(cx + p * 34, skirtBotY - 10);
            ctx.stroke();
          }
          // Signature Patrika-Katha curved gold gota hem border
          ctx.strokeStyle = trimCol;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(cx - (isSeated ? 104 : 98), skirtBotY - 18);
          ctx.quadraticCurveTo(cx, skirtBotY + 10, cx + (isSeated ? 104 : 98), skirtBotY - 18);
          ctx.stroke();
        }

        // Choli / Saree Blouse + Signature Diagonal Dupatta
        drawRoundRect(ctx, cx - 48, torsoY, 96, 82, 22);
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          ctx.fillStyle = topCol;
          ctx.fill();
          ctx.strokeStyle = veilCol;
          ctx.lineWidth = 18;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx - 38, torsoY + 14);
          ctx.lineTo(cx + 44, torsoY + 78);
          ctx.stroke();
          ctx.strokeStyle = trimCol;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(cx - 42, torsoY + 8);
          ctx.lineTo(cx + 46, torsoY + 72);
          ctx.stroke();
        }

        // Expressive Arms according to Event Pose!
        const armY = torsoY + 26;
        ctx.lineCap = 'round';
        if (pose === 'dance' || pose === 'cheer') {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.quadraticCurveTo(cx - 98, armY - 12, cx - 106, armY - 62);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 98, armY - 12, cx + 106, armY - 62);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E7B48E';
            ctx.lineWidth = 18;
            ctx.stroke();
            // Gold bangles
            ctx.strokeStyle = trimCol;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(cx - 100, armY - 40); ctx.lineTo(cx - 103, armY - 50);
            ctx.moveTo(cx + 100, armY - 40); ctx.lineTo(cx + 103, armY - 50);
            ctx.stroke();
          }
        } else if (prop === 'aarti' || prop === 'haldi' || prop === 'flower') {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.quadraticCurveTo(cx - 56, armY + 42, cx - 16, armY + 52);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 56, armY + 42, cx + 16, armY + 52);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E7B48E';
            ctx.lineWidth = 18;
            ctx.stroke();
            if (prop === 'aarti') drawAartiThali(cx, armY + 54);
            else drawHaldiBowl(cx, armY + 54);
          }
        } else if (prop === 'bless' || pose === 'namaste') {
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.quadraticCurveTo(cx - 50, armY + 38, cx - 8, armY + 40);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 50, armY + 38, cx + 8, armY + 40);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E7B48E';
            ctx.lineWidth = 18;
            ctx.stroke();
          }
        } else {
          // Graceful Patrika-Katha hand-holding pose (right arm reaches gently toward Groom!)
          ctx.beginPath();
          ctx.moveTo(cx - 46, armY);
          ctx.lineTo(cx - 82, armY + 56);
          ctx.moveTo(cx + 46, armY);
          ctx.quadraticCurveTo(cx + 88, armY + 18, cx + 114, armY + 26);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E7B48E';
            ctx.lineWidth = 18;
            ctx.stroke();
            ctx.strokeStyle = trimCol;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(cx - 72, armY + 42); ctx.lineTo(cx - 76, armY + 48);
            ctx.moveTo(cx + 94, armY + 22); ctx.lineTo(cx + 102, armY + 25);
            ctx.stroke();
            if (isBride) {
              // Subtle golden held-hands sparkle (Patrika Katha signature detail!)
              ctx.fillStyle = '#F6D57C';
              ctx.beginPath();
              ctx.arc(cx + 118, armY + 26, 8, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Head, Iconic Patrika-Katha Side Bun (Juda) + White Jasmine Gajra!
        const hairCol = isElder ? '#4E4644' : '#2B1B15';
        ctx.beginPath();
        ctx.arc(cx, headY - 6, 51, 0, Math.PI * 2);
        ctx.arc(cx - 48 * facing, headY - 16, 21, 0, Math.PI * 2);
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          ctx.fillStyle = hairCol;
          ctx.fill();
          // White Jasmine Gajra arc around side bun (Signature Patrika Katha detail!)
          ctx.strokeStyle = '#FFF8E6';
          ctx.lineWidth = 8.5;
          ctx.beginPath();
          ctx.arc(cx - 42 * facing, headY - 16, 22, facing > 0 ? -1.3 : Math.PI - 1.0, facing > 0 ? 1.1 : Math.PI + 1.3);
          ctx.stroke();

          drawCuteFace(headY + 2, '#F2C39E', {
            hasBindi: true,
            hasTikka: isBride,
            isElder,
            gold: trimCol,
          });

          // Hair parting sweep over forehead
          ctx.fillStyle = hairCol;
          ctx.beginPath();
          ctx.arc(cx, headY - 8, 43, Math.PI * 1.06, Math.PI * 1.94);
          ctx.fill();

          // Re-draw golden Maang Tikka cleanly above hair sweep for Bride
          if (isBride) {
            ctx.strokeStyle = trimCol;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(cx, headY - 46);
            ctx.lineTo(cx, headY - 22);
            ctx.stroke();
            ctx.fillStyle = trimCol;
            ctx.beginPath();
            ctx.arc(cx, headY - 20, 7.4, 0, Math.PI * 2);
            ctx.fill();
          }
          // Gold necklace
          ctx.strokeStyle = trimCol;
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.arc(cx, torsoY + 6, 26, 0.2, Math.PI - 0.2);
          ctx.stroke();

          if (hasVarmala) drawVarmala(torsoY + 20);
        }
      } else if (role === 'pandit') {
        // Revered Hindu Pandit Ji seated cross-legged with saffron angavastram, tilak & holy pothi!
        const torsoY = 232;
        const headY = 166;
        drawSeatedCushion('#D4661E', '#F6D57C', isOutline);

        // Draped saffron dhoti & crossed legs
        ctx.beginPath();
        ctx.moveTo(cx - 52, torsoY + 68);
        ctx.lineTo(cx + 52, torsoY + 68);
        ctx.lineTo(cx + 104, baseY - 38);
        ctx.quadraticCurveTo(cx, baseY - 14, cx - 104, baseY - 38);
        ctx.closePath();
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          ctx.fillStyle = '#FDF4E1';
          ctx.strokeStyle = '#E67A1E';
          ctx.lineWidth = 6;
          ctx.fill(); ctx.stroke();
        }

        // Saffron Angavastram Kurta
        drawRoundRect(ctx, cx - 56, torsoY, 112, 102, 26);
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          ctx.fillStyle = '#E8731E';
          ctx.fill();
          ctx.strokeStyle = '#F6D57C';
          ctx.lineWidth = 5;
          ctx.stroke();
          // Sacred Janeu / Yellow Angavastram stole
          ctx.strokeStyle = '#FCD34D';
          ctx.lineWidth = 18;
          ctx.beginPath();
          ctx.moveTo(cx - 40, torsoY + 12);
          ctx.quadraticCurveTo(cx + 6, torsoY + 56, cx + 48, torsoY + 96);
          ctx.stroke();
        }

        // Arms holding sacred red-bound Holy Pothi
        ctx.beginPath();
        ctx.moveTo(cx - 52, torsoY + 32);
        ctx.quadraticCurveTo(cx - 64, torsoY + 74, cx - 18, torsoY + 82);
        ctx.moveTo(cx + 52, torsoY + 32);
        ctx.quadraticCurveTo(cx + 64, torsoY + 74, cx + 18, torsoY + 82);
        if (isOutline) {
          ctx.stroke();
        } else {
          ctx.strokeStyle = '#E7B48E';
          ctx.lineWidth = 18;
          ctx.stroke();
          drawRoundRect(ctx, cx - 34, torsoY + 66, 68, 36, 6);
          ctx.fillStyle = '#B81F2D';
          ctx.fill();
          ctx.strokeStyle = '#F6D57C';
          ctx.lineWidth = 4;
          ctx.stroke();
        }

        // Head with sacred shikha tuft & forehead tilak
        ctx.beginPath();
        ctx.arc(cx, headY, 44, 0, Math.PI * 2);
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          drawCuteFace(headY, '#EBC09B', { hasTilak: true, hasMustache: true, isElder: true });
          // Neat white-grey side hair & sacred tuft
          ctx.fillStyle = '#8A817C';
          ctx.beginPath();
          ctx.arc(cx, headY - 8, 44, Math.PI * 1.15, Math.PI * 1.85);
          ctx.fill();
        }
      } else {
        // GROOM, ELDER MAN, GUEST MAN, or FOLK MUSICIAN — Exact Patrika Katha Paper-Cutout Style!
        const isGroom = role === 'groom';
        const isElder = role === 'elder_man';
        const isMusician = role === 'musician';
        const robeCol = palette.gRobe || palette.groomMain || '#FAF2E1';
        const trimCol = palette.gTrim || palette.gold || '#C8963E';
        const stoleCol = palette.gStole || palette.groomStole || '#D9534F';
        const pantCol = palette.gPant || '#EFE3CB';
        const shoeCol = palette.gShoe || '#7A3F22';
        const turbanCol = hasTurban === false ? null : (palette.gTurban !== undefined ? palette.gTurban : (palette.safa || '#E68C2E'));

        const torsoY = isSeated ? 226 : 196;
        const robeBotY = isSeated ? baseY - 40 : 398;
        const headY = isSeated ? 166 : 140;

        // Standing Churidar Legs + Mojari Shoes OR Seated Haldi Cushion
        if (!isSeated) {
          for (const side of [-1, 1]) {
            drawRoundRect(ctx, cx + side * 28 - 18, 378, 36, 128, 14);
            if (isOutline) {
              ctx.stroke(); ctx.fill();
            } else {
              ctx.fillStyle = pantCol;
              ctx.strokeStyle = 'rgba(90,68,44,0.22)';
              ctx.lineWidth = 3;
              ctx.fill(); ctx.stroke();
            }
            ctx.beginPath();
            ctx.ellipse(cx + side * 28, baseY - 18, 25, 16, side * 0.1, 0, Math.PI * 2);
            if (isOutline) {
              ctx.stroke(); ctx.fill();
            } else {
              ctx.fillStyle = shoeCol;
              ctx.strokeStyle = trimCol;
              ctx.lineWidth = 4;
              ctx.fill(); ctx.stroke();
            }
          }
        } else {
          drawSeatedCushion('#F5D782', '#C98A18', isOutline);
          // Crossed churidar knees
          ctx.beginPath();
          ctx.ellipse(cx, baseY - 42, 92, 28, 0, 0, Math.PI * 2);
          if (isOutline) {
            ctx.stroke(); ctx.fill();
          } else {
            ctx.fillStyle = pantCol;
            ctx.strokeStyle = trimCol;
            ctx.lineWidth = 4;
            ctx.fill(); ctx.stroke();
          }
        }

        // Patrika-Katha Sherwani / Bandhgala / Kurta Silhouette
        ctx.beginPath();
        ctx.moveTo(cx - 58, torsoY);
        ctx.quadraticCurveTo(cx, torsoY - 22, cx + 58, torsoY);
        ctx.lineTo(cx + 68, robeBotY);
        ctx.quadraticCurveTo(cx, robeBotY + 22, cx - 68, robeBotY);
        ctx.closePath();
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          ctx.fillStyle = robeCol;
          ctx.strokeStyle = trimCol;
          ctx.lineWidth = 5;
          ctx.fill(); ctx.stroke();

          // Crisp center sherwani seam + buttons
          ctx.strokeStyle = trimCol;
          ctx.lineWidth = 4;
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

          // Signature Patrika-Katha Stole OR Dotted Marigold Haldi Garland!
          ctx.strokeStyle = stoleCol;
          ctx.lineWidth = 17;
          ctx.lineCap = 'round';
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

        // Expressive Arms according to Role / Pose!
        const armY = torsoY + 34;
        ctx.lineCap = 'round';
        if (pose === 'dance' || pose === 'cheer') {
          ctx.beginPath();
          ctx.moveTo(cx - 56, armY);
          ctx.quadraticCurveTo(cx - 104, armY - 14, cx - 110, armY - 68);
          ctx.moveTo(cx + 56, armY);
          ctx.quadraticCurveTo(cx + 104, armY - 14, cx + 110, armY - 68);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E6B28C';
            ctx.lineWidth = 19;
            ctx.stroke();
          }
        } else if (isMusician && prop === 'dholak') {
          ctx.beginPath();
          ctx.moveTo(cx - 56, armY);
          ctx.lineTo(cx - 48, armY + 56);
          ctx.moveTo(cx + 56, armY);
          ctx.lineTo(cx + 48, armY + 56);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E6B28C';
            ctx.lineWidth = 19;
            ctx.stroke();
            // Slung Rajasthani Dholak drum
            drawRoundRect(ctx, cx - 54, armY + 36, 108, 48, 18);
            ctx.fillStyle = '#B82630';
            ctx.fill();
            ctx.strokeStyle = '#FDF6E4';
            ctx.lineWidth = 5;
            ctx.stroke();
            ctx.fillStyle = '#FDF6E4';
            ctx.fillRect(cx - 54, armY + 40, 12, 40);
            ctx.fillRect(cx + 42, armY + 40, 12, 40);
          }
        } else if (isMusician && prop === 'shehnai') {
          ctx.beginPath();
          ctx.moveTo(cx - 54, armY);
          ctx.quadraticCurveTo(cx - 34, armY - 12, cx - 10, armY - 18);
          ctx.moveTo(cx + 54, armY);
          ctx.quadraticCurveTo(cx + 34, armY - 12, cx + 10, armY - 18);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E6B28C';
            ctx.lineWidth = 18;
            ctx.stroke();
            // Golden Rajasthani Shehnai
            ctx.strokeStyle = '#D49A28';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.moveTo(cx, headY + 18);
            ctx.lineTo(cx + 54 * facing, headY + 58);
            ctx.stroke();
            ctx.fillStyle = '#F6D57C';
            ctx.beginPath();
            ctx.ellipse(cx + 58 * facing, headY + 62, 13, 8, facing * 0.7, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (prop === 'haldi') {
          ctx.beginPath();
          ctx.moveTo(cx - 54, armY);
          ctx.quadraticCurveTo(cx - 60, armY + 46, cx - 18, armY + 56);
          ctx.moveTo(cx + 54, armY);
          ctx.quadraticCurveTo(cx + 60, armY + 46, cx + 18, armY + 56);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E6B28C';
            ctx.lineWidth = 19;
            ctx.stroke();
            drawHaldiBowl(cx, armY + 56);
          }
        } else if (pose === 'namaste' || pose === 'bless') {
          ctx.beginPath();
          ctx.moveTo(cx - 56, armY);
          ctx.quadraticCurveTo(cx - 54, armY + 40, cx - 10, armY + 40);
          ctx.moveTo(cx + 56, armY);
          ctx.quadraticCurveTo(cx + 54, armY + 40, cx + 10, armY + 40);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E6B28C';
            ctx.lineWidth = 19;
            ctx.stroke();
          }
        } else {
          // Patrika-Katha Groom hand-holding pose (left arm reaches gently toward Bride!)
          ctx.beginPath();
          ctx.moveTo(cx - 56, armY);
          ctx.quadraticCurveTo(cx - 94, armY + 18, cx - 116, armY + 26);
          ctx.moveTo(cx + 56, armY);
          ctx.lineTo(cx + 88, armY + 62);
          if (isOutline) {
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#E6B28C';
            ctx.lineWidth = 19;
            ctx.stroke();
          }
        }

        // Head & Optional Jaipur Safa (with golden Kalgi plume!)
        ctx.beginPath();
        ctx.arc(cx, headY, 44, 0, Math.PI * 2);
        if (turbanCol) {
          ctx.ellipse(cx, headY - 36, 56, 34, 0, Math.PI * 0.88, Math.PI * 2.12);
        }
        if (isOutline) {
          ctx.stroke(); ctx.fill();
        } else {
          drawCuteFace(headY, '#EFC09B', {
            hasMustache: isElder || isMusician,
            isElder,
            gold: trimCol,
          });
          if (turbanCol) {
            ctx.fillStyle = turbanCol;
            ctx.strokeStyle = '#F6D57C';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.ellipse(cx, headY - 35, 56, 33, 0, Math.PI * 0.88, Math.PI * 2.12);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Signature Patrika-Katha Golden Kalgi Plume on Groom & Elder/Musician Safas!
            if (isGroom || isMusician) {
              ctx.strokeStyle = '#FCE08B';
              ctx.lineWidth = 8.5;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(cx + 16, headY - 56);
              ctx.quadraticCurveTo(cx + 52, headY - 90, cx + 56, headY - 40);
              ctx.stroke();
              ctx.fillStyle = '#D9263C';
              ctx.beginPath();
              ctx.arc(cx + 18, headY - 50, 7, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            // Neat dark Patrika-Katha hair (Haldi & Sangeet Groom / Friends)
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
      ctx.fillStyle = '#163D2E';
      ctx.font = '600 30px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, 384, 116);

      ctx.fillStyle = '#163D2E';
      ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(namesLine, 384, 194, 240);
      ctx.fillStyle = '#8F6A32';
      ctx.font = '600 14px "Cinzel", Georgia, serif';
      ctx.fillText('WITH LOVE & BLESSINGS', 384, 232);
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

      ctx.fillStyle = '#14382A';
      ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, 146, 152);

      ctx.fillStyle = '#14382A';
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
      ctx.font = '600 16px "Cinzel", Georgia, serif';
      ctx.fillText('AWAITING YOUR PRESENCE', 376, 200);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  // ---------- Sculpted Architectural Geometry Builders ----------

  function createOnionDomeGeo(radius = 0.42, height = 0.56, segments = 18) {
    const pts = [
      new THREE.Vector2(radius * 0.84, 0),
      new THREE.Vector2(radius * 0.99, height * 0.14),
      new THREE.Vector2(radius * 1.03, height * 0.36),
      new THREE.Vector2(radius * 0.85, height * 0.62),
      new THREE.Vector2(radius * 0.46, height * 0.82),
      new THREE.Vector2(radius * 0.16, height * 0.94),
      new THREE.Vector2(0.001, height),
    ];
    return new THREE.LatheGeometry(pts, segments);
  }

  function createBrassBellGeo() {
    const pts = [
      new THREE.Vector2(0.012, 0),
      new THREE.Vector2(0.058, -0.045),
      new THREE.Vector2(0.072, -0.11),
      new THREE.Vector2(0.102, -0.19),
      new THREE.Vector2(0.15, -0.27),
      new THREE.Vector2(0.198, -0.34),
      new THREE.Vector2(0.21, -0.365),
      new THREE.Vector2(0.175, -0.37),
    ];
    return new THREE.LatheGeometry(pts, 20);
  }

  function createMughalArchWallGeo(outerW, outerH, archW, archH, depth) {
    const shape = new THREE.Shape();
    const hw = outerW / 2;
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, outerH);
    shape.lineTo(-hw, outerH);
    shape.closePath();

    const hole = new THREE.Path();
    const ahw = archW / 2;
    const springY = archH * 0.62;
    hole.moveTo(-ahw, 0);
    hole.lineTo(-ahw, springY);
    hole.bezierCurveTo(-ahw, archH * 0.86, -ahw * 0.34, archH * 0.9, 0, archH);
    hole.bezierCurveTo(ahw * 0.34, archH * 0.9, ahw, archH * 0.86, ahw, springY);
    hole.lineTo(ahw, 0);
    hole.closePath();
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -depth / 2);

    // Normalize UVs to [0..1] across the facade so sandstone masonry tiles crisply without distortion!
    const uv = geo.attributes.uv;
    if (uv) {
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, (uv.getX(i) + hw) / outerW, uv.getY(i) / outerH);
      }
      uv.needsUpdate = true;
    }
    geo.computeVertexNormals();
    return geo;
  }

  function createCatenaryGarland(p1, p2, sag, count, matA, matB, radius = 0.048) {
    const g = new THREE.Group();
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = THREE.MathUtils.lerp(p1.x, p2.x, t);
      const y = THREE.MathUtils.lerp(p1.y, p2.y, t) - Math.sin(t * Math.PI) * sag;
      const z = THREE.MathUtils.lerp(p1.z, p2.z, t);
      const bead = new THREE.Mesh(
        new THREE.DodecahedronGeometry(radius, 0),
        i % 2 === 0 ? matA : matB
      );
      bead.position.set(x, y, z);
      g.add(bead);
    }
    return g;
  }

  // Reusable scratch math objects to keep the render loop GC-free
  const _tmpColor = new THREE.Color();
  const _tmpVec3 = new THREE.Vector3();
  const _tmpLocalPos = new THREE.Vector3();

  class PopUpStorybookEngine {
    constructor(container, callbacks = {}) {
      this.container = container;
      this.callbacks = callbacks;
      this.isSoftwareGl = detectSoftwareGl();
      this.currentPlate = 0;
      this.targetPlate = 0;
      this.isFlipping = false;
      this.flipDir = 1;
      this.flipProgress = 0;
      this.flipDuration = 1.08;

      // Grand 3D origami entrance on first load so user sees immediate pop-up magic!

      this.doorOpenProgress = 0;
      this.doorTargetOpen = 0;
      this.bellAngle = 0;
      this.bellVelocity = 0;
      this.bellTriggeredAdvance = false;
      this.swingBoost = 0;
      this.fireBoost = 0;
      this.stageBoost = 0;
      this.haveliPeek = 0;

      this.pointerTargetX = 0;
      this.pointerTargetY = 0;
      this.pointerX = 0;
      this.pointerY = 0;

      // Full persistent 360° 3D orbit + wide vertical camera tilt + smooth zoom + vertical lift
      this.orbitYaw = 0;
      this.orbitTargetYaw = 0;
      this.orbitVelYaw = 0;
      this.baseElevRad = THREE.MathUtils.degToRad(19);
      this.orbitElev = this.baseElevRad;
      this.orbitTargetElev = this.baseElevRad;
      this.baseCamDist = 11.5;
      this.zoomScale = 1.0;
      this.zoomTargetScale = 1.0;

      this.baseBookY = -0.34;
      this.liftY = 0;
      this.liftTargetY = 0;
      this.maxLiftY = 0.72;
      this._lastHoverRaycast = 0;
      this._lastTapTime = 0;

      this.disposed = false;
      this.frameId = 0;
      this.petals = [];
      this.activeTouchProps = [];
      this.motes = [];
      this.bellRings = [];

      this.meta = {
        city: 'JAIPUR',
        venues: [
          'SWAGAT · JAIPUR',
          'HALDI UTSAV · KESAR AANGAN',
          'SANGEET MEHFIL · SHEESH MEHFIL',
          'SHUBH VIVAH · VEDI CHOWK',
          'AASHIRWAD · AMBER BAVDI',
        ],
        initials: 'R·A',
        coupleLine: 'raghav & ananya',
        photoImg: null,
      };

      this.materials = {};
      this.plates = [];
      this.clickables = [];
      this.raycaster = new THREE.Raycaster();
      this.mouseNdc = new THREE.Vector2();
      this.clock = new THREE.Clock();

      this._initRenderer();
      this._initScene();
      this._initLighting();
      this._initSharedMaterials();
      this._buildBookBase();
      this.plates = new Array(5);
      this._ensurePlate(0);
      this._buildTurningPage();
      this._buildCelebrationPetals();
      this._buildAmbientMotes();
      this._applyPlateState(0, 1);
      this._bindEvents();
      this._startLoop();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (this.disposed) return;
        this.container.classList.add('scene-ready');
        const warmNext = () => {
          if (this.disposed || this.plates[1]) return;
          this._ensurePlate(1);
        };
        if (window.requestIdleCallback) window.requestIdleCallback(warmNext);
        else setTimeout(warmNext, 350);
      }));
    }

    _initRenderer() {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.94;
      this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2.5));
      this.renderer.shadowMap.enabled = !this.isSoftwareGl;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.maxAnisotropy = this.renderer.capabilities ? this.renderer.capabilities.getMaxAnisotropy() : 4;

      const w = Math.max(120, this.container.clientWidth || window.innerWidth || 360);
      const h = Math.max(120, this.container.clientHeight || window.innerHeight || 640);
      this.renderer.setSize(w, h, false);
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.renderer.domElement.style.display = 'block';
      this.renderer.domElement.style.touchAction = 'none';
      this.container.appendChild(this.renderer.domElement);
    }

    _initScene() {
      this.scene = new THREE.Scene();
      const w = Math.max(120, this.container.clientWidth || window.innerWidth || 360);
      const h = Math.max(120, this.container.clientHeight || window.innerHeight || 640);
      // Telephoto 27° architectural lens eliminates wide-angle distortion and keeps every edge razor-sharp
      this.camera = new THREE.PerspectiveCamera(27, w / h, 0.1, 100);
      this._updateCameraForAspect(w, h);

      // Subtle metallic reflection map (0.14 intensity so matte paper shadows stay deep, crisp, and un-washed)
      if (RoomEnvironment && typeof THREE.PMREMGenerator === 'function') {
        try {
          const pmrem = new THREE.PMREMGenerator(this.renderer);
          this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
          this.scene.environment = this.envRT.texture;
          this.scene.environmentIntensity = 0.14;
          pmrem.dispose();
        } catch {
          this.envRT = null;
        }
      }

      this.bookRoot = new THREE.Group();
      const isPortrait = w / h < 0.72;
      this.baseBookY = isPortrait ? -0.34 : -0.22;
      this.maxLiftY = isPortrait ? 0.68 : 0.56;
      this.bookRoot.position.set(0, this.baseBookY, 0.04);
      this.scene.add(this.bookRoot);
    }

    _updateCameraForAspect(w, h) {
      const aspect = Math.max(0.36, w / Math.max(1, h));
      this.camera.aspect = aspect;

      const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
      const tanHalfV = Math.tan(vFovRad / 2);
      const tanHalfH = tanHalfV * aspect;
      const isPortrait = aspect < 0.72;

      // Crisp studio diorama framing: full book fits cleanly with generous top-header and bottom-dock clearance
      const distForWidth = (5.94 / 2) / tanHalfH;
      const distForHeight = (6.45 / 2) / tanHalfV;
      const dist = Math.max(distForWidth, distForHeight);

      // Keep the facade upright and leave room below the chapter heading.
      const elevRad = THREE.MathUtils.degToRad(19);
      this.camera.setViewOffset(aspect * h, h, 0, -h * (isPortrait ? 0.065 : 0.035), aspect * h, h);
      const targetY = isPortrait ? 0.56 : 0.36;
      const targetZ = isPortrait ? -0.1 : 0.0;

      const wasDefaultElev = Math.abs((this.orbitTargetElev || elevRad) - (this.baseElevRad || elevRad)) < 0.02;
      this.baseElevRad = elevRad;
      this.baseCamDist = dist;
      if (wasDefaultElev || !this.orbitElev) {
        this.orbitElev = elevRad;
        this.orbitTargetElev = elevRad;
      }

      this.baseBookY = isPortrait ? -0.34 : -0.22;
      this.maxLiftY = isPortrait ? 0.72 : 0.58;
      this.liftTargetY = THREE.MathUtils.clamp(this.liftTargetY || 0, -0.25, this.maxLiftY);
      if (this.bookRoot) {
        this.bookRoot.position.y = this.baseBookY + (this.liftY || 0);
      }

      this.baseLookAt = new THREE.Vector3(0, targetY, targetZ);
      this._applyCameraSpherical();
      this.camera.updateProjectionMatrix();
    }

    _applyCameraSpherical() {
      if (!this.camera || !this.baseLookAt) return;
      const elev = THREE.MathUtils.clamp(this.orbitElev || this.baseElevRad, 0.24, 1.34);
      const radius = (this.baseCamDist || 11.5) / THREE.MathUtils.clamp(this.zoomScale || 1, 0.65, 2.0);
      // Slight subtle framing shift when inspecting from low eye-level so the hero architecture stays centered
      const lowRatio = THREE.MathUtils.clamp((this.baseElevRad - elev) / 0.55, 0, 1);
      const lookY = this.baseLookAt.y + lowRatio * 0.14;
      const lookZ = this.baseLookAt.z;
      this.camera.position.set(
        0,
        lookY + radius * Math.sin(elev),
        lookZ + radius * Math.cos(elev)
      );
      this.camera.lookAt(0, lookY, lookZ);
    }

    resetView() {
      // Glide smoothly to the nearest front-facing 0° (mod 2π) so it never spins backward wildly
      const nearestZero = Math.round(this.orbitYaw / (Math.PI * 2)) * (Math.PI * 2);
      this.orbitTargetYaw = nearestZero;
      this.orbitVelYaw = 0;
      this.orbitTargetElev = this.baseElevRad;
      this.zoomTargetScale = 1.0;
      this.liftTargetY = 0;
    }

    _initLighting() {
      // Controlled hemisphere bounce so shaded architectural planes have crisp, legible tonal separation
      this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x163829, 0.58);
      this.scene.add(this.hemiLight);

      // Crisp warm studio softbox key light with tight 2048px shadow frustum for razor-sharp miniature shadows
      this.keyLight = new THREE.DirectionalLight(0xfff4df, 1.98);
      this.keyLight.position.set(-4.6, 10.4, 4.4);
      this.keyLight.castShadow = !this.isSoftwareGl;
      this.keyLight.shadow.mapSize.set(2048, 2048);
      this.keyLight.shadow.camera.near = 2;
      this.keyLight.shadow.camera.far = 25;
      const b = 4.1;
      this.keyLight.shadow.camera.left = -b;
      this.keyLight.shadow.camera.right = b;
      this.keyLight.shadow.camera.top = b;
      this.keyLight.shadow.camera.bottom = -b;
      this.keyLight.shadow.bias = -0.00022;
      this.keyLight.shadow.normalBias = 0.012;
      this.keyLight.shadow.radius = 1.8;
      this.scene.add(this.keyLight);

      // Subtle cool rim light to separate crisp silhouettes from the deep emerald backdrop without washing out faces
      this.rimLight = new THREE.DirectionalLight(0xd9f2e6, 0.32);
      this.rimLight.position.set(5.2, 5.2, -4.6);
      this.scene.add(this.rimLight);

      // Focused hero accent light (kept subtle in daylight, warm & rich in evening plates)
      this.accentLight = new THREE.PointLight(0xffa63d, 0.24, 6.8, 1.8);
      this.accentLight.position.set(0, 1.2, -0.35);
      this.bookRoot.add(this.accentLight);

      // Secondary fill light for Sangeet / Finale
      this.secondaryLight = new THREE.PointLight(0xc86cff, 0.0, 6.5, 1.8);
      this.secondaryLight.position.set(1.5, 1.4, 0.4);
      this.bookRoot.add(this.secondaryLight);
    }

    // Ultra-fine architectural paper-craft crease outlines for crisp 3D definition at any viewport scale
    _addCrispEdges(mesh, colorHex = 0x52361e, opacity = 0.28, threshold = 32) {
      if (!mesh || !mesh.geometry) return mesh;
      const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
      const lineMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity,
        depthWrite: false,
      });
      const lines = new THREE.LineSegments(edges, lineMat);
      lines.raycast = () => {};
      mesh.add(lines);
      return mesh;
    }

    _initSharedMaterials() {
      this.softShadowTex = createSoftShadowTexture();
      this.warmGlowTex = createGlowTexture('rgba(255, 240, 185, 0.85)', 'rgba(255, 168, 56, 0.24)');
      this.moonGlowTex = createGlowTexture('rgba(255, 252, 236, 0.55)', 'rgba(216, 234, 255, 0.14)');
      this.purpleGlowTex = createGlowTexture('rgba(225, 150, 255, 0.5)', 'rgba(145, 58, 215, 0.14)');

      const sandstone = createSandstoneMaps(this.maxAnisotropy);
      const marble = createMarbleMaps(this.maxAnisotropy);
      const wood = createWoodMaps(this.maxAnisotropy);
      const leather = createLeatherMaps(this.maxAnisotropy);
      this.waterBumpTex = createWaterRippleBump(this.maxAnisotropy);

      const m = (hex, roughness = 0.86, metalness = 0.01, extra = {}) =>
        new THREE.MeshStandardMaterial({ color: hex, roughness, metalness, ...extra });

      this.materials = {
        paperCream: m(0xfaf2e2, 0.9),
        paperEdge: m(0xe5d4b6, 0.92),
        coverLeather: new THREE.MeshStandardMaterial({
          map: leather.map,
          color: 0x5c1828,
          roughness: 0.78,
          metalness: 0.04,
        }),
        coverDark: m(0x310a14, 0.84, 0.03),
        coverTrim: m(0xebb956, 0.28, 0.82),
        ribbonRed: m(0xeb9c1e, 0.72, 0.02),

        // Signature Jaipur Pink-City Terracotta Sandstone & Warm Chuna Lime Trim
        sandstone: new THREE.MeshStandardMaterial({
          map: sandstone.map,
          roughness: 0.88,
          metalness: 0.01,
        }),
        sandstoneDark: m(0xb86d52, 0.9, 0.01),
        sandstoneLight: m(0xf7d8c4, 0.86, 0.01, { flatShading: true }),
        terracotta: m(0xb8482f, 0.86, 0.01),

        marble: new THREE.MeshStandardMaterial({
          map: marble.map,
          roughness: 0.82,
          metalness: 0.01,
          flatShading: true,
        }),
        marbleShade: m(0xe3d3bf, 0.86, 0.01),

        woodDoor: new THREE.MeshStandardMaterial({
          map: wood.map,
          roughness: 0.8,
          metalness: 0.02,
        }),
        woodDark: m(0x36180f, 0.84, 0.03),
        sanctuaryGlow: m(0xffe7ad, 0.4, 0.02, { emissive: 0xffb84c, emissiveIntensity: 0.85 }),

        // Satin-polished brass ONLY on metallic bells, finials, kalash, and gold trims
        brass: m(0xedb844, 0.26, 0.84),
        goldEmissive: m(0xf7cc59, 0.3, 0.68, { emissive: 0xd99220, emissiveIntensity: 0.34 }),
        crimson: m(0xb31b34, 0.82, 0.02),
        crimsonDark: m(0x6e0e20, 0.86, 0.02),
        saffron: m(0xf2871a, 0.8, 0.01),
        marigold: m(0xfbc024, 0.78, 0.01),
        jasmine: m(0xfdf8ec, 0.86, 0.01),

        emeraldLeaf: m(0x287846, 0.84, 0.01, { flatShading: true }),
        limeLeaf: m(0x5fa044, 0.82, 0.01, { flatShading: true }),
        sageLeaf: m(0x428452, 0.84, 0.01, { flatShading: true }),
        oliveLeaf: m(0x346238, 0.86, 0.01, { flatShading: true }),

        elephantGrey: m(0x9a9aa4, 0.84, 0.02, { flatShading: true }),
        elephantDark: m(0x73737c, 0.86, 0.02, { flatShading: true }),
        pinkParasol: m(0xe89c28, 0.8, 0.01, { flatShading: true }),
        pinkSoft: m(0xf7d06b, 0.82, 0.01),
        blueParasol: m(0x166d82, 0.8, 0.02, { flatShading: true }),
        purpleStage: m(0x183066, 0.84, 0.02),
        purpleDark: m(0x0d1b3d, 0.88, 0.02),
        magentaDrape: m(0x9e1b44, 0.82, 0.02),
        whiteTruss: m(0xf6efe1, 0.76, 0.06),

        lampGlow: m(0xfff4be, 0.25, 0.02, { emissive: 0xffc94c, emissiveIntensity: 1.45 }),
        flameGlow: m(0xffdb68, 0.2, 0.0, { emissive: 0xff7414, emissiveIntensity: 1.95 }),
        emberGlow: m(0xff5a1e, 0.45, 0.0, { emissive: 0xff3c08, emissiveIntensity: 1.35 }),
        sunGold: m(0xf8c63e, 0.62, 0.06, { emissive: 0xe6981e, emissiveIntensity: 0.28 }),
        moonCream: m(0xfbf4da, 0.68, 0.02, { emissive: 0xece0a8, emissiveIntensity: 0.36 }),
        moonCrater: m(0xd8cba0, 0.84, 0.01),
        cloudCream: m(0xf9f4e4, 0.88, 0.01, { flatShading: true }),
        hillSage: m(0x477d55, 0.88, 0.01, { flatShading: true }),
        hillDeep: m(0x265439, 0.9, 0.01, { flatShading: true }),
        tealPeacock: m(0x0f7c86, 0.68, 0.14, { flatShading: true }),
        cobaltPeacock: m(0x1652a6, 0.68, 0.16, { flatShading: true }),
        palaceWarm: m(0xf1bc68, 0.82, 0.02),
        palaceDeep: m(0xd49b46, 0.86, 0.02),
        boatWood: m(0x883c1e, 0.82, 0.02),
        ivory: m(0xfef9ee, 0.78, 0.02),
        lakeWater: new THREE.MeshStandardMaterial({
          map: this.waterBumpTex,
          color: 0xffffff,
          roughness: 0.42,
          metalness: 0.08,
          transparent: true,
          opacity: 0.64,
        }),
      };
    }

    _makeGlowSprite(tex, scale = 0.3, opacity = 0.32) {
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

    _buildBookBase() {
      const g = new THREE.Group();

      // Deep gallery contact shadow beneath the open leather hardcover book
      const shadowTex = makeCanvasTex(256, 256, (sctx) => {
        const grad = sctx.createRadialGradient(128, 128, 34, 128, 128, 124);
        grad.addColorStop(0, 'rgba(1, 14, 8, 0.78)');
        grad.addColorStop(0.72, 'rgba(1, 14, 8, 0.36)');
        grad.addColorStop(1, 'rgba(1, 14, 8, 0)');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, 256, 256);
      }, { anisotropy: 1, srgb: false });
      const contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(FULL_W + 2.3, FULL_D + 2.3),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = -0.34;
      g.add(contactShadow);

      // Embossed mahogany leather hardcover boards with brass corner ornaments
      const outerBoard = new THREE.Mesh(
        new THREE.BoxGeometry(FULL_W + 0.38, 0.12, FULL_D + 0.38),
        this.materials.coverLeather
      );
      outerBoard.position.y = -0.26;
      outerBoard.receiveShadow = true;
      g.add(outerBoard);

      const innerBevel = new THREE.Mesh(
        new THREE.BoxGeometry(FULL_W + 0.26, 0.032, FULL_D + 0.26),
        this.materials.coverDark
      );
      innerBevel.position.y = -0.19;
      g.add(innerBevel);

      const goldRim = new THREE.Mesh(
        new THREE.BoxGeometry(FULL_W + 0.2, 0.016, FULL_D + 0.2),
        this.materials.coverTrim
      );
      goldRim.position.y = -0.172;
      g.add(goldRim);

      const cx = (FULL_W + 0.36) / 2;
      const cz = (FULL_D + 0.36) / 2;
      for (const [bx, bz] of [[-cx, -cz], [cx, -cz], [-cx, cz], [cx, cz]]) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.135, 0.18), this.materials.brass);
        cap.position.set(bx - Math.sign(bx) * 0.06, -0.255, bz - Math.sign(bz) * 0.06);
        g.add(cap);
      }

      // Striated thick ivory paper block — top face sits cleanly at y = 0.000 (ZERO clipping!)
      const edgeTex = makeCanvasTex(256, 96, (ectx) => {
        ectx.fillStyle = '#EDE3CA';
        ectx.fillRect(0, 0, 256, 96);
        for (let y = 3; y < 96; y += 4) {
          ectx.fillStyle = y % 8 === 0 ? 'rgba(126, 94, 58, 0.38)' : 'rgba(255, 252, 244, 0.56)';
          ectx.fillRect(0, y, 256, 1.8);
        }
      }, { anisotropy: 2, srgb: true });
      const edgeMat = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.88 });

      const pageStack = new THREE.Mesh(
        new THREE.BoxGeometry(FULL_W + 0.04, 0.18, FULL_D + 0.04),
        [edgeMat, edgeMat, this.materials.paperCream, this.materials.paperEdge, edgeMat, edgeMat]
      );
      pageStack.position.y = -0.09; // Top face = 0.000
      pageStack.receiveShadow = true;
      g.add(pageStack);

      // Arched double-spread pages rising gently ABOVE pageStack (y = 0.009 .. 0.026)
      const halfGeo = new THREE.PlaneGeometry(FULL_W, HALF_D, 1, 14);
      const pos = halfGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = (y + HALF_D / 2) / HALF_D;
        pos.setZ(i, Math.sin(t * Math.PI) * 0.017);
      }
      halfGeo.computeVertexNormals();

      this.topBedMat = new THREE.MeshStandardMaterial({
        roughness: 0.86,
        metalness: 0.01,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      this.bottomBedMat = new THREE.MeshStandardMaterial({
        roughness: 0.86,
        metalness: 0.01,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });

      this.topBed = new THREE.Mesh(halfGeo, this.topBedMat);
      this.topBed.rotation.x = -Math.PI / 2;
      this.topBed.position.set(0, 0.009, -HALF_D / 2);
      this.topBed.receiveShadow = true;
      g.add(this.topBed);

      this.bottomBed = new THREE.Mesh(halfGeo, this.bottomBedMat);
      this.bottomBed.rotation.x = -Math.PI / 2;
      this.bottomBed.position.set(0, 0.009, HALF_D / 2);
      this.bottomBed.receiveShadow = true;
      g.add(this.bottomBed);

      // Soft central horizontal spine valley shadow strip cleanly resting above the gutter
      const gutterTex = makeCanvasTex(64, 128, (gctx) => {
        const gGrad = gctx.createLinearGradient(0, 0, 0, 128);
        gGrad.addColorStop(0, 'rgba(48, 28, 12, 0)');
        gGrad.addColorStop(0.42, 'rgba(48, 28, 12, 0.24)');
        gGrad.addColorStop(0.5, 'rgba(28, 15, 6, 0.45)');
        gGrad.addColorStop(0.58, 'rgba(48, 28, 12, 0.24)');
        gGrad.addColorStop(1, 'rgba(48, 28, 12, 0)');
        gctx.fillStyle = gGrad;
        gctx.fillRect(0, 0, 64, 128);
      }, { anisotropy: 1, srgb: false });
      const spineMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(FULL_W - 0.02, 0.34),
        new THREE.MeshBasicMaterial({
          map: gutterTex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        })
      );
      spineMesh.rotation.x = -Math.PI / 2;
      spineMesh.position.y = 0.022;
      spineMesh.renderOrder = 2;
      g.add(spineMesh);

      // Crimson silk bookmark ribbon with dovetail notch
      const ribbonShape = new THREE.Shape();
      ribbonShape.moveTo(-0.095, 0);
      ribbonShape.lineTo(0.095, 0);
      ribbonShape.lineTo(0.095, -0.42);
      ribbonShape.lineTo(0, -0.3);
      ribbonShape.lineTo(-0.095, -0.42);
      ribbonShape.closePath();
      const ribbonGeo = new THREE.ExtrudeGeometry(ribbonShape, { depth: 0.014, bevelEnabled: false });
      const ribbon = new THREE.Mesh(ribbonGeo, this.materials.ribbonRed);
      ribbon.rotation.x = -Math.PI / 2 + 0.24;
      ribbon.position.set(0, -0.05, HALF_D + 0.04);
      g.add(ribbon);

      this.bookRoot.add(g);
    }

    _buildTurningPage() {
      const segsX = 8;
      const segsZ = 20;
      this.turnGeoFront = new THREE.PlaneGeometry(FULL_W, HALF_D, segsX, segsZ);
      this.turnGeoFront.rotateX(-Math.PI / 2);
      this.turnGeoFront.translate(0, 0.008, HALF_D / 2);
      this.turnFrontOrigZ = Float32Array.from(
        { length: this.turnGeoFront.attributes.position.count },
        (_, i) => this.turnGeoFront.attributes.position.getZ(i)
      );

      this.turnGeoBack = new THREE.PlaneGeometry(FULL_W, HALF_D, segsX, segsZ);
      this.turnGeoBack.rotateX(Math.PI / 2);
      this.turnGeoBack.translate(0, -0.008, HALF_D / 2);
      const uv = this.turnGeoBack.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setY(i, 1 - uv.getY(i));
      }
      uv.needsUpdate = true;

      this.turnFrontMat = new THREE.MeshStandardMaterial({ roughness: 0.84, metalness: 0.01 });
      this.turnBackMat = new THREE.MeshStandardMaterial({ roughness: 0.84, metalness: 0.01 });

      this.turningPivot = new THREE.Group();
      this.turningPivot.position.set(0, 0.036, 0); // Clears arched bed peak (0.026) completely!
      this.turningPivot.visible = false;

      this.turnFrontMesh = new THREE.Mesh(this.turnGeoFront, this.turnFrontMat);
      this.turnFrontMesh.receiveShadow = true;
      this.turnFrontMesh.castShadow = true;
      this.turnBackMesh = new THREE.Mesh(this.turnGeoBack, this.turnBackMat);
      this.turnBackMesh.receiveShadow = true;
      this.turnBackMesh.castShadow = true;

      this.turningPivot.add(this.turnFrontMesh, this.turnBackMesh);
      this.bookRoot.add(this.turningPivot);
    }

    _applyPaperCurl(amount) {
      const bend = Math.sin(amount * Math.PI) * 0.36;
      for (const [geo, sign] of [[this.turnGeoFront, 1], [this.turnGeoBack, -1]]) {
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const z = this.turnFrontOrigZ[i];
          const t = THREE.MathUtils.clamp(z / HALF_D, 0, 1);
          const curveY = Math.sin(t * Math.PI) * bend + Math.sin(t * Math.PI * 2) * bend * 0.15;
          pos.setY(i, sign * 0.008 + curveY);
        }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
      }
    }

    // Helper: register an individual 3D object for staggered origami hinge pop-up & category-specific touch physics!
    _registerPopItem(list, obj, delay = 0, foldDir = -1, touchType = 'prop') {
      obj.userData.popDelay = delay;
      obj.userData.foldDir = foldDir;
      obj.userData.touchType = touchType;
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
      obj.userData.touchProg = 0;
      obj.userData.touchDecay = 1.25;
      obj.userData.flameBoost = 0;
      obj.userData.spinBoost = 0;
      obj.userData.spinAngle = obj.rotation.y || 0;
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData.popOwner = obj;
        }
      });
      list.push(obj);
      return obj;
    }

    // ---------- Reusable High-Craft Miniature Props ----------

    _createStandee(role, palette, opts = {}, scale = 1, zPos = 0.6) {
      const group = new THREE.Group();
      const tex = createStandeeTexture(role, palette, opts);
      const w = 0.86 * scale;
      const h = 1.15 * scale;
      const baseY = pageSurfaceY(zPos);

      const frontMat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.3,
        roughness: 0.72,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });
      const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), frontMat);
      card.position.y = h * 0.5 + 0.005;
      card.castShadow = true;
      group.add(card);

      const backMat = new THREE.MeshStandardMaterial({
        map: tex,
        color: 0xe6dac0,
        transparent: true,
        alphaTest: 0.3,
        roughness: 0.9,
        side: THREE.DoubleSide,
      });
      const backCard = new THREE.Mesh(new THREE.PlaneGeometry(w, h), backMat);
      backCard.position.set(0, h * 0.5 + 0.005, -0.016);
      group.add(backCard);

      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 0.92, 0.38),
        new THREE.MeshBasicMaterial({
          map: this.softShadowTex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0.05, 0.004, 0.05);
      group.add(sh);

      group.position.y = baseY;
      return group;
    }

    _buildPalmTree(scale = 1, leanDir = 1) {
      const g = new THREE.Group();
      let cy = 0;
      let cx = 0;
      for (let i = 0; i < 3; i++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.048 - i * 0.008, 0.064 - i * 0.008, 0.36, 7),
          this.materials.woodDoor
        );
        seg.position.set(cx + leanDir * i * 0.036, cy + 0.17, 0);
        seg.rotation.z = -leanDir * (0.08 + i * 0.05);
        seg.castShadow = true;
        g.add(seg);
        cy += 0.32;
        cx += leanDir * 0.05;
      }
      const crown = new THREE.Group();
      crown.position.set(cx + leanDir * 0.03, cy + 0.02, 0);

      for (let c = 0; c < 3; c++) {
        const a = (c / 3) * Math.PI * 2;
        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.044, 6, 6), this.materials.woodDark);
        nut.position.set(Math.cos(a) * 0.045, -0.03, Math.sin(a) * 0.045);
        crown.add(nut);
      }

      for (let tier = 0; tier < 2; tier++) {
        const count = tier === 0 ? 5 : 4;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + tier * 0.4;
          const frondGroup = new THREE.Group();
          frondGroup.position.set(0, tier * 0.05, 0);
          frondGroup.rotation.y = a;

          const f1 = new THREE.Mesh(
            new THREE.ConeGeometry(0.145, 0.5, 4),
            tier === 0 ? this.materials.emeraldLeaf : this.materials.limeLeaf
          );
          f1.scale.set(1, 1, 0.18);
          f1.rotation.z = -1.02 - tier * 0.18;
          f1.position.set(0.22, 0.06 - tier * 0.03, 0);
          f1.castShadow = true;
          frondGroup.add(f1);

          const f2 = new THREE.Mesh(
            new THREE.ConeGeometry(0.095, 0.36, 4),
            tier === 0 ? this.materials.sageLeaf : this.materials.emeraldLeaf
          );
          f2.scale.set(1, 1, 0.16);
          f2.rotation.z = -1.68;
          f2.position.set(0.45, -0.05 - tier * 0.04, 0);
          frondGroup.add(f2);
          crown.add(frondGroup);
        }
      }
      g.add(crown);
      g.userData.crown = crown;
      g.scale.setScalar(scale);
      return g;
    }

    _buildBananaPalm(scale = 1) {
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.082, 0.5, 7), this.materials.oliveLeaf);
      stem.position.y = 0.25;
      stem.castShadow = true;
      g.add(stem);

      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.25;
        const leafGroup = new THREE.Group();
        leafGroup.position.set(0, 0.45, 0);
        leafGroup.rotation.y = a;

        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.25, 0.68, 0.022),
          i % 2 === 0 ? this.materials.limeLeaf : this.materials.emeraldLeaf
        );
        blade.position.set(0.24, 0.14, 0);
        blade.rotation.z = -0.82;
        blade.castShadow = true;
        leafGroup.add(blade);

        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.25, 4), this.materials.limeLeaf);
        tip.scale.set(1, 1, 0.15);
        tip.position.set(0.51, 0.34, 0);
        tip.rotation.z = -1.18;
        leafGroup.add(tip);

        g.add(leafGroup);
      }
      g.scale.setScalar(scale);
      return g;
    }

    _buildFacetedTree(scale = 1, tint = 'emerald') {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.112, 0.68, 7), this.materials.woodDoor);
      trunk.position.y = 0.34;
      trunk.castShadow = true;
      g.add(trunk);

      for (const dir of [-1, 1]) {
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.046, 0.34, 5), this.materials.woodDoor);
        br.position.set(dir * 0.12, 0.64, dir * 0.05);
        br.rotation.z = -dir * 0.55;
        g.add(br);
      }

      const matMain = tint === 'lime' ? this.materials.limeLeaf : tint === 'olive' ? this.materials.oliveLeaf : this.materials.emeraldLeaf;
      const matHi = tint === 'lime' ? this.materials.emeraldLeaf : this.materials.limeLeaf;
      const matMid = this.materials.sageLeaf;

      for (const [x, y, z, r, mat] of [
        [0, 0.96, 0, 0.48, matMain],
        [0.31, 1.06, 0.12, 0.34, matHi],
        [-0.29, 0.88, -0.1, 0.31, matMid],
        [0.08, 1.26, -0.06, 0.28, matHi],
        [-0.14, 1.08, 0.24, 0.26, matMain],
      ]) {
        const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
        c.position.set(x, y, z);
        c.scale.set(1.08, 0.88, 1.02);
        c.castShadow = true;
        g.add(c);
      }
      g.scale.setScalar(scale);
      return g;
    }

    _buildChhatri(scale = 1, withGarlands = false) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.12, 8), this.materials.marbleShade);
      base.position.y = 0.06;
      base.castShadow = true;
      base.receiveShadow = true;
      this._addCrispEdges(base, 0x8a7962, 0.3, 28);
      g.add(base);

      const step = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.07, 8), this.materials.marble);
      step.position.y = 0.155;
      this._addCrispEdges(step, 0x8a7962, 0.25, 28);
      g.add(step);

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const px = Math.cos(a) * 0.45;
        const pz = Math.sin(a) * 0.45;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.76, 8), this.materials.marble);
        p.position.set(px, 0.56, pz);
        p.castShadow = true;
        g.add(p);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.06, 0.115), this.materials.marbleShade);
        cap.position.set(px, 0.95, pz);
        g.add(cap);
      }

      const eaves = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.79, 0.11, 8), this.materials.marbleShade);
      eaves.position.y = 1.0;
      eaves.castShadow = true;
      this._addCrispEdges(eaves, 0x8a7962, 0.32, 26);
      g.add(eaves);

      if (withGarlands) {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const fl = new THREE.Mesh(
            new THREE.SphereGeometry(0.042, 6, 6),
            i % 2 === 0 ? this.materials.pinkParasol : this.materials.marigold
          );
          fl.position.set(Math.cos(a) * 0.63, 0.93 - (i % 2) * 0.03, Math.sin(a) * 0.63);
          g.add(fl);
        }
      }

      const dome = new THREE.Mesh(createOnionDomeGeo(0.46, 0.6, 18), this.materials.marble);
      dome.position.y = 1.04;
      dome.castShadow = true;
      g.add(dome);

      const kalashBall = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6), this.materials.brass);
      kalashBall.position.y = 1.66;
      g.add(kalashBall);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.19, 8), this.materials.brass);
      finial.position.y = 1.79;
      g.add(finial);

      g.scale.setScalar(scale);
      return g;
    }

    _buildRoyalElephant(facingRight = true) {
      const g = new THREE.Group();
      const s = facingRight ? 1 : -1;
      const capMat = facingRight ? this.materials.crimson : this.materials.blueParasol;

      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), this.materials.elephantGrey);
      torso.scale.set(1.22, 0.86, 0.78);
      torso.position.set(0, 0.44, 0);
      torso.castShadow = true;
      g.add(torso);

      for (const [lx, lz] of [[-0.22, -0.12], [0.2, -0.12], [-0.22, 0.12], [0.2, 0.12]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.28, 8), this.materials.elephantDark);
        leg.position.set(lx, 0.14, lz);
        leg.castShadow = true;
        g.add(leg);
        const ankle = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.016, 5, 10), this.materials.brass);
        ankle.rotation.x = Math.PI / 2;
        ankle.position.set(lx, 0.08, lz);
        g.add(ankle);
      }

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), this.materials.elephantGrey);
      head.scale.set(1.0, 1.06, 0.92);
      head.position.set(s * 0.36, 0.52, 0);
      head.castShadow = true;
      g.add(head);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.21), capMat);
      brow.position.set(s * 0.44, 0.62, 0);
      brow.rotation.z = -s * 0.25;
      g.add(brow);
      const tilak = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), this.materials.goldEmissive);
      tilak.position.set(s * 0.52, 0.6, 0);
      g.add(tilak);

      for (const ez of [-0.19, 0.19]) {
        const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.04, 7), this.materials.elephantDark);
        ear.rotation.x = Math.PI / 2;
        ear.rotation.z = s * 0.22;
        ear.position.set(s * 0.28, 0.52, ez);
        g.add(ear);
      }

      // Articulated raised greeting trunk pivot!
      const trunkPivot = new THREE.Group();
      trunkPivot.position.set(s * 0.48, 0.48, 0);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.22, 8), this.materials.elephantGrey);
      t1.position.set(s * 0.05, -0.04, 0);
      t1.rotation.z = s * 0.48;
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.18, 8), this.materials.elephantGrey);
      t2.position.set(s * 0.15, -0.1, 0);
      t2.rotation.z = -s * 0.45;
      const t3 = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.024, 0.14, 8), this.materials.elephantGrey);
      t3.position.set(s * 0.21, -0.02, 0);
      t3.rotation.z = -s * 1.15;
      trunkPivot.add(t1, t2, t3);
      g.add(trunkPivot);
      g.userData.trunkPivot = trunkPivot;
      g.userData.facingDir = s;
      g.userData.trunkBoost = 0;

      for (const tz of [-0.085, 0.085]) {
        const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.22, 6), this.materials.ivory);
        tusk.position.set(s * 0.52, 0.4, tz);
        tusk.rotation.z = -s * 1.05;
        g.add(tusk);
      }

      const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.5), capMat);
      blanket.position.set(-s * 0.02, 0.48, 0);
      g.add(blanket);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.055, 0.52), this.materials.brass);
      trim.position.set(-s * 0.02, 0.34, 0);
      g.add(trim);

      const howdahBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.32), capMat);
      howdahBase.position.set(-s * 0.02, 0.7, 0);
      howdahBase.castShadow = true;
      g.add(howdahBase);
      for (const [hx, hz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
        const hp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6), this.materials.brass);
        hp.position.set(-s * 0.02 + hx, 0.86, hz);
        g.add(hp);
      }
      const howdahDome = new THREE.Mesh(createOnionDomeGeo(0.2, 0.2, 12), this.materials.goldEmissive);
      howdahDome.position.set(-s * 0.02, 0.96, 0);
      g.add(howdahDome);

      return g;
    }

    _buildKalash(scale = 1) {
      const g = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), this.materials.brass);
      pot.position.y = 0.11;
      pot.scale.set(1, 0.9, 1);
      pot.castShadow = true;
      g.add(pot);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.07, 10), this.materials.brass);
      neck.position.y = 0.2;
      g.add(neck);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 12), this.materials.goldEmissive);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.235;
      g.add(rim);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.15, 4), this.materials.emeraldLeaf);
        leaf.position.set(Math.cos(a) * 0.06, 0.27, Math.sin(a) * 0.06);
        leaf.rotation.z = -Math.cos(a) * 0.72;
        leaf.rotation.x = Math.sin(a) * 0.72;
        g.add(leaf);
      }
      const coconut = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), this.materials.woodDoor);
      coconut.position.y = 0.28;
      g.add(coconut);
      g.scale.setScalar(scale);
      return g;
    }

    _buildDiya(scale = 1, withHalo = true) {
      const g = new THREE.Group();
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.046, 0.05, 10), this.materials.brass);
      bowl.position.y = 0.025;
      g.add(bowl);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.12, 6), this.materials.flameGlow);
      flame.position.y = 0.105;
      g.add(flame);
      if (withHalo) {
        const halo = this._makeGlowSprite(this.warmGlowTex, 0.17, 0.34);
        halo.position.y = 0.12;
        g.add(halo);
        g.userData.halo = halo;
      }
      g.userData.flame = flame;
      g.scale.setScalar(scale);
      return g;
    }

    _buildLantern(colorMat = null) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.16), this.materials.woodDark);
      base.position.y = 0.018;
      g.add(base);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.24, 0.135), colorMat || this.materials.lampGlow);
      body.position.y = 0.15;
      body.castShadow = true;
      this._addCrispEdges(body, 0x3b1c0e, 0.34, 30);
      g.add(body);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.095, 4), this.materials.brass);
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 0.31;
      g.add(cap);
      const halo = this._makeGlowSprite(this.warmGlowTex, 0.22, 0.24);
      halo.position.y = 0.18;
      g.add(halo);
      return g;
    }

    _buildSkyLantern() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.052, 0.15, 8),
        new THREE.MeshStandardMaterial({
          color: 0xffd778,
          emissive: 0xff9422,
          emissiveIntensity: 1.4,
          roughness: 0.48,
        })
      );
      g.add(body);
      const halo = this._makeGlowSprite(this.warmGlowTex, 0.2, 0.3);
      g.add(halo);
      return g;
    }

    _buildWeddingSkyRockets() {
      const group = new THREE.Group();

      // Crisp starburst spark texture for rocket heads, fiery tails & chrysanthemum firework bursts
      const sparkTex = makeCanvasTex(64, 64, (sctx) => {
        const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 30);
        g.addColorStop(0, 'rgba(255, 255, 255, 1)');
        g.addColorStop(0.24, 'rgba(255, 250, 224, 0.96)');
        g.addColorStop(0.55, 'rgba(255, 215, 130, 0.42)');
        g.addColorStop(1, 'rgba(255, 180, 60, 0)');
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 64, 64);
        // Subtle 4-point star glint
        sctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        sctx.beginPath();
        sctx.ellipse(32, 32, 26, 2.2, 0, 0, Math.PI * 2);
        sctx.ellipse(32, 32, 2.2, 26, 0, 0, Math.PI * 2);
        sctx.fill();
      }, 4);

      const palettes = [
        { outer: 0xffe066, inner: 0xfff7cf, trail: 0xffb84d }, // Royal Gold Chrysanthemum
        { outer: 0xff4275, inner: 0xffe27a, trail: 0xffa64d }, // Sindoor Ruby & Gold
        { outer: 0xff9424, inner: 0xff75c3, trail: 0xffcf6e }, // Marigold Saffron & Rose
        { outer: 0x42f5ad, inner: 0xfff4bd, trail: 0xffc65c }, // Peacock Emerald & Starlight
        { outer: 0xffd24d, inner: 0xde8cff, trail: 0xffaa44 }, // Champagne Gold & Royal Violet
      ];

      const configs = [
        { launchX: -2.08, driftX: -0.18, launchZ: -HALF_D - 0.34, apexY: 3.15, period: 3.4, phase: 0.02, radius: 1.05 },
        { launchX: -0.92, driftX: 0.14,  launchZ: -HALF_D - 0.56, apexY: 3.55, period: 3.8, phase: 0.24, radius: 1.18 },
        { launchX: 0.12,  driftX: -0.08, launchZ: -HALF_D - 0.64, apexY: 3.72, period: 3.5, phase: 0.46, radius: 1.24 },
        { launchX: 1.14,  driftX: 0.16,  launchZ: -HALF_D - 0.48, apexY: 3.32, period: 3.9, phase: 0.68, radius: 1.12 },
        { launchX: 2.08,  driftX: -0.14, launchZ: -HALF_D - 0.32, apexY: 2.98, period: 3.2, phase: 0.86, radius: 1.02 },
      ];

      const rockets = [];
      const TRAIL_COUNT = 11;
      const SPARK_COUNT = 26;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      for (let rIdx = 0; rIdx < configs.length; rIdx++) {
        const cfg = configs[rIdx];
        const pal = palettes[rIdx % palettes.length];
        const rGroup = new THREE.Group();

        // Bright rocket nose head
        const headMat = new THREE.SpriteMaterial({
          map: sparkTex,
          color: 0xfff8dc,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const head = new THREE.Sprite(headMat);
        head.scale.set(0.24, 0.36, 1);
        rGroup.add(head);

        // Rising spark tail beads
        const trail = [];
        for (let i = 0; i < TRAIL_COUNT; i++) {
          const tMat = new THREE.SpriteMaterial({
            map: sparkTex,
            color: i < 3 ? 0xfff2c2 : pal.trail,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const sp = new THREE.Sprite(tMat);
          const sz = Math.max(0.055, 0.18 - i * 0.012);
          sp.scale.set(sz, sz * 1.45, 1);
          rGroup.add(sp);
          trail.push({ sp, mat: tMat, jitter: (i * 1.73) % 1 });
        }

        // Instant central burst core flash
        const flashMat = new THREE.SpriteMaterial({
          map: sparkTex,
          color: pal.inner,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const flash = new THREE.Sprite(flashMat);
        rGroup.add(flash);

        // 3D spherical chrysanthemum burst sparks (outer crown + inner jewel ring)
        const sparks = [];
        for (let i = 0; i < SPARK_COUNT; i++) {
          const isInner = i >= 18;
          const idxLocal = isInner ? i - 18 : i;
          const totalLocal = isInner ? SPARK_COUNT - 18 : 18;
          const yDir = 1 - ((idxLocal + 0.5) / totalLocal) * 2;
          const radAtY = Math.sqrt(Math.max(0, 1 - yDir * yDir));
          const theta = goldenAngle * (idxLocal + rIdx * 7);
          const speed = (isInner ? 0.56 : 0.96) + ((i * 37) % 10) * 0.028;

          const sMat = new THREE.SpriteMaterial({
            map: sparkTex,
            color: isInner ? pal.inner : pal.outer,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const sp = new THREE.Sprite(sMat);
          const baseSz = isInner ? 0.14 : 0.17;
          sp.scale.set(baseSz, baseSz, 1);
          rGroup.add(sp);
          sparks.push({
            sp,
            mat: sMat,
            dx: Math.cos(theta) * radAtY * speed,
            dy: yDir * speed,
            dz: Math.sin(theta) * radAtY * speed * 0.55,
            baseSz,
            twinklePhase: i * 1.9 + rIdx * 3.1,
          });
        }

        group.add(rGroup);
        rockets.push({ cfg, pal, head, headMat, trail, flash, flashMat, sparks });
      }

      const update = (t) => {
        let peakFlash = 0;
        let peakColor = 0xffb85c;

        for (let r = 0; r < rockets.length; r++) {
          const rk = rockets[r];
          const { cfg, pal, head, headMat, trail, flash, flashMat, sparks } = rk;
          const u = ((t / cfg.period) + cfg.phase) % 1;
          const launchEnd = 0.28;
          const burstEnd = 0.93;
          const startY = 0.72;

          if (u < launchEnd) {
            // Phase 1: Sky-rocket shooting upward with fiery sparkling tail!
            const a = u / launchEnd;
            const easeA = 1 - Math.pow(1 - a, 2.05);
            const curX = cfg.launchX + cfg.driftX * easeA + Math.sin(a * 9 + r) * 0.03;
            const curY = startY + (cfg.apexY - startY) * easeA;
            const curZ = cfg.launchZ;

            head.visible = true;
            head.position.set(curX, curY, curZ);
            headMat.opacity = Math.min(1, a * 5) * 0.98;
            const hPulse = 0.92 + Math.sin(t * 42 + r) * 0.16;
            head.scale.set(0.22 * hPulse, 0.36 * hPulse, 1);

            for (let i = 0; i < trail.length; i++) {
              const tr = trail[i];
              const ta = Math.max(0, a - (i + 1) * 0.042);
              const tEase = 1 - Math.pow(1 - ta, 2.05);
              const tx = cfg.launchX + cfg.driftX * tEase + Math.sin(t * 28 + i * 2.4 + r) * 0.022;
              const ty = startY + (cfg.apexY - startY) * tEase;
              tr.sp.visible = ta > 0.01;
              tr.sp.position.set(tx, ty, curZ);
              const fade = (1 - i / trail.length) * Math.min(1, ta * 6);
              tr.mat.opacity = fade * (0.72 + Math.sin(t * 36 + i * 3.1) * 0.22);
            }

            flash.visible = false;
            for (let i = 0; i < sparks.length; i++) sparks[i].sp.visible = false;
          } else if (u < burstEnd) {
            // Phase 2: Mid-air festive burst & gravity-drooping golden/ruby shower!
            const b = (u - launchEnd) / (burstEnd - launchEnd);
            const burstX = cfg.launchX + cfg.driftX;
            const burstY = cfg.apexY;
            const burstZ = cfg.launchZ;

            head.visible = false;
            // Let rocket tail quickly dissipate right after ignition burst
            for (let i = 0; i < trail.length; i++) {
              const tr = trail[i];
              if (b < 0.16) {
                tr.sp.visible = true;
                tr.mat.opacity = (1 - b / 0.16) * (1 - i / trail.length) * 0.55;
              } else {
                tr.sp.visible = false;
              }
            }

            // Bright starburst core flash
            if (b < 0.24) {
              const fNorm = b / 0.24;
              const fAlpha = Math.sin((1 - fNorm) * Math.PI * 0.5);
              flash.visible = true;
              flash.position.set(burstX, burstY, burstZ);
              const fScale = 0.42 + Math.sin(fNorm * Math.PI) * 0.92;
              flash.scale.set(fScale, fScale, 1);
              flashMat.opacity = fAlpha * 0.95;
              if (fAlpha > peakFlash) {
                peakFlash = fAlpha;
                peakColor = pal.outer;
              }
            } else {
              flash.visible = false;
            }

            // Expanding + gravity-drooping chrysanthemum sparks with subtle festive crackle
            const drag = 1 - Math.exp(-3.45 * b);
            const drop = 0.72 * b * b;
            const fadeOut = b < 0.55 ? 1 : Math.max(0, 1 - (b - 0.55) / 0.45);
            const sizeCurve = 1.15 - b * 0.55;

            for (let i = 0; i < sparks.length; i++) {
              const s = sparks[i];
              s.sp.visible = fadeOut > 0.01;
              if (!s.sp.visible) continue;
              const dist = cfg.radius * drag;
              s.sp.position.set(
                burstX + s.dx * dist,
                burstY + s.dy * dist - drop,
                burstZ + s.dz * dist
              );
              const twinkle = b > 0.42 ? (0.58 + 0.42 * Math.sin(t * 28 + s.twinklePhase)) : 1;
              s.mat.opacity = fadeOut * twinkle * 0.96;
              const sz = s.baseSz * sizeCurve;
              s.sp.scale.set(sz, sz, 1);
            }
          } else {
            // Brief dark pause before next wedding sky-rocket launches
            head.visible = false;
            flash.visible = false;
            for (let i = 0; i < trail.length; i++) trail[i].sp.visible = false;
            for (let i = 0; i < sparks.length; i++) sparks[i].sp.visible = false;
          }
        }

        return { peakFlash, peakColor };
      };

      return { group, update };
    }

    _buildButterfly(colorHex) {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.2,
        roughness: 0.58,
        side: THREE.DoubleSide,
      });
      const wingGeo = new THREE.CircleGeometry(0.075, 6);
      const wL = new THREE.Mesh(wingGeo, mat);
      wL.position.x = -0.045;
      const wR = new THREE.Mesh(wingGeo, mat);
      wR.position.x = 0.045;
      const pL = new THREE.Group();
      pL.add(wL);
      const pR = new THREE.Group();
      pR.add(wR);
      g.add(pL, pR);
      g.userData.wL = pL;
      g.userData.wR = pR;
      return g;
    }

    _buildParasol(canopyMat, scale = 1) {
      const g = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.9, 7), this.materials.woodDark);
      pole.position.y = 0.45;
      pole.castShadow = true;
      g.add(pole);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.26, 10), canopyMat);
      canopy.position.y = 0.9;
      canopy.castShadow = true;
      this._addCrispEdges(canopy, 0x3b1826, 0.24, 24);
      g.add(canopy);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.018, 6, 10), this.materials.goldEmissive);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.78;
      g.add(rim);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tas = new THREE.Mesh(new THREE.SphereGeometry(0.022, 5, 5), this.materials.marigold);
        tas.position.set(Math.cos(a) * 0.53, 0.73, Math.sin(a) * 0.53);
        g.add(tas);
      }
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.044, 7, 7), this.materials.brass);
      tip.position.y = 1.04;
      g.add(tip);
      g.scale.setScalar(scale);
      return g;
    }

    _buildFlowerCluster(x, z, colorMat) {
      const g = new THREE.Group();
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), this.materials.emeraldLeaf);
      bush.scale.set(1.3, 0.65, 1.15);
      bush.position.y = 0.09;
      bush.castShadow = true;
      g.add(bush);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.048, 0), colorMat);
        b.position.set(Math.cos(a) * 0.12, 0.15 + (i % 2) * 0.035, Math.sin(a) * 0.1);
        g.add(b);
      }
      g.position.set(x, pageSurfaceY(z), z);
      return g;
    }

    _buildSunWithRays() {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20), this.materials.sunGold);
      disc.rotation.x = Math.PI / 2;
      g.add(disc);
      const rays = new THREE.Group();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.25, 4), this.materials.marigold);
        ray.position.set(Math.cos(a) * 0.57, Math.sin(a) * 0.57, 0);
        ray.rotation.z = a - Math.PI / 2;
        rays.add(ray);
      }
      g.add(rays);
      g.userData.rays = rays;
      return g;
    }

    _buildCloud(scale = 1) {
      const g = new THREE.Group();
      for (const [x, y, z, r, sx, sy] of [
        [0, 0, 0, 0.26, 1.45, 0.72],
        [-0.27, -0.04, 0, 0.21, 1.15, 0.65],
        [0.29, -0.05, 0, 0.2, 1.15, 0.65],
        [0.08, 0.1, 0.02, 0.17, 1.1, 0.7],
      ]) {
        const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), this.materials.cloudCream);
        p.position.set(x, y, z);
        p.scale.set(sx, sy, 0.42);
        g.add(p);
      }
      g.scale.setScalar(scale);
      return g;
    }

    _buildStarsGroup(count = 14) {
      const g = new THREE.Group();
      const starPositions = [
        [-2.2, 1.98], [-1.58, 2.34], [-0.96, 1.82], [-0.36, 2.38],
        [0.36, 2.12], [0.98, 2.3], [1.66, 1.96], [2.2, 2.22],
        [-1.92, 1.42], [1.94, 1.42], [0.06, 1.72], [-0.66, 2.16],
        [-1.24, 2.5], [1.34, 2.48],
      ];
      for (let i = 0; i < Math.min(count, starPositions.length); i++) {
        const [sx, sy] = starPositions[i];
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(i % 3 === 0 ? 0.088 : 0.054, 0),
          this.materials.moonCream
        );
        star.scale.set(1, 1, 0.3);
        star.position.set(sx, sy, -HALF_D - 0.14);
        star.userData.phase = i * 1.15;
        g.add(star);
      }
      return g;
    }

    // ---------- Build All 5 Architectural Diorama Plates ----------

    _ensurePlate(index) {
      if (this.plates[index]) return;
      const create = [this._createPlate1Welcome, this._createPlate2Mehendi,
        this._createPlate3Sangeet, this._createPlate4Wedding, this._createPlate5Finale];
      const plate = create[index].call(this);
      plate.root.visible = false;
      this.bookRoot.add(plate.root);
      this.plates[index] = plate;
    }

    _makePlateTextures(index) {
      const venueLabel = this.meta.venues[index] || this.meta.city;

      if (index === 0) {
        // Folio I: Jaipur Pink-City Terracotta Courtyard & Royal Lotus-Star Mandala
        const top = createPaperTexture((ctx, w, h) => {
          drawPageMarginFrame(ctx, w, h, true, '#F0DEC8');
          ctx.fillStyle = '#E6CBB0';
          ctx.fillRect(34, 30, w - 68, 250);
          ctx.fillStyle = '#F5E7D3';
          ctx.fillRect(150, 125, w - 300, h - 125);
          ctx.fillStyle = '#DC9D82';
          ctx.fillRect(w * 0.37, 0, w * 0.26, h);
          drawBakedAO(ctx, w * 0.5, h * 0.56, 305, 130, 0.24);
          drawBakedAO(ctx, w * 0.14, h * 0.5, 90, 55, 0.18);
          drawBakedAO(ctx, w * 0.86, h * 0.52, 90, 55, 0.18);
          drawPaperBorder(ctx, w, h, 'rgba(176, 98, 66, 0.5)', true);
        }, this.maxAnisotropy);

        const bottom = createPaperTexture((ctx, w, h) => {
          drawPageMarginFrame(ctx, w, h, false, '#F0DEC8');
          ctx.fillStyle = '#E2A88E';
          ctx.fillRect(w * 0.37, 0, w * 0.26, h - 76);
          ctx.strokeStyle = 'rgba(255, 245, 232, 0.52)';
          ctx.lineWidth = 3;
          for (let y = 74; y < h - 90; y += 84) {
            ctx.beginPath();
            ctx.moveTo(w * 0.38, y);
            ctx.lineTo(w * 0.62, y);
            ctx.stroke();
          }
          // Octagram Jaipur Mandala Rangoli
          const rx = w * 0.5, ry = 140;
          for (let i = 0; i < 8; i++) {
            ctx.save();
            ctx.translate(rx, ry);
            ctx.rotate((i / 8) * Math.PI * 2);
            ctx.fillStyle = i % 2 === 0 ? '#9E1A32' : '#F4AE24';
            ctx.beginPath();
            ctx.moveTo(0, -18);
            ctx.lineTo(22, 48);
            ctx.lineTo(0, 92);
            ctx.lineTo(-22, 48);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#FBF2DE';
          ctx.beginPath();
          ctx.arc(rx, ry, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#14667A';
          ctx.beginPath();
          ctx.arc(rx, ry, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#F4AE24';
          ctx.beginPath();
          ctx.arc(rx, ry, 10, 0, Math.PI * 2);
          ctx.fill();

          drawBakedAO(ctx, w * 0.2, h * 0.54, 120, 72, 0.2);
          drawBakedAO(ctx, w * 0.8, h * 0.54, 120, 72, 0.2);
          drawPaperBorder(ctx, w, h, 'rgba(176, 98, 66, 0.5)', false);
          drawCornerTypography(ctx, w, h, venueLabel, 1);
        }, this.maxAnisotropy);
        return { top, bottom };
      }

      if (index === 1) {
        // Folio II: Kesar Aangan — Sunlit Haldi & Marigold Terrace Courtyard
        const top = createPaperTexture((ctx, w, h) => {
          drawPageMarginFrame(ctx, w, h, true, '#F5DFAA');
          ctx.fillStyle = '#ECD088';
          ctx.beginPath();
          ctx.arc(w * 0.78, h * 0.44, 245, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FAF0D6';
          ctx.fillRect(88, 92, 325, 325);
          // Brass-rimmed Marigold Urli Fountain Pool
          const pg = ctx.createRadialGradient(w * 0.74, h * 0.74, 15, w * 0.74, h * 0.74, 110);
          pg.addColorStop(0, '#F5B82E');
          pg.addColorStop(0.55, '#E48B22');
          pg.addColorStop(1, '#B85A18');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.ellipse(w * 0.74, h * 0.76, 112, 70, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#D99E30';
          ctx.lineWidth = 10;
          ctx.stroke();

          drawBakedAO(ctx, 250, 260, 155, 135, 0.2);
          drawBakedAO(ctx, w * 0.48, h * 0.84, 170, 68, 0.18);
          drawPaperBorder(ctx, w, h, 'rgba(196, 128, 34, 0.52)', true);
        }, this.maxAnisotropy);

        const bottom = createPaperTexture((ctx, w, h) => {
          drawPageMarginFrame(ctx, w, h, false, '#F7E4B4');
          // Scattered marigold petals & sandstone pavers
          ctx.fillStyle = '#E8BE96';
          for (const [sx, sy] of [[w * 0.48, 108], [w * 0.53, 228], [w * 0.47, 355], [w * 0.52, 485], [w * 0.49, 610]]) {
            ctx.beginPath();
            ctx.ellipse(sx, sy, 60, 30, 0.1, 0, Math.PI * 2);
            ctx.fill();
          }
          for (let i = 0; i < 42; i++) {
            const px = 80 + ((i * 197) % (w - 160));
            const py = 40 + ((i * 131) % (h - 150));
            ctx.fillStyle = i % 2 === 0 ? '#F49D1A' : '#E85A2A';
            ctx.beginPath();
            ctx.arc(px, py, 7, 0, Math.PI * 2);
            ctx.fill();
          }
          drawBakedAO(ctx, w * 0.48, h * 0.58, 175, 95, 0.18);
          drawBakedAO(ctx, w * 0.84, h * 0.56, 115, 78, 0.18);
          drawPaperBorder(ctx, w, h, 'rgba(196, 128, 34, 0.52)', false);
          drawCornerTypography(ctx, w, h, venueLabel, 2);
        }, this.maxAnisotropy);
        return { top, bottom };
      }

      if (index === 2) {
        // Folio III: Sheesh Mehfil — Royal Sapphire & Gold Diamond-Tile Sangeet Courtyard
        const top = createPaperTexture((ctx, w, h) => {
          drawPageMarginFrame(ctx, w, h, true, '#1D335E');
          ctx.fillStyle = '#122040';
          ctx.fillRect(98, 52, w - 196, 352);
          const startX = 272, cell = 60;
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 8; c++) {
              ctx.fillStyle = (r + c) % 2 === 0 ? '#F6ECD4' : '#265978';
              ctx.fillRect(startX + c * cell, h - (5 - r) * cell, cell, cell);
            }
          }
          drawBakedAO(ctx, w * 0.5, 240, 385, 150, 0.28);
          drawPaperBorder(ctx, w, h, 'rgba(232, 192, 108, 0.55)', true);
        }, this.maxAnisotropy);

        const bottom = createPaperTexture((ctx, w, h) => {
          drawPageMarginFrame(ctx, w, h, false, '#213B6B');
          const startX = 272, cell = 60;
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 8; c++) {
              ctx.fillStyle = (r + c + 1) % 2 === 0 ? '#F6ECD4' : '#265978';
              ctx.fillRect(startX + c * cell, r * cell, cell, cell);
            }
          }
          drawPaperBorder(ctx, w, h, 'rgba(232, 192, 108, 0.55)', false);
          drawCornerTypography(ctx, w, h, venueLabel, 3, 'rgba(242, 214, 152, 0.92)');
        }, this.maxAnisotropy);
        return { top, bottom };
      }

      if (index === 3) {
        // Folio IV: Vedi Chowk — Pink-Sandstone Jaipur Wedding Courtyard & Sindoor Aisle
        const top = createPaperTexture((ctx, w, h) => {
          drawPageMarginFrame(ctx, w, h, true, '#F3E3D0');
          ctx.fillStyle = '#E5C4A8';
          ctx.fillRect(184, 162, w - 368, h - 180);
          ctx.strokeStyle = '#C98A3C';
          ctx.lineWidth = 6;
          ctx.strokeRect(202, 178, w - 404, h - 212);
          drawBakedAO(ctx, w * 0.5, h * 0.72, 290, 170, 0.24);
          drawPaperBorder(ctx, w, h, 'rgba(176, 98, 66, 0.5)', true);
        }, this.maxAnisotropy);

        const bottom = createPaperTexture((ctx, w, h) => {
          drawPageMarginFrame(ctx, w, h, false, '#F5E7D6');
          ctx.fillStyle = '#9E1A32';
          ctx.fillRect(w * 0.41, 0, w * 0.18, h - 102);
          ctx.strokeStyle = '#F2C057';
          ctx.lineWidth = 5;
          ctx.strokeRect(w * 0.422, 8, w * 0.156, h - 118);
          drawPaperBorder(ctx, w, h, 'rgba(176, 98, 66, 0.5)', false);
          drawCornerTypography(ctx, w, h, venueLabel, 4);
        }, this.maxAnisotropy);
        return { top, bottom };
      }

      // Folio V: Amber Bavdi — Iconic Jaipur Geometric Stepped Baori Pool & Pink-Sandstone Terrace
      const top = createPaperTexture((ctx, w, h) => {
        drawPageMarginFrame(ctx, w, h, true, '#D99E80');
        // Stepped geometric terracotta baori tiers framing the central turquoise stepwell water
        const tiers = [
          { pad: 42, col: '#D6997C' },
          { pad: 78, col: '#C48164' },
          { pad: 112, col: '#AF6C50' },
        ];
        for (const tr of tiers) {
          ctx.fillStyle = tr.col;
          ctx.fillRect(tr.pad, tr.pad, w - tr.pad * 2, h - tr.pad);
          ctx.strokeStyle = 'rgba(255, 240, 224, 0.35)';
          ctx.lineWidth = 3;
          ctx.strokeRect(tr.pad, tr.pad, w - tr.pad * 2, h - tr.pad);
        }
        const grad = ctx.createLinearGradient(0, 130, 0, h);
        grad.addColorStop(0, '#105A6E');
        grad.addColorStop(0.55, '#197D92');
        grad.addColorStop(1, '#2B9DB0');
        ctx.fillStyle = grad;
        ctx.fillRect(148, 148, w - 296, h - 148);

        ctx.fillStyle = 'rgba(255, 224, 140, 0.34)';
        for (let i = 0; i < 14; i++) {
          const y = 188 + i * 42;
          const rw = 260 - i * 8;
          ctx.fillRect(w * 0.5 - rw / 2 + Math.sin(i * 1.4) * 20, y, rw, 5);
        }
        drawPaperBorder(ctx, w, h, 'rgba(225, 193, 128, 0.52)', true);
      }, this.maxAnisotropy);

      const bottom = createPaperTexture((ctx, w, h) => {
        drawPageMarginFrame(ctx, w, h, false, '#2B9DB0');
        ctx.fillStyle = '#D6997C';
        ctx.fillRect(34, 0, w - 68, 212);
        ctx.fillStyle = '#2B9DB0';
        ctx.fillRect(148, 0, w - 296, 186);
        // Symmetrical Rajputana stepwell stairs
        ctx.fillStyle = '#DFAB8E';
        ctx.fillRect(34, 186, w - 68, 46);
        ctx.fillStyle = '#EAC0A7';
        ctx.fillRect(34, 232, w - 68, 46);
        ctx.fillStyle = '#F5E4D0';
        ctx.fillRect(34, 278, w - 68, h - 278 - 76);
        ctx.strokeStyle = 'rgba(155, 102, 74, 0.28)';
        ctx.lineWidth = 2;
        for (let x = 140; x < w - 60; x += 124) {
          ctx.beginPath();
          ctx.moveTo(x, 278);
          ctx.lineTo(x, h - 76);
          ctx.stroke();
        }
        drawBakedAO(ctx, w * 0.16, h * 0.56, 130, 88, 0.2);
        drawBakedAO(ctx, w * 0.84, h * 0.56, 130, 88, 0.2);
        drawPaperBorder(ctx, w, h, 'rgba(176, 98, 66, 0.5)', false);
        drawCornerTypography(ctx, w, h, venueLabel, 5);
      }, this.maxAnisotropy);

      return { top, bottom };
    }

    _createPlate1Welcome() {
      const root = new THREE.Group();
      const topProps = new THREE.Group();
      const bottomProps = new THREE.Group();
      const skyProps = new THREE.Group();
      const popItems = [];
      root.add(topProps, bottomProps, skyProps);

      // --- HERO: Sculpted Rajasthani Sandstone Haveli with Carved Mughal Archway ---
      const haveli = new THREE.Group();
      haveli.position.set(0, pageSurfaceY(-0.92), -0.92);

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.15, 1.08), this.materials.sandstoneDark);
      plinth.position.y = 0.075;
      plinth.receiveShadow = true;
      this._addCrispEdges(plinth, 0x5c3b1e, 0.32, 30);
      haveli.add(plinth);

      const archFacade = new THREE.Mesh(
        createMughalArchWallGeo(2.74, 1.62, 1.06, 1.28, 0.74),
        this.materials.sandstone
      );
      archFacade.position.set(0, 0.15, 0);
      archFacade.castShadow = true;
      archFacade.receiveShadow = true;
      this._addCrispEdges(archFacade, 0x5c3b1e, 0.34, 32);
      haveli.add(archFacade);

      // Flanking Jharokha balconies with terracotta chajja awnings
      for (const sx of [-0.94, 0.94]) {
        const jFrame = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.54, 0.1), this.materials.sandstoneLight);
        jFrame.position.set(sx, 0.92, 0.38);
        this._addCrispEdges(jFrame, 0x6a4424, 0.3, 30);
        haveli.add(jFrame);
        const jWin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.12), this.materials.woodDark);
        jWin.position.set(sx, 0.92, 0.39);
        haveli.add(jWin);
        const jSill = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.075, 0.22), this.materials.sandstoneDark);
        jSill.position.set(sx, 0.64, 0.43);
        this._addCrispEdges(jSill, 0x5c3b1e, 0.28, 30);
        haveli.add(jSill);
        const jAwning = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.085, 0.26), this.materials.terracotta);
        jAwning.position.set(sx, 1.21, 0.45);
        jAwning.rotation.x = 0.28;
        jAwning.castShadow = true;
        this._addCrispEdges(jAwning, 0x4e2010, 0.3, 30);
        haveli.add(jAwning);
      }

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.11, 0.98), this.materials.sandstoneDark);
      cornice.position.set(0, 1.79, 0);
      cornice.castShadow = true;
      this._addCrispEdges(cornice, 0x5c3b1e, 0.34, 30);
      haveli.add(cornice);

      for (let i = -6; i <= 6; i++) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.12), this.materials.sandstoneLight);
        merlon.position.set(i * 0.215, 1.9, 0.39);
        this._addCrispEdges(merlon, 0x6a4424, 0.26, 30);
        haveli.add(merlon);
      }

      // Warm lit interior wall visible when teak double doors swing open (no cloudy haze sprite!)
      const innerBack = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.28, 0.08), this.materials.sanctuaryGlow);
      innerBack.position.set(0, 0.78, -0.26);
      haveli.add(innerBack);

      const buildDoorHalf = (side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.51, 0.15, 0.25);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.075), this.materials.woodDoor);
        leaf.position.set(-side * 0.25, 0.55, 0);
        leaf.castShadow = true;
        this._addCrispEdges(leaf, 0x260f06, 0.42, 30);
        pivot.add(leaf);
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 2; c++) {
            const stud = new THREE.Mesh(new THREE.SphereGeometry(0.026, 7, 6), this.materials.brass);
            stud.position.set(-side * (0.14 + c * 0.21), 0.25 + r * 0.29, 0.044);
            pivot.add(stud);
          }
        }
        const knocker = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 6, 12), this.materials.goldEmissive);
        knocker.position.set(-side * 0.39, 0.54, 0.052);
        pivot.add(knocker);
        return pivot;
      };
      this.leftDoorPivot = buildDoorHalf(-1);
      this.rightDoorPivot = buildDoorHalf(1);
      haveli.add(this.leftDoorPivot, this.rightDoorPivot);

      // Central Onion Dome + 2 flanking 4-pillar Chhatri Cupolas
      const centralDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.14, 14), this.materials.sandstoneLight);
      centralDrum.position.set(0, 1.9, 0);
      haveli.add(centralDrum);
      const centralDome = new THREE.Mesh(createOnionDomeGeo(0.5, 0.65, 20), this.materials.sandstoneLight);
      centralDome.position.set(0, 1.96, 0);
      centralDome.castShadow = true;
      haveli.add(centralDome);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.28, 8), this.materials.brass);
      spire.position.set(0, 2.7, 0);
      haveli.add(spire);

      for (const sx of [-0.96, 0.96]) {
        for (const [px, pz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
          const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.28, 6), this.materials.sandstoneLight);
          cp.position.set(sx + px, 1.98, pz);
          haveli.add(cp);
        }
        const sDome = new THREE.Mesh(createOnionDomeGeo(0.29, 0.36, 14), this.materials.sandstoneLight);
        sDome.position.set(sx, 2.1, 0);
        sDome.castShadow = true;
        haveli.add(sDome);
        const sSpire = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.16, 6), this.materials.brass);
        sSpire.position.set(sx, 2.5, 0);
        haveli.add(sSpire);
      }

      // Royal Saffron Pennant Flag
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 6), this.materials.brass);
      flagPole.position.set(0, 2.84, 0);
      haveli.add(flagPole);
      const flagShape = new THREE.Shape();
      flagShape.moveTo(0, 0);
      flagShape.lineTo(0.44, 0.11);
      flagShape.lineTo(0, 0.23);
      flagShape.closePath();
      this.haveliFlag = new THREE.Mesh(
        new THREE.ShapeGeometry(flagShape),
        new THREE.MeshStandardMaterial({ color: 0xf58c1e, roughness: 0.65, side: THREE.DoubleSide })
      );
      this.haveliFlag.position.set(0, 2.84, 0);
      haveli.add(this.haveliFlag);

      // Lush Catenary Marigold Toran draped across the archway
      haveli.add(
        createCatenaryGarland(
          new THREE.Vector3(-0.82, 1.44, 0.43),
          new THREE.Vector3(0.82, 1.44, 0.43),
          0.17,
          12,
          this.materials.marigold,
          this.materials.saffron,
          0.055
        )
      );

      // --- INTERACTIVE SCULPTED ANTIQUE BRASS GHANTI + EXPANDING SONIC RINGS ---
      this.bellPivot = new THREE.Group();
      this.bellPivot.position.set(0, 1.42, 0.46);

      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 6), this.materials.brass);
      chain.position.y = -0.11;
      this.bellPivot.add(chain);

      const bellBody = new THREE.Mesh(createBrassBellGeo(), this.materials.brass);
      bellBody.position.y = -0.2;
      bellBody.castShadow = true;
      this.bellPivot.add(bellBody);

      const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), this.materials.goldEmissive);
      clapper.position.y = -0.58;
      this.bellPivot.add(clapper);

      // 3 Expanding 3D golden sound-wave ripple rings triggered when Ghanti rings!
      this.bellRings = [];
      for (let r = 0; r < 3; r++) {
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xffdc7a,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.014, 6, 24), ringMat);
        ring.position.set(0, -0.44, 0.08);
        this.bellPivot.add(ring);
        this.bellRings.push({ mesh: ring, life: 0, delay: r * 0.14 });
      }

      const bellHitbox = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.5, 1.2),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      bellHitbox.position.y = -0.45;
      bellHitbox.userData.isBell = true;
      this.bellPivot.add(bellHitbox);
      this.clickables.push(bellHitbox);

      haveli.add(this.bellPivot);
      topProps.add(this._registerPopItem(popItems, haveli, 0.0, -1, 'haveli'));

      // Twin Heritage Lamp Posts with crisp glowing lantern heads
      for (const lx of [-1.46, 1.46]) {
        const lamp = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.88, 7), this.materials.woodDark);
        post.position.y = 0.44;
        post.castShadow = true;
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.14), this.materials.lampGlow);
        head.position.y = 0.9;
        this._addCrispEdges(head, 0x36190e, 0.45, 30);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.095, 4), this.materials.woodDark);
        cap.rotation.y = Math.PI / 4;
        cap.position.y = 1.04;
        const halo = this._makeGlowSprite(this.warmGlowTex, 0.24, 0.24);
        halo.position.y = 0.9;
        lamp.add(post, head, cap, halo);
        lamp.position.set(lx, pageSurfaceY(-0.22), -0.22);
        topProps.add(this._registerPopItem(popItems, lamp, 0.14, -1, 'lamp'));
      }

      // Organic Curved-Trunk Palm Trees
      const palmL = this._buildPalmTree(1.12, -1);
      palmL.position.set(-2.12, pageSurfaceY(-1.05), -1.05);
      const palmR = this._buildPalmTree(1.15, 1);
      palmR.position.set(2.12, pageSurfaceY(-0.98), -0.98);
      topProps.add(
        this._registerPopItem(popItems, palmL, 0.1, -1, 'tree'),
        this._registerPopItem(popItems, palmR, 0.12, -1, 'tree')
      );

      // --- BOTTOM HALF: Royal Elephants, Couple Standees, Kalash & Flowers ---
      const eleL = this._buildRoyalElephant(true);
      eleL.position.set(-1.66, pageSurfaceY(1.12), 1.12);
      eleL.rotation.y = -0.32;
      const eleR = this._buildRoyalElephant(false);
      eleR.position.set(1.66, pageSurfaceY(1.12), 1.12);
      eleR.rotation.y = 0.32;
      bottomProps.add(
        this._registerPopItem(popItems, eleL, 0.2, 1, 'elephant'),
        this._registerPopItem(popItems, eleR, 0.22, 1, 'elephant')
      );

      // Exact Patrika-Katha Welcome Couple TOGETHER Holding Hands + Welcoming Family & Elders
      const bridalPalette = {
        bSkirt: '#c4314b', bTop: '#961e34', bVeil: '#f38ca2', bTrim: '#f3cf74', bShoe: '#751527',
        gRobe: '#faf2e1', gTrim: '#c8963e', gStole: '#d9534f', gPant: '#efe3cb', gTurban: '#e68c2e', gShoe: '#7a3f22',
      };
      const bride = this._createStandee('bride', bridalPalette, { pose: 'welcome' }, 0.98, 0.68);
      bride.position.x = -0.27;
      bride.position.z = 0.68;
      const groom = this._createStandee('groom', bridalPalette, { pose: 'welcome', hasTurban: true }, 1.0, 0.68);
      groom.position.x = 0.27;
      groom.position.z = 0.68;

      const welcomeMother = this._createStandee('elder_woman', {
        bSkirt: '#D97B1E', bTop: '#A84E10', bVeil: '#F7C95B', bTrim: '#FFF2C2', bShoe: '#7C3510',
      }, { prop: 'aarti', facing: 1 }, 0.84, 0.58);
      welcomeMother.position.set(-1.18, pageSurfaceY(0.58), 0.58);
      welcomeMother.rotation.y = 0.24;

      const welcomeFather = this._createStandee('elder_man', {
        gRobe: '#F3DFBA', gTrim: '#C48A2C', gStole: '#B63442', gPant: '#FAF2E1', gTurban: '#D4424F', gShoe: '#6B3418',
      }, { pose: 'namaste', hasTurban: true }, 0.86, 0.58);
      welcomeFather.position.set(1.18, pageSurfaceY(0.58), 0.58);
      welcomeFather.rotation.y = -0.24;

      const welcomeSister = this._createStandee('guest_woman', {
        bSkirt: '#288078', bTop: '#195C56', bVeil: '#F5B84C', bTrim: '#FCE38A', bShoe: '#14443F',
      }, { pose: 'cheer', facing: 1 }, 0.78, 1.44);
      welcomeSister.position.set(-1.08, pageSurfaceY(1.44), 1.44);
      welcomeSister.rotation.y = 0.18;

      const welcomeBrother = this._createStandee('guest_man', {
        gRobe: '#2A4E82', gTrim: '#ECC056', gStole: '#F29F24', gPant: '#FAF2DF', gTurban: null, gShoe: '#5C2F18',
      }, { pose: 'welcome', hasTurban: false }, 0.8, 1.44);
      welcomeBrother.position.set(1.08, pageSurfaceY(1.44), 1.44);
      welcomeBrother.rotation.y = -0.18;

      bottomProps.add(
        this._registerPopItem(popItems, bride, 0.28, 1, 'bride'),
        this._registerPopItem(popItems, groom, 0.3, 1, 'groom'),
        this._registerPopItem(popItems, welcomeMother, 0.31, 1, 'elder'),
        this._registerPopItem(popItems, welcomeFather, 0.32, 1, 'elder'),
        this._registerPopItem(popItems, welcomeSister, 0.35, 1, 'guest'),
        this._registerPopItem(popItems, welcomeBrother, 0.36, 1, 'guest')
      );

      const k1 = this._buildKalash(1.18);
      k1.position.set(-0.44, pageSurfaceY(1.44), 1.44);
      const k2 = this._buildKalash(1.18);
      k2.position.set(0.44, pageSurfaceY(1.44), 1.44);
      bottomProps.add(
        this._registerPopItem(popItems, k1, 0.34, 1, 'kalash'),
        this._registerPopItem(popItems, k2, 0.34, 1, 'kalash')
      );

      bottomProps.add(
        this._registerPopItem(popItems, this._buildFlowerCluster(-1.74, 1.72, this.materials.marigold), 0.36, 1, 'flower'),
        this._registerPopItem(popItems, this._buildFlowerCluster(-1.26, 1.78, this.materials.crimson), 0.38, 1, 'flower'),
        this._registerPopItem(popItems, this._buildFlowerCluster(1.26, 1.76, this.materials.saffron), 0.38, 1, 'flower')
      );

      const sign = new THREE.Group();
      const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.5, 6), this.materials.woodDoor);
      sPost.position.y = 0.25;
      const sBoard = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.036), this.materials.marigold);
      sBoard.position.set(0.1, 0.4, 0);
      sign.add(sPost, sBoard);
      sign.position.set(1.96, pageSurfaceY(1.62), 1.62);
      sign.rotation.y = -0.35;
      bottomProps.add(this._registerPopItem(popItems, sign, 0.4, 1, 'sign'));

      // --- SKY HORIZON ---
      const sun = this._buildSunWithRays();
      sun.position.set(-1.68, 2.08, -HALF_D - 0.12);
      skyProps.add(sun);

      const cloud1 = this._buildCloud(1.06);
      cloud1.position.set(-0.48, 2.22, -HALF_D - 0.22);
      const cloud2 = this._buildCloud(0.94);
      cloud2.position.set(1.38, 2.12, -HALF_D - 0.2);
      skyProps.add(cloud1, cloud2);

      for (const hs of [
        { x: -1.84, r: 1.12, h: 1.32, mat: this.materials.hillSage },
        { x: -0.74, r: 0.98, h: 1.16, mat: this.materials.hillDeep },
        { x: 1.4, r: 1.14, h: 1.38, mat: this.materials.hillSage },
        { x: 2.16, r: 0.88, h: 1.04, mat: this.materials.hillDeep },
      ]) {
        const hill = new THREE.Mesh(new THREE.ConeGeometry(hs.r, hs.h, 5), hs.mat);
        hill.scale.set(1.22, 1, 0.24);
        hill.position.set(hs.x, hs.h * 0.46, -HALF_D - 0.06);
        skyProps.add(hill);
      }

      const textures = this._makePlateTextures(0);
      return {
        root, topProps, bottomProps, skyProps, popItems, textures,
        mood: {
          keyColor: 0xfff4df, keyInt: 1.98, hemiInt: 0.58,
          accentInt: 0.24, accentColor: 0xffb347, accentPos: [0, 1.15, -0.78],
          secInt: 0.0, secColor: 0xffd580,
        },
        animate: (t, dt) => {
          if (sun.userData.rays) sun.userData.rays.rotation.z = t * 0.24;
          cloud1.position.x = -0.48 + Math.sin(t * 0.35) * 0.15;
          cloud2.position.x = 1.38 + Math.cos(t * 0.3) * 0.13;
          this.haveliFlag.rotation.y = Math.sin(t * 3.6) * 0.26;
          if (palmL.userData.crown) palmL.userData.crown.rotation.z = Math.sin(t * 1.4) * 0.04;
          if (palmR.userData.crown) palmR.userData.crown.rotation.z = Math.cos(t * 1.3) * 0.04;
          for (const ele of [eleL, eleR]) {
            if (!ele.userData.trunkPivot) continue;
            ele.userData.trunkBoost = Math.max(0, (ele.userData.trunkBoost || 0) - dt * 1.2);
            const dir = ele.userData.facingDir || 1;
            const idleTrunk = Math.sin(t * 1.8 + (dir < 0 ? 0.9 : 0)) * 0.09 * dir;
            const saluteLift = Math.sin(Math.min(1, ele.userData.trunkBoost) * Math.PI * 0.85) * 0.68 * dir;
            ele.userData.trunkPivot.rotation.z = idleTrunk + saluteLift;
          }

          // Warm sanctuary glow deepens cleanly when teak doors swing open or peek on haveli touch
          if (this.currentPlate === 0 && !this.isFlipping) {
            this.accentLight.intensity = 0.24 + this.doorOpenProgress * 1.35 + this.haveliPeek * 0.9;
          }
          // Expanding golden sonic rings on Ghanti strike
          for (const br of this.bellRings) {
            if (br.life <= 0) continue;
            br.life -= dt * 1.15;
            if (br.life <= 0) {
              br.mesh.material.opacity = 0;
              continue;
            }
            const progress = 1 - br.life;
            if (progress < br.delay) {
              br.mesh.material.opacity = 0;
              continue;
            }
            const p = (progress - br.delay) / (1 - br.delay);
            const sc = 0.6 + p * 3.2;
            br.mesh.scale.set(sc, sc, 1);
            br.mesh.material.opacity = (1 - p) * 0.82;
          }
        },
      };
    }

    _createPlate2Mehendi() {
      const root = new THREE.Group();
      const topProps = new THREE.Group();
      const bottomProps = new THREE.Group();
      const skyProps = new THREE.Group();
      const popItems = [];
      root.add(topProps, bottomProps, skyProps);

      const chhatri = this._buildChhatri(1.14, true);
      chhatri.position.set(-1.38, pageSurfaceY(-1.06), -1.06);
      topProps.add(this._registerPopItem(popItems, chhatri, 0.0, -1, 'chhatri'));

      const t1 = this._buildFacetedTree(1.26, 'lime');
      t1.position.set(1.22, pageSurfaceY(-1.36), -1.36);
      const t2 = this._buildFacetedTree(1.02, 'emerald');
      t2.position.set(2.04, pageSurfaceY(-0.96), -0.96);
      const t3 = this._buildFacetedTree(0.86, 'olive');
      t3.position.set(-2.18, pageSurfaceY(-0.72), -0.72);
      topProps.add(
        this._registerPopItem(popItems, t1, 0.08, -1, 'tree'),
        this._registerPopItem(popItems, t2, 0.12, -1, 'tree'),
        this._registerPopItem(popItems, t3, 0.14, -1, 'tree')
      );

      // Blooming 3D Pink Lotuses in the Garden Pond
      for (const [lx, lz] of [[1.15, -0.58], [1.46, -0.44], [1.34, -0.72]]) {
        const lotus = new THREE.Group();
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 10), this.materials.emeraldLeaf);
        lotus.add(pad);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const pet = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.09, 4), this.materials.pinkParasol);
          pet.position.set(Math.cos(a) * 0.04, 0.04, Math.sin(a) * 0.04);
          pet.rotation.z = -Math.cos(a) * 0.55;
          pet.rotation.x = Math.sin(a) * 0.55;
          lotus.add(pet);
        }
        lotus.position.set(lx, pageSurfaceY(lz), lz);
        topProps.add(this._registerPopItem(popItems, lotus, 0.24, -1, 'lotus'));
      }

      // --- HERO: Carved Rajasthani Marigold Jhoola (Swaying Swing!) ---
      const jhoola = new THREE.Group();
      jhoola.position.set(0.12, pageSurfaceY(-0.28), -0.28);

      for (const px of [-0.7, 0.7]) {
        const basePad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.34), this.materials.woodDark);
        basePad.position.set(px, 0.04, 0);
        jhoola.add(basePad);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, 1.34, 8), this.materials.woodDoor);
        post.position.set(px, 0.7, 0);
        post.castShadow = true;
        jhoola.add(post);
        for (let i = 0; i < 8; i++) {
          const ang = i * 0.9;
          const fl = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.058, 0),
            i % 3 === 0 ? this.materials.marigold : i % 3 === 1 ? this.materials.saffron : this.materials.pinkParasol
          );
          fl.position.set(px + Math.cos(ang) * 0.048, 0.18 + i * 0.15, Math.sin(ang) * 0.048 + 0.03);
          jhoola.add(fl);
        }
      }
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.11, 0.14), this.materials.woodDoor);
      topBeam.position.y = 1.36;
      topBeam.castShadow = true;
      jhoola.add(topBeam);
      jhoola.add(
        createCatenaryGarland(
          new THREE.Vector3(-0.72, 1.32, 0.08),
          new THREE.Vector3(0.72, 1.32, 0.08),
          0.15,
          12,
          this.materials.marigold,
          this.materials.pinkParasol,
          0.056
        )
      );

      const swingPivot = new THREE.Group();
      swingPivot.position.set(0, 1.3, 0);
      for (const rx of [-0.46, 0.46]) {
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.82, 6), this.materials.brass);
        chain.position.set(rx, -0.41, 0);
        swingPivot.add(chain);
      }
      const seatWood = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.072, 0.42), this.materials.woodDoor);
      seatWood.position.y = -0.84;
      seatWood.castShadow = true;
      swingPivot.add(seatWood);
      const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.085, 0.36), this.materials.pinkParasol);
      seatCushion.position.y = -0.78;
      swingPivot.add(seatCushion);
      for (const bx of [-0.38, 0.38]) {
        const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 10), this.materials.marigold);
        bolster.rotation.x = Math.PI / 2;
        bolster.position.set(bx, -0.69, 0);
        swingPivot.add(bolster);
      }
      jhoola.add(swingPivot);
      topProps.add(this._registerPopItem(popItems, jhoola, 0.05, -1, 'jhoola'));

      // --- 6 Fluttering 3D Origami Butterflies ---
      const butterflies = [];
      const bColors = [0xffc83b, 0xff7da4, 0x62e2ff, 0xffa03b, 0xffe478, 0xf270c8];
      for (let i = 0; i < 6; i++) {
        const bf = this._buildButterfly(bColors[i]);
        const bx = -1.4 + i * 0.56;
        const by = 0.85 + (i % 3) * 0.32;
        const bz = -0.4 + (i % 2) * 1.1;
        bf.position.set(bx, by, bz);
        bf.userData.base = [bx, by, bz];
        bf.userData.phase = i * 1.25;
        topProps.add(bf);
        butterflies.push(bf);
      }

      // --- BOTTOM HALF: Patrika-Katha Haldi Couple SEATED TOGETHER + Seated Family & Friends Applying Haldi ---
      const mehendiPalette = {
        bSkirt: '#e8a317', bTop: '#c47d0c', bVeil: '#f9dc7e', bTrim: '#fff7de', bShoe: '#995c06',
        gRobe: '#f7e39c', gTrim: '#c98a18', gStole: '#f08c18', gPant: '#fdf8eb', gTurban: null, gShoe: '#7c4b1e',
      };
      const bride = this._createStandee('bride', mehendiPalette, { isSeated: true, pose: 'haldi' }, 0.94, 0.72);
      bride.position.x = -0.29;
      bride.position.z = 0.72;
      const groom = this._createStandee('groom', mehendiPalette, { isSeated: true, isHaldi: true, hasTurban: false }, 0.96, 0.72);
      groom.position.x = 0.29;
      groom.position.z = 0.72;

      // Seated Aunties, Elders & Friends gathered around the couple with Brass Haldi Bowls & Marigold Petals!
      const haldiBua = this._createStandee('elder_woman', {
        bSkirt: '#EA7A1E', bTop: '#B84B14', bVeil: '#FCE07A', bTrim: '#FFF6D6', bShoe: '#8C3B10',
      }, { isSeated: true, prop: 'haldi', facing: 1 }, 0.82, 1.18);
      haldiBua.position.set(-1.26, pageSurfaceY(1.18), 1.18);
      haldiBua.rotation.y = 0.36;

      const haldiSister = this._createStandee('guest_woman', {
        bSkirt: '#F5B82E', bTop: '#D96B27', bVeil: '#FFE88A', bTrim: '#FFF8DE', bShoe: '#9A4E12',
      }, { isSeated: true, prop: 'haldi', facing: 1 }, 0.78, 1.54);
      haldiSister.position.set(-0.84, pageSurfaceY(1.54), 1.54);
      haldiSister.rotation.y = 0.24;

      const haldiBrother = this._createStandee('guest_man', {
        gRobe: '#FFE885', gTrim: '#D9861C', gStole: '#EA6B24', gPant: '#FFF8E6', gTurban: null, gShoe: '#8C4E18',
      }, { isSeated: true, isHaldi: true, prop: 'haldi', hasTurban: false }, 0.8, 1.54);
      haldiBrother.position.set(0.84, pageSurfaceY(1.54), 1.54);
      haldiBrother.rotation.y = -0.24;

      const haldiChacha = this._createStandee('elder_man', {
        gRobe: '#F6DF98', gTrim: '#C87C14', gStole: '#E25B22', gPant: '#FFF8E8', gTurban: '#E88A1E', gShoe: '#7C4214',
      }, { isSeated: true, prop: 'haldi', hasTurban: true }, 0.84, 1.18);
      haldiChacha.position.set(1.26, pageSurfaceY(1.18), 1.18);
      haldiChacha.rotation.y = -0.36;

      bottomProps.add(
        this._registerPopItem(popItems, bride, 0.22, 1, 'bride'),
        this._registerPopItem(popItems, groom, 0.24, 1, 'groom'),
        this._registerPopItem(popItems, haldiBua, 0.27, 1, 'elder'),
        this._registerPopItem(popItems, haldiSister, 0.3, 1, 'guest'),
        this._registerPopItem(popItems, haldiBrother, 0.31, 1, 'guest'),
        this._registerPopItem(popItems, haldiChacha, 0.29, 1, 'elder')
      );

      // Sculpted 3-Tier Iridescent Origami Peacock
      const peacock = new THREE.Group();
      peacock.position.set(-1.78, pageSurfaceY(0.94), 0.94);
      peacock.rotation.y = 0.45;
      const fanMat1 = this.materials.tealPeacock.clone();
      fanMat1.side = THREE.DoubleSide;
      const fanMat2 = this.materials.emeraldLeaf.clone();
      fanMat2.side = THREE.DoubleSide;
      const fanBack = new THREE.Mesh(new THREE.CircleGeometry(0.56, 16, 0, Math.PI), fanMat2);
      fanBack.position.set(0, 0.1, -0.07);
      peacock.add(fanBack);
      const fanMid = new THREE.Mesh(new THREE.CircleGeometry(0.44, 14, 0, Math.PI), fanMat1);
      fanMid.position.set(0, 0.1, -0.04);
      peacock.add(fanMid);
      for (let i = 0; i < 9; i++) {
        const a = 0.18 + (i / 8) * (Math.PI - 0.36);
        const r = i % 2 === 0 ? 0.44 : 0.31;
        const eyeGold = new THREE.Mesh(new THREE.SphereGeometry(0.048, 7, 7), this.materials.marigold);
        eyeGold.position.set(Math.cos(a) * r, 0.1 + Math.sin(a) * r, -0.015);
        peacock.add(eyeGold);
        const eyeBlue = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), this.materials.cobaltPeacock);
        eyeBlue.position.set(Math.cos(a) * r, 0.1 + Math.sin(a) * r, 0.012);
        peacock.add(eyeBlue);
      }
      const pBody = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), this.materials.cobaltPeacock);
      pBody.scale.set(0.9, 1.35, 0.9);
      pBody.position.set(0, 0.2, 0.09);
      const pNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.056, 0.24, 8), this.materials.cobaltPeacock);
      pNeck.position.set(0, 0.38, 0.11);
      const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 8), this.materials.cobaltPeacock);
      pHead.position.set(0, 0.52, 0.12);
      const pBeak = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.08, 5), this.materials.marigold);
      pBeak.rotation.x = Math.PI / 2;
      pBeak.position.set(0, 0.51, 0.19);
      peacock.add(pBody, pNeck, pHead, pBeak);
      bottomProps.add(this._registerPopItem(popItems, peacock, 0.26, 1, 'peacock'));

      // Garden Gaddi Lounge + Mehendi Brass Thali
      const lounge = new THREE.Group();
      lounge.position.set(-0.14, pageSurfaceY(1.26), 1.26);
      const loungeMat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.065, 0.8), this.materials.pinkSoft);
      loungeMat.position.y = 0.04;
      loungeMat.receiveShadow = true;
      const loungeTrim = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.025, 0.83), this.materials.goldEmissive);
      loungeTrim.position.y = 0.018;
      const thali = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.034, 14), this.materials.brass);
      thali.position.set(0, 0.09, -0.02);
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.38, 10), this.materials.marigold);
      cushion.rotation.x = Math.PI / 2;
      cushion.position.set(-0.44, 0.11, 0.02);
      lounge.add(loungeMat, loungeTrim, thali, cushion);
      bottomProps.add(this._registerPopItem(popItems, lounge, 0.28, 1, 'lounge'));

      const parasol = this._buildParasol(this.materials.pinkParasol, 1.14);
      parasol.position.set(1.82, pageSurfaceY(1.24), 1.24);
      parasol.rotation.z = -0.14;
      bottomProps.add(this._registerPopItem(popItems, parasol, 0.3, 1, 'parasol'));

      bottomProps.add(
        this._registerPopItem(popItems, this._buildFlowerCluster(-1.92, 1.66, this.materials.pinkParasol), 0.34, 1, 'flower'),
        this._registerPopItem(popItems, this._buildFlowerCluster(-0.96, 1.74, this.materials.marigold), 0.36, 1, 'flower'),
        this._registerPopItem(popItems, this._buildFlowerCluster(1.28, 1.72, this.materials.crimson), 0.38, 1, 'flower')
      );

      const sun = this._buildSunWithRays();
      sun.position.set(0.36, 2.12, -HALF_D - 0.12);
      skyProps.add(sun);
      const cloud = this._buildCloud(0.92);
      cloud.position.set(-1.58, 2.02, -HALF_D - 0.2);
      skyProps.add(cloud);

      const textures = this._makePlateTextures(1);
      return {
        root, topProps, bottomProps, skyProps, popItems, textures,
        mood: {
          keyColor: 0xfff7e3, keyInt: 2.0, hemiInt: 0.62,
          accentInt: 0.18, accentColor: 0xffe082, accentPos: [0.2, 1.4, -0.2],
          secInt: 0.0, secColor: 0xffe082,
        },
        animate: (t, dt) => {
          this.swingBoost = Math.max(0, this.swingBoost - dt * 0.65);
          swingPivot.rotation.x = Math.sin(t * 2.05) * (0.17 + this.swingBoost * 0.26);
          if (sun.userData.rays) sun.userData.rays.rotation.z = t * 0.28;
          cloud.position.x = -1.58 + Math.sin(t * 0.35) * 0.18;
          peacock.rotation.y = 0.45 + Math.sin(t * 1.1) * 0.08;
          for (const bf of butterflies) {
            const ph = bf.userData.phase;
            const [bx, by, bz] = bf.userData.base;
            bf.position.x = bx + Math.sin(t * 1.2 + ph) * 0.32;
            bf.position.y = by + Math.cos(t * 1.9 + ph) * 0.16;
            bf.position.z = bz + Math.cos(t * 1.0 + ph) * 0.24;
            bf.rotation.y = Math.cos(t * 1.2 + ph) * 0.8;
            const flap = Math.sin(t * 15 + ph) * 0.72;
            bf.userData.wL.rotation.y = flap;
            bf.userData.wR.rotation.y = -flap;
          }
        },
      };
    }

    _createPlate3Sangeet() {
      const root = new THREE.Group();
      const topProps = new THREE.Group();
      const bottomProps = new THREE.Group();
      const skyProps = new THREE.Group();
      const popItems = [];
      root.add(topProps, bottomProps, skyProps);

      // --- HERO: Royal Mughal-Arch Velvet Sangeet Amphitheatre Stage ---
      const stage = new THREE.Group();
      stage.position.set(0, pageSurfaceY(-1.24), -1.24);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(3.74, 0.24, 1.18), this.materials.purpleDark);
      deck.position.y = 0.12;
      deck.receiveShadow = true;
      this._addCrispEdges(deck, 0x160726, 0.45, 30);
      stage.add(deck);
      const deckGold = new THREE.Mesh(new THREE.BoxGeometry(3.76, 0.042, 1.2), this.materials.brass);
      deckGold.position.y = 0.24;
      stage.add(deckGold);

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.5, 0.08), this.materials.purpleStage);
      backWall.position.set(0, 0.98, -0.48);
      backWall.castShadow = true;
      stage.add(backWall);

      const proscenium = new THREE.Mesh(
        createMughalArchWallGeo(3.38, 1.52, 2.08, 1.26, 0.12),
        this.materials.magentaDrape
      );
      proscenium.position.set(0, 0.24, -0.34);
      proscenium.castShadow = true;
      this._addCrispEdges(proscenium, 0x450d34, 0.34, 30);
      stage.add(proscenium);

      const woofers = [];
      for (const sx of [-1.64, 1.64]) {
        const truss = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.68, 0.15), this.materials.whiteTruss);
        truss.position.set(sx, 1.06, 0.14);
        truss.castShadow = true;
        this._addCrispEdges(truss, 0x8e8676, 0.32, 30);
        stage.add(truss);

        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.66, 0.42), this.materials.woodDark);
        spk.position.set(sx * 0.82, 0.57, 0.18);
        spk.castShadow = true;
        this._addCrispEdges(spk, 0x150a06, 0.48, 30);
        stage.add(spk);
        for (const wy of [0.42, 0.72]) {
          const woofer = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 6, 14), this.materials.brass);
          woofer.position.set(sx * 0.82, wy, 0.4);
          stage.add(woofer);
          woofers.push(woofer);
        }
      }

      const topTruss = new THREE.Mesh(new THREE.BoxGeometry(3.44, 0.12, 0.12), this.materials.whiteTruss);
      topTruss.position.set(0, 1.86, 0.14);
      this._addCrispEdges(topTruss, 0x8e8676, 0.32, 30);
      stage.add(topTruss);

      // 3 Swooping Fairy-Light Garlands (crisp glowing beads with zero hazy glare blobs!)
      const fairyBulbs = [];
      for (let row = 0; row < 3; row++) {
        for (let i = -7; i <= 7; i++) {
          const t = i / 7;
          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.044, 8, 8),
            this.materials.lampGlow.clone()
          );
          const sag = (1 - t * t) * (0.2 + row * 0.17);
          const bx = t * 1.58;
          const by = 1.76 - row * 0.14 - sag;
          bulb.position.set(bx, by, 0.22);
          bulb.userData.phase = i * 0.55 + row * 1.4;
          stage.add(bulb);
          fairyBulbs.push(bulb);
        }
      }

      // Vintage Golden Microphone Stand
      const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.032, 10), this.materials.brass);
      micBase.position.set(0, 0.27, 0.28);
      const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.62, 6), this.materials.brass);
      micStem.position.set(0, 0.57, 0.28);
      const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), this.materials.goldEmissive);
      micHead.position.set(0, 0.9, 0.28);
      stage.add(micBase, micStem, micHead);

      topProps.add(this._registerPopItem(popItems, stage, 0.0, -1, 'stage'));

      // --- BOTTOM HALF: Patrika-Katha Sangeet Couple DANCING TOGETHER Center-Stage + Friends & Folk Musicians ---
      const sangeetPalette = {
        bSkirt: '#176678', bTop: '#0f4754', bVeil: '#65b5c4', bTrim: '#f5d073', bShoe: '#0c3b47',
        gRobe: '#1b2c52', gTrim: '#e3b554', gStole: '#d4a348', gPant: '#121c36', gTurban: null, gShoe: '#2e1e18',
      };
      const bride = this._createStandee('bride', sangeetPalette, { pose: 'dance' }, 0.96, 0.56);
      bride.position.x = -0.28;
      bride.position.z = 0.56;
      const groom = this._createStandee('groom', sangeetPalette, { pose: 'dance', hasTurban: false }, 0.98, 0.56);
      groom.position.x = 0.28;
      groom.position.z = 0.56;

      const sangeetDancerL = this._createStandee('guest_woman', {
        bSkirt: '#B82872', bTop: '#7D174C', bVeil: '#F59AC8', bTrim: '#FCE084', bShoe: '#63103A',
      }, { pose: 'dance', facing: 1 }, 0.82, 1.08);
      sangeetDancerL.position.set(-1.42, pageSurfaceY(1.08), 1.08);
      sangeetDancerL.rotation.y = 0.28;

      const sangeetDancerR = this._createStandee('guest_man', {
        gRobe: '#16524C', gTrim: '#F2CA66', gStole: '#D9447A', gPant: '#0E3330', gTurban: null, gShoe: '#2B1B15',
      }, { pose: 'dance', hasTurban: false }, 0.84, 1.08);
      sangeetDancerR.position.set(1.42, pageSurfaceY(1.08), 1.08);
      sangeetDancerR.rotation.y = -0.28;

      const folkDholak = this._createStandee('musician', {
        gRobe: '#A8263C', gTrim: '#F4CA5E', gStole: '#F29F24', gPant: '#F7ECD5', gTurban: '#E88A1E', gShoe: '#6B2F18',
      }, { prop: 'dholak', hasTurban: true }, 0.8, 0.08);
      folkDholak.position.set(-1.38, pageSurfaceY(0.08), 0.08);
      folkDholak.rotation.y = 0.26;

      const folkShehnai = this._createStandee('musician', {
        gRobe: '#5C2C82', gTrim: '#F4CA5E', gStole: '#E85D75', gPant: '#F7ECD5', gTurban: '#D92E54', gShoe: '#6B2F18',
      }, { prop: 'shehnai', hasTurban: true, facing: -1 }, 0.8, 0.08);
      folkShehnai.position.set(1.38, pageSurfaceY(0.08), 0.08);
      folkShehnai.rotation.y = -0.26;

      bottomProps.add(
        this._registerPopItem(popItems, bride, 0.18, 1, 'bride'),
        this._registerPopItem(popItems, groom, 0.2, 1, 'groom'),
        this._registerPopItem(popItems, sangeetDancerL, 0.23, 1, 'guest'),
        this._registerPopItem(popItems, sangeetDancerR, 0.24, 1, 'guest'),
        this._registerPopItem(popItems, folkDholak, 0.21, 1, 'musician'),
        this._registerPopItem(popItems, folkShehnai, 0.22, 1, 'musician')
      );

      // Sculpted Barrel-Tapered Rajasthani Dholak Drum (placed neatly in front-center of the dancing couple)
      const dholak = new THREE.Group();
      dholak.position.set(0, pageSurfaceY(1.16) + 0.16, 1.16);
      const dPts = [
        new THREE.Vector2(0.13, -0.27),
        new THREE.Vector2(0.17, -0.1),
        new THREE.Vector2(0.18, 0),
        new THREE.Vector2(0.165, 0.12),
        new THREE.Vector2(0.12, 0.27),
      ];
      const drumBody = new THREE.Mesh(new THREE.LatheGeometry(dPts, 16), this.materials.crimson);
      drumBody.rotation.z = Math.PI / 2;
      drumBody.castShadow = true;
      dholak.add(drumBody);
      for (const [dx, r] of [[-0.27, 0.13], [0.27, 0.12]]) {
        const head = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 12), this.materials.paperCream);
        head.rotation.z = Math.PI / 2;
        head.position.x = dx;
        dholak.add(head);
      }
      for (const rx of [-0.14, 0, 0.14]) {
        const lace = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 5, 12), this.materials.paperCream);
        lace.rotation.y = Math.PI / 2;
        lace.position.x = rx;
        dholak.add(lace);
      }
      bottomProps.add(this._registerPopItem(popItems, dholak, 0.24, 1, 'dholak'));

      const pL = this._buildParasol(this.materials.purpleStage, 1.04);
      pL.position.set(-1.98, pageSurfaceY(0.8), 0.8);
      const pR = this._buildParasol(this.materials.blueParasol, 1.04);
      pR.position.set(1.98, pageSurfaceY(0.8), 0.8);
      bottomProps.add(
        this._registerPopItem(popItems, pL, 0.26, 1, 'parasol'),
        this._registerPopItem(popItems, pR, 0.28, 1, 'parasol')
      );

      for (const bx of [-0.98, 0.98]) {
        const bench = new THREE.Group();
        bench.position.set(bx, pageSurfaceY(1.5), 1.5);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.28), this.materials.purpleStage);
        body.position.y = 0.08;
        body.castShadow = true;
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.042, 0.3), this.materials.marigold);
        trim.position.y = 0.17;
        bench.add(body, trim);
        bottomProps.add(this._registerPopItem(popItems, bench, 0.32, 1, 'bench'));
      }

      for (const [lx, lz] of [[-1.68, 1.48], [-0.46, 1.38], [0.46, 1.38], [1.68, 1.48], [-1.76, -0.06], [1.76, -0.06]]) {
        const lan = this._buildLantern();
        lan.position.set(lx, pageSurfaceY(lz), lz);
        (lz < 0 ? topProps : bottomProps).add(this._registerPopItem(popItems, lan, 0.34, lz < 0 ? -1 : 1, 'lantern'));
      }

      // Luminous Crescent Moon + Stars
      const moonGroup = new THREE.Group();
      const moonShape = new THREE.Shape();
      moonShape.absarc(0, 0, 0.38, -0.75, Math.PI + 0.75, false);
      moonShape.absarc(0.18, 0.06, 0.3, Math.PI + 0.55, -0.55, true);
      const moon = new THREE.Mesh(
        new THREE.ExtrudeGeometry(moonShape, { depth: 0.05, bevelEnabled: false }),
        this.materials.moonCream
      );
      moonGroup.add(moon);
      moonGroup.position.set(1.86, 2.08, -HALF_D - 0.14);
      skyProps.add(moonGroup);

      const stars = this._buildStarsGroup(14);
      skyProps.add(stars);

      const textures = this._makePlateTextures(2);
      return {
        root, topProps, bottomProps, skyProps, popItems, textures,
        mood: {
          keyColor: 0xffe8d2, keyInt: 1.56, hemiInt: 0.52,
          accentInt: 0.95, accentColor: 0xd46cff, accentPos: [-1.1, 1.5, -0.4],
          secInt: 0.72, secColor: 0xffb84d,
        },
        animate: (t, dt) => {
          this.stageBoost = Math.max(0, this.stageBoost - (dt || 0.016) * 1.15);
          const strobeSpeed = 4.4 + this.stageBoost * 10.5;
          for (const b of fairyBulbs) {
            b.material.emissiveIntensity = 1.1 + this.stageBoost * 1.15 + Math.sin(t * strobeSpeed + b.userData.phase) * (0.55 + this.stageBoost * 0.45);
          }
          // Musical beat pulse on woofers (amplified on stage touch) & idle Dholak
          const beat = 1 + Math.pow(Math.max(0, Math.sin(t * (6.2 + this.stageBoost * 6.5))), 4) * (0.1 + this.stageBoost * 0.28);
          for (const w of woofers) w.scale.set(beat, beat, 1);
          if ((dholak.userData.touchEnergy || 0) <= 0.005) {
            dholak.scale.set(beat, 1 / Math.sqrt(beat), beat);
          }

          stars.children.forEach((s) => {
            const pulse = 0.85 + Math.sin(t * 2.8 + s.userData.phase) * 0.25;
            s.scale.set(pulse, pulse, 0.3);
          });
        },
      };
    }

    _createPlate4Wedding() {
      const root = new THREE.Group();
      const topProps = new THREE.Group();
      const bottomProps = new THREE.Group();
      const skyProps = new THREE.Group();
      const popItems = [];
      root.add(topProps, bottomProps, skyProps);

      // --- BACKDROP: Jaipur Pink-Sandstone Palace Fort Wall ---
      const fortWall = new THREE.Group();
      fortWall.position.set(0, pageSurfaceY(-1.78), -1.78);
      const mainWall = new THREE.Mesh(new THREE.BoxGeometry(4.78, 0.82, 0.28), this.materials.marble);
      mainWall.position.y = 0.41;
      mainWall.receiveShadow = true;
      this._addCrispEdges(mainWall, 0x8a7962, 0.3, 30);
      fortWall.add(mainWall);
      for (let i = -7; i <= 7; i++) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.2, 0.3), this.materials.marbleShade);
        merlon.position.set(i * 0.31, 0.91, 0);
        this._addCrispEdges(merlon, 0x8a7962, 0.28, 30);
        fortWall.add(merlon);
      }
      for (const dx of [-1.75, 0, 1.75]) {
        const dome = new THREE.Mesh(createOnionDomeGeo(dx === 0 ? 0.44 : 0.31, dx === 0 ? 0.54 : 0.38, 16), this.materials.marble);
        dome.position.set(dx, 0.82, -0.04);
        fortWall.add(dome);
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.16, 6), this.materials.brass);
        sp.position.set(dx, 0.82 + (dx === 0 ? 0.6 : 0.44), -0.04);
        fortWall.add(sp);
      }
      topProps.add(this._registerPopItem(popItems, fortWall, 0.0, -1, 'fort'));

      // --- HERO: Grand Royal Crimson Mandap + Sacred Havan Agni ---
      const mandap = new THREE.Group();
      mandap.position.set(0, pageSurfaceY(-0.38), -0.38);

      const vedi1 = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.1, 1.9), this.materials.sandstoneDark);
      vedi1.position.y = 0.05;
      vedi1.receiveShadow = true;
      this._addCrispEdges(vedi1, 0x5c3b1e, 0.32, 30);
      mandap.add(vedi1);
      const vedi2 = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.08, 1.68), this.materials.marble);
      vedi2.position.y = 0.14;
      vedi2.receiveShadow = true;
      this._addCrispEdges(vedi2, 0x8a7962, 0.28, 30);
      mandap.add(vedi2);

      for (const [px, pz] of [[-0.98, -0.74], [0.98, -0.74], [-0.98, 0.74], [0.98, 0.74]]) {
        const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), this.materials.sandstoneLight);
        pBase.position.set(px, 0.24, pz);
        mandap.add(pBase);
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.074, 1.42, 10), this.materials.crimson);
        p.position.set(px, 0.96, pz);
        p.castShadow = true;
        mandap.add(p);
        const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.09, 0.21), this.materials.brass);
        pCap.position.set(px, 1.64, pz);
        mandap.add(pCap);
        for (let m = 0; m < 6; m++) {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.086, 0.029, 6, 10),
            m % 2 === 0 ? this.materials.marigold : this.materials.saffron
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.set(px, 0.42 + m * 0.215, pz);
          mandap.add(ring);
        }
      }

      mandap.add(createCatenaryGarland(new THREE.Vector3(-0.98, 1.6, 0.74), new THREE.Vector3(0.98, 1.6, 0.74), 0.23, 14, this.materials.marigold, this.materials.jasmine, 0.054));
      mandap.add(createCatenaryGarland(new THREE.Vector3(-0.98, 1.6, -0.74), new THREE.Vector3(-0.98, 1.6, 0.74), 0.18, 10, this.materials.saffron, this.materials.marigold, 0.05));
      mandap.add(createCatenaryGarland(new THREE.Vector3(0.98, 1.6, -0.74), new THREE.Vector3(0.98, 1.6, 0.74), 0.18, 10, this.materials.saffron, this.materials.marigold, 0.05));

      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.78, 0.78, 4), this.materials.crimson);
      canopy.rotation.y = Math.PI / 4;
      canopy.scale.set(1.06, 1, 0.84);
      canopy.position.y = 2.04;
      canopy.castShadow = true;
      this._addCrispEdges(canopy, 0x4f0812, 0.38, 24);
      mandap.add(canopy);

      const canopyRim = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.1, 1.96), this.materials.goldEmissive);
      canopyRim.position.y = 1.68;
      this._addCrispEdges(canopyRim, 0x5c3b14, 0.34, 30);
      mandap.add(canopyRim);

      const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.084, 10, 8), this.materials.brass);
      finialBall.position.y = 2.45;
      const mandapFinial = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.3, 8), this.materials.brass);
      mandapFinial.position.y = 2.64;
      mandap.add(finialBall, mandapFinial);

      // Stepped Havan Kund + Crossed Sandalwood Logs + Crisp Dancing Agni + Fine Rising Sparks
      const kund1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.58), this.materials.sandstoneDark);
      kund1.position.y = 0.23;
      this._addCrispEdges(kund1, 0x4a2912, 0.34, 30);
      const kund2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.1, 0.44), this.materials.terracotta);
      kund2.position.y = 0.31;
      this._addCrispEdges(kund2, 0x4a1d0c, 0.36, 30);
      const embersBed = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.04, 8), this.materials.emberGlow);
      embersBed.position.y = 0.37;
      mandap.add(kund1, kund2, embersBed);

      for (const rotY of [0.4, -0.4, 1.2]) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.29, 6), this.materials.woodDark);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = rotY;
        log.position.y = 0.39;
        mandap.add(log);
      }

      const fireGroup = new THREE.Group();
      fireGroup.position.set(0, 0.4, 0);
      const flameMain = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.46, 7), this.materials.flameGlow);
      flameMain.position.y = 0.22;
      const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.3, 6), this.materials.saffron);
      flameL.position.set(-0.085, 0.14, 0.03);
      const flameR = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 6), this.materials.marigold);
      flameR.position.set(0.085, 0.13, -0.02);
      const fireHalo = this._makeGlowSprite(this.warmGlowTex, 0.36, 0.34);
      fireHalo.position.y = 0.24;
      fireGroup.add(flameMain, flameL, flameR, fireHalo);
      mandap.add(fireGroup);

      // 12 Crisp Tiny Fire Embers drifting up from Havan Agni
      const sparks = [];
      for (let i = 0; i < 12; i++) {
        const sp = this._makeGlowSprite(this.warmGlowTex, 0.048 + (i % 2) * 0.018, 0.65);
        sp.userData.phase = i / 12;
        sp.userData.rad = 0.06 + (i % 4) * 0.03;
        sp.userData.angle = i * 2.1;
        mandap.add(sp);
        sparks.push(sp);
      }

      topProps.add(this._registerPopItem(popItems, mandap, 0.06, -1, 'mandap'));

      // 4 Lush Tropical Banana Palms
      for (const [px, pz] of [[-2.04, -0.88], [2.04, -0.88], [-2.12, 1.2], [2.12, 1.2]]) {
        const palm = this._buildBananaPalm(1.08);
        palm.position.set(px, pageSurfaceY(pz), pz);
        (pz < 0 ? topProps : bottomProps).add(this._registerPopItem(popItems, palm, 0.16, pz < 0 ? -1 : 1, 'tree'));
      }

      // Exact Patrika-Katha Wedding Couple TOGETHER Holding Hands + Pandit Ji beside Mandap + Parents & Baraati
      const weddingPalette = {
        bSkirt: '#941720', bTop: '#6e0e16', bVeil: '#d4333d', bTrim: '#f7d87c', bShoe: '#5e0c12',
        gRobe: '#f2e4c4', gTrim: '#c79232', gStole: '#9e1923', gPant: '#faf3e2', gTurban: '#9e1923', gShoe: '#6e231a',
      };
      const bride = this._createStandee('bride', weddingPalette, { hasVarmala: true, pose: 'welcome' }, 0.98, 0.54);
      bride.position.x = -0.27;
      bride.position.z = 0.54;
      const groom = this._createStandee('groom', weddingPalette, { hasVarmala: true, hasTurban: true, pose: 'welcome' }, 1.0, 0.54);
      groom.position.x = 0.27;
      groom.position.z = 0.54;

      const panditJi = this._createStandee('pandit', {}, { isSeated: true, prop: 'pothi' }, 0.74, 0.64);
      panditJi.position.set(-0.96, pageSurfaceY(0.64), 0.64);
      panditJi.rotation.y = 0.34;

      const vivahMother = this._createStandee('elder_woman', {
        bSkirt: '#A81C3E', bTop: '#731028', bVeil: '#F4B858', bTrim: '#FFE699', bShoe: '#5C0E20',
      }, { prop: 'bless', facing: 1 }, 0.84, 0.88);
      vivahMother.position.set(-1.58, pageSurfaceY(0.88), 0.88);
      vivahMother.rotation.y = 0.32;

      const vivahFather = this._createStandee('elder_man', {
        gRobe: '#F6E8CC', gTrim: '#C9902C', gStole: '#9E1B32', gPant: '#FBF4E4', gTurban: '#C8263C', gShoe: '#6A281A',
      }, { pose: 'bless', hasTurban: true }, 0.86, 0.76);
      vivahFather.position.set(1.42, pageSurfaceY(0.76), 0.76);
      vivahFather.rotation.y = -0.28;

      const baraatiWoman = this._createStandee('guest_woman', {
        bSkirt: '#D6457A', bTop: '#96234F', bVeil: '#FAD17A', bTrim: '#FFF0B3', bShoe: '#75183C',
      }, { pose: 'cheer', facing: 1 }, 0.78, 1.56);
      baraatiWoman.position.set(-1.14, pageSurfaceY(1.56), 1.56);
      baraatiWoman.rotation.y = 0.2;

      const baraatiMan = this._createStandee('guest_man', {
        gRobe: '#EA8D24', gTrim: '#F7D774', gStole: '#9E1923', gPant: '#FAF2E1', gTurban: '#D6457A', gShoe: '#6B2A18',
      }, { pose: 'cheer', hasTurban: true }, 0.8, 1.56);
      baraatiMan.position.set(1.14, pageSurfaceY(1.56), 1.56);
      baraatiMan.rotation.y = -0.2;

      bottomProps.add(
        this._registerPopItem(popItems, bride, 0.22, 1, 'bride'),
        this._registerPopItem(popItems, groom, 0.24, 1, 'groom'),
        this._registerPopItem(popItems, panditJi, 0.25, 1, 'pandit'),
        this._registerPopItem(popItems, vivahMother, 0.27, 1, 'elder'),
        this._registerPopItem(popItems, vivahFather, 0.28, 1, 'elder'),
        this._registerPopItem(popItems, baraatiWoman, 0.33, 1, 'guest'),
        this._registerPopItem(popItems, baraatiMan, 0.34, 1, 'guest')
      );

      for (const cx of [-0.34, 0.34]) {
        const seatG = new THREE.Group();
        seatG.position.set(cx, pageSurfaceY(1.06), 1.06);
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.38), this.materials.crimson);
        seat.position.y = 0.045;
        const sTrim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.4), this.materials.goldEmissive);
        sTrim.position.y = 0.095;
        seatG.add(seat, sTrim);
        bottomProps.add(this._registerPopItem(popItems, seatG, 0.28, 1, 'bench'));
      }

      const kL = this._buildKalash(1.1);
      kL.position.set(-1.38, pageSurfaceY(1.15), 1.15);
      const kR = this._buildKalash(1.1);
      kR.position.set(1.38, pageSurfaceY(1.15), 1.15);
      bottomProps.add(
        this._registerPopItem(popItems, kL, 0.3, 1, 'kalash'),
        this._registerPopItem(popItems, kR, 0.3, 1, 'kalash')
      );

      const diyas = [];
      for (let i = 0; i < 4; i++) {
        for (const side of [-0.64, 0.64]) {
          const dz = 0.72 + i * 0.33;
          const diya = this._buildDiya(1.1, true);
          diya.position.set(side, pageSurfaceY(dz), dz);
          bottomProps.add(this._registerPopItem(popItems, diya, 0.32 + i * 0.02, 1, 'diya'));
          diyas.push(diya);
        }
      }

      bottomProps.add(
        this._registerPopItem(popItems, this._buildFlowerCluster(-1.55, 1.72, this.materials.marigold), 0.36, 1, 'flower'),
        this._registerPopItem(popItems, this._buildFlowerCluster(1.55, 1.72, this.materials.crimson), 0.38, 1, 'flower')
      );

      // 6 Floating Golden Sky Lanterns slowly ascending behind the Jaipur palace fort
      const skyLanterns = [];
      for (let i = 0; i < 6; i++) {
        const sl = this._buildSkyLantern();
        sl.userData.baseX = -1.9 + i * 0.76;
        sl.userData.phase = i * 0.17;
        sl.position.set(sl.userData.baseX, 1.4, -HALF_D - 0.16);
        skyProps.add(sl);
        skyLanterns.push(sl);
      }

      const stars = this._buildStarsGroup(14);
      skyProps.add(stars);

      // Festive Indian Wedding Sky-Rocket Fireworks (Shaadi Aatishbaazi) launching behind the Jaipur fort!
      const skyRockets = this._buildWeddingSkyRockets();
      skyProps.add(skyRockets.group);

      const textures = this._makePlateTextures(3);
      return {
        root, topProps, bottomProps, skyProps, popItems, textures,
        mood: {
          keyColor: 0xffe8c2, keyInt: 1.62, hemiInt: 0.52,
          accentInt: 1.15, accentColor: 0xff8c2a, accentPos: [0, 1.15, -0.35],
          secInt: 0.28, secColor: 0xffb85c,
        },
        animate: (t, dt) => {
          this.fireBoost = Math.max(0, this.fireBoost - (dt || 0.016) * 0.95);
          const flicker = 1 + this.fireBoost * 0.85 + Math.sin(t * 11.3) * 0.16 + Math.cos(t * 17.1) * 0.1;
          fireGroup.scale.set(1 + this.fireBoost * 0.3, flicker, 1 + this.fireBoost * 0.3);
          flameMain.rotation.y = t * (1.6 + this.fireBoost * 4.2);
          fireHalo.material.opacity = 0.28 + this.fireBoost * 0.42 + Math.sin(t * 12) * 0.08;
          const rocketGlow = skyRockets.update(t);
          if (this.currentPlate === 3 && !this.isFlipping) {
            this.accentLight.intensity = 1.05 + this.fireBoost * 1.45 + Math.sin(t * 10.6) * 0.22;
            this.secondaryLight.color.setHex(rocketGlow.peakFlash > 0.08 ? rocketGlow.peakColor : 0xffb85c);
            this.secondaryLight.intensity = 0.28 + rocketGlow.peakFlash * 0.72;
          }
          for (const sp of sparks) {
            const prog = (t * (0.45 + this.fireBoost * 0.5) + sp.userData.phase) % 1;
            const ang = sp.userData.angle + t * 1.4;
            sp.position.set(
              Math.cos(ang) * sp.userData.rad * (1 + prog * (1.4 + this.fireBoost * 0.9)),
              0.5 + prog * (1.45 + this.fireBoost * 0.55),
              Math.sin(ang) * sp.userData.rad * (1 + prog * (1.4 + this.fireBoost * 0.9))
            );
            sp.material.opacity = Math.sin(prog * Math.PI) * 0.92;
          }
          for (const sl of skyLanterns) {
            const p = (t * 0.08 + sl.userData.phase) % 1;
            sl.position.y = 0.9 + p * 1.9;
            sl.position.x = sl.userData.baseX + Math.sin(t * 0.7 + sl.userData.phase * 10) * 0.16;
          }
          for (let i = 0; i < diyas.length; i++) {
            const d = diyas[i];
            d.userData.flameBoost = Math.max(0, (d.userData.flameBoost || 0) - (dt || 0.016) * 1.4);
            const fl = d.userData.flame;
            if (fl) fl.scale.y = 0.86 + d.userData.flameBoost * 1.15 + Math.sin(t * 9 + i * 1.3) * 0.22;
          }
          stars.children.forEach((s) => {
            const pulse = 0.85 + Math.sin(t * 2.4 + s.userData.phase) * 0.28;
            s.scale.set(pulse, pulse, 0.3);
          });
        },
      };
    }

    _createPlate5Finale() {
      const root = new THREE.Group();
      const topProps = new THREE.Group();
      const bottomProps = new THREE.Group();
      const skyProps = new THREE.Group();
      const popItems = [];
      root.add(topProps, bottomProps, skyProps);

      // --- LIVE ANIMATED SHIMMERING 3D AMBER BAVDI STEPWELL POOL ---
      const lakeWaterMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(FULL_W - 0.62, HALF_D + 0.36),
        this.materials.lakeWater
      );
      lakeWaterMesh.rotation.x = -Math.PI / 2;
      lakeWaterMesh.position.set(0, 0.032, -HALF_D * 0.38);
      lakeWaterMesh.receiveShadow = true;
      topProps.add(lakeWaterMesh);

      // --- JAIPUR STEPPED BAORI SIDE TERRACES (Chand Baori / Amber Bavdi Heritage) ---
      for (const side of [-1, 1]) {
        const baoriWing = new THREE.Group();
        baoriWing.position.set(side * 2.18, 0.035, -0.78);
        for (let step = 0; step < 3; step++) {
          const w = 0.42 - step * 0.1;
          const h = 0.14 + step * 0.12;
          const tier = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, 1.54),
            step % 2 === 0 ? this.materials.sandstone : this.materials.palaceDeep
          );
          tier.position.set(side * (step * 0.05), h * 0.5, 0);
          tier.castShadow = true;
          this._addCrispEdges(tier, 0x6b2f28, 0.36, 30);
          baoriWing.add(tier);
        }
        topProps.add(this._registerPopItem(popItems, baoriWing, 0.08, -1, 'baori'));
      }

      // --- HERO: Illuminated Jaipur Chandra Mahal Jharokha Pavilion ---
      const palace = new THREE.Group();
      palace.position.set(0, 0.035, -1.78);

      const pPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.14, 0.56), this.materials.marbleShade);
      pPlinth.position.y = 0.07;
      this._addCrispEdges(pPlinth, 0x6b2f28, 0.32, 30);
      palace.add(pPlinth);

      const pMain = new THREE.Mesh(new THREE.BoxGeometry(2.84, 1.0, 0.46), this.materials.sandstone);
      pMain.position.y = 0.63;
      pMain.castShadow = true;
      this._addCrispEdges(pMain, 0x6b2f28, 0.38, 30);
      palace.add(pMain);

      const pUpper = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.44, 0.38), this.materials.palaceWarm);
      pUpper.position.y = 1.32;
      this._addCrispEdges(pUpper, 0x6b2f28, 0.38, 30);
      palace.add(pUpper);

      for (const wx of [-1.76, 1.76]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.76, 0.4), this.materials.palaceDeep);
        wing.position.set(wx, 0.51, 0.02);
        wing.castShadow = true;
        this._addCrispEdges(wing, 0x6b2f28, 0.36, 30);
        palace.add(wing);
        const wDome = new THREE.Mesh(createOnionDomeGeo(0.29, 0.36, 14), this.materials.marble);
        wDome.position.set(wx, 0.89, 0.02);
        palace.add(wDome);
        const wSpire = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.15, 6), this.materials.brass);
        wSpire.position.set(wx, 1.29, 0.02);
        palace.add(wSpire);
      }

      for (const [dx, dy, r, h] of [[0, 1.52, 0.38, 0.48], [-0.66, 1.5, 0.23, 0.3], [0.66, 1.5, 0.23, 0.3]]) {
        const dome = new THREE.Mesh(createOnionDomeGeo(r, h, 16), this.materials.marble);
        dome.position.set(dx, dy, 0);
        palace.add(dome);
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 6), this.materials.brass);
        sp.position.set(dx, dy + h + 0.05, 0);
        palace.add(sp);
      }

      for (let row = 0; row < 2; row++) {
        for (let i = -5; i <= 5; i++) {
          const win = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.18), this.materials.lampGlow);
          win.position.set(i * 0.225, 0.43 + row * 0.37, 0.24);
          palace.add(win);
        }
      }
      for (let i = -2; i <= 2; i++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.105, 0.16), this.materials.lampGlow);
        win.position.set(i * 0.24, 1.32, 0.2);
        palace.add(win);
      }
      topProps.add(this._registerPopItem(popItems, palace, 0.0, -1, 'palace'));

      // Two Sculpted Golden Brass Floating Lotus Urli Bowls on the Stepwell Pool
      const buildFloatingLotusUrli = (x, z) => {
        const u = new THREE.Group();
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.09, 14), this.materials.brass);
        bowl.position.y = 0.045;
        this._addCrispEdges(bowl, 0x5c3a0e, 0.32, 28);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 16), this.materials.goldEmissive);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.092;
        u.add(bowl, rim);
        // Sculpted rose-gold & marigold lotus crown inside urli
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          const petal = new THREE.Mesh(
            new THREE.ConeGeometry(0.048, 0.12, 5),
            p % 2 === 0 ? this.materials.crimson : this.materials.marigold
          );
          petal.position.set(Math.cos(a) * 0.09, 0.115, Math.sin(a) * 0.09);
          petal.rotation.z = -Math.cos(a) * 0.55;
          petal.rotation.x = Math.sin(a) * 0.55;
          u.add(petal);
        }
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 6), this.materials.flameGlow);
        flame.position.y = 0.14;
        u.add(flame);
        u.position.set(x, 0.038, z);
        u.userData.baseX = x;
        u.userData.flame = flame;
        return u;
      };
      const urli1 = buildFloatingLotusUrli(1.18, -0.84);
      const urli2 = buildFloatingLotusUrli(-1.22, -0.96);
      topProps.add(
        this._registerPopItem(popItems, urli1, 0.14, -1, 'urli'),
        this._registerPopItem(popItems, urli2, 0.16, -1, 'urli')
      );

      // Floating Cream Monogram / Custom Portrait Pavilion over Amber Bavdi
      const bannerGroup = new THREE.Group();
      bannerGroup.position.set(0, 0.035, -0.24);
      for (const sx of [-0.76, 0.76]) {
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.04, 7), this.materials.brass);
        stand.position.set(sx, 0.5, 0);
        bannerGroup.add(stand);
      }
      this.finaleBannerMat = new THREE.MeshStandardMaterial({
        map: createBannerTexture(this.meta.initials, this.meta.coupleLine, this.meta.photoImg),
        roughness: 0.62,
        metalness: 0.05,
        side: THREE.DoubleSide,
      });
      const bannerBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.02), this.finaleBannerMat);
      bannerBoard.position.y = 0.74;
      bannerBoard.castShadow = true;
      bannerGroup.add(bannerBoard);
      topProps.add(this._registerPopItem(popItems, bannerGroup, 0.1, -1, 'banner'));

      // --- BOTTOM HALF: Twin Jaipur Chhatris, Couple Standees, Diyas & Lanterns ---
      const chhatriL = this._buildChhatri(0.94, false);
      chhatriL.position.set(-1.86, pageSurfaceY(1.18), 1.18);
      const chhatriR = this._buildChhatri(0.94, false);
      chhatriR.position.set(1.86, pageSurfaceY(1.18), 1.18);
      bottomProps.add(
        this._registerPopItem(popItems, chhatriL, 0.18, 1, 'chhatri'),
        this._registerPopItem(popItems, chhatriR, 0.2, 1, 'chhatri')
      );

      // Exact Patrika-Katha Finale Couple TOGETHER Holding Hands + Blessing Elders & Friends
      const finalePalette = {
        bSkirt: '#941720', bTop: '#6e0e16', bVeil: '#d4333d', bTrim: '#f7d87c', bShoe: '#5e0c12',
        gRobe: '#f2e4c4', gTrim: '#c79232', gStole: '#9e1923', gPant: '#faf3e2', gTurban: '#9e1923', gShoe: '#6e231a',
      };
      const bride = this._createStandee('bride', finalePalette, { hasVarmala: true, pose: 'welcome' }, 0.96, 0.82);
      bride.position.x = -0.27;
      bride.position.z = 0.82;
      const groom = this._createStandee('groom', finalePalette, { hasVarmala: true, hasTurban: true, pose: 'welcome' }, 0.98, 0.82);
      groom.position.x = 0.27;
      groom.position.z = 0.82;

      const finaleElderW = this._createStandee('elder_woman', {
        bSkirt: '#B8364A', bTop: '#7D1E2E', bVeil: '#F5C469', bTrim: '#FFE8A3', bShoe: '#5E1622',
      }, { prop: 'flower', facing: 1 }, 0.82, 1.06);
      finaleElderW.position.set(-1.18, pageSurfaceY(1.06), 1.06);
      finaleElderW.rotation.y = 0.26;

      const finaleElderM = this._createStandee('elder_man', {
        gRobe: '#F4E5C8', gTrim: '#C99230', gStole: '#9E1B32', gPant: '#FAF3E4', gTurban: '#D46224', gShoe: '#6A2D18',
      }, { pose: 'bless', hasTurban: true }, 0.84, 1.06);
      finaleElderM.position.set(1.18, pageSurfaceY(1.06), 1.06);
      finaleElderM.rotation.y = -0.26;

      const finaleFriendW = this._createStandee('guest_woman', {
        bSkirt: '#1F6D78', bTop: '#134B54', bVeil: '#F2C063', bTrim: '#FFE699', bShoe: '#103A40',
      }, { pose: 'cheer', facing: 1 }, 0.76, 1.56);
      finaleFriendW.position.set(-0.88, pageSurfaceY(1.56), 1.56);
      finaleFriendW.rotation.y = 0.22;

      const finaleFriendM = this._createStandee('guest_man', {
        gRobe: '#283868', gTrim: '#ECC056', gStole: '#D94A64', gPant: '#F6ECD8', gTurban: null, gShoe: '#382218',
      }, { pose: 'cheer', hasTurban: false }, 0.78, 1.56);
      finaleFriendM.position.set(0.88, pageSurfaceY(1.56), 1.56);
      finaleFriendM.rotation.y = -0.22;

      bottomProps.add(
        this._registerPopItem(popItems, bride, 0.24, 1, 'bride'),
        this._registerPopItem(popItems, groom, 0.26, 1, 'groom'),
        this._registerPopItem(popItems, finaleElderW, 0.28, 1, 'elder'),
        this._registerPopItem(popItems, finaleElderM, 0.29, 1, 'elder'),
        this._registerPopItem(popItems, finaleFriendW, 0.32, 1, 'guest'),
        this._registerPopItem(popItems, finaleFriendM, 0.33, 1, 'guest')
      );

      const diyas = [];
      for (const dx of [-1.08, -0.56, 0, 0.56, 1.08]) {
        const diya = this._buildDiya(1.08, true);
        diya.position.set(dx, pageSurfaceY(0.52), 0.52);
        bottomProps.add(this._registerPopItem(popItems, diya, 0.3, 1, 'diya'));
        diyas.push(diya);
      }

      const floatDiyas = [];
      for (const [fx, fz] of [[-0.92, -0.58], [0.82, -0.46], [-0.36, -0.82], [0.42, -0.96]]) {
        const fd = this._buildDiya(0.76, true);
        fd.position.set(fx, 0.04, fz);
        fd.userData.baseX = fx;
        topProps.add(fd);
        floatDiyas.push(fd);
      }

      for (const lx of [-1.92, 1.92]) {
        const lan = this._buildLantern(this.materials.crimson);
        lan.position.set(lx, pageSurfaceY(1.78), 1.78);
        bottomProps.add(this._registerPopItem(popItems, lan, 0.34, 1, 'lantern'));
      }

      // 8 Floating Golden Sky Lanterns ascending over Amber Bavdi!
      const skyLanterns = [];
      for (let i = 0; i < 8; i++) {
        const sl = this._buildSkyLantern();
        sl.userData.baseX = -2.1 + i * 0.6;
        sl.userData.phase = i * 0.13;
        sl.position.set(sl.userData.baseX, 1.1, -HALF_D - 0.18 + (i % 2) * 0.14);
        skyProps.add(sl);
        skyLanterns.push(sl);
      }

      // Luminous Full Moon with Craters + Stars
      const moonGroup = new THREE.Group();
      const fullMoon = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 24), this.materials.moonCream);
      fullMoon.rotation.x = Math.PI / 2;
      moonGroup.add(fullMoon);
      for (const [cx, cy, cr] of [[-0.14, 0.12, 0.095], [0.16, -0.08, 0.08], [-0.04, -0.18, 0.058]]) {
        const crMesh = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, 0.07, 10), this.materials.moonCrater);
        crMesh.rotation.x = Math.PI / 2;
        crMesh.position.set(cx, cy, 0.005);
        moonGroup.add(crMesh);
      }
      moonGroup.position.set(1.26, 2.1, -HALF_D - 0.14);
      skyProps.add(moonGroup);

      const stars = this._buildStarsGroup(14);
      skyProps.add(stars);

      const textures = this._makePlateTextures(4);
      return {
        root, topProps, bottomProps, skyProps, popItems, textures,
        mood: {
          keyColor: 0xf4ecff, keyInt: 1.66, hemiInt: 0.56,
          accentInt: 0.72, accentColor: 0xffc666, accentPos: [0, 1.25, -1.2],
          secInt: 0.26, secColor: 0xa4d8ff,
        },
        animate: (t, dt) => {
          // Live animated shimmering water ripples across Amber Bavdi stepwell pool
          this.waterBumpTex.offset.y = (t * 0.06) % 1;
          this.waterBumpTex.offset.x = Math.sin(t * 0.22) * 0.08;

          for (const [u, dir, freq] of [[urli1, 1, 2.1], [urli2, -1, 1.9]]) {
            u.userData.spinBoost = Math.max(0, (u.userData.spinBoost || 0) - (dt || 0.016) * 1.15);
            u.userData.spinAngle = (u.userData.spinAngle || 0) + (dt || 0.016) * (0.28 + u.userData.spinBoost * 7.8) * dir;
            u.position.x = u.userData.baseX + (dir > 0 ? Math.sin(t * 0.72) : Math.cos(t * 0.62)) * 0.1;
            u.position.y = 0.038 + Math.sin(t * freq) * 0.01 + u.userData.spinBoost * 0.065;
            u.rotation.y = u.userData.spinAngle;
            if (u.userData.flame) {
              u.userData.flame.scale.y = 1 + u.userData.spinBoost * 0.8 + Math.sin(t * 9) * 0.15;
            }
          }

          for (const sl of skyLanterns) {
            const p = (t * 0.075 + sl.userData.phase) % 1;
            sl.position.y = 0.85 + p * 2.05;
            sl.position.x = sl.userData.baseX + Math.sin(t * 0.65 + sl.userData.phase * 12) * 0.18;
          }
          for (let i = 0; i < diyas.length; i++) {
            const d = diyas[i];
            d.userData.flameBoost = Math.max(0, (d.userData.flameBoost || 0) - (dt || 0.016) * 1.4);
            const fl = d.userData.flame;
            if (fl) fl.scale.y = 0.88 + d.userData.flameBoost * 1.15 + Math.sin(t * 8.5 + i) * 0.18;
          }
          for (let i = 0; i < floatDiyas.length; i++) {
            const fd = floatDiyas[i];
            fd.position.x = fd.userData.baseX + Math.sin(t * 0.8 + i * 1.7) * 0.09;
            fd.position.y = 0.04 + Math.sin(t * 2.2 + i) * 0.01;
          }
          stars.children.forEach((s) => {
            const pulse = 0.85 + Math.sin(t * 2.3 + s.userData.phase) * 0.25;
            s.scale.set(pulse, pulse, 0.3);
          });
        },
      };
    }

    _buildCelebrationPetals() {
      const petalGeo = new THREE.PlaneGeometry(0.11, 0.15);
      const colors = [0xfdc42c, 0xf58c1e, 0xd83244, 0xfdf2d4, 0xff88b4];
      this.petalGroup = new THREE.Group();
      for (let i = 0; i < 40; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: colors[i % colors.length],
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
        });
        const mesh = new THREE.Mesh(petalGeo, mat);
        this.petalGroup.add(mesh);
        this.petals.push({
          mesh,
          vel: new THREE.Vector3(),
          spin: new THREE.Vector3(),
          life: 0,
          maxLife: 1,
        });
      }
      this.bookRoot.add(this.petalGroup);
    }

    _buildAmbientMotes() {
      // Intentionally kept clean (zero foggy floating sprite blobs obstructing miniature architectural clarity)
      this.moteGroup = new THREE.Group();
      this.motes = [];
    }

    _burstPetals(originY = 1.05, originZ = -0.35, power = 1.0, originX = 0) {
      for (const p of this.petals) {
        p.mesh.position.set(
          originX + (Math.random() - 0.5) * 0.9,
          originY + Math.random() * 0.38,
          originZ + (Math.random() - 0.5) * 0.45
        );
        p.vel.set(
          (Math.random() - 0.5) * 2.5 * power,
          (1.2 + Math.random() * 1.55) * power,
          (0.35 + Math.random() * 1.2) * power
        );
        p.spin.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        p.life = 1.0;
        p.maxLife = 1.2 + Math.random() * 0.65;
        p.mesh.material.opacity = 1;
      }
    }

    _getMotionDecay(touchType) {
      switch (touchType) {
        case 'bride':
        case 'peacock':
        case 'urli':
          return 1.02;
        case 'elephant':
        case 'parasol':
        case 'kalash':
          return 1.05;
        case 'groom':
        case 'mandap':
          return 1.08;
        case 'dholak':
          return 1.12;
        case 'tree':
        case 'jhoola':
        case 'stage':
          return 1.15;
        case 'haveli':
        case 'palace':
        case 'fort':
        case 'chhatri':
        case 'baori':
          return 1.18;
        case 'banner':
        case 'sign':
        case 'diya':
        case 'lantern':
        case 'lamp':
          return 1.22;
        case 'flower':
        case 'lotus':
          return 1.25;
        case 'lounge':
        case 'bench':
          return 1.32;
        default:
          return 1.25;
      }
    }

    _triggerPropTouchEffect(propObj, hitWorldPoint) {
      if (!propObj) return;
      const touchType = propObj.userData.touchType || 'prop';

      // Pure category-specific 3D physical motion ONLY (zero rings, sparkles, flashes, or confetti)
      propObj.userData.touchEnergy = 1.0;
      propObj.userData.touchProg = 0;
      propObj.userData.touchPhase = 0;
      propObj.userData.touchDecay = this._getMotionDecay(touchType);
      if (!this.activeTouchProps.includes(propObj)) {
        this.activeTouchProps.push(propObj);
      }

      // Physical articulated prop choreography hooks
      if (touchType === 'jhoola') {
        this.swingBoost = Math.min(1.85, this.swingBoost + 1.35);
      } else if (touchType === 'elephant') {
        propObj.userData.trunkBoost = 1.0;
      } else if (touchType === 'mandap') {
        this.fireBoost = 1.0;
      } else if (touchType === 'stage') {
        this.stageBoost = 1.0;
      } else if (touchType === 'haveli') {
        this.haveliPeek = 1.0;
      } else if (touchType === 'urli') {
        propObj.userData.spinBoost = 1.0;
      } else if (touchType === 'diya') {
        propObj.userData.flameBoost = 1.0;
      }

      if (this.callbacks.onPropTouch) {
        const pos = hitWorldPoint ? _tmpLocalPos.copy(hitWorldPoint) : propObj.position;
        this.callbacks.onPropTouch({ plate: this.currentPlate, touchType, x: pos.x, y: pos.y });
      }
    }

    // ---------- Authentic Per-Prop Staggered Origami Pop-Up Kinematics ----------

    _setPlatePopAmount(plateIndex, amount) {
      const p = this.plates[plateIndex];
      if (!p) return;
      const clamped = THREE.MathUtils.clamp(amount, 0, 1.15);
      p.root.visible = clamped > 0.008;
      if (!p.root.visible) return;

      // Each individual prop unfolds from flat on the cardstock page up to 3D upright with staggered spring bounce!
      const items = p.popItems || [];
      for (let i = 0; i < items.length; i++) {
        const obj = items[i];
        const delay = obj.userData.popDelay || 0;
        const localRaw = THREE.MathUtils.clamp((clamped - delay * 0.48) / Math.max(0.25, 1 - delay * 0.48), 0, 1);
        const sprung = localRaw > 0 ? Math.max(0.001, easeOutBack(localRaw)) : 0.001;
        const foldAngle = (1 - Math.min(1, localRaw)) * (Math.PI * 0.46) * (obj.userData.foldDir || -1);

        obj.position.y = obj.userData.basePosY || 0;
        obj.scale.set(
          obj.userData.baseScaleX,
          obj.userData.baseScaleY * Math.min(1.12, sprung),
          obj.userData.baseScaleZ
        );
        obj.rotation.x = obj.userData.baseRotX + foldAngle;
        if (obj.userData.touchType !== 'urli') {
          obj.rotation.y = obj.userData.baseRotY || 0;
        }
        obj.rotation.z = obj.userData.baseRotZ || 0;
      }

      const skyAmt = THREE.MathUtils.clamp(clamped, 0, 1);
      p.skyProps.scale.set(1, Math.max(0.001, skyAmt), 1);
      p.skyProps.position.y = (1 - skyAmt) * -0.68;
    }

    _applyPlateState(plateIndex, popAmount = 1) {
      for (let i = 0; i < this.plates.length; i++) {
        if (this.plates[i]) this._setPlatePopAmount(i, i === plateIndex ? popAmount : 0);
      }
      const p = this.plates[plateIndex];
      this.topBedMat.map = p.textures.top;
      this.topBedMat.needsUpdate = true;
      this.bottomBedMat.map = p.textures.bottom;
      this.bottomBedMat.needsUpdate = true;
      this.turningPivot.visible = false;

      this.keyLight.color.setHex(p.mood.keyColor);
      this.keyLight.intensity = p.mood.keyInt;
      this.hemiLight.intensity = p.mood.hemiInt;
      this.accentLight.color.setHex(p.mood.accentColor);
      this.accentLight.intensity = p.mood.accentInt;
      if (p.mood.accentPos) {
        this.accentLight.position.set(p.mood.accentPos[0], p.mood.accentPos[1], p.mood.accentPos[2]);
      }
      this.secondaryLight.color.setHex(p.mood.secColor || 0xffffff);
      this.secondaryLight.intensity = p.mood.secInt || 0;
    }

    goToPlate(nextIndex) {
      const clamped = THREE.MathUtils.clamp(nextIndex, 0, this.plates.length - 1);
      if (clamped === this.currentPlate && !this.isFlipping) return false;
      if (this.isFlipping) {
        this.currentPlate = this.targetPlate;
        this._applyPlateState(this.currentPlate, 1);
        this.isFlipping = false;
      }
      if (clamped === this.currentPlate) return false;

      this._ensurePlate(clamped);
      this.targetPlate = clamped;
      this.flipDir = clamped > this.currentPlate ? 1 : -1;
      this.flipProgress = 0;
      this.isFlipping = true;

      const fromPlate = this.plates[this.currentPlate];
      const toPlate = this.plates[this.targetPlate];

      if (this.flipDir === 1) {
        this.topBedMat.map = fromPlate.textures.top;
        this.bottomBedMat.map = toPlate.textures.bottom;
        this.turnFrontMat.map = fromPlate.textures.bottom;
        this.turnBackMat.map = toPlate.textures.top;
        this.turningPivot.rotation.x = 0;
      } else {
        this.topBedMat.map = toPlate.textures.top;
        this.bottomBedMat.map = fromPlate.textures.bottom;
        this.turnFrontMat.map = toPlate.textures.bottom;
        this.turnBackMat.map = fromPlate.textures.top;
        this.turningPivot.rotation.x = -Math.PI;
      }

      this.topBedMat.needsUpdate = true;
      this.bottomBedMat.needsUpdate = true;
      this.turnFrontMat.needsUpdate = true;
      this.turnBackMat.needsUpdate = true;
      this.turningPivot.visible = true;

      // Smoothly return 3D camera orbit, elevation, zoom & lift to front-facing framing for the new chapter
      this.resetView();
      this.activeTouchProps.length = 0;

      if (this.callbacks.onPlateChange) this.callbacks.onPlateChange(this.targetPlate);
      if (this.callbacks.onPageTurnSound) this.callbacks.onPageTurnSound();
      return true;
    }

    ringBell(autoOpen = true) {
      this.bellVelocity = 9.0;
      this.doorTargetOpen = 1;
      this._burstPetals(1.05, -0.45, 1.05);
      for (const br of this.bellRings) br.life = 1.0;

      if (this.callbacks.onBellRing) this.callbacks.onBellRing();
      if (autoOpen && this.currentPlate === 0 && !this.isFlipping && !this.bellTriggeredAdvance) {
        this.bellTriggeredAdvance = true;
        window.setTimeout(() => {
          if (!this.disposed && this.currentPlate === 0) {
            this.goToPlate(1);
          }
          window.setTimeout(() => {
            this.doorTargetOpen = 0;
            this.bellTriggeredAdvance = false;
          }, 700);
        }, 720);
      }
    }

    updateCustomization(meta = {}) {
      let needsPlateTex = false;
      let needsBannerTex = false;

      if (meta.city && meta.city !== this.meta.city) {
        this.meta.city = meta.city;
        needsPlateTex = true;
      }
      if (Array.isArray(meta.venues) && meta.venues.length === 5) {
        if (meta.venues.some((v, i) => v !== this.meta.venues[i])) {
          this.meta.venues = [...meta.venues];
          needsPlateTex = true;
        }
      }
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
          img.onload = () => {
            this.meta.photoImg = img;
            this._refreshFinaleBanner();
          };
          img.onerror = () => {
            this.meta.photoImg = null;
            this._refreshFinaleBanner();
          };
          img.src = meta.couplePhotoUrl;
        } else {
          this.meta.photoImg = null;
          needsBannerTex = true;
        }
      }

      if (needsPlateTex) {
        for (let i = 0; i < this.plates.length; i++) {
          if (!this.plates[i]) continue;
          this.plates[i].textures.top.dispose();
          this.plates[i].textures.bottom.dispose();
          this.plates[i].textures = this._makePlateTextures(i);
        }
        if (!this.isFlipping) this._applyPlateState(this.currentPlate, 1);
      }
      if (needsBannerTex) this._refreshFinaleBanner();
    }

    _refreshFinaleBanner() {
      if (!this.finaleBannerMat) return;
      if (this.finaleBannerMat.map) this.finaleBannerMat.map.dispose();
      this.finaleBannerMat.map = createBannerTexture(
        this.meta.initials,
        this.meta.coupleLine,
        this.meta.photoImg
      );
      this.finaleBannerMat.needsUpdate = true;
    }

    // ---------- Pointer, Drag-Orbit, Swipe, ResizeObserver & Tap Interactions ----------

    _raycastActiveProp(nx, ny) {
      const plate = this.plates[this.currentPlate];
      if (!plate || !plate.popItems || !plate.popItems.length) return null;
      this.mouseNdc.set(nx, ny);
      this.raycaster.setFromCamera(this.mouseNdc, this.camera);
      const hits = this.raycaster.intersectObjects(plate.popItems, true);
      if (!hits.length) return null;
      for (let i = 0; i < hits.length; i++) {
        const hit = hits[i];
        let cur = hit.object;
        while (cur) {
          if (cur.userData && cur.userData.popOwner) {
            return { prop: cur.userData.popOwner, point: hit.point };
          }
          if (plate.popItems.includes(cur)) {
            return { prop: cur, point: hit.point };
          }
          cur = cur.parent;
        }
      }
      return null;
    }

    _bindEvents() {
      const dom = this.renderer.domElement;
      const activePointers = new Map();
      let downX = 0, downY = 0, prevX = 0, prevY = 0, isDown = false, isLiftMode = false;
      let totalMove = 0;
      let pinchStartDist = 0, pinchStartZoom = 1, pinchPrevMidY = 0;

      const getTwoPointers = () => {
        const pts = Array.from(activePointers.values());
        return pts.length >= 2 ? [pts[0], pts[1]] : null;
      };

      this._onPointerDown = (e) => {
        activePointers.set(e.pointerId ?? 0, { x: e.clientX, y: e.clientY });
        if (dom.setPointerCapture && e.pointerId !== undefined) {
          try { dom.setPointerCapture(e.pointerId); } catch {}
        }

        if (activePointers.size === 1) {
          isDown = true;
          isLiftMode = e.button === 2 || !!e.shiftKey;
          downX = prevX = e.clientX;
          downY = prevY = e.clientY;
          totalMove = 0;
          this.orbitVelYaw = 0;
        } else if (activePointers.size === 2) {
          isDown = false;
          const pair = getTwoPointers();
          if (pair) {
            pinchStartDist = Math.max(10, Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y));
            pinchStartZoom = this.zoomTargetScale;
            pinchPrevMidY = (pair[0].y + pair[1].y) * 0.5;
          }
        }
      };

      this._onPointerMove = (e) => {
        const rect = dom.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        this.pointerTargetX = THREE.MathUtils.clamp(nx, -1, 1);
        this.pointerTargetY = THREE.MathUtils.clamp(ny, -1, 1);

        if (activePointers.has(e.pointerId ?? 0)) {
          activePointers.set(e.pointerId ?? 0, { x: e.clientX, y: e.clientY });
        }

        // 2-finger pinch-to-zoom + vertical 3D lift of the whole diorama
        if (activePointers.size >= 2) {
          const pair = getTwoPointers();
          if (pair) {
            const dist = Math.max(10, Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y));
            const scaleFactor = dist / Math.max(10, pinchStartDist);
            this.zoomTargetScale = THREE.MathUtils.clamp(pinchStartZoom * scaleFactor, 0.68, 1.95);

            const midY = (pair[0].y + pair[1].y) * 0.5;
            const dMidY = midY - pinchPrevMidY;
            pinchPrevMidY = midY;
            const dLift = (-dMidY / Math.max(180, rect.height * 0.45)) * this.maxLiftY;
            this.liftTargetY = THREE.MathUtils.clamp(this.liftTargetY + dLift, -0.25, this.maxLiftY);
            totalMove = 999;
          }
          dom.style.cursor = 'grabbing';
          return;
        }

        // 1-finger / mouse drag: full unrestricted 360° 3D rotation + full 3D camera elevation tilt!
        if (isDown) {
          const stepDx = e.clientX - prevX;
          const stepDy = e.clientY - prevY;
          prevX = e.clientX;
          prevY = e.clientY;
          totalMove += Math.hypot(stepDx, stepDy);

          if (isLiftMode) {
            const dLift = (-stepDy / Math.max(180, rect.height * 0.45)) * this.maxLiftY;
            this.liftTargetY = THREE.MathUtils.clamp(this.liftTargetY + dLift, -0.25, this.maxLiftY);
          } else {
            // Full unrestricted 360° horizontal orbit around the entire 3D scene
            const yawDelta = (stepDx / Math.max(160, rect.width)) * Math.PI * 1.95;
            this.orbitTargetYaw += yawDelta;
            this.orbitVelYaw = THREE.MathUtils.clamp(yawDelta * 26, -4.5, 4.5);

            // Wide 3D vertical viewing angle: 15° low eye-level architecture view up to 76° bird's-eye view
            const elevDelta = (stepDy / Math.max(180, rect.height)) * 1.65;
            this.orbitTargetElev = THREE.MathUtils.clamp(this.orbitTargetElev + elevDelta, 0.26, 1.32);

            // Subtle vertical elevation coupling so dragging up also gently lifts the 3D scene toward you
            const subtleLift = (-stepDy / Math.max(240, rect.height)) * 0.36;
            this.liftTargetY = THREE.MathUtils.clamp(this.liftTargetY + subtleLift, -0.18, this.maxLiftY);
          }
          dom.style.cursor = 'grabbing';
          return;
        }

        // Throttled hover raycast (max ~16Hz) for responsive pointer cue over any 3D prop
        const now = performance.now();
        if (!this.isFlipping && now - this._lastHoverRaycast > 60) {
          this._lastHoverRaycast = now;
          if (this.currentPlate === 0) {
            this.mouseNdc.set(nx, ny);
            this.raycaster.setFromCamera(this.mouseNdc, this.camera);
            if (this.raycaster.intersectObjects(this.clickables, false).length > 0) {
              dom.style.cursor = 'pointer';
              return;
            }
          }
          const propHit = this._raycastActiveProp(nx, ny);
          dom.style.cursor = propHit ? 'pointer' : 'grab';
        }
      };

      this._onPointerUp = (e) => {
        activePointers.delete(e.pointerId ?? 0);
        if (dom.releasePointerCapture && e.pointerId !== undefined) {
          try { dom.releasePointerCapture(e.pointerId); } catch {}
        }

        const wasSingleDrag = isDown && activePointers.size === 0;
        isDown = false;
        isLiftMode = false;
        dom.style.cursor = 'grab';

        if (!wasSingleDrag) return;

        const dx = e.clientX - downX;
        const dy = e.clientY - downY;

        // Crisp tap on any 3D object -> triggers ONLY its unique 3D motion (zero particles/rings/flashes)
        if (Math.hypot(dx, dy) < 14 && totalMove < 18 && !this.isFlipping) {
          this.orbitVelYaw = 0;
          const now = performance.now();
          const isDoubleTap = now - this._lastTapTime < 310;
          this._lastTapTime = now;

          const rect = dom.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
          const ny = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

          // 1) Check dedicated brass ghanti collider first on Folio I
          if (this.currentPlate === 0) {
            this.mouseNdc.set(nx, ny);
            this.raycaster.setFromCamera(this.mouseNdc, this.camera);
            const bellHits = this.raycaster.intersectObjects(this.clickables, false);
            if (bellHits.length > 0) {
              this.ringBell(true);
              return;
            }
          }

          // 2) Raycast against every 3D miniature prop on the current folio!
          const propHit = this._raycastActiveProp(nx, ny);
          if (propHit) {
            this._triggerPropTouchEffect(propHit.prop, propHit.point);
            return;
          }

          // 3) Double-tap empty backdrop smoothly resets 360° orbit, tilt, zoom & lift back to front view
          if (isDoubleTap) {
            this.resetView();
          }
        }
      };

      this._onPointerCancel = (e) => {
        activePointers.delete(e.pointerId ?? 0);
        isDown = false;
        isLiftMode = false;
      };

      this._onWheel = (e) => {
        if (e.preventDefault) e.preventDefault();
        const delta = THREE.MathUtils.clamp(-e.deltaY * 0.0012, -0.22, 0.22);
        this.zoomTargetScale = THREE.MathUtils.clamp(this.zoomTargetScale + delta, 0.68, 1.95);
      };

      this._onContextMenu = (e) => {
        if (e.preventDefault) e.preventDefault();
      };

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
      // Also run two post-mount resize syncs in case iframe layout settles slightly after script execution
      this._layoutSync1 = window.setTimeout(() => this._onResize(), 120);
      this._layoutSync2 = window.setTimeout(() => this._onResize(), 420);

      dom.addEventListener('pointermove', this._onPointerMove, { passive: true });
      dom.addEventListener('pointerdown', this._onPointerDown, { passive: true });
      dom.addEventListener('pointerup', this._onPointerUp, { passive: true });
      dom.addEventListener('pointercancel', this._onPointerCancel, { passive: true });
      dom.addEventListener('wheel', this._onWheel, { passive: false });
      dom.addEventListener('contextmenu', this._onContextMenu);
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

        if (this.isSoftwareGl) {
          this._afterSoftwareDraw(tick);
        } else {
          this.frameId = window.requestAnimationFrame(tick);
        }
      };
      tick();
    }

    _updateAnimation(dt, elapsed) {
      // Full persistent 360° 3D orbit (with smooth inertia) + wide spherical camera elevation + smooth zoom + vertical lift!
      const damp5 = 1 - Math.exp(-5.5 * dt);
      const damp8 = 1 - Math.exp(-8.5 * dt);
      const damp10 = 1 - Math.exp(-10.0 * dt);
      this.pointerX += (this.pointerTargetX - this.pointerX) * damp5;
      this.pointerY += (this.pointerTargetY - this.pointerY) * damp5;

      // Smooth inertial glide after spinning the 3D scene horizontally
      if (Math.abs(this.orbitVelYaw) > 0.002) {
        this.orbitTargetYaw += this.orbitVelYaw * dt;
        this.orbitVelYaw *= Math.exp(-4.6 * dt);
      } else {
        this.orbitVelYaw = 0;
      }

      this.orbitYaw += (this.orbitTargetYaw - this.orbitYaw) * damp10;
      this.orbitElev += (this.orbitTargetElev - this.orbitElev) * damp8;
      this.zoomScale += (this.zoomTargetScale - this.zoomScale) * damp8;
      this.liftY += (this.liftTargetY - this.liftY) * damp8;

      const gentleOrbit = Math.sin(elapsed * 0.42) * 0.018;
      this.bookRoot.position.y = this.baseBookY + this.liftY;
      this.bookRoot.rotation.y = this.orbitYaw + gentleOrbit + this.pointerX * 0.045;
      this.bookRoot.rotation.x = this.pointerY * 0.02;
      this._applyCameraSpherical();

      // Plate 01 damped pendulum Ghanti + carved teak double-door swing
      if (this.bellPivot) {
        const idleBreath = Math.sin(elapsed * 2.0) * 0.058;
        const springAcc = -48 * this.bellAngle - 3.8 * this.bellVelocity;
        this.bellVelocity += springAcc * dt;
        this.bellAngle += this.bellVelocity * dt;
        this.bellPivot.rotation.z = this.bellAngle + idleBreath;
      }

      if (this.leftDoorPivot && this.rightDoorPivot) {
        this.haveliPeek = Math.max(0, this.haveliPeek - dt * 1.1);
        const peekAmt = Math.sin(this.haveliPeek * Math.PI) * 0.42;
        const effectiveDoorTarget = Math.max(this.doorTargetOpen, peekAmt);
        this.doorOpenProgress += (effectiveDoorTarget - this.doorOpenProgress) * Math.min(1, dt * 6.2);
        const a = easeInOutCubic(THREE.MathUtils.clamp(this.doorOpenProgress, 0, 1)) * 1.92;
        this.leftDoorPivot.rotation.y = -a;
        this.rightDoorPivot.rotation.y = a;
      }

      // 3D Page-Turn & Staggered Origami Pop-Up State Machine
      if (this.isFlipping) {
        this.flipProgress = Math.min(1, this.flipProgress + dt / this.flipDuration);
        const p = this.flipProgress;

        const outAmt = 1 - easeInOutCubic(THREE.MathUtils.clamp(p / 0.28, 0, 1));
        this._setPlatePopAmount(this.currentPlate, outAmt);

        const sheetT = easeInOutCubic(THREE.MathUtils.clamp((p - 0.16) / 0.58, 0, 1));
        if (this.flipDir === 1) {
          this.turningPivot.rotation.x = -sheetT * Math.PI;
        } else {
          this.turningPivot.rotation.x = -(1 - sheetT) * Math.PI;
        }
        this._applyPaperCurl(sheetT);

        const inRaw = THREE.MathUtils.clamp((p - 0.56) / 0.44, 0, 1);
        this._setPlatePopAmount(this.targetPlate, inRaw);

        const fm = this.plates[this.currentPlate].mood;
        const tm = this.plates[this.targetPlate].mood;
        this.keyLight.color.setHex(fm.keyColor).lerp(_tmpColor.setHex(tm.keyColor), sheetT);
        this.keyLight.intensity = THREE.MathUtils.lerp(fm.keyInt, tm.keyInt, sheetT);
        this.hemiLight.intensity = THREE.MathUtils.lerp(fm.hemiInt, tm.hemiInt, sheetT);
        this.accentLight.color.setHex(fm.accentColor).lerp(_tmpColor.setHex(tm.accentColor), sheetT);
        this.accentLight.intensity = THREE.MathUtils.lerp(fm.accentInt, tm.accentInt, sheetT);
        this.secondaryLight.color.setHex(fm.secColor || 0xffffff).lerp(_tmpColor.setHex(tm.secColor || 0xffffff), sheetT);
        this.secondaryLight.intensity = THREE.MathUtils.lerp(fm.secInt || 0, tm.secInt || 0, sheetT);

        if (p >= 1) {
          this.currentPlate = this.targetPlate;
          this.isFlipping = false;
          this._applyPlateState(this.currentPlate, 1);
          this._burstPetals(1.2, -0.35, 0.78);
        }
      }

      const activeIdx = this.isFlipping ? this.targetPlate : this.currentPlate;
      const active = this.plates[activeIdx];
      if (active && active.animate) active.animate(elapsed, dt);

      // Unique category-specific 3D touch kinematics for every prop type!
      if (!this.isFlipping && this.activeTouchProps.length > 0) {
        for (let i = this.activeTouchProps.length - 1; i >= 0; i--) {
          const obj = this.activeTouchProps[i];
          const ud = obj.userData;
          const type = ud.touchType || 'prop';
          const decay = ud.touchDecay || 1.25;
          ud.touchPhase += dt * 14.0;
          ud.touchEnergy = Math.max(0, ud.touchEnergy - dt * decay);
          const e = ud.touchEnergy;
          const prog = 1 - e;
          const ph = ud.touchPhase;

          const bx = ud.baseScaleX || 1;
          const by = ud.baseScaleY || 1;
          const bz = ud.baseScaleZ || 1;
          const baseY = ud.basePosY || 0;
          const rx = ud.baseRotX || 0;
          const ry = ud.baseRotY || 0;
          const rz = ud.baseRotZ || 0;

          if (e <= 0.005) {
            if (type !== 'urli') {
              obj.position.y = baseY;
              obj.rotation.y = ry;
            }
            obj.scale.set(bx, by, bz);
            obj.rotation.x = rx;
            obj.rotation.z = rz;
            this.activeTouchProps.splice(i, 1);
            continue;
          }

          const archBell = Math.sin(prog * Math.PI);

          switch (type) {
            case 'bride': {
              // Graceful 360-degree bridal lehenga twirl + airy buoyant float + gentle dupatta sway
              const twirl = easeInOutCubic(prog) * Math.PI * 2;
              obj.position.y = baseY + archBell * 0.24;
              obj.rotation.y = ry + twirl;
              obj.rotation.z = rz + Math.sin(prog * Math.PI * 2) * 0.11 * e;
              obj.rotation.x = rx;
              obj.scale.set(bx * (1 + archBell * 0.07), by * (1 + archBell * 0.09), bz * (1 + archBell * 0.07));
              break;
            }
            case 'groom': {
              // Dignified royal Namaste bow forward + proud posture swell + gentle welcome step
              obj.position.y = baseY + Math.sin(prog * Math.PI) * 0.085;
              obj.rotation.x = rx + archBell * 0.34;
              obj.rotation.y = ry + Math.sin(prog * Math.PI * 2) * 0.12 * e;
              obj.rotation.z = rz;
              obj.scale.set(bx * (1 + archBell * 0.08), by * (1 + archBell * 0.06), bz * (1 + archBell * 0.08));
              break;
            }
            case 'elder': {
              // Warm affectionate Namaste / Aashirwad bow + gentle loving sway
              obj.position.y = baseY + archBell * 0.07;
              obj.rotation.x = rx + archBell * 0.28;
              obj.rotation.z = rz + Math.sin(prog * Math.PI * 2) * 0.09 * e;
              obj.rotation.y = ry;
              obj.scale.set(bx * (1 + archBell * 0.07), by * (1 + archBell * 0.06), bz * (1 + archBell * 0.07));
              break;
            }
            case 'guest': {
              // Joyful celebratory double-hop + festive baraati / sangeet dance wiggle!
              const hop = Math.abs(Math.sin(prog * Math.PI * 2)) * 0.2 * e;
              obj.position.y = baseY + hop;
              obj.rotation.z = rz + Math.sin(prog * Math.PI * 4) * 0.18 * e;
              obj.rotation.y = ry + Math.sin(prog * Math.PI * 2) * 0.28 * e;
              obj.rotation.x = rx;
              obj.scale.set(bx * (1 + archBell * 0.09), by * (1 + archBell * 0.11), bz * (1 + archBell * 0.09));
              break;
            }
            case 'musician': {
              // Lively 3-beat folk rhythm bounce + energetic musical sway!
              const beat = Math.abs(Math.sin(prog * Math.PI * 3));
              obj.position.y = baseY + beat * 0.14 * e;
              obj.rotation.z = rz + Math.sin(prog * Math.PI * 6) * 0.14 * e;
              obj.rotation.x = rx + beat * 0.12 * e;
              obj.rotation.y = ry;
              obj.scale.set(bx * (1 + beat * 0.1 * e), by * (1 + beat * 0.08 * e), bz * (1 + beat * 0.1 * e));
              break;
            }
            case 'pandit': {
              // Serene auspicious mantra bow + gentle sacred blessing lift
              obj.position.y = baseY + archBell * 0.11;
              obj.rotation.x = rx + Math.sin(prog * Math.PI * 2) * 0.16 * e;
              obj.rotation.z = rz;
              obj.rotation.y = ry + Math.sin(prog * Math.PI) * 0.12 * e;
              obj.scale.set(bx * (1 + archBell * 0.08), by * (1 + archBell * 0.08), bz * (1 + archBell * 0.08));
              break;
            }
            case 'elephant': {
              // Royal rear-up salute (front lifts cleanly in facing direction) + joyous double stomp
              const dir = ud.facingDir || 1;
              const stomp = Math.abs(Math.sin(prog * Math.PI * 2)) * 0.14 * e;
              obj.position.y = baseY + stomp + archBell * 0.06;
              obj.rotation.z = rz + dir * archBell * 0.28;
              obj.rotation.x = rx;
              obj.rotation.y = ry + Math.sin(ph * 0.65) * 0.06 * e;
              obj.scale.set(bx * (1 + archBell * 0.06), by * (1 + archBell * 0.08), bz * (1 + archBell * 0.06));
              break;
            }
            case 'dholak': {
              // Energetic 3-beat rhythmic radial drum thump + vibrating barrel roll!
              const beatPulse = Math.abs(Math.sin(prog * Math.PI * 3));
              const radial = 1 + beatPulse * 0.24 * e;
              const axial = 1 - beatPulse * 0.14 * e;
              obj.position.y = baseY + beatPulse * 0.17 * e;
              obj.scale.set(bx * axial, by * radial, bz * radial);
              obj.rotation.x = rx + Math.sin(ph * 1.9) * 0.22 * e;
              obj.rotation.z = rz + Math.cos(ph * 1.5) * 0.12 * e;
              obj.rotation.y = ry;
              break;
            }
            case 'peacock': {
              // Proud iridescent feather-fan bloom + graceful rhythmic courtship dance strut!
              const fan = archBell;
              obj.position.y = baseY + Math.abs(Math.sin(prog * Math.PI * 3)) * 0.09 * e;
              obj.scale.set(bx * (1 + fan * 0.3), by * (1 + fan * 0.2), bz * (1 + fan * 0.1));
              obj.rotation.y = ry + Math.sin(prog * Math.PI * 3) * 0.44 * e;
              obj.rotation.z = rz + Math.sin(prog * Math.PI * 4) * 0.12 * e;
              obj.rotation.x = rx;
              break;
            }
            case 'parasol': {
              // Playful 360-degree celebratory umbrella twirl with jaunty tilt & spring lift
              const spin = easeInOutCubic(prog) * Math.PI * 2;
              obj.position.y = baseY + archBell * 0.22;
              obj.rotation.y = ry + spin;
              obj.rotation.z = rz + Math.sin(prog * Math.PI * 2) * 0.16 * e;
              obj.rotation.x = rx;
              obj.scale.set(bx * (1 + archBell * 0.1), by * (1 + archBell * 0.08), bz * (1 + archBell * 0.1));
              break;
            }
            case 'tree': {
              // Rooted breezy wind-whip canopy rustle (zero hop off ground!)
              obj.position.y = baseY;
              obj.rotation.z = rz + Math.sin(ph * 1.15) * 0.19 * e;
              obj.rotation.x = rx + Math.cos(ph * 0.92) * 0.1 * e;
              obj.rotation.y = ry + Math.sin(ph * 0.6) * 0.05 * e;
              const rustle = 1 + Math.sin(ph * 1.6) * 0.06 * e;
              obj.scale.set(bx * rustle, by * (1 + archBell * 0.04), bz * rustle);
              break;
            }
            case 'flower':
            case 'lotus': {
              // Radial petal-unfurl bloom + joyful spring hop + gentle blossom twist
              const bloom = archBell;
              obj.position.y = baseY + bloom * 0.18;
              obj.scale.set(bx * (1 + bloom * 0.36), by * (1 + bloom * 0.22), bz * (1 + bloom * 0.36));
              obj.rotation.y = ry + bloom * 0.75;
              obj.rotation.x = rx;
              obj.rotation.z = rz + Math.sin(ph * 1.1) * 0.08 * e;
              break;
            }
            case 'kalash': {
              // Sacred levitation hover + smooth auspicious 360-degree blessed spin
              const spin = easeInOutCubic(prog) * Math.PI * 2;
              obj.position.y = baseY + archBell * 0.26;
              obj.rotation.y = ry + spin;
              obj.rotation.x = rx;
              obj.rotation.z = rz;
              obj.scale.set(bx * (1 + archBell * 0.12), by * (1 + archBell * 0.12), bz * (1 + archBell * 0.12));
              break;
            }
            case 'diya':
            case 'lantern':
            case 'lamp': {
              // Warm candle-flame flare pulse: stretches tall & glowing with delicate flame flicker
              const grounded = type === 'lamp';
              const flare = Math.sin(prog * Math.PI) * 0.24 + Math.sin(ph * 1.8) * 0.06 * e;
              obj.position.y = baseY + (grounded ? 0 : archBell * 0.12);
              obj.scale.set(bx * (1 + archBell * 0.08), by * (1 + flare), bz * (1 + archBell * 0.08));
              obj.rotation.z = rz + Math.sin(ph * 1.4) * (grounded ? 0.055 : 0.11) * e;
              obj.rotation.x = rx;
              obj.rotation.y = ry;
              break;
            }
            case 'urli': {
              // Buoyant water-ripple shimmer while Folio V animate() drives spinBoost & gentle water bob!
              const ripple = 1 + Math.sin(ph * 1.1) * 0.12 * e;
              obj.scale.set(bx * ripple, by * (1 + archBell * 0.12), bz * ripple);
              obj.rotation.z = rz + Math.sin(ph * 0.9) * 0.09 * e;
              obj.rotation.x = rx + Math.cos(ph * 0.8) * 0.07 * e;
              break;
            }
            case 'jhoola': {
              // Sturdy wooden frame recoil shudder while swingPivot kicks into a big joyful arc!
              obj.position.y = baseY;
              obj.rotation.z = rz + Math.sin(ph * 1.45) * 0.048 * e;
              obj.rotation.x = rx + Math.sin(ph * 0.9) * 0.035 * e;
              obj.rotation.y = ry;
              obj.scale.set(bx * (1 + archBell * 0.04), by * (1 + archBell * 0.05), bz);
              break;
            }
            case 'stage': {
              // Grounded concert bass-drop architectural thump synced with woofer/fairy-light strobe!
              const bass = Math.abs(Math.sin(prog * Math.PI * 3)) * e;
              obj.position.y = baseY;
              obj.scale.set(bx * (1 + bass * 0.045), by * (1 + bass * 0.085), bz * (1 + bass * 0.045));
              obj.rotation.x = rx;
              obj.rotation.y = ry;
              obj.rotation.z = rz + Math.sin(ph * 1.8) * 0.018 * e;
              break;
            }
            case 'mandap': {
              // Grounded sacred crimson-gold Agni canopy swell while Havan flames leap high!
              obj.position.y = baseY;
              obj.scale.set(bx * (1 + archBell * 0.04), by * (1 + archBell * 0.085), bz * (1 + archBell * 0.04));
              obj.rotation.x = rx;
              obj.rotation.y = ry;
              obj.rotation.z = rz;
              break;
            }
            case 'haveli':
            case 'palace':
            case 'fort':
            case 'chhatri':
            case 'baori': {
              // Solid stately architectural golden crest-swell (100% grounded, dignified heritage presence)
              obj.position.y = baseY;
              obj.scale.set(bx * (1 + archBell * 0.035), by * (1 + archBell * 0.07), bz * (1 + archBell * 0.035));
              obj.rotation.x = rx;
              obj.rotation.y = ry;
              obj.rotation.z = rz;
              break;
            }
            case 'banner':
            case 'sign': {
              // Cheerful greeting double-wave & polite nod!
              obj.position.y = baseY + archBell * 0.07;
              obj.rotation.y = ry + Math.sin(prog * Math.PI * 3) * 0.24 * e;
              obj.rotation.x = rx + Math.sin(prog * Math.PI * 2) * 0.13 * e;
              obj.rotation.z = rz + Math.sin(ph * 1.1) * 0.06 * e;
              obj.scale.set(bx * (1 + archBell * 0.07), by * (1 + archBell * 0.07), bz);
              break;
            }
            case 'lounge':
            case 'bench': {
              // Soft plush velvet cushion squash-down then plump rebound (grounded)
              const squash = Math.sin(prog * Math.PI * 2.2) * e;
              obj.position.y = baseY;
              obj.scale.set(bx * (1 + squash * 0.14), by * (1 - squash * 0.22), bz * (1 + squash * 0.14));
              obj.rotation.x = rx;
              obj.rotation.y = ry;
              obj.rotation.z = rz;
              break;
            }
            default: {
              const hop = Math.abs(Math.sin(ph * 0.72)) * 0.2 * e;
              const stretchY = 1 + Math.sin(ph) * 0.15 * e;
              const squashXZ = 1 - Math.sin(ph) * 0.08 * e;
              obj.position.y = baseY + hop;
              obj.scale.set(bx * squashXZ, by * stretchY, bz * squashXZ);
              obj.rotation.z = rz + Math.sin(ph * 1.35) * 0.12 * e;
              break;
            }
          }
        }
      }

      // Celebration marigold & rose petal burst (page turns & temple bell only)
      for (const pt of this.petals) {
        if (pt.life <= 0) continue;
        pt.life -= dt / pt.maxLife;
        if (pt.life <= 0) {
          pt.mesh.material.opacity = 0;
          continue;
        }
        pt.vel.y -= 2.6 * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);
        pt.mesh.rotation.x += pt.spin.x * dt;
        pt.mesh.rotation.y += pt.spin.y * dt;
        pt.mesh.rotation.z += pt.spin.z * dt;
        pt.mesh.material.opacity = Math.min(1, pt.life * 1.4);
      }
    }

    dispose() {
      this.disposed = true;
      window.cancelAnimationFrame(this.frameId);
      window.clearTimeout(this.frameId);
      window.clearTimeout(this._layoutSync1);
      window.clearTimeout(this._layoutSync2);
      if (this._resizeObserver) this._resizeObserver.disconnect();
      const dom = this.renderer && this.renderer.domElement;
      if (dom) {
        dom.removeEventListener('pointermove', this._onPointerMove);
        dom.removeEventListener('pointerdown', this._onPointerDown);
        dom.removeEventListener('pointerup', this._onPointerUp);
        dom.removeEventListener('pointercancel', this._onPointerCancel);
        dom.removeEventListener('wheel', this._onWheel);
        dom.removeEventListener('contextmenu', this._onContextMenu);
      }
      window.removeEventListener('resize', this._onResize);
      if (this.envRT && typeof this.envRT.dispose === 'function') this.envRT.dispose();
      if (this.renderer) {
        this.renderer.dispose();
        if (dom && dom.parentNode) dom.parentNode.removeChild(dom);
      }
    }
  }

  window.PopUpStorybookEngine = PopUpStorybookEngine;
})();
