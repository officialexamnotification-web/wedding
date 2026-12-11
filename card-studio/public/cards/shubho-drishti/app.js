(function () {
  "use strict";

  const MEDIA_ROOT = "https://wedding-media-3ks.pages.dev/cards/shubho-drishti/assets";

  const DEFAULT_CONFIG = {
    blessingHeader: "॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥",
    inviteOpeningEn: "With the blessings of our elders,\nyou are invited to the wedding of",
    inviteOpeningBn: "গুরুজনদের সস্নেহ আশীর্বাদে,\nআমাদের শুভ বিবাহের সাদর আমন্ত্রণ",
    brideNameEn: "Ananya",
    brideSurnameEn: "Banerjee",
    groomNameEn: "Ritwik",
    groomSurnameEn: "Chatterjee",
    brideNameBn: "অনন্যা",
    groomNameBn: "ঋত্বিক",
    brideParentsEn: "SMT. RITUPARNA & SRI SUBHASHIS BANERJEE",
    groomParentsEn: "SMT. MADHUMITA & SRI DEBASHIS CHATTERJEE",
    brideParentsBn: "শ্রীমতী ঋতুপর্ণা ও শ্রী শুভাশীষ ব্যানার্জীর কন্যা",
    groomParentsBn: "শ্রীমতী মধুমিতা ও শ্রী দেবাশীষ চ্যাটার্জীর পুত্র",
    weddingDateFullEn: "Sunday, 24 January 2027",
    weddingDateFullBn: "রবিবার, ২৪ জানুয়ারি ২০২৭",
    rsvpDeadline: "",
    rsvpDeadlineBn: "",
    rsvpWhatsapp: "",
    weddingTimeEn: "at 7:15 pm",
    weddingTimeBn: "সন্ধ্যা ৭:১৫ মিনিটে",
    scratchDay: "24",
    scratchMonth: "JAN",
    scratchYear: "2027",
    cityEn: "KOLKATA",
    cityBn: "কলকাতা",
    venueNameEn: "Rajbari Bawali Courtyard, Kolkata",
    venueNameBn: "রাজবাড়ি বাওয়ালি প্রাঙ্গণ, কলকাতা",
    venueAddressEn: "North 24 Parganas, Kolkata, West Bengal",
    venueAddressBn: "উত্তর ২৪ পরগনা, কলকাতা, পশ্চিমবঙ্গ",
    venueImage: `${MEDIA_ROOT}/art-venue.jpg`,
    customVenueImage: "",
    mapQuery: "The Rajbari Bawali Kolkata West Bengal",
    familyMessageEn:
      "With hearts full of gratitude and joy, we invite you to share in the laughter, conch shells, and timeless blessings as Ananya and Ritwik step into their new life together.",
    familyMessageBn:
      "হৃদয়ভরা আনন্দ ও কৃতজ্ঞতার সাথে জানাই, শঙ্খধ্বনি ও উলুধ্বনির এই শুভ সন্ধ্যায় অনন্যা ও ঋত্বিকের নতুন পথচলায় আপনার সস্নেহ উপস্থিতি ও আশীর্বাদ একান্ত কাম্য।",
    balManuharHeadingEn: "Chhotoder Aabdar",
    balManuharHeadingBn: "ছোটদের আবদার",
    balManuharSubLabelEn: "BHANJA & BHATIJA INVITE",
    balManuharSubLabelBn: "ভাগ্নে ও ভাইপোদের মিষ্টি নিমন্ত্রণ",
    balManuharQuoteEn:
      '"You simply have to come to our Didi & Mashi\'s wedding — jaldi aana, lots of mithai, dhol, and hugs are waiting for you!"',
    balManuharQuoteBn:
      '"আমাদের দিদির ও মাসির বিয়েতে কিন্তু আসতেই হবে — অনেক মিষ্টি, ঢাক-ঢোল আর আমাদের ভালোবাসা নিয়ে অপেক্ষা করছি!"',
    balManuharKidsEn: "Riku, Mishti, Aarav & Pihu",
    balManuharKidsBn: "রিকু, মিষ্টি, আরভ ও পিহু",
    welcomingHostsEn: "Dadu-Dida, Kaku-Kakima, Mama-Mami & the entire Banerjee Family",
    welcomingHostsBn: "দাদু-দিদা, কাকু-কাকিমা, মামা-মামি ও সমগ্র ব্যানার্জী পরিবার",
    hashtag: "#AnanyaWedsRitwik",
    familiesSignOffEn: "The Banerjee & Chatterjee Families",
    familiesSignOffBn: "ব্যানার্জী ও চ্যাটার্জী পরিবার",
    targetIso: "2027-01-24T19:15:00+05:30"
  };

  const DEFAULT_EVENTS = [
    {
      id: "gaye_holud",
      image: `${MEDIA_ROOT}/art-holud.jpg`,
      customImage: "",
      shortDateEn: "SAT, 23 JAN",
      shortDateBn: "শনি, ২৩ জানু",
      subtitleEn: "Turmeric blessings and a bright family welcome",
      displayTimeEn: "8:00 am",
      displayTimeBn: "সকাল ৮:০০",
      timeColor: "#9A7B35",
      titleEn: "Gaye Holud",
      titleBn: "গায়ে হলুদ",
      venueEn: "The courtyard",
      venueBn: "টালিগঞ্জ হেরিটেজ প্রাঙ্গণ",
      startCal: "20270123T080000",
      endCal: "20270123T110000"
    },
    {
      id: "shubho_bibaho",
      image: `${MEDIA_ROOT}/art-biye.jpg`,
      customImage: "",
      shortDateEn: "SUN, 24 JAN",
      shortDateBn: "রবি, ২৪ জানু",
      subtitleEn: "A traditional Bengali wedding beneath the chhadnatala",
      displayTimeEn: "7:15 pm",
      displayTimeBn: "সন্ধ্যা ৭:১৫",
      timeColor: "#9C1B24",
      titleEn: "Biye",
      titleBn: "শুভ বিবাহ",
      venueEn: "The courtyard, under the chhadnatala",
      venueBn: "রাজবাড়ি প্রাঙ্গণ, ছাঁদনাতলা",
      startCal: "20270124T191500",
      endCal: "20270124T231500"
    },
    {
      id: "bou_bhaat",
      image: `${MEDIA_ROOT}/art-boubhaat.jpg`,
      customImage: "",
      shortDateEn: "TUE, 26 JAN",
      shortDateBn: "মঙ্গল, ২৬ জানু",
      subtitleEn: "A warm reception hosted by the newlyweds’ family",
      displayTimeEn: "7:30 pm",
      displayTimeBn: "সন্ধ্যা ৭:৩০",
      timeColor: "#9E4B28",
      titleEn: "Bou Bhaat",
      titleBn: "বউ ভাত",
      venueEn: "The Chatterjee family terrace, Salt Lake",
      venueBn: "চ্যাটার্জী ভবন টেরেস, সল্টলেক",
      startCal: "20270126T193000",
      endCal: "20270126T233000"
    }
  ];

  let config = { ...DEFAULT_CONFIG };
  let events = DEFAULT_EVENTS.map((e) => ({ ...e }));
  let lang = "EN";
  let isRevealed = false;
  let rsvpAttending = true;
  let guestCount = 2;
  let customSongUrl = "";
  let selectedSongPreset = "default";
  let songChimeTimer = null;
  let songAudioContext = null;
  let selectedEvents = new Set(events.map((e) => e.id));
  const coinCleared = [false, false, false];

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  function makeGoogleCalUrl(title, start, end, location) {
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${start}/${end}`,
      location: location,
      ctz: "Asia/Kolkata"
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  /* =========================================================
     ACT I: PAAN LEAF PARTING (TAP / SWIPE / SCROLL)
     ========================================================= */
  function setPaanRevealed(val) {
    isRevealed = val;
    const hero = $("paanHero");
    hero.classList.toggle("revealed", val);
    $("tapPrompt").classList.toggle("hidden", val);
    $("scrollCue").classList.toggle("hidden", !val);
    $("btnReplayTop").classList.toggle("hidden", !val);
  }

  function initPaanHero() {
    const hero = $("paanHero");

    hero.addEventListener("click", (ev) => {
      if (ev.target.closest("#scrollCue")) return;
      if (!isRevealed) setPaanRevealed(true);
    });

    $("scrollCue").addEventListener("click", (ev) => {
      ev.stopPropagation();
      $("printedInvite").scrollIntoView({ behavior: "smooth" });
    });

    const replayFn = () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => setPaanRevealed(false), 320);
    };
    $("btnReplayTop").addEventListener("click", replayFn);
    $("btnReplayFooter").addEventListener("click", replayFn);

    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (!isRevealed && y > 28) setPaanRevealed(true);
      const heroH = hero.offsetHeight || 680;
      $("topControls").classList.toggle("on-dark", y < heroH * 0.72);
    }, { passive: true });
  }

  /* =========================================================
     ACT III: 3-COIN GOLD-FOIL SCRATCH CARD (REAL CANVAS)
     ========================================================= */
  function paintGoldFoil(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#E5C682");
    grad.addColorStop(0.45, "#C89B45");
    grad.addColorStop(0.75, "#DFB864");
    grad.addColorStop(1, "#9A742E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle metallic sheen & center rosette
    ctx.strokeStyle = "rgba(255,248,225,0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(74, 24, 34, 0.58)";
    ctx.font = "600 18px Cinzel, Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SCRATCH", w / 2, h / 2);
  }

  function updateScratchStatus() {
    const done = coinCleared.every(Boolean);
    $("btnRevealAllCoins").classList.toggle("hidden", done);
    $("btnResetCoins").classList.toggle("hidden", !coinCleared.some(Boolean));
    $("scratchStatus").textContent = done
      ? lang === "BN"
        ? "শুভ দিন উন্মোচিত — দেখা হচ্ছে শুভ দৃষ্টির সন্ধ্যায়!"
        : "Date unveiled — we cannot wait to celebrate with you!"
      : "";
  }

  function initScratchCoins() {
    const wraps = document.querySelectorAll(".scratch-coin-wrap");
    wraps.forEach((wrap, idx) => {
      const canvas = wrap.querySelector(".scratch-canvas");
      const ctx = canvas.getContext("2d");
      paintGoldFoil(canvas);

      let drawing = false;
      let strokes = 0;

      function scratchAt(clientX, clientY) {
        if (coinCleared[idx]) return;
        const rect = canvas.getBoundingClientRect();
        const x = ((clientX - rect.left) / rect.width) * canvas.width;
        const y = ((clientY - rect.top) / rect.height) * canvas.height;
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(x, y, 26, 0, Math.PI * 2);
        ctx.fill();
        strokes++;
        if (strokes > 14) {
          coinCleared[idx] = true;
          canvas.classList.add("cleared");
          updateScratchStatus();
        }
      }

      canvas.addEventListener("pointerdown", (e) => {
        drawing = true;
        canvas.setPointerCapture(e.pointerId);
        scratchAt(e.clientX, e.clientY);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (drawing) scratchAt(e.clientX, e.clientY);
      });
      canvas.addEventListener("pointerup", () => {
        drawing = false;
      });
    });

    $("btnRevealAllCoins").addEventListener("click", () => {
      document.querySelectorAll(".scratch-canvas").forEach((c, i) => {
        coinCleared[i] = true;
        c.classList.add("cleared");
      });
      updateScratchStatus();
    });

    $("btnResetCoins").addEventListener("click", () => {
      document.querySelectorAll(".scratch-canvas").forEach((c, i) => {
        coinCleared[i] = false;
        c.classList.remove("cleared");
        paintGoldFoil(c);
      });
      updateScratchStatus();
    });
  }

  /* =========================================================
     ACT V: LIVE COUNTDOWN
     ========================================================= */
  function tickCountdown() {
    const target = new Date(config.targetIso).getTime();
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    $("cdDays").textContent = String(d).padStart(2, "0");
    $("cdHours").textContent = String(h).padStart(2, "0");
    $("cdMins").textContent = String(m).padStart(2, "0");
    $("cdSecs").textContent = String(s).padStart(2, "0");
  }

  /* =========================================================
     RENDER ALL CARD CONTENT (BILINGUAL + LIVE CUSTOMIZED)
     ========================================================= */
  function renderCard() {
    const bn = lang === "BN";
    document.body.classList.toggle("lang-bn", bn);
    $("btnLang").textContent = bn ? "EN" : "বাংলা";

    // ACT I Cover
    $("coverBlessing").textContent = config.blessingHeader;
    $("coverKicker").textContent = bn ? "শুভ দৃষ্টি" : "Save the date";
    $("coverBride").textContent = bn ? config.brideNameBn : config.brideNameEn;
    $("coverAmp").textContent = bn ? "ও" : "&";
    $("coverGroom").textContent = bn ? config.groomNameBn : config.groomNameEn;
    $("coverDate").textContent = bn ? config.weddingDateFullBn : config.weddingDateFullEn;
    $("coverCity").textContent = bn ? config.cityBn : config.cityEn.toUpperCase().split("").join(" ");
    $("tapPromptText").textContent = bn ? "পান পাতা সরাতে ট্যাপ করুন" : "TAP TO PART THE PAAN LEAVES";
    $("scrollCueText").textContent = bn ? "নিমন্ত্রণপত্র দেখুন" : "SCROLL TO READ INVITATION";

    // ACT II Printed Invitation
    $("invBlessing").textContent = config.blessingHeader;
    $("invOpening").textContent = bn ? config.inviteOpeningBn : config.inviteOpeningEn;
    $("invBrideFull").textContent = bn ? config.brideNameBn : `${config.brideNameEn} ${config.brideSurnameEn}`;
    $("invBrideRel").classList.toggle("hidden", bn);
    $("invBrideParents").textContent = bn ? config.brideParentsBn : config.brideParentsEn;
    $("invWith").textContent = bn ? "সহ" : "with";
    $("invGroomFull").textContent = bn ? config.groomNameBn : `${config.groomNameEn} ${config.groomSurnameEn}`;
    $("invGroomRel").classList.toggle("hidden", bn);
    $("invGroomParents").textContent = bn ? config.groomParentsBn : config.groomParentsEn;
    $("invDateTime").textContent = bn
      ? `${config.weddingDateFullBn}, ${config.weddingTimeBn}`
      : `${config.weddingDateFullEn}, ${config.weddingTimeEn}`;
    $("invVenue").textContent = bn ? config.venueNameBn : config.venueNameEn;

    // ACT III Scratch Card
    $("scratchTitle").textContent = bn ? "শুভ দিনটি দেখুন" : "Reveal the date";
    $("scratchSubtitle").textContent = bn
      ? "সোনালী মুদ্রা ঘষে বিবাহের শুভ তারিখ দেখুন"
      : "Scratch each golden coin to unveil our wedding date";
    $("scratchDay").textContent = config.scratchDay;
    $("scratchMonth").textContent = config.scratchMonth;
    $("scratchYear").textContent = config.scratchYear;
    $("scratchDayLbl").textContent = bn ? "দিন" : "DAY";
    $("scratchMonthLbl").textContent = bn ? "মাস" : "MONTH";
    $("scratchYearLbl").textContent = bn ? "সাল" : "YEAR";
    $("btnRevealAllCoins").textContent = bn ? "একসাথে দেখুন" : "Tap to reveal";
    $("btnResetCoins").textContent = bn ? "আবার ঘষুন" : "Scratch again";
    updateScratchStatus();

    // ACT IV Celebrations Alternating Timeline
    $("celebTitle").textContent = bn ? "শুভ অনুষ্ঠানসূচী" : "The celebrations";
    const tl = $("timelineList");
    tl.innerHTML = "";
    events.forEach((ev, idx) => {
      const artOnLeft = idx % 2 === 0;
      const imgSrc = ev.customImage || ev.image;
      const imgCls = ev.customImage ? "tl-art-custom" : "tl-art-watercolor";
      const calUrl = makeGoogleCalUrl(
        `${config.brideNameEn} & ${config.groomNameEn} — ${ev.titleEn}`,
        ev.startCal,
        ev.endCal,
        ev.venueEn
      );

      const artHtml = `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(ev.titleEn)}" class="${imgCls}" />`;
      const detailsHtml = `
        <div class="tl-date">${escapeHtml(bn ? ev.shortDateBn : ev.shortDateEn)}</div>
        <div class="tl-time" style="color:${escapeHtml(ev.timeColor)}">${escapeHtml(bn ? ev.displayTimeBn : ev.displayTimeEn)}</div>
        <div class="tl-title">${escapeHtml(bn ? ev.titleBn : ev.titleEn)}</div>
        <div class="tl-subtitle">${escapeHtml(bn ? (ev.subtitleBn || ev.titleEn) : (ev.subtitleEn || ev.titleBn))}</div>
        <div class="tl-venue">${escapeHtml(bn ? ev.venueBn : ev.venueEn)}</div>
        <a href="${calUrl}" target="_blank" rel="noopener noreferrer" class="tl-cal-link">
          ${bn ? "ক্যালেন্ডারে যোগ করুন" : "Add to calendar"}
        </a>
      `;

      const row = document.createElement("div");
      row.className = "timeline-row";
      row.innerHTML = `
        <div class="tl-cell ${artOnLeft ? "" : "align-right"}">${artOnLeft ? artHtml : detailsHtml}</div>
        <div class="tl-spine"><div class="tl-diamond"></div></div>
        <div class="tl-cell ${artOnLeft ? "align-left" : ""}">${artOnLeft ? detailsHtml : artHtml}</div>
      `;
      tl.appendChild(row);
    });

    // ACT V Countdown Labels
    $("countdownKicker").textContent = bn ? "শুভ দৃষ্টির প্রহর গণনা" : "COUNTING DOWN TO SHUBHO DRISHTI";
    $("cdDaysLbl").textContent = bn ? "দিন" : "DAYS";
    $("cdHoursLbl").textContent = bn ? "ঘণ্টা" : "HRS";
    $("cdMinsLbl").textContent = bn ? "মিনিট" : "MINS";
    $("cdSecsLbl").textContent = bn ? "সেকেন্ড" : "SECS";

    // ACT VI Location
    $("locTitle").textContent = bn ? "বিবাহ প্রাঙ্গণ" : "Location";
    $("locCity").textContent = bn ? config.cityBn : config.cityEn.toUpperCase();
    $("locVenueName").textContent = bn
      ? config.venueNameBn
      : config.venueNameEn.replace(/,\s*Kolkata$/i, "");
    $("locVenueAddress").textContent = bn ? config.venueAddressBn : config.venueAddressEn;
    $("locVenueImg").src = config.customVenueImage || config.venueImage;
    $("openMapsText").textContent = bn ? "গুগল ম্যাপ দেখুন" : "Open in Google Maps";
    $("saveDateText").textContent = bn ? "ক্যালেন্ডারে সেভ" : "Save the date";
    $("btnOpenMaps").href = /^https?:\/\//i.test(config.mapQuery)
      ? config.mapQuery
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.mapQuery)}`;
    const biye = events[1] || events[0];
    $("btnSaveWeddingDate").href = makeGoogleCalUrl(
      `${config.brideNameEn} & ${config.groomNameEn} — Shubho Bibaho`,
      biye.startCal,
      biye.endCal,
      [config.venueNameEn, config.venueAddressEn].filter(Boolean).join(", ")
    );

    // ACT VII Family & Chhotoder Aabdar
    $("familyTitle").textContent = bn ? "বিনীত নিবেদন" : "A warm note";
    $("familyNote").textContent = bn ? config.familyMessageBn : config.familyMessageEn;
    $("balSubLabel").textContent = bn ? config.balManuharSubLabelBn : config.balManuharSubLabelEn;
    $("balHeading").textContent = bn ? config.balManuharHeadingBn : config.balManuharHeadingEn;
    $("balQuote").textContent = bn ? config.balManuharQuoteBn : config.balManuharQuoteEn;
    $("balKids").textContent = `— ${bn ? config.balManuharKidsBn : config.balManuharKidsEn}`;
    $("hostsKicker").textContent = bn ? "স্ব-বান্ধব আমন্ত্রণে" : "AWAITING YOUR BLESSINGS";
    $("hostsText").textContent = bn ? config.welcomingHostsBn : config.welcomingHostsEn;

    // ACT VIII RSVP
    $("rsvpTitle").textContent = bn ? "আমন্ত্রণ ও আশীর্বাদ" : "Kindly reply";
    const rsvpDeadline = bn ? config.rsvpDeadlineBn : config.rsvpDeadline;
    $("rsvpSubtitle").textContent = bn
      ? `অনুগ্রহ করে আপনার উপস্থিতি ও আশীর্বাদ জানান${rsvpDeadline ? ` · ${rsvpDeadline}-এর মধ্যে` : ""}`
      : `We would be honoured by your presence and blessings${rsvpDeadline ? ` · Kindly reply by ${rsvpDeadline}` : ""}`;
    $("rsvpYes").textContent = bn ? "উপস্থিত থাকব" : "Joyfully Attending";
    $("rsvpNo").textContent = bn ? "আশীর্বাদ পাঠাচ্ছি" : "Sending Blessings";
    $("rsvpName").placeholder = bn ? "আপনার নাম ও পরিবার" : "Your Name / Family";
    $("rsvpGuestLbl").textContent = bn ? "অতিথির সংখ্যা" : "Number of Guests";
    $("rsvpNote").placeholder = bn ? "শুভেচ্ছা ও আশীর্বাদ (ঐচ্ছিক)" : "A blessing for the couple (optional)";
    $("rsvpSubmitText").textContent = bn ? "আশীর্বাদ ও RSVP পাঠান" : "Confirm RSVP & Blessings";
    renderRsvpChips();

    // ACT IX Footer
    $("footerKicker").textContent = bn ? "সস্নেহ আমন্ত্রণে" : "With love & blessings,";
    $("footerCouple").textContent = bn
      ? `${config.brideNameBn} ও ${config.groomNameBn}`
      : `${config.brideNameEn} & ${config.groomNameEn}`;
    $("footerFamilies").textContent = bn ? config.familiesSignOffBn : config.familiesSignOffEn;
    $("footerHashtag").textContent = config.hashtag;
    $("replayFooterText").textContent = bn ? "পান পাতা দেখুন" : "Replay Paan";
    $("shareFooterText").textContent = bn ? "শেয়ার করুন" : "Share Invite";
  }

  /* =========================================================
     ACT VIII: RSVP HANDLERS
     ========================================================= */
  function renderRsvpChips() {
    const bn = lang === "BN";
    const row = $("rsvpEventChips");
    row.innerHTML = "";
    events.forEach((ev) => {
      const chip = document.createElement("button");
      chip.type = "button";
      const isChecked = selectedEvents.has(ev.id);
      chip.className = `event-chip ${isChecked ? "checked" : ""}`;
      chip.textContent = `${isChecked ? "✓ " : ""}${bn ? ev.titleBn : ev.titleEn}`;
      chip.addEventListener("click", () => {
        if (selectedEvents.has(ev.id)) selectedEvents.delete(ev.id);
        else selectedEvents.add(ev.id);
        renderRsvpChips();
      });
      row.appendChild(chip);
    });
  }

  function initRsvp() {
    $("rsvpYes").addEventListener("click", () => {
      rsvpAttending = true;
      $("rsvpYes").classList.add("active");
      $("rsvpNo").classList.remove("active");
      $("rsvpAttendingExtras").classList.remove("hidden");
    });
    $("rsvpNo").addEventListener("click", () => {
      rsvpAttending = false;
      $("rsvpNo").classList.add("active");
      $("rsvpYes").classList.remove("active");
      $("rsvpAttendingExtras").classList.add("hidden");
    });
    $("btnGuestMinus").addEventListener("click", () => {
      guestCount = Math.max(1, guestCount - 1);
      $("guestCountVal").textContent = String(guestCount);
    });
    $("btnGuestPlus").addEventListener("click", () => {
      guestCount = Math.min(8, guestCount + 1);
      $("guestCountVal").textContent = String(guestCount);
    });

    $("rsvpForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const bn = lang === "BN";
      const name = $("rsvpName").value.trim() || (bn ? "প্রিয় অতিথি" : "Dear Guest");
      $("rsvpForm").classList.add("hidden");
      $("rsvpSuccess").classList.remove("hidden");
      $("rsvpSuccessTitle").textContent = bn ? `অসংখ্য ধন্যবাদ, ${name}!` : `Thank you, ${name}!`;
      $("rsvpSuccessMsg").textContent = rsvpAttending
        ? bn
          ? `${guestCount} জন অতিথির উপস্থিতি নথিভুক্ত হয়েছে। শুভ দৃষ্টির সন্ধ্যায় দেখা হবে!`
          : `We have joyfully reserved ${guestCount} seat(s). Cannot wait to celebrate with you!`
        : bn
          ? "আপনার স্নেহ ও আশীর্বাদের জন্য হৃদয় থেকে কৃতজ্ঞতা জানাই।"
          : "Your warm blessings mean the world to both families.";
      const reply = [
        `Shubho Drishti RSVP: ${rsvpAttending ? "Attending" : "Sending blessings"}`,
        `Guest: ${name}`,
        rsvpAttending ? `Guests: ${guestCount}` : "",
        selectedEvents.size ? `Events: ${events.filter((event) => selectedEvents.has(event.id)).map((event) => event.titleEn).join(", ")}` : "",
        `Couple: ${config.brideNameEn} & ${config.groomNameEn}`,
        `Date: ${config.weddingDateFullEn}`,
        $("rsvpNote").value.trim() ? `Message: ${$("rsvpNote").value.trim()}` : "",
      ].filter(Boolean).join("\n");
      const phone = String(config.rsvpWhatsapp || "").replace(/\D/g, "");
      const target = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(reply)}` : `https://wa.me/?text=${encodeURIComponent(reply)}`;
      window.open(target, "_blank", "noopener,noreferrer");
    });

    $("btnEditRsvp").addEventListener("click", () => {
      $("rsvpSuccess").classList.add("hidden");
      $("rsvpForm").classList.remove("hidden");
    });
  }

  /* =========================================================
     SHARE INVITATION (Web Share API + WhatsApp/Clipboard fallback)
     ========================================================= */
  async function shareInvitation() {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "nimantran:open-share-suite" }, window.location.origin);
      return;
    }
    const bn = lang === "BN";
    const text = bn
      ? `শুভ দৃষ্টি — শুভ বিবাহের সাদর আমন্ত্রণ\n\n${config.brideNameBn} ও ${config.groomNameBn}\n${config.weddingDateFullBn} · ${config.cityBn}\nস্থান: ${config.venueNameBn}\n\n${config.balManuharHeadingBn}: ${config.balManuharQuoteBn} — ${config.balManuharKidsBn}\n\n${config.familiesSignOffBn}\n${config.hashtag}`
      : `Shubho Drishti — Royal Bengali Wedding Invitation\n\n${config.brideNameEn} & ${config.groomNameEn}\n${config.weddingDateFullEn}, ${config.weddingTimeEn}\nVenue: ${config.venueNameEn}\n\n${config.balManuharHeadingEn}: ${config.balManuharQuoteEn} — ${config.balManuharKidsEn}\n\nWith love, ${config.familiesSignOffEn}\n${config.hashtag}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${config.brideNameEn} & ${config.groomNameEn} — Shubho Drishti`,
          text,
          url: window.location.href
        });
        return;
      } catch (_) {}
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
        showToast("Invitation copied to clipboard!");
        return;
      } catch (_) {}
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(text + "\n" + window.location.href)}`, "_blank");
  }

  /* =========================================================
     4-TAB LIVE CUSTOMIZE MODAL (TEXTS + INSIDE PHOTOS)
     ========================================================= */
  let draftConfig = null;
  let draftEvents = null;

  function openCustomizeModal() {
    draftConfig = { ...config };
    draftEvents = events.map((e) => ({ ...e }));
    populateCustomizeFields();
    $("customizeModal").classList.remove("hidden");
  }

  function populateCustomizeFields() {
    document.querySelectorAll("#customizeBody [data-field]").forEach((input) => {
      const key = input.getAttribute("data-field");
      input.value = draftConfig[key] || "";
    });

    // Tab 2: Events editor
    const evWrap = $("eventsEditorList");
    evWrap.innerHTML = "";
    draftEvents.forEach((ev, idx) => {
      const box = document.createElement("div");
      box.className = "event-editor-card";
      box.innerHTML = `
        <div class="field-row">
          <label class="field-label">Event Title<input type="text" data-ev="${idx}" data-key="titleEn" value="${ev.titleEn}" /></label>
          <label class="field-label">Bengali Title<input type="text" data-ev="${idx}" data-key="titleBn" value="${ev.titleBn}" /></label>
        </div>
        <div class="field-row">
          <label class="field-label">Date Label<input type="text" data-ev="${idx}" data-key="shortDateEn" value="${ev.shortDateEn}" /></label>
          <label class="field-label">Time<input type="text" data-ev="${idx}" data-key="displayTimeEn" value="${ev.displayTimeEn}" /></label>
        </div>
        <label class="field-label">Venue<input type="text" data-ev="${idx}" data-key="venueEn" value="${ev.venueEn}" /></label>
      `;
      evWrap.appendChild(box);
    });

    // Tab 4: Inside Photos editor
    renderPhotosEditor();
  }

  function renderPhotosEditor() {
    const pWrap = $("photosEditorList");
    pWrap.innerHTML = "";

    const items = [
      ...draftEvents.map((ev, idx) => ({
        title: `${ev.titleEn} Illustration`,
        src: ev.customImage || ev.image,
        hasCustom: Boolean(ev.customImage),
        onPick: (dataUrl) => {
          draftEvents[idx].customImage = dataUrl;
          renderPhotosEditor();
        },
        onReset: () => {
          draftEvents[idx].customImage = "";
          renderPhotosEditor();
        }
      })),
      {
        title: "Location / Venue Artwork",
        src: draftConfig.customVenueImage || draftConfig.venueImage,
        hasCustom: Boolean(draftConfig.customVenueImage),
        onPick: (dataUrl) => {
          draftConfig.customVenueImage = dataUrl;
          renderPhotosEditor();
        },
        onReset: () => {
          draftConfig.customVenueImage = "";
          renderPhotosEditor();
        }
      }
    ];

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "photo-editor-card";
      row.innerHTML = `
        <img src="${item.src}" alt="${item.title}" class="photo-thumb" />
        <div class="photo-meta">
          <div class="photo-meta-title">${item.title}</div>
          <div class="photo-actions">
            <label class="mini-btn">Change Photo<input type="file" accept="image/*" style="display:none" /></label>
            ${item.hasCustom ? '<button type="button" class="mini-btn reset-photo">Reset</button>' : ""}
          </div>
        </div>
      `;
      const fileInput = row.querySelector('input[type="file"]');
      fileInput.addEventListener("change", (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => item.onPick(reader.result);
        reader.readAsDataURL(file);
      });
      const resetBtn = row.querySelector(".reset-photo");
      if (resetBtn) resetBtn.addEventListener("click", item.onReset);
      pWrap.appendChild(row);
    });
  }

  function initCustomizeModal() {
    $("btnCustomize").addEventListener("click", () => {
      if (window.parent !== window) {
        window.parent.postMessage({ type: "nimantran:open-customizer" }, window.location.origin);
        return;
      }
      openCustomizeModal();
    });
    $("btnCloseCustomize").addEventListener("click", () => $("customizeModal").classList.add("hidden"));
    $("customizeModal").addEventListener("click", (e) => {
      if (e.target === $("customizeModal")) $("customizeModal").classList.add("hidden");
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".tab-pane").forEach((p) => {
          p.classList.toggle("active", p.getAttribute("data-pane") === target);
        });
      });
    });

    $("btnResetDefaults").addEventListener("click", () => {
      draftConfig = { ...DEFAULT_CONFIG };
      draftEvents = DEFAULT_EVENTS.map((e) => ({ ...e }));
      populateCustomizeFields();
      showToast("Defaults restored");
    });

    $("btnSaveCustomize").addEventListener("click", () => {
      document.querySelectorAll("#customizeBody [data-field]").forEach((input) => {
        const key = input.getAttribute("data-field");
        draftConfig[key] = input.value;
      });
      document.querySelectorAll("#eventsEditorList [data-ev]").forEach((input) => {
        const idx = Number(input.getAttribute("data-ev"));
        const key = input.getAttribute("data-key");
        draftEvents[idx][key] = input.value;
      });

      config = { ...draftConfig };
      events = draftEvents.map((e) => ({ ...e }));
      renderCard();
      $("customizeModal").classList.add("hidden");
      showToast("Invitation updated!");
    });
  }

  function calendarStamp(dateLabel, timeLabel, fallback) {
    const date = new Date(dateLabel || "");
    if (Number.isNaN(date.getTime())) return fallback;
    const time = String(timeLabel || "").match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
    const hours = time ? Number(time[1]) % 12 + (/PM/i.test(time[3]) ? 12 : 0) : 12;
    const minutes = time ? Number(time[2] || 0) : 0;
    const pad = value => String(value).padStart(2, "0");
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(hours)}${pad(minutes)}00`;
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function applyStudioCustomization(custom) {
    if (!custom || typeof custom !== "object") return;
    const assign = (key, value) => {
      if (typeof value === "string") config[key] = value.trim();
    };
    assign("groomNameEn", custom.primaryName);
    assign("groomNameBn", custom.primaryNameHi);
    assign("brideNameEn", custom.partnerName);
    assign("brideNameBn", custom.partnerNameHi);
    if (typeof custom.primaryName === "string") config.groomSurnameEn = "";
    if (typeof custom.partnerName === "string") config.brideSurnameEn = "";
    assign("weddingDateFullEn", custom.dateLabel);
    assign("weddingDateFullBn", custom.dateLabelHi);
    assign("cityEn", custom.cityLabel);
    assign("cityBn", custom.cityLabelHi);
    assign("venueNameEn", custom.venueName);
    assign("venueNameBn", custom.venueNameHi);
    assign("venueAddressEn", custom.directionsNote);
    assign("venueAddressBn", custom.directionsNoteHi);
    if (typeof custom.venueMapUrl === "string" && custom.venueMapUrl.trim()) {
      config.mapQuery = custom.venueMapUrl.trim();
    } else if (typeof custom.venueName === "string" || typeof custom.cityLabel === "string") {
      config.mapQuery = [custom.venueName, custom.cityLabel].filter(Boolean).join(", ");
    }
    assign("familyMessageEn", custom.personalNoteEn);
    assign("familyMessageBn", custom.personalNoteHi);
    if (typeof custom.weddingHashtag === "string" && custom.weddingHashtag.trim()) {
      config.hashtag = custom.weddingHashtag.trim();
    } else if (typeof custom.primaryName === "string" || typeof custom.partnerName === "string") {
      const brideTag = config.brideNameEn.replace(/[^\p{L}\p{N}]/gu, "");
      const groomTag = config.groomNameEn.replace(/[^\p{L}\p{N}]/gu, "");
      config.hashtag = brideTag && groomTag ? `#${brideTag}Weds${groomTag}` : "";
    }
    if (typeof custom.parentsBlessingEn === "string") config.inviteOpeningEn = custom.parentsBlessingEn.trim();
    if (typeof custom.parentsBlessingHi === "string") config.inviteOpeningBn = custom.parentsBlessingHi.trim();
    assign("brideParentsEn", custom.brideParentsEn);
    assign("brideParentsBn", custom.brideParentsHi);
    assign("groomParentsEn", custom.groomParentsEn);
    assign("groomParentsBn", custom.groomParentsHi);
    assign("familiesSignOffEn", custom.familySignOffEn);
    assign("familiesSignOffBn", custom.familySignOffHi);
    assign("rsvpDeadline", custom.rsvpDeadline);
    assign("rsvpDeadlineBn", custom.rsvpDeadlineHi);
    assign("rsvpWhatsapp", custom.rsvpWhatsapp);

    const target = custom.targetIsoDate ? new Date(custom.targetIsoDate) : new Date(custom.dateLabel || "");
    if (!Number.isNaN(target.getTime())) {
      config.targetIso = custom.targetIsoDate || `${target.toISOString().slice(0, 10)}T19:15:00+05:30`;
      config.scratchDay = String(target.getDate());
      config.scratchMonth = target.toLocaleString("en", { month: "short" }).toUpperCase();
      config.scratchYear = String(target.getFullYear());
    }

    if (Array.isArray(custom.events)) {
      events = custom.events.map((event, index) => {
        const base = DEFAULT_EVENTS[index] || DEFAULT_EVENTS[DEFAULT_EVENTS.length - 1];
        const field = (key, fallback) => typeof event[key] === "string" ? event[key].trim() : fallback;
        const startCal = calendarStamp(field("dateEn", ""), field("time", ""), base.startCal);
        const start = new Date(`${startCal.slice(0, 4)}-${startCal.slice(4, 6)}-${startCal.slice(6, 8)}T${startCal.slice(9, 11)}:${startCal.slice(11, 13)}:00`);
        if (!Number.isNaN(start.getTime())) start.setHours(start.getHours() + 4);
        const pad = value => String(value).padStart(2, "0");
        const endCal = Number.isNaN(start.getTime())
          ? base.endCal
          : `${start.getFullYear()}${pad(start.getMonth() + 1)}${pad(start.getDate())}T${pad(start.getHours())}${pad(start.getMinutes())}00`;
        return {
          ...base,
          id: field("id", base.id),
          titleEn: field("titleEn", base.titleEn),
          titleBn: field("titleHi", base.titleBn),
          subtitleEn: field("subtitleEn", ""),
          subtitleBn: field("subtitleHi", ""),
          shortDateEn: field("dateEn", base.shortDateEn),
          shortDateBn: field("dateHi", base.shortDateBn),
          displayTimeEn: field("time", base.displayTimeEn),
          displayTimeBn: field("time", base.displayTimeBn),
          timeColor: field("accentHex", base.timeColor),
          venueEn: field("venueEn", custom.venueName || base.venueEn),
          venueBn: field("venueHi", custom.venueNameHi || base.venueBn),
          image: field("image", base.image) || base.image,
          imageAlt: field("imageAlt", base.titleEn),
          customImage: "",
          startCal,
          endCal,
        };
      });
      selectedEvents = new Set(events.map((event) => event.id));
    }
    const weddingEventIndex = events.findIndex((event) => /biye|bibaho|wedding/i.test(String(event.id) + " " + String(event.titleEn)));
    const couplePhotoEventIndex = weddingEventIndex >= 0 ? weddingEventIndex : (events.length > 1 ? 1 : 0);
    if (events[couplePhotoEventIndex]) events[couplePhotoEventIndex].customImage = custom.couplePhotoUrl || "";
    if (typeof custom.littleOnesLineEn === "string") config.balManuharQuoteEn = custom.littleOnesLineEn;
    if (typeof custom.littleOnesLineHi === "string") config.balManuharQuoteBn = custom.littleOnesLineHi;
    if (typeof custom.littleOnesNamesEn === "string") config.balManuharKidsEn = custom.littleOnesNamesEn;
    if (typeof custom.littleOnesNamesHi === "string") config.balManuharKidsBn = custom.littleOnesNamesHi;

    const noteVisible = custom.enabledSections?.note;
    const eldersVisible = custom.enabledSections?.elders;
    for (const id of ["familyTitle", "familyNote", "balSubLabel", "balHeading", "balQuote", "balKids"]) {
      if (noteVisible !== undefined) $(id).classList.toggle("hidden", !noteVisible);
    }
    for (const id of ["hostsKicker", "hostsText"]) {
      if (eldersVisible !== undefined) $(id).classList.toggle("hidden", !eldersVisible);
    }

    const sectionVisibility = {
      printedInvite: custom.enabledSections?.formal,
      scratchSection: custom.enabledSections?.scratch,
      celebrationsSection: custom.enabledSections?.timeline,
      countdownSection: custom.enabledSections?.countdown,
      locationSection: custom.enabledSections?.map,
      familySection: custom.enabledSections?.note !== false || custom.enabledSections?.elders !== false,
      rsvpSection: custom.enabledSections?.rsvp,
    };
    for (const [id, visible] of Object.entries(sectionVisibility)) {
      if (visible === undefined) continue;
      $(id).classList.toggle("hidden", !visible);
    }

    const music = $("themeMusic");
    if (custom.enabledSections?.song !== undefined) $("btnMusic").classList.toggle("hidden", !custom.enabledSections.song);
    const previousSongUrl = customSongUrl;
    const previousSongPreset = selectedSongPreset;
    const songUrl = typeof custom.songUrl === "string" && /^https?:\/\//i.test(custom.songUrl.trim())
      ? custom.songUrl.trim() : "";
    if (songUrl || !custom.hasCustomAudioKey) customSongUrl = songUrl;
    selectedSongPreset = custom.songPresetId || "default";
    if (typeof custom.songTitle === "string") music.setAttribute("aria-label", custom.songTitle.trim());
    const musicChanged = previousSongUrl !== customSongUrl || previousSongPreset !== selectedSongPreset;
    const wasMusicPlaying = $("btnMusic").getAttribute("aria-pressed") === "true";
    if (musicChanged && wasMusicPlaying) stopMusic();
    setMusicSource(customSongUrl || "https://wedding-media-3ks.pages.dev/card-studio-assets/music/Saffron_and_Silk.mp3");
    if (musicChanged && wasMusicPlaying) startMusic();
    renderCard();
  }

  function loadSharedCard() {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const value = key => params.get(key) ?? query.get(key);
    const groom = value("g") || value("p");
    const bride = value("b");
    const date = value("d");
    const city = value("c");
    if (groom) { config.groomNameEn = groom; config.groomSurnameEn = ""; }
    if (bride) { config.brideNameEn = bride; config.brideSurnameEn = ""; }
    if (date) config.weddingDateFullEn = date;
    if (city) config.cityEn = city;
    if (value("lang") === "hi") lang = "BN";
  }

  function initStudioBridge() {
    window.addEventListener("message", event => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (event.data?.type === "nimantran:apply-customization") applyStudioCustomization(event.data.customization);
      if (event.data?.type === "nimantran:set-custom-audio" && typeof event.data.songAudioUrl === "string") {
        customSongUrl = event.data.songAudioUrl;
        setMusicSource(customSongUrl);
        if (!$("themeMusic").paused) $("themeMusic").play().catch(() => {});
      }
      if (event.data?.type === "nimantran:set-language") {
        lang = event.data.language === "hi" ? "BN" : "EN";
        renderCard();
      }
    });
  }

  function setMusicSource(source) {
    const music = $("themeMusic");
    if (!source || music.src === source) return;
    const wasPlaying = !music.paused;
    music.pause();
    music.src = source;
    music.load();
    if (wasPlaying) music.play().catch(() => {});
  }

  function playPresetChime() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!songAudioContext) songAudioContext = new AudioContextClass();
      const context = songAudioContext;
      if (context.state === "suspended") context.resume().catch(() => {});
      const notes = {
        shehnai: [523.25, 659.25, 783.99, 1046.5],
        bansuri: [392, 493.88, 587.33, 783.99],
        dholak: [349.23, 440, 523.25, 698.46],
        temple: [329.63, 440, 523.25, 659.25],
        lullaby: [523.25, 587.33, 659.25, 783.99, 1046.5],
      }[selectedSongPreset] || [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const at = context.currentTime + index * 0.13;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, at);
        gain.gain.setValueAtTime(0.001, at);
        gain.gain.exponentialRampToValueAtTime(0.035, at + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.05);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + 1.1);
      });
    } catch (_) {}
  }

  function stopMusic() {
    $("themeMusic").pause();
    if (songChimeTimer) window.clearInterval(songChimeTimer);
    songChimeTimer = null;
    if (songAudioContext?.state === "running") songAudioContext.suspend().catch(() => {});
  }

  function startMusic() {
    const music = $("themeMusic");
    if (customSongUrl || selectedSongPreset === "default") {
      if (customSongUrl) setMusicSource(customSongUrl);
      music.play().catch(() => showToast("Tap again to play the wedding melody."));
      return;
    }
    playPresetChime();
    songChimeTimer = window.setInterval(playPresetChime, 3200);
  }

  /* =========================================================
     BOOT
     ========================================================= */
  document.addEventListener("DOMContentLoaded", () => {
    loadSharedCard();
    initStudioBridge();
    $("btnLang").addEventListener("click", () => {
      lang = lang === "EN" ? "BN" : "EN";
      renderCard();
    });
    $("btnShareTop").addEventListener("click", shareInvitation);
    $("btnShareFooter").addEventListener("click", shareInvitation);
    const music = $("themeMusic");
    $("btnMusic").addEventListener("click", () => {
      const isPlaying = $("btnMusic").getAttribute("aria-pressed") === "true";
      if (isPlaying) {
        stopMusic();
        $("btnMusic").setAttribute("aria-pressed", "false");
        $("btnMusic").setAttribute("aria-label", "Play invitation music");
        $("btnMusic").textContent = "♪";
      } else {
        startMusic();
        $("btnMusic").setAttribute("aria-pressed", "true");
        $("btnMusic").setAttribute("aria-label", "Mute invitation music");
        $("btnMusic").textContent = "♫";
      }
    });
    music.addEventListener("ended", () => {
      stopMusic();
      $("btnMusic").setAttribute("aria-pressed", "false");
      $("btnMusic").textContent = "♪";
    });
    $("btnCloseCard").addEventListener("click", () => {
      if (window.parent !== window) {
        window.parent.postMessage({ type: "nimantran:close-card-preview" }, window.location.origin);
      } else if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.assign("/#templates");
      }
    });

    initPaanHero();
    initScratchCoins();
    initRsvp();
    initCustomizeModal();
    renderCard();
    tickCountdown();
    setInterval(tickCountdown, 1000);

    // Support ?customize=1 from your website's gallery Customize button
    if (new URLSearchParams(window.location.search).get("customize") === "1") {
      openCustomizeModal();
    }
  });
})();
