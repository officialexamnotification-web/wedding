/* Shahi Shaadi Express — Shareable 9:16 WhatsApp Status Boarding Pass PNG Exporter */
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

  async function downloadBoardingPassPng(state) {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Royal Emerald Velvet Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#071B14');
    bg.addColorStop(0.5, '#0F3226');
    bg.addColorStop(1, '#06130E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle brass diamond lattice
    ctx.strokeStyle = 'rgba(244, 219, 150, 0.07)';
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

    // Top Header Title
    ctx.fillStyle = '#F4DB96';
    ctx.textAlign = 'center';
    ctx.font = '600 28px Cinzel, Georgia, serif';
    ctx.fillText('ROYAL WEDDING BOARDING PASS', W / 2, 132);

    ctx.fillStyle = 'rgba(250, 242, 224, 0.78)';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SHAHI SHAADI EXPRESS  ·  TRAIN NO. 108', W / 2, 174);

    // 2. Main Ivory Cardstock Boarding Pass
    const cardX = 88;
    const cardY = 230;
    const cardW = W - 176;
    const cardH = 1440;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 20;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 38);
    const paper = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    paper.addColorStop(0, '#FDF7EA');
    paper.addColorStop(0.6, '#F5E7CA');
    paper.addColorStop(1, '#EAD7B0');
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#C89D48';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 38);
    ctx.stroke();

    // Emerald Header inside ticket
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, 138, 38);
    ctx.clip();
    const headGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + 138);
    headGrad.addColorStop(0, '#09241A');
    headGrad.addColorStop(0.5, '#144433');
    headGrad.addColorStop(1, '#09241A');
    ctx.fillStyle = headGrad;
    ctx.fillRect(cardX, cardY, cardW, 138);
    ctx.restore();

    ctx.fillStyle = '#F4DB96';
    ctx.textAlign = 'left';
    ctx.font = '700 32px Cinzel, Georgia, serif';
    ctx.fillText('SHAHI SHAADI EXPRESS', cardX + 46, cardY + 66);
    ctx.fillStyle = 'rgba(250, 242, 224, 0.8)';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MAHARAJA ROYAL SALOON  ·  FIRST CLASS', cardX + 46, cardY + 102);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#F4DB96';
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillText('#108', cardX + cardW - 46, cardY + 84);

    // Locomotive / Active Station Artwork Banner
    const isHi = state.lang === 'hi';
    const stations = state.stations || [];
    const activeIdx = Math.max(0, Math.min(stations.length - 1, Number(state.currentPlate) || 0));
    const st = stations[activeIdx] || {
      code: '01',
      stationEn: 'Swagat Junction',
      stationHi: 'स्वागत जंक्शन',
      titleEn: 'The Royal Departure',
      titleHi: 'शाही स्वागत एवं प्रस्थान',
      dateEn: state.dateEn || '20 Nov 2027',
      dateHi: state.dateHi || '20 नवंबर 2027',
      time: '11:00 AM',
      venueEn: state.venueEn || 'Jaipur Royal Platform',
      venueHi: state.venueHi || 'जयपुर रॉयल प्लेटफ़ॉर्म',
      dressEn: 'Regal Heritage Attire',
      dressHi: 'शाही पारंपरिक परिधान',
      detailEn: '',
      detailHi: '',
      swatches: ['#FAF1DE', '#B31B34', '#EBC05C'],
      bannerImg: 'https://express-cover.wedding-media-3ks.pages.dev/express-ride.jpg',
    };
    const stopCode = st.code || `0${activeIdx + 1}`;
    const totalStops = stations.length || 5;

    const artY = cardY + 138;
    const artH = 340;
    const coverImg = (await loadImage(st.bannerImg || 'https://express-cover.wedding-media-3ks.pages.dev/express-ride.jpg'))
      || (await loadImage('https://express-cover.wedding-media-3ks.pages.dev/express-ride.jpg'));
    ctx.save();
    ctx.beginPath();
    ctx.rect(cardX + 2, artY, cardW - 4, artH);
    ctx.clip();
    if (coverImg) {
      const scale = Math.max(cardW / coverImg.width, artH / coverImg.height);
      const dw = coverImg.width * scale;
      const dh = coverImg.height * scale;
      ctx.drawImage(coverImg, cardX + (cardW - dw) / 2, artY + (artH - dh) * 0.56, dw, dh);
    } else {
      ctx.fillStyle = '#12382B';
      ctx.fillRect(cardX, artY, cardW, artH);
    }
    const scrim = ctx.createLinearGradient(0, artY, 0, artY + artH);
    scrim.addColorStop(0, 'rgba(8,25,19,0.14)');
    scrim.addColorStop(1, 'rgba(8,25,19,0.84)');
    ctx.fillStyle = scrim;
    ctx.fillRect(cardX, artY, cardW, artH);
    ctx.restore();

    // Couple Name over art
    let gName = isHi ? (state.groomHi || state.groomEn) : state.groomEn;
    let bName = isHi ? (state.brideHi || state.brideEn) : state.brideEn;
    if(state.brideFirst) [gName,bName]=[bName,gName];
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F7DF9A';
    ctx.font = '500 24px "Tiro Devanagari Hindi", serif';
    ctx.fillText('॥ श्री गणेशाय नमः ॥', W / 2, artY + artH - 88);

    ctx.fillStyle = '#FFF9EC';
    ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${gName}  &  ${bName}`, W / 2, artY + artH - 24);

    // Route Line
    const routeY = artY + artH + 72;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7E1725';
    ctx.font = '700 38px Georgia, serif';
    ctx.fillText(state.departureCode || 'DEL', cardX + 52, routeY, cardW * 0.32);
    ctx.fillStyle = '#6A5240';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? 'प्रस्थान' : 'Home Departure', cardX + 52, routeY + 30);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#7E1725';
    ctx.font = '700 38px Georgia, serif';
    ctx.fillText(state.destinationCode || 'JPR', cardX + cardW - 52, routeY, cardW * 0.32);
    ctx.fillStyle = '#6A5240';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? '\u0917\u0902\u0924\u0935\u094d\u092f' : 'Destination', cardX + cardW - 52, routeY + 30);

    ctx.strokeStyle = '#9C7330';
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cardX + cardW * 0.4, routeY - 14);
    ctx.lineTo(cardX + cardW * 0.6, routeY - 14);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#7F5A20';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? `पड़ाव ${stopCode} / 0${totalStops}` : `STOP ${stopCode} OF 0${totalStops}`, W / 2, routeY + 16);

    // Focused Active Event Card
    const boxX = cardX + 46;
    const boxY = routeY + 56;
    const boxW = cardW - 92;
    const boxH = 420;

    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24);
    ctx.fillStyle = 'rgba(255, 251, 242, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(186, 138, 56, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Stop badge + Station Name
    drawRoundedRect(ctx, boxX + 28, boxY + 26, 140, 40, 10);
    ctx.fillStyle = '#0F3A2B';
    ctx.fill();
    ctx.fillStyle = '#F6DD94';
    ctx.textAlign = 'center';
    ctx.font = '700 19px "JetBrains Mono", monospace';
    ctx.fillText(isHi ? `पड़ाव ${stopCode}` : `STOP ${stopCode}`, boxX + 98, boxY + 53);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#7E1725';
    ctx.font = '700 20px Cinzel, Georgia, serif';
    ctx.fillText((isHi ? st.stationHi : st.stationEn).toUpperCase(), boxX + boxW - 28, boxY + 53, boxW - 210);

    // Big Event Title & Ritual Highlight
    const evTitle = isHi ? (st.titleHi || st.titleEn) : st.titleEn;
    const evDesc = isHi ? (st.detailHi || '') : (st.detailEn || '');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#103B2C';
    ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(evTitle, boxX + 28, boxY + 124, boxW - 56);

    if (evDesc) {
      ctx.fillStyle = '#5D4737';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(evDesc, boxX + 28, boxY + 162, boxW - 56);
    }

    // Dashed inner divider
    ctx.strokeStyle = 'rgba(140, 96, 36, 0.34)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(boxX + 28, boxY + 190);
    ctx.lineTo(boxX + boxW - 28, boxY + 190);
    ctx.stroke();
    ctx.setLineDash([]);

    // Date & Time (2-col)
    const evDate = isHi ? (st.dateHi || st.dateEn) : st.dateEn;
    const evVenue = `${isHi ? (st.venueHi || st.venueEn) : st.venueEn}, ${(isHi ? state.cityHi : state.cityEn) || 'Jaipur'}`;
    const evDress = isHi ? (st.dressHi || st.dressEn) : st.dressEn;

    ctx.fillStyle = '#7C5620';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? 'दिनांक · DATE' : 'DATE', boxX + 28, boxY + 228);
    ctx.fillText(isHi ? 'समय · TIME' : 'TIME', boxX + boxW / 2 + 12, boxY + 228);

    ctx.fillStyle = '#1C140E';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(evDate, boxX + 28, boxY + 266);
    ctx.fillText(st.time || '', boxX + boxW / 2 + 12, boxY + 266);

    // Venue
    ctx.fillStyle = '#7C5620';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? 'कार्यक्रम स्थल · VENUE' : 'EVENT VENUE', boxX + 28, boxY + 314);
    ctx.fillStyle = '#1C140E';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(evVenue, boxX + 28, boxY + 348, boxW - 56);

    // Dress Code with Swatches
    ctx.fillStyle = '#7C5620';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? 'परिधान · DRESS CODE' : 'DRESS CODE', boxX + 28, boxY + 382);
    const swatches = st.swatches || [];
    swatches.forEach((hex, sIdx) => {
      ctx.beginPath();
      ctx.arc(boxX + 38 + sIdx * 28, boxY + 402, 9, 0, Math.PI * 2);
      ctx.fillStyle = hex;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.fillStyle = '#3A2A1D';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(evDress, boxX + 38 + swatches.length * 28 + 10, boxY + 409, boxW - 140);

    // Passenger & Coach/PNR Strip below event card
    const passY = boxY + boxH + 46;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6A5240';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? 'सम्मानित अतिथि' : 'HONOURED PASSENGER', cardX + 52, passY);

    ctx.fillStyle = '#24160E';
    ctx.font = '700 42px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(state.guestName || 'Honoured Family & Guests', cardX + 52, passY + 46, cardW - 104);

    const metaY = passY + 92;
    ctx.fillStyle = '#6A5240';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isHi ? 'सैलून व सुइट' : 'COACH & SUITE', cardX + 52, metaY);
    ctx.fillStyle = '#24160E';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SALOON M-1 · SUITE 07', cardX + 52, metaY + 32);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#6A5240';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PNR NUMBER', cardX + cardW - 52, metaY);
    ctx.fillStyle = '#134131';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText('SHUBH-108', cardX + cardW - 52, metaY + 32);
    ctx.textAlign = 'left';

    // Crimson Footer Stub inside PNG
    const stubY = cardY + cardH - 160;
    ctx.save();
    drawRoundedRect(ctx, cardX, stubY, cardW, 160, 38);
    ctx.clip();
    const stubGrad = ctx.createLinearGradient(cardX, stubY, cardX + cardW, stubY + 160);
    stubGrad.addColorStop(0, '#6E1420');
    stubGrad.addColorStop(0.5, '#8E1B2B');
    stubGrad.addColorStop(1, '#580F19');
    ctx.fillStyle = stubGrad;
    ctx.fillRect(cardX, stubY, cardW, 160);
    ctx.restore();

    // Perforation notches
    ctx.fillStyle = '#0B241B';
    ctx.beginPath();
    ctx.arc(cardX, stubY, 26, 0, Math.PI * 2);
    ctx.arc(cardX + cardW, stubY, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(244, 219, 150, 0.55)';
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cardX + 34, stubY);
    ctx.lineTo(cardX + cardW - 34, stubY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F4DB96';
    ctx.font = '700 28px Cinzel, Georgia, serif';
    ctx.fillText(state.venueEn || 'Chandra Mahal Palace, Jaipur', W / 2, stubY + 74);

    ctx.fillStyle = 'rgba(255, 245, 224, 0.88)';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('All aboard with blessings & joy  ·  Shahi Shaadi Express', W / 2, stubY + 118);

    // Bottom Credit Line
    ctx.fillStyle = 'rgba(244, 219, 150, 0.72)';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Share on WhatsApp Status  ·  #ShahiShaadiExpress', W / 2, H - 96);

    const link = document.createElement('a');
    const safeGuest = (state.guestName || 'Guest').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    link.download = `Shahi-Shaadi-Express-${safeGuest || 'Boarding-Pass'}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  global.downloadBoardingPassPng = downloadBoardingPassPng;
})(window);
