// Belle Apartments – site de rezervari (static). Citeste date/config.json si date/disponibilitate.json.
(function () {
  'use strict';

  var T = {
    ro: {
      nav_ap: 'Apartamente', nav_contact: 'Contact', loading: 'Se încarcă…', list_h: 'Apartamentele noastre din Pitești', faq_h: 'Întrebări frecvente', nav_faq: 'Întrebări',
      hero_h: 'Cazare în centrul Piteștiului',
      hero_p: 'Trei apartamente complet utilate în regim hotelier, la câțiva pași de Primărie, Teatrul Davila și Trivale Mall – bază bună și pentru excursii pe Transfăgărășan și la Barajul Vidraru. Rezervi direct cu noi, fără comisioane.',
      plus1: 'Self check-in 24/24', plus2: 'Rezervare directă, fără comision', plus3: 'Disponibilitate actualizată automat',
      how_h: 'Cum rezervi',
      how1: 'Alegi apartamentul și datele libere din calendar.',
      how2: 'Trimiți cererea pe WhatsApp sau e-mail.',
      how3: 'Îți confirmăm disponibilitatea și prețul, de obicei în câteva minute.',
      how4: 'Primești codul de acces pentru self check-in înainte de sosire.',
      hours: 'Check-in după', hours2: 'check-out până la', contact_h: 'Contact', foot: 'Cazare în regim hotelier',
      guests: 'oaspeți', bedrooms: 'dormitoare', bedroom: 'dormitor', beds: 'paturi', bath: 'baie',
      night: 'noapte', nights: 'nopți', from: 'de la', perNight: '/ noapte', priceAsk: 'Preț la cerere',
      alsoOn: 'Ne găsești și pe', photoSoon: 'Fotografii în curând',
      free: 'liber', busy: 'ocupat', sel: 'selectat',
      pick: 'Alege data sosirii în calendar.', pickOut: 'Acum alege data plecării.',
      overlap: 'Perioada aleasă conține nopți ocupate. Alege alte date.',
      tooMany: 'Maximum {n} oaspeți.',
      checkin: 'Sosire', checkout: 'Plecare', nGuests: 'Oaspeți', name: 'Nume', phone: 'Telefon', msg: 'Mesaj (opțional)',
      sendWa: 'Trimite pe WhatsApp', sendEm: 'Trimite pe e-mail',
      estimate: 'estimat', needName: 'Completează numele.',
      updated: 'Disponibilitate actualizată la', noData: 'Disponibilitatea nu a putut fi încărcată — confirmăm datele la cerere.',
      reqTitle: 'Cerere rezervare', reqAp: 'Apartament', reqPer: 'Perioadă', reqGuests: 'Oaspeți', reqName: 'Nume', reqPhone: 'Telefon', reqMsg: 'Mesaj',
      callUs: 'Telefon / WhatsApp', writeUs: 'E-mail', prev: 'Luna anterioară', next: 'Luna următoare',
      scoreTxt: 'Excepțional', total: 'Total', discount: 'reducere', longStay: 'Reducere {p}% de la {n} nopți', priceNote: 'reduceri de până la {p}% pentru sejururi mai lungi',plus4: 'Premiate Booking.com Traveller Review Awards 2026'
    },
    en: {
      nav_ap: 'Apartments', nav_contact: 'Contact', loading: 'Loading…', list_h: 'Our apartments in Pitești', faq_h: 'Frequently asked questions', nav_faq: 'FAQ',
      hero_h: 'Stay in central Pitești',
      hero_p: 'Three fully equipped serviced apartments, a short walk from the City Hall, Davila Theatre and Trivale Mall – and a great base for trips to the Transfăgărășan road and Vidraru Dam. Book directly with us, no booking fees.',
      plus1: '24/7 self check-in', plus2: 'Direct booking, no fees', plus3: 'Availability updated automatically',
      how_h: 'How to book',
      how1: 'Pick an apartment and free dates in the calendar.',
      how2: 'Send the request by WhatsApp or e-mail.',
      how3: 'We confirm availability and price, usually within a few minutes.',
      how4: 'You receive the self check-in access code before arrival.',
      hours: 'Check-in from', hours2: 'check-out by', contact_h: 'Contact', foot: 'Serviced apartments',
      guests: 'guests', bedrooms: 'bedrooms', bedroom: 'bedroom', beds: 'beds', bath: 'bathroom',
      night: 'night', nights: 'nights', from: 'from', perNight: '/ night', priceAsk: 'Price on request',
      alsoOn: 'Also on', photoSoon: 'Photos coming soon',
      free: 'free', busy: 'booked', sel: 'selected',
      pick: 'Pick your arrival date in the calendar.', pickOut: 'Now pick your departure date.',
      overlap: 'The selected stay includes booked nights. Please choose other dates.',
      tooMany: 'Maximum {n} guests.',
      checkin: 'Arrival', checkout: 'Departure', nGuests: 'Guests', name: 'Name', phone: 'Phone', msg: 'Message (optional)',
      sendWa: 'Send via WhatsApp', sendEm: 'Send via e-mail',
      estimate: 'estimated', needName: 'Please enter your name.',
      updated: 'Availability updated on', noData: 'Availability could not be loaded — we will confirm dates on request.',
      reqTitle: 'Booking request', reqAp: 'Apartment', reqPer: 'Dates', reqGuests: 'Guests', reqName: 'Name', reqPhone: 'Phone', reqMsg: 'Message',
      callUs: 'Phone / WhatsApp', writeUs: 'E-mail', prev: 'Previous month', next: 'Next month',
      scoreTxt: 'Exceptional', total: 'Total', discount: 'discount', longStay: '{p}% off for {n}+ nights', priceNote: 'up to {p}% off for longer stays',plus4: 'Booking.com Traveller Review Awards 2026 winners'
    }
  };

  // limba este data de pagina: / = romana, /en/ = engleza (fiecare are titlu, descriere si continut propriu pentru Google).
  // Adresele vechi ?lang=en duc la /en/.
  var B = '/'; // radacina site-ului
  var PAGES = { ro: B, en: B + 'en/' };
  var lang = document.documentElement.lang === 'en' ? 'en' : 'ro';
  var urlLang = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
  if ((urlLang === 'en' || urlLang === 'ro') && urlLang !== lang) { location.replace(PAGES[urlLang] + location.hash); return; }
  function src(p) { return /^(https?:)?\//.test(p) ? p : B + p; }
  function small(p) { return src(p).replace(/\.jpg$/, '-800.jpg'); }
  var CFG = null, AV = { apartamente: {} }, AV_OK = false;
  var state = {}; // per apartament: { start, end, month, foto }

  function t(k) { return (T[lang] && T[lang][k]) || T.ro[k] || k; }
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---- date (fara fusuri orare: lucram cu 'YYYY-MM-DD')
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function nightsBetween(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function today() { return iso(new Date()); }
  function fmt(s) {
    return parse(s).toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // O noapte d e ocupata daca start <= d < end (end = ziua plecarii)
  function busyNight(id, d) {
    var r = AV.apartamente[id] || [];
    for (var i = 0; i < r.length; i++) if (d >= r[i][0] && d < r[i][1]) return true;
    return false;
  }
  function rangeFree(id, a, b) {
    for (var d = a; d < b; d = addDays(d, 1)) if (busyNight(id, d)) return false;
    return true;
  }

  // ---- tarife: pret pe noapte (perioada > weekend > pret de baza) si reducere dupa numarul de nopti
  function rules(ap) { return ap.tarife || (CFG && CFG.tarife) || {}; }
  function inPeriod(d, p) { // p.de, p.pana = 'LL-ZZ' (se repeta anual, poate trece peste Anul Nou) sau 'AAAA-LL-ZZ' (o singura data, ex. Pastele)
    if (p.de.length > 5) return d >= p.de && d <= p.pana;
    var md = d.slice(5);
    return p.de <= p.pana ? (md >= p.de && md <= p.pana) : (md >= p.de || md <= p.pana);
  }
  function nightPrice(ap, d) {
    var r = rules(ap);
    var per = (r.perioade || []).filter(function (p) { return inPeriod(d, p); })[0];
    if (per) return +per.pret;
    var wd = parse(d).getDay();
    if (r.weekend && (wd === 5 || wd === 6)) return +r.weekend;
    return +ap.pret_noapte;
  }
  function quote(ap, a, b) {
    if (!ap.pret_noapte) return null;
    var sum = 0, n = 0;
    for (var d = a; d < b; d = addDays(d, 1)) { sum += nightPrice(ap, d); n++; }
    var pct = 0;
    (rules(ap).reduceri || []).forEach(function (x) { if (n >= x.nopti && x.procent > pct) pct = +x.procent; });
    return { brut: sum, pct: Math.round(pct), total: Math.round(sum * (1 - pct / 100)) };
  }
  function maxPct(ap) { return Math.round(Math.max.apply(null, [0].concat((rules(ap).reduceri || []).map(function (x) { return +x.procent; })))); }
  function money(v) { return v.toLocaleString(lang === 'ro' ? 'ro-RO' : 'en-GB') + ' ' + CFG.moneda; }

  // ---- traduceri statice
  function applyLang() {
    document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = t(e.getAttribute('data-t')); });
    $('#lang').textContent = lang === 'ro' ? 'EN' : 'RO';
    if (CFG) render();
  }

  // ---- randare
  function render() {
    var box = $('#lista');
    box.innerHTML = '';
    CFG.apartamente.forEach(function (ap, i) { box.appendChild(card(ap, i === 0)); });
    // cardurile se redeseneaza dupa incarcare: revenim la apartamentul din link (ex. /#ap-central)
    var h = location.hash && document.getElementById(location.hash.slice(1)); if (h && /^#ap-/.test(location.hash)) h.scrollIntoView();
    $('#ci').textContent = CFG.checkin; $('#co').textContent = CFG.checkout;
    var cl = [];
    if (CFG.telefon) cl.push(t('callUs') + ': <a href="tel:' + esc(CFG.telefon) + '">' + esc(CFG.telefon) + '</a>' +
      (CFG.whatsapp ? ' · <a href="https://wa.me/' + esc(CFG.whatsapp) + '" target="_blank" rel="noopener">WhatsApp</a>' : ''));
    if (CFG.email) cl.push(t('writeUs') + ': <a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + '</a>');
    $('#contactLinks').innerHTML = cl.join('<br>');
    $('#actualizat').textContent = AV_OK && AV.actualizat
      ? t('updated') + ' ' + new Date(AV.actualizat).toLocaleString(lang === 'ro' ? 'ro-RO' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })
      : (AV_OK ? '' : t('noData'));
  }

  function card(ap, first) {
    var s = state[ap.id] || (state[ap.id] = { start: null, end: null, month: today().slice(0, 7) + '-01', foto: 0, guests: 2 });
    var L = ap[lang] || ap.ro;
    var c = el('article', { class: 'ap', id: 'ap-' + ap.id });

    // fotografii
    var f = el('div', { class: 'foto' });
    var ph = el('div', { class: 'ph' }, esc(t('photoSoon')));
    f.appendChild(ph);
    if (ap.foto && ap.foto.length) {
      var fp = ap.foto[s.foto % ap.foto.length];
      var img = el('img', {
        alt: ap.nume + ' – ' + (lang === 'ro' ? 'foto ' : 'photo ') + (s.foto + 1) + '/' + ap.foto.length + ', Pitești',
        src: small(fp), srcset: small(fp) + ' 800w, ' + src(fp) + ' 1600w',
        sizes: '(max-width: 860px) 100vw, 560px', width: 1600, height: 1067
      });
      if (first && !s.foto) img.setAttribute('fetchpriority', 'high'); else img.setAttribute('loading', 'lazy');
      img.onerror = function () { f.querySelectorAll('img:not(.award),.nav,.dots').forEach(function (x) { x.remove(); }); };
      f.appendChild(img);
      if (ap.foto.length > 1) {
        var dots = el('div', { class: 'dots' });
        ap.foto.forEach(function (_, i) { dots.appendChild(el('i', i === s.foto ? { class: 'on' } : null)); });
        var go = function (n) { s.foto = (s.foto + n + ap.foto.length) % ap.foto.length; c.replaceWith(card(ap, first)); };
        var p = el('button', { class: 'nav prev', type: 'button', 'aria-label': 'prev' }, '‹'); p.onclick = function () { go(-1); };
        var n = el('button', { class: 'nav next', type: 'button', 'aria-label': 'next' }, '›'); n.onclick = function () { go(1); };
        f.appendChild(p); f.appendChild(n); f.appendChild(dots);
      }
    }
    if (ap.premiu && ap.premiu.img) {
      f.appendChild(el('img', { class: 'award', src: src(ap.premiu.img), loading: 'lazy', alt: 'Booking.com Traveller Review Awards ' + ap.premiu.an + ' – ' + ap.premiu.scor + '/10' }));
    }
    c.appendChild(f);

    // detalii
    var d = el('div', { class: 'det' });
    d.innerHTML =
      '<h3>' + esc(ap.nume) + '</h3>' +
      '<p class="adr muted">' + esc(ap.adresa) + '</p>' +
      (ap.premiu ? '<p class="score"><b>' + esc(ap.premiu.scor) + '</b><span>' + t('scoreTxt') + ' · Booking.com<br><small>Traveller Review Awards ' + ap.premiu.an + '</small></span></p>' : '') +
      '<div class="meta"><span>' + ap.oaspeti + ' ' + t('guests') + '</span><span>' + ap.dormitoare + ' ' + (ap.dormitoare > 1 ? t('bedrooms') : t('bedroom')) +
      '</span><span>' + ap.paturi + ' ' + t('beds') + '</span><span>' + ap.bai + ' ' + t('bath') + '</span></div>' +
      '<p>' + esc(L.scurt) + '</p>' +
      '<ul class="dot-list">' + L.dotari.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="price">' + (ap.pret_noapte ? t('from') + ' ' + (rules(ap).pret_de_la || ap.pret_noapte) + ' ' + CFG.moneda + ' <small>' + t('perNight') + '</small>' : '<small>' + t('priceAsk') + '</small>') + '</p>' +
      (ap.pret_noapte && maxPct(ap) ? '<p class="muted small price-note">' + t('priceNote').replace('{p}', maxPct(ap)) + '</p>' : '') +
      ((ap.airbnb || ap.booking || ap.google) ? '<p class="ext muted">' + t('alsoOn') + ' ' +
        [ap.google ? '<a href="' + esc(ap.google.maps) + '" target="_blank" rel="noopener">Google Maps</a>' : '',
         ap.airbnb ? '<a href="' + esc(ap.airbnb) + '" target="_blank" rel="noopener">Airbnb</a>' : '',
         ap.booking ? '<a href="' + esc(ap.booking) + '" target="_blank" rel="noopener">Booking.com</a>' : ''].filter(Boolean).join(' · ') + '</p>' : '');
    c.appendChild(d);

    // calendar + formular
    var rz = el('div', { class: 'rez' });
    rz.appendChild(calendar(ap, s, c));
    rz.appendChild(form(ap, s));
    c.appendChild(rz);
    return c;
  }

  function calendar(ap, s, cardEl) {
    var w = el('div');
    var head = el('div', { class: 'cal-head' });
    var first = today().slice(0, 7) + '-01';
    var prev = el('button', { type: 'button', 'aria-label': t('prev') }, '‹');
    var next = el('button', { type: 'button', 'aria-label': t('next') }, '›');
    prev.disabled = s.month <= first;
    var lastAllowed = iso(new Date(new Date().getFullYear() + 1, new Date().getMonth(), 1));
    next.disabled = s.month >= lastAllowed;
    prev.onclick = function () { var m = parse(s.month); m.setMonth(m.getMonth() - 1); s.month = iso(m); cardEl.replaceWith(card(ap)); };
    next.onclick = function () { var m = parse(s.month); m.setMonth(m.getMonth() + 1); s.month = iso(m); cardEl.replaceWith(card(ap)); };
    head.appendChild(prev); head.appendChild(el('span')); head.appendChild(next);
    w.appendChild(head);

    var cals = el('div', { class: 'cals' });
    for (var k = 0; k < 2; k++) {
      var m0 = parse(s.month); m0.setMonth(m0.getMonth() + k);
      cals.appendChild(month(ap, s, m0, cardEl));
    }
    w.appendChild(cals);
    w.appendChild(el('div', { class: 'legend' },
      '<span><i style="background:#fff;border:1px solid #e8e2db"></i>' + t('free') + '</span>' +
      '<span><i style="background:var(--busy)"></i>' + t('busy') + '</span>' +
      '<span><i style="background:var(--sel)"></i>' + t('sel') + '</span>'));
    return w;
  }

  function month(ap, s, m0, cardEl) {
    var c = el('div', { class: 'cal' });
    c.appendChild(el('div', { class: 'm' }, esc(m0.toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-GB', { month: 'long', year: 'numeric' }))));
    var g = el('div', { class: 'g' });
    var wd = lang === 'ro' ? ['L', 'Ma', 'Mi', 'J', 'V', 'S', 'D'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
    wd.forEach(function (x) { g.appendChild(el('div', { class: 'wd' }, x)); });
    var off = (m0.getDay() + 6) % 7;
    for (var i = 0; i < off; i++) g.appendChild(el('span'));
    var days = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate();
    var td = today();
    for (var dd = 1; dd <= days; dd++) {
      var ds = iso(new Date(m0.getFullYear(), m0.getMonth(), dd));
      var b = el('button', { type: 'button', class: 'd', 'data-d': ds }, String(dd));
      var cls = [];
      var past = ds < td, busy = busyNight(ap.id, ds);
      if (past) cls.push('past');
      else if (busy) cls.push('busy');
      if (s.start === ds) cls.push('s');
      if (s.end === ds) cls.push('e');
      if (s.start && s.end && ds > s.start && ds < s.end) cls.push('in');
      b.className = 'd ' + cls.join(' ');
      // o zi ocupata poate fi totusi aleasa ca zi de plecare (noaptea dinainte e libera)
      var canEnd = s.start && !s.end && ds > s.start && rangeFree(ap.id, s.start, ds);
      b.disabled = past || (busy && !canEnd);
      b.onclick = (function (ds) { return function () { pick(ap, s, ds); cardEl = $('#ap-' + ap.id); cardEl.replaceWith(card(ap)); }; })(ds);
      g.appendChild(b);
    }
    c.appendChild(g);
    return c;
  }

  function pick(ap, s, ds) {
    if (!s.start || s.end || ds <= s.start) { s.start = busyNight(ap.id, ds) ? null : ds; s.end = null; return; }
    s.end = ds;
  }

  function form(ap, s) {
    var f = el('div', { class: 'form' });
    var minus = s.start && s.end ? nightsBetween(s.start, s.end) : 0;
    var ok = s.start && s.end && rangeFree(ap.id, s.start, s.end);
    var msg, err = false, q = null;
    if (!s.start) msg = t('pick');
    else if (!s.end) msg = '<b>' + fmt(s.start) + '</b> → … ' + t('pickOut');
    else if (!ok) { msg = t('overlap'); err = true; }
    else {
      msg = '<b>' + fmt(s.start) + ' → ' + fmt(s.end) + '</b> · ' + minus + ' ' + (minus === 1 ? t('night') : t('nights'));
      q = quote(ap, s.start, s.end);
      if (q) msg += '<br>' + t('total') + ': <b>' + money(q.total) + '</b>' +
        (q.pct ? ' <span class="muted small">(<s>' + money(q.brut) + '</s>, ' + t('discount') + ' ' + q.pct + '%)</span>' : '') +
        ' <span class="muted small">· ' + t('estimate') + '</span>';
    }
    var guestsOpts = '';
    for (var g = 1; g <= ap.oaspeti; g++) guestsOpts += '<option' + (g === s.guests ? ' selected' : '') + '>' + g + '</option>';
    f.innerHTML =
      '<div class="sum' + (err ? ' err' : '') + '">' + msg + '</div>' +
      '<div class="row"><div><label>' + t('nGuests') + '</label><select name="g">' + guestsOpts + '</select></div>' +
      '<div><label>' + t('name') + '</label><input name="n" autocomplete="name" value="' + esc(s.name || '') + '"></div></div>' +
      '<div class="row"><div><label>' + t('phone') + '</label><input name="p" type="tel" autocomplete="tel" value="' + esc(s.phone || '') + '"></div>' +
      '<div><label>' + t('msg') + '</label><input name="m" value="' + esc(s.msg || '') + '"></div></div>' +
      '<div class="btns">' +
      (CFG.whatsapp ? '<a class="btn wa" target="_blank" rel="noopener">' + t('sendWa') + '</a>' : '') +
      (CFG.email ? '<a class="btn em">' + t('sendEm') + '</a>' : '') +
      '</div>';

    function sync() {
      s.guests = +f.querySelector('[name=g]').value;
      s.name = f.querySelector('[name=n]').value.trim();
      s.phone = f.querySelector('[name=p]').value.trim();
      s.msg = f.querySelector('[name=m]').value.trim();
      var ready = ok && s.name;
      var text = [
        t('reqTitle') + ' – ' + CFG.brand,
        t('reqAp') + ': ' + ap.nume,
        t('reqPer') + ': ' + (s.start ? fmt(s.start) : '') + ' → ' + (s.end ? fmt(s.end) : '') + ' (' + minus + ' ' + (minus === 1 ? t('night') : t('nights')) + ')',
        t('reqGuests') + ': ' + s.guests,
        q ? t('total') + ' (' + t('estimate') + '): ' + money(q.total) + (q.pct ? ' (-' + q.pct + '%)' : '') : '',
        t('reqName') + ': ' + s.name,
        s.phone ? t('reqPhone') + ': ' + s.phone : '',
        s.msg ? t('reqMsg') + ': ' + s.msg : ''
      ].filter(Boolean).join('\n');
      var wa = f.querySelector('.wa'), em = f.querySelector('.em');
      if (wa) { wa.href = 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(text); wa.setAttribute('aria-disabled', ready ? 'false' : 'true'); }
      if (em) {
        em.href = 'mailto:' + CFG.email + '?subject=' + encodeURIComponent(t('reqTitle') + ' ' + ap.nume + ' ' + (s.start || '')) + '&body=' + encodeURIComponent(text);
        em.setAttribute('aria-disabled', ready ? 'false' : 'true');
      }
      if (ok && !s.name) { var sm = f.querySelector('.sum'); if (sm && sm.textContent.indexOf(t('needName')) < 0) sm.innerHTML += '<br><span class="muted small">' + t('needName') + '</span>'; }
    }
    f.addEventListener('input', sync);
    f.addEventListener('change', sync);
    setTimeout(sync, 0);
    return f;
  }

  // ---- pornire
  $('#an').textContent = new Date().getFullYear();
  $('#lang').onclick = function (e) { e.preventDefault(); location.href = PAGES[lang === 'ro' ? 'en' : 'ro'] + location.hash; };
  applyLang();

  fetch(B + 'date/config.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (cfg) {
    CFG = cfg;
    return fetch(B + 'date/disponibilitate.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (av) { AV = av; AV.apartamente = AV.apartamente || {}; AV_OK = true; })
      .catch(function () { AV_OK = false; });
  }).then(render).catch(function (e) {
    $('#lista').innerHTML = '<p class="sum err">Eroare la încărcarea datelor / data load error.</p>';
    console.error(e);
  });
})();
