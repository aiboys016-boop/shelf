/* ============================================================
 * SHEF. — Storefront Application Layer (vanilla JS)
 * ------------------------------------------------------------
 * Owns all client-side behaviour:
 *   • Product registry            (window.__SHELF_PRODUCTS__)
 *   • Cart & wishlist state       (localStorage-persisted)
 *   • Drawers / modal / search    (animated, ESC + backdrop aware)
 *   • Quick view (deep-linkable)  (?p=<productId>)
 *   • Shop grid filtering & sort
 *   • 3D tilt + specular glare    (pointer devices only)
 *   • Reveal-on-scroll & toasts
 * No framework. No build step. Everything is small, commented,
 * and defensive — pages without a catalog still work fine.
 * ========================================================== */
(function () {
  'use strict';

  /* ----------------------------- Utilities ----------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const docEl = document.documentElement;

  const money = (v) => `₹${Math.round(Number(v || 0)).toLocaleString('en-IN')}`;
  const esc = (s = '') =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const store = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
    },
  };

  /* -------------------------- Product registry -------------------------- */
  const PRODUCTS = Array.isArray(window.__SHELF_PRODUCTS__) ? window.__SHELF_PRODUCTS__ : [];
  const byId = new Map(PRODUCTS.map((p) => [String(p.id), p]));

  /**
   * Register an out-of-catalog product at runtime (e.g. the 3D showroom
   * racks CORS-safe static pieces while the page embeds the live catalog).
   */
  function registerProduct(p) {
    if (!p || p.id == null || byId.has(String(p.id))) return;
    byId.set(String(p.id), {
      id: String(p.id),
      title: p.title || 'SHEF Piece',
      category: p.category || 'Curated',
      price: Math.round(Number(p.price) || 0),
      mrp: Math.round(Number(p.mrp) || Number(p.price) || 0),
      discount: p.discount || '',
      rating: Number(p.rating) || 4.7,
      reviewsCount: Number(p.reviewsCount) || 0,
      image: p.image || window.__SHELF_FALLBACK__,
      affiliateUrl: p.affiliateUrl || '#',
      meeshoCode: p.meeshoCode || 's-find',
    });
  }
  const commissionOf = (p) => Math.round((p.price || 0) * 0.12);
  const WHATSAPP_NUMBER = '916486771356';

  // Branded placeholder for any product image that fails to load
  window.__SHELF_FALLBACK__ =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23F3F0EA'/%3E%3Cstop offset='1' stop-color='%23E7E0D1'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='600' height='800' fill='url(%23g)'/%3E%3Ctext x='300' y='420' font-family='Georgia' font-size='64' fill='%23B49B67' text-anchor='middle' font-style='italic'%3ESHEF.%3C/text%3E%3C/svg%3E";

  // Apparel gets a size selector; bags / jewellery / objects don't.
  // Category names come from the live catalog, so match fuzzily.
  const isApparel = (p) => {
    const c = (p?.category || '').toLowerCase();
    return !/(accessor|bag|jewel|earring|object|lamp|home)/.test(c);
  };
  const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

  /* --------------------------- Overlay manager --------------------------- */
  const overlayStack = [];
  let globalsBound = false; // ClientRouter re-boots must not duplicate global listeners
  function lockScroll() { docEl.classList.add('locked'); }
  function unlockScroll() { if (!overlayStack.length) docEl.classList.remove('locked'); }

  function openOverlay(el, onOpen) {
    if (!el || el.classList.contains('is-open')) return;
    el.classList.remove('hidden');
    overlayStack.push(el);
    requestAnimationFrame(() => {
      el.classList.add('is-open');
      const backdrop = $('.backdrop-lux', el);
      const sheet = $('.sheet', el);
      if (backdrop) { backdrop.style.opacity = '1'; }
      if (sheet) {
        sheet.style.opacity = sheet.dataset.sheetFade !== 'false' ? '1' : '';
        sheet.style.transform = 'none';
        // Tailwind v4 translate utilities use the native `translate` property,
        // so it must be overridden separately from `transform`.
        sheet.style.translate = '0px 0px';
      }
      onOpen?.();
    });
    lockScroll();
  }

  function closeOverlay(el) {
    if (!el || !el.classList.contains('is-open')) return;
    const idx = overlayStack.indexOf(el);
    if (idx > -1) overlayStack.splice(idx, 1);
    el.classList.remove('is-open');
    const backdrop = $('.backdrop-lux', el);
    const sheet = $('.sheet', el);
    if (backdrop) backdrop.style.opacity = '0';
    if (sheet) {
      sheet.style.opacity = sheet.dataset.sheetFade !== 'false' ? '0' : '';
      sheet.style.transform = ''; // CSS class resumes control
      sheet.style.translate = '';
    }
    setTimeout(() => el.classList.add('hidden'), 500);
    unlockScroll();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlayStack.length) closeOverlay(overlayStack[overlayStack.length - 1]);
  });

  /* -------------------------------- Toasts ------------------------------- */
  function toast(msg) {
    const tpl = $('#toastTpl');
    const stack = $('#toastStack');
    if (!tpl || !stack) return;
    const node = tpl.content.firstElementChild.cloneNode(true);
    $('[data-toast-msg]', node).textContent = msg;
    node.style.cssText = 'opacity:0;transform:translateY(14px) scale(.96);transition:all .45s cubic-bezier(.22,1,.36,1)';
    stack.appendChild(node);
    requestAnimationFrame(() => { node.style.opacity = '1'; node.style.transform = 'none'; });
    setTimeout(() => {
      node.style.opacity = '0';
      node.style.transform = 'translateY(10px) scale(.97)';
      setTimeout(() => node.remove(), 450);
    }, 2600);
  }

  /* ------------------------------- Badges -------------------------------- */
  function bump(el) {
    if (!el) return;
    el.style.transition = 'transform .25s cubic-bezier(.34,1.56,.64,1)';
    el.style.transform = 'scale(1.45)';
    setTimeout(() => (el.style.transform = ''), 260);
  }

  /* ------------------------------------------------------------------ */
  /*                                CART                                 */
  /* ------------------------------------------------------------------ */
  const CART_KEY = 'shef_cart_v1';
  let cart = store.get(CART_KEY, []); // [{ id, size, qty }]

  const cartQty = () => cart.reduce((n, l) => n + l.qty, 0);
  const cartTotals = () =>
    cart.reduce(
      (acc, l) => {
        const p = byId.get(String(l.id));
        if (!p) return acc;
        acc.sub += p.price * l.qty;
        acc.mrp += (p.mrp || p.price) * l.qty;
        return acc;
      },
      { sub: 0, mrp: 0 }
    );

  function lineKey(l) { return `${l.id}__${l.size || 'os'}`; }

  function addToCart(id, size = null, qty = 1, { silent = false } = {}) {
    const p = byId.get(String(id));
    if (!p) return;    const key = `${id}__${size || 'os'}`;
    const existing = cart.find((l) => lineKey(l) === key);
    if (existing) existing.qty = Math.min(existing.qty + qty, 9);
    else cart.push({ id: String(id), size, qty });
    persistCart();
    bump($('[data-cart-count]'));
    if (!silent) toast(`${p.title} added to bag`);
  }

  function updateQty(key, delta) {
    const line = cart.find((l) => lineKey(l) === key);
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) cart = cart.filter((l) => lineKey(l) !== key);
    line.qty = Math.min(line.qty, 9);
    persistCart();
  }

  function removeLine(key) {
    cart = cart.filter((l) => lineKey(l) !== key);
    persistCart();
  }

  function clearCart() {
    cart = [];
    persistCart();
  }

  /* ----------------------- Recently viewed tracker ---------------------- */
  const RECENT_KEY = 'shef_recent_v1';
  function recordRecent(id) {
    id = String(id);
    const list = store.get(RECENT_KEY, []).filter((r) => r !== id);
    list.unshift(id);
    store.set(RECENT_KEY, list.slice(0, 10));
  }

  function persistCart() {
    store.set(CART_KEY, cart);
    renderCart();
    syncBadges();
  }

  const FREE_SHIP = 499;

  function renderCart() {
    const wrap = $('#cartItems');
    if (!wrap) return;
    const label = $('[data-cart-count-label]');
    const qty = cartQty();
    if (label) label.textContent = `${qty} piece${qty === 1 ? '' : 's'}`;

    if (!cart.length) {
      wrap.innerHTML = emptyState(
        'Your bag is feeling light',
        'Float through the edit and pin pieces you adore.',
        'Discover the Edit'
      );
    } else {
      wrap.innerHTML = cart
        .map((l) => {
          const p = byId.get(String(l.id));
          if (!p) return '';
          const key = lineKey(l);
          return `
          <div class="flex gap-4 group" style="animation:fadeUp .5s cubic-bezier(.22,1,.36,1) both">
            <a href="/product/${esc(p.id)}" class="w-20 h-24 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200/60 block">
              <img src="${esc(p.image)}" alt="${esc(p.title)}" class="w-full h-full object-cover" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=window.__SHELF_FALLBACK__" />
            </a>
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <h4 class="font-serif text-[15px] text-ink truncate">${esc(p.title)}</h4>
                  <p class="text-[11px] text-stone-400 mt-0.5">${esc(p.category)}${l.size ? ` · Size <b class="text-stone-500">${esc(l.size)}</b>` : ''} · ${esc(p.meeshoCode || '')}</p>
                </div>
                <button data-cart-remove="${esc(key)}" class="p-1.5 text-stone-300 hover:text-red-500 transition-colors" aria-label="Remove ${esc(p.title)}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
              <div class="flex items-center justify-between mt-2.5">
                <div class="flex items-center border border-stone-200 rounded-full bg-white">
                  <button data-cart-dec="${esc(key)}" class="w-7 h-7 flex items-center justify-center text-stone-500 hover:text-ink" aria-label="Decrease quantity">−</button>
                  <span class="w-6 text-center text-xs font-semibold">${l.qty}</span>
                  <button data-cart-inc="${esc(key)}" class="w-7 h-7 flex items-center justify-center text-stone-500 hover:text-ink" aria-label="Increase quantity">+</button>
                </div>
                <div class="text-right">
                  <span class="font-serif text-[15px] font-semibold text-ink">${money(p.price * l.qty)}</span>
                  ${p.mrp > p.price ? `<span class="text-[11px] text-stone-400 line-through ml-1.5">${money(p.mrp * l.qty)}</span>` : ''}
                </div>
              </div>
              <a href="${esc(p.affiliateUrl)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1 mt-2 text-[10px] uppercase tracking-[0.16em] font-semibold text-gold-dark hover:text-ink transition-colors">
                Buy direct on Meesho ↗
              </a>
            </div>
          </div>`;
        })
        .join('');
    }

    // Totals + shipping progress
    const { sub, mrp } = cartTotals();
    const subEl = $('#cartSubtotal');
    const saveEl = $('#cartSavings');
    if (subEl) subEl.textContent = money(sub);
    if (saveEl) saveEl.textContent = money(Math.max(mrp - sub, 0));

    const bar = $('#shipProgressBar');
    const progLabel = $('#shipProgressLabel');
    const pct = Math.min((sub / FREE_SHIP) * 100, 100);
    if (bar) bar.style.width = `${pct}%`;
    if (progLabel) {
      progLabel.innerHTML = sub >= FREE_SHIP
        ? '<span class="text-gold-dark font-semibold">✦ Complimentary shipping unlocked</span>'
        : `Add <b class="text-ink">${money(FREE_SHIP - sub)}</b> more for complimentary shipping`;
    }

    const checkoutBtn = $('#cartCheckoutBtn');
    if (checkoutBtn) checkoutBtn.disabled = !cart.length;
  }

  function checkoutWhatsApp() {
    if (!cart.length) return toast('Your bag is empty');
    const { sub, mrp } = cartTotals();
    const lines = cart.map((l, i) => {
      const p = byId.get(String(l.id));
      return `${i + 1}. ${p.title}${l.size ? ` (Size ${l.size})` : ''} × ${l.qty} — ${money(p.price * l.qty)} [${p.meeshoCode}]`;
    });
    const msg = [
      'Hi SHEF! ✨ I would like to place a COD order:',
      '',
      ...lines,
      '',
      `Subtotal: ${money(sub)}`,
      `Savings vs MRP: ${money(Math.max(mrp - sub, 0))}`,
      '',
      'Name:',
      'Delivery address:',
      'Pincode:',
    ].join('\n');
    window.open(`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }

  /* ------------------------------------------------------------------ */
  /*                              WISHLIST                               */
  /* ------------------------------------------------------------------ */
  const WISH_KEY = 'shef_wishlist_v1';
  let wishlist = store.get(WISH_KEY, []); // [id]

  const inWish = (id) => wishlist.includes(String(id));

  function toggleWish(id) {
    id = String(id);
    const p = byId.get(id);
    if (!p) return;
    if (inWish(id)) {
      wishlist = wishlist.filter((w) => w !== id);
      toast(`${p.title} removed from wishlist`);
    } else {
      wishlist.push(id);
      toast(`${p.title} saved to wishlist ♥`);
      bump($('[data-wishlist-count]'));
    }
    store.set(WISH_KEY, wishlist);
    renderWishlist();
    syncBadges();
    syncWishHearts();
  }

  function syncWishHearts() {
    $$('[data-action="toggle-wish"]').forEach((btn) => {
      const active = inWish(btn.dataset.id);
      btn.classList.toggle('is-active', active);
      const svg = $('svg', btn);
      if (svg) svg.style.fill = active ? 'currentColor' : 'none';
      btn.style.color = active ? '#c2452d' : '';
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderWishlist() {
    const wrap = $('#wishlistItems');
    if (!wrap) return;
    const label = $('[data-wishlist-count-label]');
    if (label) label.textContent = `${wishlist.length} saved`;

    if (!wishlist.length) {
      wrap.innerHTML = emptyState('Nothing saved yet', 'Tap the heart on any piece to keep it here.', 'Browse the Edit');
      return;
    }
    wrap.innerHTML = wishlist
      .map((id) => {
        const p = byId.get(String(id));
        if (!p) return '';
        return `
        <div class="flex gap-4" style="animation:fadeUp .5s cubic-bezier(.22,1,.36,1) both">
          <button data-action="quick-view" data-id="${esc(p.id)}" class="w-20 h-24 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200/60">
            <img src="${esc(p.image)}" alt="${esc(p.title)}" class="w-full h-full object-cover" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=window.__SHELF_FALLBACK__" />
          </button>
          <div class="flex-1 min-w-0 flex flex-col justify-between py-0.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h4 class="font-serif text-[15px] text-ink truncate">${esc(p.title)}</h4>
                <p class="text-[11px] text-stone-400 mt-0.5">${esc(p.category)}</p>
              </div>
              <button data-action="toggle-wish" data-id="${esc(p.id)}" class="p-1.5 text-stone-300 hover:text-red-500 transition-colors" aria-label="Remove ${esc(p.title)} from wishlist">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div class="flex items-center justify-between mt-2">
              <span class="font-serif text-[15px] font-semibold text-ink">${money(p.price)}</span>
              <button data-action="add-cart" data-id="${esc(p.id)}" class="px-4 py-2 rounded-full bg-ink text-cream text-[10px] uppercase tracking-[0.18em] font-semibold hover:bg-gold-dark transition-colors">
                Move to Bag
              </button>
            </div>
          </div>
        </div>`;
      })
      .join('');
  }

  function emptyState(title, sub, cta) {
    return `
      <div class="flex flex-col items-center justify-center text-center py-16 px-6">
        <div class="w-20 h-20 rounded-full bg-stone-100 border border-stone-200/70 flex items-center justify-center text-stone-300 mb-5 animate-floaty">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        </div>
        <h3 class="font-serif text-xl text-ink">${esc(title)}</h3>
        <p class="text-xs text-stone-400 mt-2 max-w-[220px] leading-relaxed">${esc(sub)}</p>
        <a href="/#shop" data-close-all class="mt-6 px-6 py-3 rounded-full border border-ink text-ink text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-ink hover:text-cream transition-all">${esc(cta)}</a>
      </div>`;
  }

  function syncBadges() {
    const cq = cartQty();
    $$('[data-cart-count]').forEach((b) => {
      b.textContent = cq;
      b.classList.toggle('hidden', !cq);
      b.classList.toggle('flex', !!cq);
    });
    $$('[data-wishlist-count]').forEach((b) => {
      b.textContent = wishlist.length;
      b.classList.toggle('hidden', !wishlist.length);
      b.classList.toggle('flex', !!wishlist.length);
    });
  }

  /* ------------------------------------------------------------------ */
  /*                        QUICK VIEW (deep-linked)                     */
  /* ------------------------------------------------------------------ */
  const qv = { id: null, size: null, qty: 1 };

  function openQuickView(id, { pushUrl = true } = {}) {
    const p = byId.get(String(id));
    const modal = $('#quickView');
    if (!p || !modal) return;
    qv.id = String(id);
    qv.size = isApparel(p) ? 'M' : null;
    qv.qty = 1;
    recordRecent(qv.id);
    renderQuickView(p);
    openOverlay(modal);
    if (pushUrl) {
      const url = new URL(location.href);
      url.searchParams.set('p', qv.id);
      history.replaceState(null, '', url);
    }
  }

  function closeQuickView() {
    const url = new URL(location.href);
    if (url.searchParams.has('p')) {
      url.searchParams.delete('p');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  }

  function renderQuickView(p) {
    const body = $('#qvBody');
    if (!body) return;
    const save = Math.max((p.mrp || 0) - p.price, 0);
    const sized = isApparel(p);
    const comm = commissionOf(p);
    const waLink = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(
      `Hi SHEF. I want to order ${p.title} (${p.meeshoCode})${qv.size ? ` size ${qv.size}` : ''} for ${money(p.price)} via COD.`
    )}`;

    body.innerHTML = `
    <div class="grid md:grid-cols-2 min-h-full">
      <!-- ---- 3D image stage ---- -->
      <div class="relative bg-stone-100 overflow-hidden grain select-none min-h-[340px] md:min-h-full tilt-scene"
           data-qv-stage>
        <div class="tilt-card absolute inset-0" data-qv-tilt>
          <img src="${esc(p.image)}" alt="${esc(p.title)}"
               class="w-full h-full object-cover" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=window.__SHELF_FALLBACK__" draggable="false" />
          <div class="glare rounded-3xl"></div>
        </div>

        ${p.discount ? `<span class="absolute top-5 left-5 z-20 bg-ink/85 backdrop-blur text-cream text-[10px] font-semibold tracking-[0.18em] px-3 py-1.5 rounded-full uppercase">${esc(p.discount)}</span>` : ''}
        <span class="absolute top-5 right-16 z-20 bg-white/85 backdrop-blur text-gold-dark text-[10px] font-semibold tracking-[0.14em] px-3 py-1.5 rounded-full border border-gold/30 uppercase">Verified Low</span>

        <div class="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-ink/70 backdrop-blur-md text-cream text-[10px] uppercase tracking-[0.2em] px-4 py-2 rounded-full pointer-events-none">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14M5 12l4-4M5 12l4 4M19 12l-4-4M19 12l-4 4"/></svg>
          Drag to orbit · move to tilt
        </div>
      </div>

      <!-- ---- Details ---- -->
      <div class="p-7 md:p-10 flex flex-col">
        <div class="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-gold-dark font-semibold">
          <span>${esc(p.category)}</span><span class="text-stone-300">/</span><span class="text-stone-400 font-mono normal-case tracking-normal">${esc(p.meeshoCode || '')}</span>
        </div>

        <h2 class="font-serif text-3xl md:text-[34px] leading-tight text-ink mt-3" style="animation:fadeUp .6s .05s cubic-bezier(.22,1,.36,1) both">${esc(p.title)}</h2>

        <div class="flex items-center gap-2.5 mt-3 text-xs text-stone-500">
          <span class="inline-flex items-center gap-1 text-gold-dark font-semibold">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01z"/></svg>
            ${Number(p.rating || 4.8).toFixed(1)}
          </span>
          <span>·</span><span>${Number(p.reviewsCount || 0).toLocaleString('en-IN')} verified reviews</span>
        </div>

        <div class="flex items-end gap-3 mt-5 pb-5 border-b border-stone-200/70">
          <span class="font-serif text-4xl font-semibold text-ink">${money(p.price)}</span>
          ${p.mrp > p.price ? `<span class="text-stone-400 line-through mb-1">${money(p.mrp)}</span>` : ''}
          ${save ? `<span class="mb-1.5 text-[11px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">Save ${money(save)}</span>` : ''}
        </div>

        ${sized ? `
        <div class="mt-6">
          <div class="flex items-center justify-between mb-3">
            <span class="text-[11px] uppercase tracking-[0.22em] text-stone-500 font-semibold">Select Size</span>
            <span class="text-[11px] text-stone-400">True to fit</span>
          </div>
          <div class="flex gap-2" id="qvSizes">
            ${SIZES.map((s) => `
              <button data-size="${s}" class="w-11 h-11 rounded-full border text-xs font-semibold transition-all duration-300 ${
                s === qv.size ? 'bg-ink text-cream border-ink shadow-glow-gold' : 'border-stone-300 text-stone-600 hover:border-ink hover:text-ink'
              }">${s}</button>`).join('')}
          </div>
        </div>` : ''}

        <div class="flex items-center gap-4 mt-6">
          <span class="text-[11px] uppercase tracking-[0.22em] text-stone-500 font-semibold">Qty</span>
          <div class="flex items-center border border-stone-300 rounded-full bg-white">
            <button id="qvDec" class="w-9 h-9 flex items-center justify-center text-stone-600 hover:text-ink" aria-label="Decrease quantity">−</button>
            <span id="qvQty" class="w-8 text-center text-sm font-semibold">1</span>
            <button id="qvInc" class="w-9 h-9 flex items-center justify-center text-stone-600 hover:text-ink" aria-label="Increase quantity">+</button>
          </div>
          <span class="text-[11px] text-stone-400">Ships in 3–6 days · COD</span>
        </div>

        <div class="grid grid-cols-2 gap-3 mt-7">
          <button data-qv-add class="col-span-2 py-4 rounded-full bg-ink text-cream text-[11px] uppercase tracking-[0.24em] font-semibold hover:bg-gold-dark hover:shadow-glow-gold transition-all duration-300">
            Add to Bag — ${money(p.price)}
          </button>
          <a href="${esc(p.affiliateUrl)}" target="_blank" rel="noopener"
             class="py-3.5 rounded-full border border-ink text-ink text-[10px] uppercase tracking-[0.2em] font-semibold text-center hover:bg-ink hover:text-cream transition-all duration-300">
            Meesho ↗
          </a>
          <a href="${waLink}" target="_blank" rel="noopener"
             class="py-3.5 rounded-full bg-emerald-600 text-cream text-[10px] uppercase tracking-[0.2em] font-semibold text-center hover:bg-emerald-700 transition-all duration-300">
            WhatsApp COD
          </a>
        </div>

        <div class="mt-6 rounded-2xl bg-gold/[0.08] border border-gold/25 p-4 flex items-center justify-between">
          <div>
            <p class="text-[10px] uppercase tracking-[0.22em] text-gold-dark font-semibold">Reseller perk</p>
            <p class="text-xs text-stone-600 mt-1">Share this link, earn <b class="text-ink">${money(comm)}</b> per sale.</p>
          </div>
          <button data-qv-copy class="px-4 py-2.5 rounded-full bg-gold text-white text-[10px] uppercase tracking-[0.16em] font-semibold hover:bg-gold-dark transition-colors flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            Copy Link
          </button>
        </div>

        <div class="mt-auto pt-6 text-[11px] text-stone-400 space-y-1.5">
          <p>✦ Quality checked & handpicked by SHEF stylists</p>
          <p>✦ 7-day easy exchange via WhatsApp concierge</p>
        </div>
      </div>
    </div>`;

    wireQuickView(p);
  }

  function wireQuickView(p) {
    const body = $('#qvBody');

    // Size pills
    $('#qvSizes', body)?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-size]');
      if (!btn) return;
      qv.size = btn.dataset.size;
      $$('#qvSizes [data-size]', body).forEach((b) => {
        const active = b === btn;
        b.className = `w-11 h-11 rounded-full border text-xs font-semibold transition-all duration-300 ${
          active ? 'bg-ink text-cream border-ink shadow-glow-gold' : 'border-stone-300 text-stone-600 hover:border-ink hover:text-ink'
        }`;
      });
    });

    // Qty stepper
    $('#qvInc', body)?.addEventListener('click', () => { qv.qty = Math.min(qv.qty + 1, 9); $('#qvQty').textContent = qv.qty; });
    $('#qvDec', body)?.addEventListener('click', () => { qv.qty = Math.max(qv.qty - 1, 1); $('#qvQty').textContent = qv.qty; });

    // Add to bag
    $('[data-qv-add]', body)?.addEventListener('click', () => {
      addToCart(p.id, isApparel(p) ? qv.size : null, qv.qty);
      openCartAfter();
    });

    // Copy reseller link
    $('[data-qv-copy]', body)?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(p.affiliateUrl);
        toast('Affiliate link copied — share & earn');
      } catch {
        toast('Copy failed — long-press the Meesho button instead');
      }
    });

    // 3D tilt + drag-orbit on the stage
    const stage = $('[data-qv-stage]', body);
    const card = $('[data-qv-tilt]', body);
    if (stage && card && matchMedia('(pointer:fine)').matches) {
      let dragging = false, startX = 0, rotY = 0;
      stage.addEventListener('pointermove', (e) => {
        if (dragging) return;
        const r = stage.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${px * 10}deg) rotateX(${py * -8}deg) scale(1.04)`;
        card.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
        card.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
        const glare = $('.glare', card);
        if (glare) glare.style.opacity = '1';
      });
      stage.addEventListener('pointerleave', () => {
        if (dragging) return;
        card.style.transform = '';
        const glare = $('.glare', card);
        if (glare) glare.style.opacity = '0';
      });
      stage.addEventListener('pointerdown', (e) => { dragging = true; startX = e.clientX; stage.setPointerCapture(e.pointerId); });
      stage.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        rotY = Math.max(-18, Math.min(18, (e.clientX - startX) * 0.12));
        card.style.transform = `rotateY(${rotY}deg) scale(1.06)`;
      });
      ['pointerup', 'pointercancel'].forEach((ev) =>
        stage.addEventListener(ev, () => {
          dragging = false;
          card.style.transition = 'transform .8s cubic-bezier(.22,1,.36,1)';
          card.style.transform = '';
          setTimeout(() => (card.style.transition = ''), 800);
        })
      );
    }
  }

  function openCartAfter() {
    closeOverlay($('#quickView'));
    setTimeout(() => openOverlay($('#cartDrawer')), 180);
  }

  /* ------------------------------------------------------------------ */
  /*                               SEARCH                                */
  /* ------------------------------------------------------------------ */
  function renderSearch(q = '') {
    const results = $('#searchResults');
    if (!results) return;
    const query = q.trim().toLowerCase();

    if (!PRODUCTS.length) {
      results.innerHTML = `<p class="text-sm text-stone-400 py-6">Live search is available on the <a href="/" class="text-gold-dark underline">storefront</a>.</p>`;
      return;
    }
    if (!query) {
      results.innerHTML = `<p class="text-xs uppercase tracking-[0.24em] text-stone-300 py-4">Type to search ${PRODUCTS.length} curated pieces…</p>`;
      return;
    }
    const hits = PRODUCTS.filter((p) =>
      [p.title, p.category, p.meeshoCode].filter(Boolean).join(' ').toLowerCase().includes(query)
    );
    if (!hits.length) {
      results.innerHTML = `
        <div class="py-10 text-center">
          <p class="font-serif text-xl text-ink">Nothing found for “${esc(q)}”</p>
          <p class="text-xs text-stone-400 mt-2">Try “kurti”, “dress”, “tote” or clear the search.</p>
        </div>`;
      return;
    }
    results.innerHTML = hits
      .map((p) => `
      <button data-action="quick-view" data-id="${esc(p.id)}" class="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-stone-100 transition-colors text-left group">
        <div class="w-14 h-16 rounded-xl overflow-hidden bg-stone-200 shrink-0">
          <img src="${esc(p.image)}" alt="" class="w-full h-full object-cover" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=window.__SHELF_FALLBACK__" />
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="font-serif text-[15px] text-ink truncate group-hover:text-gold-dark transition-colors">${esc(p.title)}</h4>
          <p class="text-[11px] text-stone-400">${esc(p.category)}</p>
        </div>
        <span class="font-serif font-semibold text-ink">${money(p.price)}</span>
      </button>`)
      .join('');
  }

  function renderSearchChips() {
    const chips = $('#searchChips');
    if (!chips || !PRODUCTS.length) return;
    const cats = [...new Set(PRODUCTS.map((p) => p.category))];
    chips.innerHTML = cats
      .map((c) => `<button data-chip="${esc(c)}" class="px-4 py-1.5 rounded-full border border-stone-300 text-[11px] text-stone-500 hover:border-gold hover:text-gold-dark transition-all">${esc(c)}</button>`)
      .join('');
  }

  /* ------------------------------------------------------------------ */
  /*                      SHOP GRID: filter + sort                       */
  /* ------------------------------------------------------------------ */
  let activeFilter = 'All Picks';
  let activeSort = 'featured';

  function applyGrid() {
    const grid = $('#productGrid');
    if (!grid) return;
    const cards = $$('[data-product-card]', grid);

    // Sort (featured keeps server order via data-index)
    const sorted = [...cards].sort((a, b) => {
      const d = (el, k) => Number(el.dataset[k] || 0);
      switch (activeSort) {
        case 'price-asc': return d(a, 'price') - d(b, 'price');
        case 'price-desc': return d(b, 'price') - d(a, 'price');
        case 'discount': return d(b, 'discount') - d(a, 'discount');
        case 'rating': return d(b, 'rating') - d(a, 'rating');
        default: return d(a, 'index') - d(b, 'index');
      }
    });
    sorted.forEach((c) => grid.appendChild(c));

    // Filter with a soft fade
    let visible = 0;
    cards.forEach((c) => {
      const match = activeFilter === 'All Picks' || (c.dataset.category || '').toLowerCase() === activeFilter.toLowerCase();
      c.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    $('#gridEmpty')?.classList.toggle('hidden', visible > 0);
    const count = $('#gridCount');
    if (count) count.textContent = `${visible} pieces`;
  }

  function setFilter(label, { scroll = false } = {}) {
    activeFilter = label;
    $$('#filterPills [data-pill]').forEach((b) => {
      const active = b.dataset.pill === label;
      b.className = `shrink-0 px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.14em] transition-all duration-300 ${
        active
          ? 'bg-ink text-cream font-semibold shadow-float'
          : 'bg-white border border-stone-200 text-stone-500 hover:border-stone-400 hover:text-ink font-medium'
      }`;
    });
    applyGrid();
    if (scroll) $('#shop')?.scrollIntoView({ behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------ */
  /*                      3D TILT + SPECULAR GLARE                       */
  /* ------------------------------------------------------------------ */
  function initTilt() {
    if (!matchMedia('(pointer:fine)').matches) return;
    $$('[data-tilt]').forEach((el) => {
      const card = $('[data-tilt-card]', el) || el;
      const glare = $('.glare', card);
      el.addEventListener('pointerenter', () => card.classList.add('is-live'));
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${px * 9}deg) rotateX(${py * -7}deg) translateZ(6px)`;
        card.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
        card.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
        if (glare) glare.style.opacity = '1';
      });
      el.addEventListener('pointerleave', () => {
        card.classList.remove('is-live');
        card.style.transform = '';
        if (glare) glare.style.opacity = '0';
      });
    });
  }

  /* ------------------------- Reveal on scroll -------------------------- */
  function initReveal() {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    $$('.reveal').forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------ */
  /*                        GLOBAL EVENT WIRING                          */
  /* ------------------------------------------------------------------ */
  function wireGlobal() {
    // Navigation triggers
    $$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openOverlay($('#cartDrawer'))));
    $$('[data-open-wishlist]').forEach((b) => b.addEventListener('click', () => openOverlay($('#wishlistDrawer'))));
    $$('[data-open-search]').forEach((b) =>
      b.addEventListener('click', () => {
        openOverlay($('#searchOverlay'));
        renderSearch($('#searchInput')?.value || '');
        setTimeout(() => $('#searchInput')?.focus(), 350);
      })
    );
    $$('[data-close-cart]').forEach((b) => b.addEventListener('click', () => closeOverlay($('#cartDrawer'))));
    $$('[data-close-wishlist]').forEach((b) => b.addEventListener('click', () => closeOverlay($('#wishlistDrawer'))));
    $$('[data-close-search]').forEach((b) => b.addEventListener('click', () => closeOverlay($('#searchOverlay'))));
    $$('[data-close-qv]').forEach((b) =>
      b.addEventListener('click', () => { closeOverlay($('#quickView')); closeQuickView(); })
    );
    $('#cartCheckoutBtn')?.addEventListener('click', checkoutWhatsApp);

    // Search typing + chips
    $('#searchInput')?.addEventListener('input', (e) => renderSearch(e.target.value));
    $('#searchChips')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-chip]');
      if (!chip) return;
      $('#searchInput').value = chip.dataset.chip;
      renderSearch(chip.dataset.chip);
    });

    // Filter pills + sort
    $('#filterPills')?.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-pill]');
      if (pill) setFilter(pill.dataset.pill);
    });
    $('#sortSelect')?.addEventListener('change', (e) => { activeSort = e.target.value; applyGrid(); });
    $$('[data-goto-filter]').forEach((el) =>
      el.addEventListener('click', (e) => { e.preventDefault(); setFilter(el.dataset.gotoFilter, { scroll: true }); })
    );

    // Delegated product actions (cards, search results, drawers)
    if (!globalsBound) document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (btn) {
        const { action, id } = btn.dataset;
        if (action === 'add-cart') addToCart(id, null, 1);
        if (action === 'quick-view') {
          closeOverlay($('#searchOverlay'));
          closeOverlay($('#wishlistDrawer'));
          openQuickView(id);
        }
        if (action === 'toggle-wish') toggleWish(id);
        return;
      }
      // Cart line controls
      const inc = e.target.closest('[data-cart-inc]');
      const dec = e.target.closest('[data-cart-dec]');
      const rem = e.target.closest('[data-cart-remove]');
      if (inc) updateQty(inc.dataset.cartInc, 1);
      if (dec) updateQty(dec.dataset.cartDec, -1);
      if (rem) { removeLine(rem.dataset.cartRemove); toast('Removed from bag'); }
    });
    globalsBound = true;
  }

  /* ------------------------------- Boot -------------------------------- */
  function boot() {
    // soft media reveal — images fade in once loaded (per-page DOM)
    $$('img:not(.is-loaded)').forEach((img) => {
      if (img.complete && img.naturalWidth) { img.classList.add('is-loaded'); return; }
      img.classList.add('img-loading');
      const done = () => { img.classList.remove('img-loading'); img.classList.add('is-loaded'); };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
    wireGlobal();
    syncBadges();
    syncWishHearts();
    renderCart();
    renderWishlist();
    renderSearchChips();
    initTilt();
    initReveal();

    // Close quick view via its backdrop while also cleaning the URL param
    $('#quickView .backdrop-lux')?.addEventListener('click', closeQuickView);

    // Deep link: ?p=<id>
    const deepId = new URLSearchParams(location.search).get('p');
    if (deepId && byId.has(deepId)) openQuickView(deepId, { pushUrl: false });

    // Filter via ?cat=<category>
    const cat = new URLSearchParams(location.search).get('cat');
    if (cat && $('#productGrid')) setFilter(cat);

    // ── Studio-admin local overrides (per-browser): hidden pieces vanish here ──
    (function applyAdminOverrides() {
      try {
        const ovr = JSON.parse(localStorage.getItem('shef_admin_overrides_v1') || '{}');
        const hidden = Object.entries(ovr).filter(([, v]) => v._active === false).map(([k]) => k);
        if (!hidden.length) return;
        const style = document.createElement('style');
        style.textContent =
          hidden.map((id) =>
            `[data-product-card][data-id="${id}"], .shop-card[data-id="${id}"], #recentRailItems a[href="/product/${id}"], [data-deal-add="${id}"]`
          ).join(',\n') + ' { display: none !important; }';
        document.head.appendChild(style);
        hidden.forEach((id) => { const el = document.querySelector(`[data-deal-add="${id}"]`); el?.closest('.antigravity-card, .snap-start')?.remove(); });
      } catch {}
    })();

    // Debug/API handle
    window.SHELF = { addToCart, toggleWish, openQuickView, setFilter, register: registerProduct, clearCart, recordRecent };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  // ClientRouter: re-boot on every soft navigation (fresh DOM each time)
  document.addEventListener('astro:page-load', boot);
})();
