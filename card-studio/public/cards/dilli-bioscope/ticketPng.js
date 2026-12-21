/* 1080x1920 Vintage Cinema Admit-One Ticket Pass PNG Generator */
(function () {
  'use strict';

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawWrapped(ctx, text, x, y, maxW, lineH) {
    var words = String(text || '').split(/\s+/);
    var line = '';
    var currY = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, currY);
        line = words[i];
        currY += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, currY);
    return currY;
  }

  async function downloadTicketPng(opts) {
    var W = 1080;
    var H = 1920;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    /* Deep mahogany theater backdrop */
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1B0705');
    bg.addColorStop(0.5, '#2E0F09');
    bg.addColorStop(1, '#120403');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    /* Subtle warm radial glow behind ticket */
    var rg = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, 680);
    rg.addColorStop(0, 'rgba(232, 178, 76, 0.24)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    /* Ticket parchment card */
    var tx = 78;
    var ty = 128;
    var tw = W - 156;
    var th = H - 256;

    ctx.save();
    roundRect(ctx, tx, ty, tw, th, 44);
    ctx.fillStyle = '#FBF0D3';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 24;
    ctx.fill();
    ctx.restore();

    /* Outer brass border */
    roundRect(ctx, tx, ty, tw, th, 44);
    ctx.strokeStyle = '#C69236';
    ctx.lineWidth = 6;
    ctx.stroke();

    /* Inner dashed border */
    ctx.save();
    ctx.setLineDash([14, 12]);
    roundRect(ctx, tx + 24, ty + 24, tw - 48, th - 48, 30);
    ctx.strokeStyle = 'rgba(130, 52, 24, 0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    /* Top crimson cinema banner */
    ctx.save();
    roundRect(ctx, tx + 3, ty + 3, tw - 6, 174, 41);
    ctx.clip();
    ctx.fillStyle = '#6A140F';
    ctx.fillRect(tx, ty, tw, 180);
    ctx.restore();

    ctx.fillStyle = '#F4CA73';
    ctx.font = '600 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(opts.kicker || 'OLD DELHI BIOSCOPE · ADMIT ONE', W / 2, ty + 78);

    ctx.fillStyle = '#FFF6E1';
    ctx.font = 'italic 700 46px Georgia, serif';
    ctx.fillText(opts.couple || 'Aarav weds Meera', W / 2, ty + 138);

    /* Reel artwork inside film window */
    var fx = tx + 54;
    var fy = ty + 226;
    var fw = tw - 108;
    var fh = 500;
    ctx.fillStyle = '#1B0C08';
    roundRect(ctx, fx - 12, fy - 12, fw + 24, fh + 24, 24);
    ctx.fill();

    /* Film sprocket holes left & right */
    ctx.fillStyle = 'rgba(244, 202, 115, 0.28)';
    for (var sy = fy + 16; sy < fy + fh - 16; sy += 46) {
      ctx.fillRect(fx - 4, sy, 14, 26);
      ctx.fillRect(fx + fw - 10, sy, 14, 26);
    }

    try {
      var img = await loadImage(opts.image);
      ctx.save();
      roundRect(ctx, fx + 20, fy, fw - 40, fh, 14);
      ctx.clip();
      var scale = Math.max((fw - 40) / img.width, fh / img.height);
      var dw = img.width * scale;
      var dh = img.height * scale;
      ctx.drawImage(img, fx + 20 + (fw - 40 - dw) / 2, fy + (fh - dh) / 2, dw, dh);
      ctx.restore();
    } catch (e) {}

    /* Gold brass frame around reel photo */
    roundRect(ctx, fx + 20, fy, fw - 40, fh, 14);
    ctx.strokeStyle = '#C9963A';
    ctx.lineWidth = 4;
    ctx.stroke();

    /* Reel badge & Title */
    ctx.fillStyle = '#8F3C14';
    ctx.font = '700 26px sans-serif';
    ctx.fillText(opts.reelLabel || 'REEL 01 / 05', W / 2, fy + fh + 74);

    ctx.fillStyle = '#33110B';
    ctx.font = 'bold 58px Georgia, serif';
    var nextY = drawWrapped(ctx, opts.title || '', W / 2, fy + fh + 148, tw - 140, 66);

    /* Perforated divider with side cutouts */
    var divY = nextY + 56;
    ctx.save();
    ctx.setLineDash([16, 14]);
    ctx.beginPath();
    ctx.moveTo(tx + 44, divY);
    ctx.lineTo(tx + tw - 44, divY);
    ctx.strokeStyle = '#B88433';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#240B07';
    ctx.beginPath();
    ctx.arc(tx, divY, 34, 0, Math.PI * 2);
    ctx.arc(tx + tw, divY, 34, 0, Math.PI * 2);
    ctx.fill();

    /* Details grid */
    var rows = [
      [opts.labels ? opts.labels.date : 'DATE', opts.date || ''],
      [opts.labels ? opts.labels.time : 'SHOWTIME', opts.time || ''],
      [opts.labels ? opts.labels.venue : 'VENUE', opts.venue || ''],
      [opts.labels ? opts.labels.attire : 'ATTIRE', opts.attire || ''],
    ];
    var cy = divY + 86;
    rows.forEach(function (r) {
      ctx.fillStyle = '#8F4D21';
      ctx.font = '700 23px sans-serif';
      ctx.fillText(r[0].toUpperCase(), W / 2, cy);
      ctx.fillStyle = '#2B0E09';
      ctx.font = '600 36px Georgia, serif';
      cy = drawWrapped(ctx, r[1], W / 2, cy + 44, tw - 150, 44) + 58;
    });

    /* Guest seat box */
    var guest = (opts.guestName || '').trim();
    var boxY = ty + th - 250;
    roundRect(ctx, tx + 80, boxY, tw - 160, 128, 22);
    ctx.fillStyle = 'rgba(138, 32, 24, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(184, 132, 51, 0.65)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#8F3C14';
    ctx.font = '700 22px sans-serif';
    ctx.fillText(guest ? (opts.labels ? opts.labels.guest : 'RESERVED FOR') : 'ADMIT ONE · FAMILY PASS', W / 2, boxY + 46);
    ctx.fillStyle = '#33110B';
    ctx.font = 'italic 700 44px Georgia, serif';
    ctx.fillText(guest || (opts.couple || 'Aarav weds Meera'), W / 2, boxY + 98);

    /* Footer serial */
    ctx.fillStyle = '#7A4C2E';
    ctx.font = '600 24px monospace';
    ctx.fillText(opts.serial || 'SHAADI KA TAMASHA · OLD DELHI', W / 2, ty + th - 58);

    var safeTitle = (opts.title || 'bioscope-pass').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    var a = document.createElement('a');
    a.download = 'dilli-bioscope-' + safeTitle + '.png';
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  window.BioscopeTicketPng = { downloadTicketPng: downloadTicketPng };
})();
