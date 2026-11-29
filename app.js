/* ============================================================
   مركز الشروق — سلوك الموقع (app.js)
   ============================================================ */
(function () {
  'use strict';

  var WA = '201005552959';
  var TEL = '01000807171';
  var BASE = (location.protocol === 'http:' || location.protocol === 'https:')
    ? location.origin + location.pathname.replace(/index\.html$/, '')
    : 'https://alshorouk-center.github.io/';
  var ADDR = 'مركز الشروق للدعاية والإعلان، ٩ شارع المشير أحمد إسماعيل، منشية البكري، الفيوم، بجوار موقف بني سويف';
  var CART_KEY = 'shorouk_cart_v2';

  var CAT = window.SHOROUK_CATALOG || { sections: [], products: [] };
  var PHOTOS = window.SHOROUK_PHOTOS || {};
  var GALLERY = window.SHOROUK_GALLERY || [];
  var LOGO = window.SHOROUK_LOGO || '';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return Number(n).toLocaleString('en-US'); }
  function waLink(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  function openWa(text) {
    var w = window.open(waLink(text), '_blank', 'noopener');
    if (!w) location.href = waLink(text);
  }
  function productById(id) {
    for (var i = 0; i < CAT.products.length; i++) if (CAT.products[i].id === id) return CAT.products[i];
    return null;
  }
  function photoOf(p) { return (p && p.photo && PHOTOS[p.photo]) ? PHOTOS[p.photo] : ''; }
  function productLink(id) { var p = productById(id); return (p && p.photo && PHOTOS[p.photo]) ? BASE + 'img/' + p.photo + '.jpg' : BASE + '#p-' + id; }
  function priceLine(p) {
    return p.price ? money(p.price) + ' جنيه' + (p.unit ? ' ' + p.unit : '') : 'اسأل عن السعر';
  }
  var ICON_IMG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></svg>';
  var ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.2 14.8l-.4-.2-2.5.7.7-2.4-.2-.4A8 8 0 0 1 12 4zm-3.3 4c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2s.8 2.2 1 2.4c.2.2 1.6 2.5 3.9 3.4 1.9.7 2.3.6 2.7.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.5-.3l-1.6-.8c-.2-.1-.4-.1-.5.1l-.6.8c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.2-.7-.7-1.1-1.5-1.2-1.7-.1-.2 0-.4.1-.5l.4-.5c.1-.2.1-.3 0-.5l-.7-1.6c-.2-.4-.3-.4-.5-.4h-.3z"/></svg>';
  var ICON_CART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h-2l-1 2H2v2h1.4l2.1 8.4c.2.9 1 1.6 1.9 1.6h8.3c.9 0 1.7-.6 1.9-1.5l1.8-6.5H6.1L5.6 6H7V4zm1.5 16a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm8 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/></svg>';

  /* ---------- state ---------- */
  var state = { q: '', section: 'all', band: 'all' };
  var cart = loadCart();

  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (x) { return x && x.id && productById(x.id); })
        .map(function (x) { return { id: x.id, qty: Math.max(1, Math.min(999, x.qty | 0)), txt: x.txt || '' }; });
    } catch (e) { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  /* ---------- static bits ---------- */
  function initStatic() {
    if (LOGO) {
      var b = $('#brandLogo'), h = $('#heroLogo');
      if (b) b.src = LOGO;
      if (h) h.src = LOGO;
    }
    var offers = $('#offersImg');
    if (offers) offers.src = PHOTOS.n1 || PHOTOS.t1 || PHOTOS.g4 || '';

    // marquee
    var keys = ['s1', 's2', 's3', 'g1', 'g2', 'g3', 'g4', 'g5', 't1', 'g6', 'w1', 'w2', 'w3', 'n1'];
    var mk = $('#marquee');
    if (mk) {
      var imgs = keys.filter(function (k) { return PHOTOS[k]; }).map(function (k) {
        return '<img src="' + PHOTOS[k] + '" alt="" loading="lazy">';
      }).join('');
      mk.innerHTML = imgs + imgs;
    }

    // map
    var map = $('#mapFrame');
    if (map) map.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(ADDR) + '&hl=ar&z=16&output=embed';
    var dirs = $('#dirsLink');
    if (dirs) dirs.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ADDR);

    // generic whatsapp links
    $$('[data-wa]').forEach(function (a) {
      var kind = a.getAttribute('data-wa');
      var text = 'السلام عليكم مركز الشروق، عايز أستفسر عن منتجاتكم.';
      if (kind === 'search') text = 'السلام عليكم، بدور على حاجة معينة في مركز الشروق ومش لاقيها على الموقع.';
      if (kind === 'review') text = 'السلام عليكم، عايز أبعت رأيي في شغل مركز الشروق.';
      if (kind === 'fab') text = 'السلام عليكم مركز الشروق، عايز أستفسر/أطلب.';
      a.href = waLink(text);
    });
  }

  /* ---------- catalog render ---------- */
  function cardHTML(p) {
    var src = photoOf(p);
    var img = src
      ? '<img src="' + src + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">'
      : '<span class="noimg">' + ICON_IMG + '</span>';
    var price = p.price
      ? '<p class="card-price"><b>' + money(p.price) + '</b><span>جنيه' + (p.unit ? ' ' + esc(p.unit) : '') + '</span></p>'
      : '<span class="card-ask">' + esc(p.note || 'اسأل عن السعر') + '</span>';
    return '' +
      '<article class="card" data-id="' + esc(p.id) + '" data-section="' + esc(p.section) + '" data-price="' + (p.price || '') + '">' +
        '<button class="card-photo" type="button" data-zoom="' + esc(p.id) + '" aria-label="تكبير صورة ' + esc(p.name) + '">' + img + '</button>' +
        '<div class="card-body">' +
          '<h4 class="card-name">' + esc(p.name) + '</h4>' +
          (p.desc ? '<p class="card-desc">' + esc(p.desc) + '</p>' : '') +
          price +
          '<div class="card-act">' +
            '<button class="btn-add" type="button" data-add="' + esc(p.id) + '">' + ICON_CART + 'أضف للطلب</button>' +
            '<a class="ask-wa" href="' + waLink(askText(p)) + '" target="_blank" rel="noopener" aria-label="اسأل عن ' + esc(p.name) + ' على واتساب">' + ICON_WA + '</a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function askText(p) {
    return 'السلام عليكم مركز الشروق،\nعايز أسأل عن: ' + p.name +
      (p.price ? '\nالسعر: ' + money(p.price) + ' جنيه' + (p.unit ? ' ' + p.unit : '') : '\n(السعر مش محدد على الموقع)') +
      '\nصورة المنتج: ' + productLink(p.id);
  }

  function renderCatalog() {
    var host = $('#sections');
    if (!host) return;
    var html = '';
    CAT.sections.forEach(function (s) {
      var items = CAT.products.filter(function (p) { return p.section === s.id; });
      if (!items.length) return;
      html += '<section class="cat-block" id="sec-' + esc(s.id) + '" data-section="' + esc(s.id) + '">' +
        '<div class="cat-head"><h3>' + esc(s.title) + '</h3>' + (s.sub ? '<p>' + esc(s.sub) + '</p>' : '') + '</div>' +
        '<div class="grid">' + items.map(cardHTML).join('') + '</div>' +
        '</section>';
    });
    host.innerHTML = html;

    // chips
    var chips = $('#chips');
    if (chips) {
      chips.innerHTML = '<button type="button" data-sec="all" aria-pressed="true">كل الأقسام</button>' +
        CAT.sections.map(function (s) {
          return '<button type="button" data-sec="' + esc(s.id) + '" aria-pressed="false">' + esc(s.label) + '</button>';
        }).join('');
    }
    applyFilters();
  }

  function matches(p) {
    var q = state.q.trim().toLowerCase();
    if (state.section !== 'all' && p.section !== state.section) return false;
    if (state.band !== 'all') {
      if (state.band === 'ask') { if (p.price) return false; }
      else if (state.band === 'lt100') { if (!p.price || p.price >= 100) return false; }
      else if (state.band === '100to200') { if (!p.price || p.price < 100 || p.price > 200) return false; }
      else if (state.band === 'gt200') { if (!p.price || p.price <= 200) return false; }
    }
    if (!q) return true;
    var hay = (p.name + ' ' + (p.desc || '') + ' ' + (p.note || '') + ' ' + (p.unit || '')).toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function applyFilters() {
    var shown = 0, total = CAT.products.length;
    $$('#sections .card').forEach(function (c) {
      var p = productById(c.getAttribute('data-id'));
      var ok = p ? matches(p) : false;
      c.hidden = !ok;
      if (ok) shown++;
    });
    $$('#sections .cat-block').forEach(function (b) {
      var any = $$('.card', b).some(function (c) { return !c.hidden; });
      b.hidden = !any;
    });
    var empty = $('#emptyState');
    if (empty) empty.hidden = shown !== 0;
    var rc = $('#resultCount');
    if (rc) {
      var filtering = state.q.trim() || state.section !== 'all' || state.band !== 'all';
      rc.textContent = filtering ? ('بيعرض ' + shown + ' من ' + total + ' منتج') : (total + ' منتج في ' + CAT.sections.length + ' أقسام');
    }
    $$('#chips button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-sec') === state.section ? 'true' : 'false');
    });
  }

  /* ---------- cart ---------- */
  function cartCount() { return cart.reduce(function (n, x) { return n + x.qty; }, 0); }
  function cartTotal() {
    return cart.reduce(function (n, x) {
      var p = productById(x.id);
      return n + (p && p.price ? p.price * x.qty : 0);
    }, 0);
  }
  function hasAskItems() {
    return cart.some(function (x) { var p = productById(x.id); return p && !p.price; });
  }

  function syncCartUI() {
    var n = cartCount();
    var badge = $('#cartCount');
    if (badge) { badge.textContent = n; badge.hidden = n === 0; }
    var fab = $('#fabCart');
    if (fab) {
      fab.hidden = n === 0;
      var t = $('#fabTotal');
      if (t) t.textContent = money(cartTotal()) + ' ج';
    }
    $$('.btn-add').forEach(function (b) {
      var inCart = cart.some(function (x) { return x.id === b.getAttribute('data-add'); });
      b.classList.toggle('is-in', inCart);
      b.innerHTML = ICON_CART + (inCart ? 'في السلة' : 'أضف للطلب');
    });
    renderCartBody();
  }

  function renderCartBody() {
    var body = $('#cartBody'), foot = $('#cartFoot');
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = '<div class="cart-empty">' + ICON_CART +
        '<p>السلة فاضية.</p><p>ضيف المنتجات اللي عايزها وابعت الطلب كله مرة واحدة.</p></div>';
      if (foot) foot.hidden = true;
      return;
    }
    body.innerHTML = cart.map(function (it) {
      var p = productById(it.id);
      if (!p) return '';
      var src = photoOf(p);
      return '<div class="ci" data-id="' + esc(it.id) + '">' +
        (src ? '<img class="ci-img" src="' + src + '" alt="">' : '<span class="ci-img noimg">' + ICON_IMG + '</span>') +
        '<div class="ci-main">' +
          '<p class="ci-name">' + esc(p.name) + '</p>' +
          '<div class="ci-meta">' +
            (p.price
              ? '<span class="ci-price">' + money(p.price) + ' ج × ' + it.qty + ' = ' + money(p.price * it.qty) + ' ج</span>'
              : '<span class="ci-price is-ask">السعر بعد المراجعة</span>') +
            '<span class="stepper">' +
              '<button type="button" data-dec="' + esc(it.id) + '" aria-label="قلل الكمية">−</button>' +
              '<output aria-label="الكمية">' + it.qty + '</output>' +
              '<button type="button" data-inc="' + esc(it.id) + '" aria-label="زود الكمية">+</button>' +
            '</span>' +
          '</div>' +
          '<div class="ci-txt"><input type="text" data-txt="' + esc(it.id) + '" value="' + esc(it.txt) + '" placeholder="الاسم أو النص المطلوب (اختياري)"></div>' +
          '<button class="ci-rm" type="button" data-rm="' + esc(it.id) + '">شيل من السلة</button>' +
        '</div>' +
      '</div>';
    }).join('');

    if (foot) {
      foot.hidden = false;
      foot.innerHTML =
        '<div class="cart-total"><span>الإجمالي</span><b>' + money(cartTotal()) + ' جنيه</b></div>' +
        (hasAskItems() ? '<p class="cart-ask">فيه منتجات سعرها بيتحدد بعد المراجعة، مش داخلة في الإجمالي.</p>' : '') +
        '<button class="btn btn-wa btn-lg" type="button" id="sendOrder">ابعت الطلب على واتساب</button>' +
        '<p class="cart-note">الطلب من الموقع عليه خصم • أسعار خاصة للكميات</p>';
    }
  }

  function addToCart(id, silent) {
    var p = productById(id);
    if (!p) return;
    var found = null;
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id) found = cart[i];
    if (found) found.qty = Math.min(999, found.qty + 1);
    else cart.push({ id: id, qty: 1, txt: '' });
    saveCart(); syncCartUI();
    if (!silent && !document.querySelector('#cart').classList.contains('on')) toast('اتضاف: ' + p.name);
  }

  function orderText() {
    var lines = ['السلام عليكم مركز الشروق 👋', 'عايز أطلب الطلب ده من الموقع:', ''];
    var n = 0, ask = [];
    cart.forEach(function (it) {
      var p = productById(it.id);
      if (!p) return;
      n++;
      if (p.price) {
        lines.push(n + ') ' + p.name);
        lines.push('   ' + money(p.price) + ' جنيه × ' + it.qty + ' = ' + money(p.price * it.qty) + ' جنيه');
      } else {
        lines.push(n + ') ' + p.name + ' (السعر بعد المراجعة)');
        lines.push('   الكمية: ' + it.qty);
        ask.push(p.name);
      }
      if (it.txt.trim()) lines.push('   النص المطلوب: ' + it.txt.trim());
      lines.push('   ' + productLink(p.id));
    });
    lines.push('');
    lines.push('الإجمالي: ' + money(cartTotal()) + ' جنيه');
    if (ask.length) lines.push('(منتجات سعرها بيتحدد بعد المراجعة: ' + ask.join('، ') + ')');
    lines.push('');
    lines.push('الطلب من الموقع عليه خصم، وأسعار خاصة للكميات.');
    return lines.join('\n');
  }

  /* ---------- drawer / lightbox ---------- */
  var lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    var cartEl = $('#cart'), scrim = $('#scrim');
    if (!cartEl) return;
    renderCartBody();
    cartEl.classList.add('on');
    cartEl.setAttribute('aria-hidden', 'false');
    if (scrim) { scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add('on'); }); }
    document.body.classList.add('no-scroll');
    var x = $('#closeCart'); if (x) x.focus();
  }
  function closeCart() {
    var cartEl = $('#cart'), scrim = $('#scrim');
    if (!cartEl) return;
    cartEl.classList.remove('on');
    cartEl.setAttribute('aria-hidden', 'true');
    if (scrim) { scrim.classList.remove('on'); setTimeout(function () { scrim.hidden = true; }, 200); }
    document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function openLb(id) {
    var p = productById(id);
    var src = photoOf(p);
    if (!src) return;
    var lb = $('#lb');
    $('#lbImg').src = src;
    $('#lbImg').alt = p ? p.name : '';
    $('#lbCap').textContent = p ? (p.name + (p.price ? ' — ' + money(p.price) + ' جنيه' : '')) : '';
    lb.hidden = false;
    document.body.classList.add('no-scroll');
    $('#lbClose').focus();
  }
  function closeLb() {
    var lb = $('#lb');
    lb.hidden = true;
    $('#lbImg').src = '';
    document.body.classList.remove('no-scroll');
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('on');
      setTimeout(function () { t.hidden = true; }, 220);
    }, 2200);
  }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var target = new Date('2027-01-01T00:00:00+02:00').getTime();
    var d = $('#cdD'), h = $('#cdH'), m = $('#cdM'), s = $('#cdS');
    if (!d) return;
    var wrap = $('#countdown');
    function tick() {
      var left = target - Date.now();
      if (left <= 0) {
        if (wrap) {
          wrap.innerHTML = '<p class="cd-done">وصلت 2027 — الأجندات والنتايج متاحة في المركز.</p>';
        }
        clearInterval(timer);
        return;
      }
      var sec = Math.floor(left / 1000);
      d.textContent = Math.floor(sec / 86400);
      h.textContent = String(Math.floor(sec % 86400 / 3600)).padStart(2, '0');
      m.textContent = String(Math.floor(sec % 3600 / 60)).padStart(2, '0');
      s.textContent = String(sec % 60).padStart(2, '0');
    }
    tick();
    var timer = setInterval(tick, 1000);
  }

  /* ---------- works ---------- */
  function renderWorks() {
    var host = $('#worksGrid');
    if (!host || !GALLERY.length) return;
    host.innerHTML = GALLERY.map(function (g) {
      var src = PHOTOS[g.id] || '';
      if (!src) return '';
      return '<article class="work">' +
        '<button type="button" data-lb-src="' + src + '" data-lb-cap="' + esc(g.name) + '" aria-label="تكبير صورة ' + esc(g.name) + '">' +
          '<img src="' + src + '" alt="' + esc(g.name) + '" loading="lazy">' +
        '</button>' +
        '<div class="work-cap"><h4>' + esc(g.name) + '</h4>' +
          '<a href="' + waLink('السلام عليكم، عايز أسأل عن الصورة دي من شغل مركز الشروق: ' + g.name) + '" target="_blank" rel="noopener">اسأل عن الصورة دي</a>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- design form ---------- */
  function initForm() {
    var form = $('#designForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var type = $('#fType').value;
      var err = $('#fErr');
      if (!type) {
        err.hidden = false;
        $('#fType').focus();
        return;
      }
      err.hidden = true;
      var lines = ['السلام عليكم مركز الشروق 👋', 'عايز أطلب تصميم خاص:', '', 'نوع الشغل: ' + type];
      var qty = $('#fQty').value.trim();
      var size = $('#fSize').value.trim();
      var when = $('#fWhen').value.trim();
      var txt = $('#fText').value.trim();
      var notes = $('#fNotes').value.trim();
      var name = $('#fName').value.trim();
      if (qty) lines.push('الكمية: ' + qty);
      if (size) lines.push('المقاس: ' + size);
      if (txt) lines.push('النص أو الاسم المطلوب: ' + txt);
      if (notes) lines.push('تفاصيل التصميم: ' + notes);
      if (when) lines.push('محتاجه قبل: ' + when);
      if (name) lines.push('الاسم/الجهة: ' + name);
      lines.push('');
      lines.push('(هبعت اللوجو/التصميم في نفس المحادثة لو موجود)');
      openWa(lines.join('\n'));
    });
  }

  /* ---------- events ---------- */
  function initEvents() {
    // search
    var q = $('#q'), qc = $('#qClear');
    var t = null;
    if (q) {
      q.addEventListener('input', function () {
        state.q = q.value;
        if (qc) qc.hidden = !q.value;
        clearTimeout(t);
        t = setTimeout(applyFilters, 110);
      });
    }
    if (qc) qc.addEventListener('click', function () {
      q.value = ''; state.q = ''; qc.hidden = true; applyFilters(); q.focus();
    });
    var price = $('#price');
    if (price) price.addEventListener('change', function () { state.band = price.value; applyFilters(); });

    // chips
    document.addEventListener('click', function (e) {
      var chip = e.target.closest('#chips button');
      if (chip) {
        state.section = chip.getAttribute('data-sec');
        applyFilters();
        var cat = $('#catalog');
        if (cat && window.scrollY > cat.offsetTop - 60) window.scrollTo({ top: cat.offsetTop - 120, behavior: 'smooth' });
        return;
      }
      var add = e.target.closest('[data-add]');
      if (add) { addToCart(add.getAttribute('data-add')); return; }
      var zoom = e.target.closest('[data-zoom]');
      if (zoom) { openLb(zoom.getAttribute('data-zoom')); return; }
      var inc = e.target.closest('[data-inc]');
      if (inc) {
        var id = inc.getAttribute('data-inc');
        cart.forEach(function (x) { if (x.id === id) x.qty = Math.min(999, x.qty + 1); });
        saveCart(); syncCartUI(); return;
      }
      var dec = e.target.closest('[data-dec]');
      if (dec) {
        var id2 = dec.getAttribute('data-dec');
        cart = cart.map(function (x) {
          if (x.id !== id2) return x;
          x.qty -= 1; return x;
        }).filter(function (x) { return x.qty > 0; });
        saveCart(); syncCartUI(); return;
      }
      var rm = e.target.closest('[data-rm]');
      if (rm) {
        var id3 = rm.getAttribute('data-rm');
        cart = cart.filter(function (x) { return x.id !== id3; });
        saveCart(); syncCartUI(); return;
      }
      if (e.target.closest('#sendOrder')) { openWa(orderText()); return; }
      if (e.target.closest('#openCart') || e.target.closest('#fabCart')) { openCart(); return; }
      if (e.target.closest('#closeCart') || e.target.closest('#scrim')) { closeCart(); return; }
      if (e.target.closest('#lbClose')) { closeLb(); return; }
      var lbtn = e.target.closest('[data-lb-src]');
      if (lbtn) {
        var lb = $('#lb');
        $('#lbImg').src = lbtn.getAttribute('data-lb-src');
        $('#lbCap').textContent = lbtn.getAttribute('data-lb-cap') || '';
        lb.hidden = false;
        document.body.classList.add('no-scroll');
        $('#lbClose').focus();
        return;
      }
      if (e.target.id === 'lb') { closeLb(); return; }
    });

    // cart text inputs (delegated, live)
    document.addEventListener('input', function (e) {
      var inp = e.target.closest('[data-txt]');
      if (!inp) return;
      var id = inp.getAttribute('data-txt');
      cart.forEach(function (x) { if (x.id === id) x.txt = inp.value; });
      saveCart();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('#lb').hidden) { closeLb(); return; }
      if ($('#cart').classList.contains('on')) { closeCart(); return; }
    });

    // deep link to a product
    function jumpToHash() {
      var m = /^#p-(.+)$/.exec(location.hash);
      if (!m) return;
      var id = decodeURIComponent(m[1]);
      var p = productById(id);
      if (!p) return;
      state.q = ''; state.section = 'all'; state.band = 'all';
      var q = $('#q'); if (q) q.value = '';
      var pr = $('#price'); if (pr) pr.value = 'all';
      applyFilters();
      var card = document.querySelector('.card[data-id="' + id + '"]');
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.animate(
          [{ boxShadow: '0 0 0 0 rgba(176,140,62,0)' }, { boxShadow: '0 0 0 5px rgba(176,140,62,.55)' }, { boxShadow: '0 0 0 0 rgba(176,140,62,0)' }],
          { duration: 1600, easing: 'ease-out' }
        );
      }
    }
    window.addEventListener('hashchange', jumpToHash);
    setTimeout(jumpToHash, 60);
  }

  /* ---------- boot ---------- */
  function boot() {
    initStatic();
    renderCatalog();
    renderWorks();
    initForm();
    initCountdown();
    initEvents();
    syncCartUI();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
