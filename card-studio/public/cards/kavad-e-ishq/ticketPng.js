/* Kavad-e-Ishq — Shareable 9:16 WhatsApp Status Royal Kavad Patrika Keepsake PNG */
(function (global) {
  function drawRoundedRect(ctx, x, y, w, h, r) {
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

  async function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function downloadKavadPassPng(state) {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Deep Mewar Geru-Rosewood Lacquer Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#230807');
    bg.addColorStop(0.5, '#4A1210');
    bg.addColorStop(1, '#1B0605');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle Rajasthani diamond lattice pattern
    ctx.strokeStyle = 'rgba(244, 207, 110, 0.08)';
    ctx.lineWidth = 1.5;
    for (let y = 0; y < H; y += 72) {
      for (let x = 0; x < W; x += 72) {
        ctx.beginPath();
        ctx.moveTo(x + 36, y);
        ctx.lineTo(x + 72, y + 36);
        ctx.lineTo(x + 36, y + 72);
        ctx.lineTo(x, y + 36);
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Header
    ctx.fillStyle = '#F6DA8E';
    ctx.textAlign = 'center';
    ctx.font = '600 28px Cinzel, Georgia, serif';
    const isHi = state.lang === 'hi';
    const pan = state.wedding;
    if (!pan) return;
    ctx.fillText('KAVAD-E-ISHQ', W / 2, 132);

    ctx.fillStyle = 'rgba(250, 240, 218, 0.8)';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? 'विवाह निमंत्रण' : 'WEDDING INVITATION', W / 2, 174);

    // 2. Main Ivory Cardstock Keepsake Pass
    const cardX = 88;
    const cardY = 230;
    const cardW = W - 176;
    const cardH = 1440;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.56)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 20;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 38);
    const paper = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    paper.addColorStop(0, '#FDF7EA');
    paper.addColorStop(0.6, '#F5E7CA');
    paper.addColorStop(1, '#EAD6AD');
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#C89D48';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 38);
    ctx.stroke();

    // Vermilion Crimson Header Bar inside pass
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, 138, 38);
    ctx.clip();
    const headGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + 138);
    headGrad.addColorStop(0, '#5E110E');
    headGrad.addColorStop(0.5, '#8F1E18');
    headGrad.addColorStop(1, '#5E110E');
    ctx.fillStyle = headGrad;
    ctx.fillRect(cardX, cardY, cardW, 138);
    ctx.restore();

    ctx.fillStyle = '#F6DA8E';
    ctx.textAlign = 'left';
    ctx.font = '700 34px Cinzel, Georgia, serif';
    ctx.fillText('KAVAD-E-ISHQ', cardX + 46, cardY + 66);
    ctx.fillStyle = 'rgba(250, 240, 218, 0.84)';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi?'कार्यक्रम विवरण':'EVENT DETAILS', cardX + 46, cardY + 102);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#F6DA8E';
    ctx.font = '700 34px "JetBrains Mono", monospace';

    // Active Layer Photo Banner
    const imgPath = pan.bg || 'https://kavad44.wedding-media-3ks.pages.dev/assets/cover_kavad.jpg';
    const bannerX = cardX + 44;
    const bannerY = cardY + 170;
    const bannerW = cardW - 88;
    const bannerH = 292;

    const img = await loadImage(imgPath);
    ctx.save();
    drawRoundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 24);
    ctx.clip();
    if (img) {
      const ratio = Math.max(bannerW / img.width, bannerH / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, bannerX + (bannerW - dw) / 2, bannerY + (bannerH - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#5E110E';
      ctx.fillRect(bannerX, bannerY, bannerW, bannerH);
    }
    const scrim = ctx.createLinearGradient(0, bannerY + 90, 0, bannerY + bannerH);
    scrim.addColorStop(0, 'rgba(30, 6, 5, 0)');
    scrim.addColorStop(1, 'rgba(26, 6, 5, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(bannerX, bannerY, bannerW, bannerH);
    ctx.restore();

    ctx.strokeStyle = 'rgba(200, 157, 72, 0.65)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 24);
    ctx.stroke();

    // Ceremony Badge + Event Title inside banner
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F6DA8E';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';

    ctx.fillStyle = '#FFF7E8';
    ctx.font = '700 40px "Cormorant Garamond", Georgia, serif';
    ctx.fillText((isHi ? pan.titleHi : pan.titleEn) || '', bannerX + 26, bannerY + bannerH - 34, bannerW-52);

    // Couple Line
    let curY = bannerY + bannerH + 62;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7B1A14';
    ctx.font = '700 42px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(
      (state.familySide === 'bride-first' ? [state.bride,state.groom] : [state.groom,state.bride]).filter(Boolean).join('  &  '),
      W / 2,
      curY, cardW-108
    );

    curY += 38;
    ctx.fillStyle = '#6A4E3B';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    const noteText = (isHi ? pan.descHi : pan.descEn) || '';
    function lines(text,width,limit){
      const words=String(text).trim().split(/\s+/);
      const result=[''];
      for(const word of words){
        const i=result.length-1;
        const next=(result[i]+' '+word).trim();
        if(i+1<limit && result[i] && ctx.measureText(next).width>width) result.push(word);
        else result[i]=next;
      }
      return result;
    }
    lines(noteText,cardW-108,4).forEach((line,i)=>{
      if(i) curY+=32;
      ctx.fillText(line,W/2,curY,cardW-108);
    });

    // Dotted perforation line
    curY += 46;
    ctx.strokeStyle = 'rgba(138, 92, 42, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(cardX + 36, curY);
    ctx.lineTo(cardX + cardW - 36, curY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Detail Grid Rows
    curY += 56;
    const rows = [
      [isHi ? 'अतिथि नाम' : 'HONOURED GUEST', state.guestName || (isHi ? 'सपरिवार पधारें' : 'Honoured Patron')],
      [isHi ? 'शुभ तिथि' : 'CEREMONY DATE', (isHi ? pan.dateHi : pan.dateEn) || state.weddingDate || ''],
      [isHi ? 'शुभ मुहूर्त' : 'AUSPICIOUS TIME', (isHi ? pan.timeHi : pan.timeEn) || ''],
      [isHi ? 'स्थल / हवेली' : 'VENUE', (isHi ? pan.venueHi : pan.venueEn) || state.venue || ''],
      [isHi ? 'वेशभूषा' : 'ATTIRE PALETTE', (isHi ? pan.dressHi : pan.dressEn) || ''],
    ];

    rows.forEach(([k, v]) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#8F6A3B';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(k, cardX + 54, curY);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#2A1811';
      ctx.font = '600 26px "Cormorant Garamond", Georgia, serif';
      const width=cardW-350;
      lines(v,width,2).forEach((line,i)=>{
        if(i) curY+=32;
        ctx.fillText(line,cardX+cardW-54,curY,width);
      });
      curY += 52;
    });

    // Dress Swatches
    const swatches = pan.swatches || ['#8D1E16', '#F4C636', '#E8BE5E'];
    curY += 8;
    const swStart = W / 2 - ((swatches.length - 1) * 44) / 2;
    swatches.forEach((hex, si) => {
      ctx.beginPath();
      ctx.arc(swStart + si * 44, curY, 15, 0, Math.PI * 2);
      ctx.fillStyle = hex;
      ctx.fill();
      ctx.strokeStyle = '#8D1E16';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Footer Seal & Code
    curY = cardY + cardH - 86;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7B1A14';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText('KAVAD-E-ISHQ', cardX + 54, curY);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#6A4E3B';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(246, 218, 142, 0.72)';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi?'सपरिवार पधारें':'We look forward to celebrating with you', W / 2, H - 102);

    const a = document.createElement('a');
    a.download = 'kavad-e-ishq-wedding.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  global.downloadKavadPassPng = downloadKavadPassPng;
})(window);
