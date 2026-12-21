(() => {
  const host = document.getElementById('inviteShagun');
  if (!host) return;
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host([hidden]) { display:none!important }
      :host { display:block; min-width:0; margin:18px auto; width:94%; max-width:390px }
      section { text-align:center; padding:16px 10px; border:1px solid #cda861;
        background:#fff9ee; color:#582d21; border-radius:16px; line-height:1.45 }
      strong { font:600 16px/1.4 Georgia,serif }
      p { margin:8px 0 12px; font:13px/1.45 monospace; overflow-wrap:anywhere;
        user-select:text; -webkit-user-select:text }
      a { display:inline-block; padding:10px 18px; background:#74271d; color:#fff9ee;
        border-radius:24px; font:600 12px/1.5 system-ui,sans-serif; text-decoration:none }
    </style>
    <section><strong></strong><p dir="ltr"></p><a></a></section>`;
  const link = root.querySelector('a');
  function translate() {
    const bn = document.body.classList.contains('lang-bn');
    const hi = document.body.classList.contains('lang-hi') || document.documentElement.lang === 'hi';
    root.querySelector('strong').textContent = bn ? 'ডিজিটাল শগুন' : hi ? 'डिजिटल शगुन' : 'Shagun by UPI';
    link.textContent = bn ? 'UPI অ্যাপ খুলুন' : hi ? 'UPI ऐप खोलें' : 'Open UPI app';
  }
  const language = new MutationObserver(() => { if (!host.hidden) translate(); });
  language.observe(document.body, { attributeFilter: ['class'] });
  language.observe(document.documentElement, { attributeFilter: ['lang'] });
  window.addEventListener('message', event => {
    if (event.source !== parent || event.origin !== location.origin ||
        event.data?.type !== 'nimantran:apply-customization') return;
    const data = event.data.customization;
    const id = typeof data?.shagunUpi === 'string' ? data.shagunUpi.trim() : '';
    host.hidden = !id;
    root.querySelector('p').textContent = id;
    if (!id) {
      link.removeAttribute('href');
      return;
    }
    translate();
    const names = [data.primaryName, data.partnerName].filter(Boolean);
    if (data.familySide === 'bride-first') names.reverse();
    link.href = 'upi://pay?pa=' + encodeURIComponent(id) + '&pn=' + encodeURIComponent(names.join(' & '));
  });
})();
