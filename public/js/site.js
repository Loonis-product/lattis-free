/* Header menus, phone menu, questions, forms and motion. No tracking, nothing is stored. */
(function () {
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Keyboard ---------- */
  function keyButton(el, label, press) {
    if (!/^(A|BUTTON|SUMMARY)$/.test(el.tagName)) el.setAttribute('role', 'button');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (label && !el.getAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', label);
    el.classList.add('lx-key');
    el.addEventListener('keydown', function (e) {
      if (e.target !== el || e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      if (!e.repeat) press();
    }, true);
  }
  (function () {
    var st = document.createElement('style');
    st.textContent = '.lx-key:focus-visible{outline:2px solid currentColor;outline-offset:2px}';
    document.head.appendChild(st);
  })();

  /* ---------- Phone menu ---------- */
  var NAV_EASE = { ease: 'power1.inOut', 'ease-in': 'power1.in', 'ease-out': 'power1.out', 'ease-in-out': 'power1.inOut', linear: 'none' };
  var navEase = function (e) {
    if (NAV_EASE[e]) return NAV_EASE[e];
    var m = /^ease-(in|out|in-out)-(quad|cubic|quart|quint|sine|expo|circ|back)$/.exec(e || '');
    if (!m) return 'power1.inOut';
    return ({ quad: 'power1', cubic: 'power2', quart: 'power3', quint: 'power4' }[m[2]] || m[2]) + '.' + m[1].replace('in-out', 'inOut');
  };
  $$('.w-nav').forEach(function (nav) {
    var btn = nav.querySelector('.w-nav-button');
    var menu = nav.querySelector('.w-nav-menu');
    if (!btn || !menu) return;
    var kind = nav.getAttribute('data-animation') || 'default';
    var dur = (parseInt(nav.getAttribute('data-duration') || '400', 10) || 0) / 1000;
    var motion = function () { return window.gsap && dur > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
    var from = function () { return kind === 'over-left' ? { xPercent: -100 } : kind === 'over-right' ? { xPercent: 100 } : { yPercent: -8, opacity: 0 }; };
    function classes(open) {
      $$('.w-nav-link', menu).forEach(function (a) { a.classList.toggle('w--nav-link-open', open); });
      $$('.w-dropdown', menu).forEach(function (d) { d.classList.toggle('w--nav-dropdown-open', open); });
      $$('.w-dropdown-toggle', menu).forEach(function (d) { d.classList.toggle('w--nav-dropdown-toggle-open', open); });
      $$('.w-dropdown-list', menu).forEach(function (d) { d.classList.toggle('w--nav-dropdown-list-open', open); });
    }
    var lockY = 0;
    function lock(on) {
      if (nav.getAttribute('data-no-scroll') !== '1') return;
      var s = document.body.style;
      if (on && s.position !== 'fixed') {
        lockY = window.pageYOffset || 0;
        s.position = 'fixed'; s.top = -lockY + 'px'; s.left = '0'; s.right = '0'; s.width = '100%';
      } else if (!on && s.position === 'fixed') {
        s.position = ''; s.top = ''; s.left = ''; s.right = ''; s.width = '';
        var html = document.documentElement, sb = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto'; window.scrollTo(0, lockY); html.style.scrollBehavior = sb;
      }
    }
    var COLLAPSE = { medium: 991, small: 767, tiny: 479 };
    var wide = COLLAPSE[nav.getAttribute('data-collapse') || 'medium'];
    if (wide) window.addEventListener('resize', function () { if (window.innerWidth > wide && btn.classList.contains('w--open')) set(false); });
    var ov = null, home = null;
    function overlay(on) {
      if (kind !== 'default') return;
      if (on) {
        if (getComputedStyle(menu).position !== 'absolute') return;
        if (!ov) { ov = document.createElement('div'); ov.className = 'w-nav-overlay'; ov.setAttribute('data-wf-ignore', ''); nav.appendChild(ov); }
        home = { parent: menu.parentNode, next: menu.nextSibling };
        ov.appendChild(menu);
        ov.style.display = 'block';
        ov.style.height = (nav.getAttribute('data-doc-height') === '1' ? document.documentElement.scrollHeight - nav.getBoundingClientRect().bottom - window.pageYOffset : menu.offsetHeight) + 'px';
      } else if (home) {
        home.parent.insertBefore(menu, home.next);
        home = null;
        ov.style.display = 'none'; ov.style.height = '';
      }
    }
    function set(open) {
      btn.classList.toggle('w--open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('lx-nav-open', open);
      lock(open);
      if (open) {
        menu.setAttribute('data-nav-menu-open', '');
        classes(true);
        overlay(true);
        if (motion()) gsap.fromTo(menu, from(), { xPercent: 0, yPercent: 0, opacity: 1, duration: dur, ease: navEase(nav.getAttribute('data-easing')), overwrite: true, clearProps: 'transform,opacity' });
      } else {
        var done = function () { menu.removeAttribute('data-nav-menu-open'); classes(false); overlay(false); };
        if (motion()) gsap.to(menu, Object.assign(from(), { duration: dur, ease: navEase(nav.getAttribute('data-easing2')), overwrite: true, onComplete: function () { done(); gsap.set(menu, { clearProps: 'transform,opacity' }); } }));
        else done();
      }
    }
    btn.addEventListener('click', function () { set(!btn.classList.contains('w--open')); });
    keyButton(btn, 'Menu', function () { btn.click(); });
    btn.setAttribute('aria-expanded', 'false');
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || !btn.classList.contains('w--open')) return;
      if (e.key === 'Escape') { btn.click(); btn.focus({ preventScroll: true }); return; }
      if (e.key !== 'Tab' || (e.target !== btn && !menu.contains(e.target))) return;
      var stops = [btn].concat($$('a[href], button, input, select, textarea, summary, [tabindex]', menu).filter(function (el) {
        return el !== btn && el.tabIndex >= 0 && !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && (!el.checkVisibility || el.checkVisibility());
      }));
      var next = stops[(stops.indexOf(e.target) + (e.shiftKey ? -1 : 1) + stops.length) % stops.length];
      e.preventDefault(); next.focus();
    });
    document.addEventListener('click', function (e) { if (btn.classList.contains('w--open') && !menu.contains(e.target) && !btn.contains(e.target)) set(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a[href]') && btn.classList.contains('w--open') && !e.target.closest('.w-dropdown-toggle')) set(false); });
  });

  /* ---------- Motion of js/motion.js ---------- */
  if (window.lxIx) document.documentElement.classList.add('lx-ix');

  /* ---------- Sticky elements ---------- */
  if (window.CSS && CSS.supports('overflow', 'clip')) {
    $$('body *').forEach(function (el) {
      var st = getComputedStyle(el);
      if (st.position !== 'sticky' || (st.top === 'auto' && st.bottom === 'auto')) return;
      for (var a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        var cs = getComputedStyle(a);
        if (cs.overflowX !== 'hidden' && cs.overflowY !== 'hidden') continue;
        if (cs.overflowX === 'hidden' && cs.overflowY === 'hidden' && cs.height !== 'auto' && a.scrollHeight > a.clientHeight + 1) continue;
        a.style.overflow = 'clip';
        if (cs.display === 'block') a.style.display = 'flow-root';
      }
    });
  }

  /* ---------- Header menus ---------- */
  $$('.w-dropdown').forEach(function (dd) {
    var toggle = dd.querySelector('.w-dropdown-toggle');
    var list = dd.querySelector('.w-dropdown-list');
    if (!toggle || !list) return;
    var hover = dd.getAttribute('data-hover') === 'true' && window.matchMedia('(min-width: 992px)').matches;
    var inNav = !!dd.closest('.w-nav');
    function set(open) {
      toggle.classList.toggle('w--open', open);
      list.classList.toggle('w--open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!inNav && window.gsap) {
        if (open) {
          gsap.fromTo(list, { height: 0, overflow: 'hidden' }, { height: 'auto', duration: 0.4, ease: 'power3.out', clearProps: 'height,overflow' });
          gsap.fromTo(list.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, delay: 0.1, ease: 'power3.out' });
        }
        var icon = toggle.querySelector('img, svg, [class*="icon"]');
        if (icon) gsap.to(icon, { rotate: open ? 45 : 0, duration: 0.3 });
      }
    }
    if (hover) {
      dd.addEventListener('mouseenter', function () { set(true); });
      dd.addEventListener('mouseleave', function () { set(false); });
    }
    toggle.addEventListener('click', function (e) { e.preventDefault(); set(!list.classList.contains('w--open')); });
    var keyed = false, left = false;
    var isOpen = function () { return list.classList.contains('w--open') && !left; };
    function byKey(open) {
      if (open === isOpen()) return;
      keyed = open;
      left = hover && !open;
      if (!hover) toggle.click();
      [dd, toggle].forEach(function (el) { el.dispatchEvent(new MouseEvent(open ? 'mouseenter' : 'mouseleave')); });
    }
    if (hover) dd.addEventListener('mouseenter', function () { left = false; });
    keyButton(toggle, 'Menu', function () { byKey(!isOpen()); });
    toggle.setAttribute('aria-expanded', 'false');
    if (!inNav && getComputedStyle(list).position !== 'absolute') return;
    dd.addEventListener('pointerdown', function () { keyed = false; });
    dd.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') keyed = true;
      if (e.defaultPrevented || !isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); byKey(false); toggle.focus({ preventScroll: true }); return; }
      var links = $$('a[href], button', list).filter(function (a) { return a.getClientRects().length; }), at = links.indexOf(e.target);
      var to = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? Math.min(at + 1, links.length - 1) : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? at - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : null;
      if (to === null || !links.length) return;
      e.preventDefault(); (links[to] || toggle).focus();
    });
    dd.addEventListener('focusout', function () {
      setTimeout(function () { if (keyed && isOpen() && !dd.contains(document.activeElement)) byKey(false); }, 0);
    });
  });

  /* ---------- Questions and answers ---------- */
  $$('[animate="accordion"], .faq-item, .faq_accordion, [class*="accordion_item"]').forEach(function (item) {
    if (item.matches('[data-lx-ix3-drives]') || item.querySelector('[data-lx-ix3-drives]')) return;
    if (item.querySelector('.w-dropdown')) return;
    var wid = item.getAttribute('data-w-id');
    if (wid && window.lxIx && window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && window.lxIx.events.some(function (ev) { return ev.el === wid && ev.type === 'MOUSE_CLICK'; })) return;
    var q = item.querySelector('[data-interaction="faq-toggle"], [class*="_question"]');
    var a = item.querySelector('[data-interaction="faq-answer"], [class*="_answer"]:not([class*="_answer-"])');
    if (!q || !a) return;
    var icon = q.querySelector('[class*="_icon"], [class*="_toggle"], [class*="_action"]');
    var open = false;
    a.style.overflow = 'hidden';
    if (!item.classList.contains('lx-open')) a.style.height = '0px';
    q.addEventListener('click', function (e) {
      e.preventDefault();
      open = !open;
      item.classList.toggle('lx-open', open);
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        a.style.display = 'block';
        if (window.gsap) gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.45, ease: 'power3.out' }); else a.style.height = 'auto';
      } else if (window.gsap) {
        gsap.to(a, { height: 0, duration: 0.35, ease: 'power3.out' });
      } else { a.style.height = '0px'; }
      if (icon) icon.style.transition = 'transform .3s', icon.style.transform = open ? 'rotate(45deg)' : '';
    });
  });

  /* ---------- Lottie animations ---------- */
  var lotties = $$('[data-animation-type="lottie"]');
  if (lotties.length) {
    var ls = document.createElement('script');
    ls.src = 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js';
    ls.onload = function () {
      lotties.forEach(function (el) {
        var src = el.getAttribute('data-src') || '';
        if (!/^(https?:)?\//.test(src)) src = '/' + src;
        window.lottie.loadAnimation({ container: el, renderer: el.getAttribute('data-renderer') || 'svg',
          loop: el.getAttribute('data-loop') !== '0', autoplay: el.getAttribute('data-autoplay') !== '0', path: src });
      });
    };
    document.head.appendChild(ls);
  }

  /* ---------- Forms: set "formEndpoint" in src/site.config.json ---------- */
  var formMeta = document.querySelector('meta[name="lx-form-endpoint"]');
  var formEndpoint = formMeta ? formMeta.getAttribute('content') : '';
  var formDemo = formMeta ? formMeta.getAttribute('data-demo') === 'true' : true;
  $$('.w-form form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var wrap = form.closest('.w-form');
      var done = wrap.querySelector('.w-form-done');
      var fail = wrap.querySelector('.w-form-fail');
      function show(ok) {
        if (ok && !formEndpoint && done) (done.querySelector('div') || done).textContent = 'This is a demo form. Nothing was sent.';
        if (ok) { form.style.display = 'none'; if (fail) fail.style.display = 'none'; if (done) done.style.display = 'block'; }
        else if (fail) fail.style.display = 'block';
      }
      if (form.querySelector('input[type="password"]')) return show(formDemo);
      if (!formEndpoint) {
        if (!formDemo) console.warn('Form not connected: set "formEndpoint" in src/site.config.json');
        return show(formDemo);
      }
      var data = new FormData(form);
      data.append('_form', form.getAttribute('data-name') || form.name || form.id || 'form');
      var btn = form.querySelector('[type="submit"]');
      if (btn) btn.disabled = true;
      fetch(formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { show(r.ok); }, function () { show(false); })
        .then(function () { if (btn) btn.disabled = false; });
    });
  });

  /* ---------- Smooth scroll to a section ---------- */
  (function () {
    var HASH = /^#[a-zA-Z0-9][\w:.-]*$/;
    var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 15); };
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    function headerOffset() {
      var h = document.querySelector('header, body > .header, body > .w-nav:not([data-no-scroll])');
      return h && getComputedStyle(h).position === 'fixed' ? h.offsetHeight : 0;
    }
    function targetY(t) {
      var off = headerOffset();
      var y = t.getBoundingClientRect().top + window.pageYOffset - off;
      if (t.getAttribute('data-scroll') === 'mid') {
        var room = window.innerHeight - off, h = t.offsetHeight;
        if (h < room) y -= Math.round((room - h) / 2);
      }
      return y;
    }
    function duration(t, from, to) {
      if (document.body.getAttribute('data-wf-scroll-motion') === 'none' || reduced.matches) return 0;
      var k = 1;
      [document.body, t].forEach(function (e) { var n = parseFloat(e.getAttribute('data-scroll-time')); if (!isNaN(n) && n >= 0) k = n; });
      return (472.143 * Math.log(Math.abs(from - to) + 125) - 2000) * k;
    }
    function go(t) {
      var from = window.pageYOffset, to = targetY(t);
      var done = function () {
        var had = t.getAttribute('tabindex');
        if (!had) t.setAttribute('tabindex', '-1');
        t.classList.add('wf-force-outline-none');
        t.focus({ preventScroll: true });
        if (!had) t.removeAttribute('tabindex');
        t.classList.remove('wf-force-outline-none');
      };
      if (from === to) return done();
      var ms = duration(t, from, to), start = Date.now();
      var html = document.documentElement, sb = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      (function step() {
        var e = Date.now() - start, c = ms > 0 ? e / ms : 1;
        var p = e > ms ? 1 : (c < 0.5 ? 4 * c * c * c : (c - 1) * (2 * c - 2) * (2 * c - 2) + 1);
        window.scroll(0, from + (to - from) * p);
        if (e <= ms) raf(step); else { html.style.scrollBehavior = sb; done(); }
      })();
    }
    var st = document.createElement('style');
    st.textContent = '.wf-force-outline-none[tabindex="-1"]:focus{outline:none;}';
    document.head.insertBefore(st, document.head.firstChild);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      if (a.getAttribute('href') === '#') { e.preventDefault(); return; }
      if (a.classList.contains('w-tab-link') || a.hasAttribute('data-wf-ignore') || a.target === '_blank') return;
      if (!HASH.test(a.hash) || a.host + a.pathname !== location.host + location.pathname) return;
      var t = document.getElementById(a.hash.slice(1));
      if (!t) return;
      e.preventDefault(); e.stopPropagation();
      if (location.hash !== a.hash && history.pushState) history.pushState({ hash: a.hash }, '', a.hash);
      go(t);
    });
  })();

  /* ---------- Mark the link of the section in view ---------- */
  var spy = $$('a[href^="#"]').filter(function (a) { var id = a.getAttribute('href').slice(1); return id && document.getElementById(id); });
  if (spy.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        spy.forEach(function (a) { a.classList.toggle('w--current', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spy.forEach(function (a) { io.observe(document.getElementById(a.getAttribute('href').slice(1))); });
  }

  /* ---------- Mark links to this page ---------- */
  var path = location.pathname.replace(/\/$/, '') || '/';
  $$('a[href]').forEach(function (a) {
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || a.hash || a.host !== location.host) return;
    var h = a.pathname.replace(/\/$/, '') || '/';
    if (h === path) { a.classList.add('w--current'); a.setAttribute('aria-current', 'page'); }
  });

  /* ---------- Motion: animate="fade-up", "stagger", "heading-reveal", "image-reveal" ---------- */
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var whenReady = window.lxReady || function (fn) { fn(); };
  function clearStartStates() {
    Array.prototype.forEach.call(document.querySelectorAll('[animate],[data-motion]'), function (el) {
      if (el.style.opacity === '0') el.style.opacity = '';
      ['transform', 'webkitTransform', 'MozTransform', 'msTransform'].forEach(function (k) {
        if (/translate|scale/.test(el.style[k] || '')) el.style[k] = '';
      });
    });
  }
  function showAll() { clearStartStates(); root.classList.remove('lx-motion'); }
  if (reduce || !window.gsap || !window.ScrollTrigger) { whenReady(showAll); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  var EASE = 'power3.out';
  var ST = function (el) { return { trigger: el, start: 'top 85%', once: true }; };

  var ixDriven = [];

  whenReady(function () {
    var late = !root.classList.contains('lx-motion');
    var vh = window.innerHeight || root.clientHeight;
    var seen = function (el) {
      if (!late) return false;
      var r = el.getBoundingClientRect();
      return r.top < vh && r.bottom > 0;
    };
    clearStartStates();
    var ixOnly = !!window.lxIx;
    var each = function (name, fn) {
      $$('[animate="' + name + '"]').forEach(function (el) {
        if (seen(el) || ixDriven.indexOf(el) >= 0 || (ixOnly && el.getAttribute('data-motion') === 'ix2')) return;
        fn(el);
      });
    };

    each('heading-reveal', function (el) {
      if (window.SplitText && el.textContent.trim()) {
        var split = new SplitText(el, { type: 'lines', linesClass: 'lx-line' });
        gsap.set(el, { opacity: 1 });
        gsap.fromTo(split.lines, { opacity: 0, yPercent: 35 }, { opacity: 1, yPercent: 0, duration: 0.9, ease: EASE, stagger: 0.1, scrollTrigger: ST(el),
          onComplete: function () { split.revert(); } });
      } else {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: EASE, scrollTrigger: ST(el) });
      }
    });
    $$('[animate="marquee"]').forEach(function (el) {
      var tw = gsap.to(el, { xPercent: -50, duration: 80, ease: 'none', repeat: -1 });
      el.addEventListener('mouseenter', function () { tw.pause(); });
      el.addEventListener('mouseleave', function () { tw.play(); });
    });
    each('fade-up', function (el) {
      gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE, scrollTrigger: ST(el) });
    });
    each('stagger', function (el) {
      var kids = el.children.length ? el.children : [el];
      gsap.set(el, { opacity: 1 });
      gsap.fromTo(kids, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.09, scrollTrigger: ST(el) });
    });
    each('image-reveal', function (el) {
      var media = el.tagName === 'IMG' ? el : (el.querySelector('img, video') || el);
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out', scrollTrigger: ST(el) });
      gsap.fromTo(media, { scale: 1.06 }, { scale: 1, duration: 1.1, ease: EASE, scrollTrigger: ST(el) });
    });
    each('rule-draw', function (el) {
      gsap.fromTo(el, { scaleX: 0, opacity: 1 }, { scaleX: 1, transformOrigin: 'left center', duration: 0.8, ease: EASE, scrollTrigger: ST(el) });
    });
    each('bar-grow', function (el) {
      gsap.fromTo(el, { scaleX: 0, opacity: 1 }, { scaleX: 1, transformOrigin: 'left center', duration: 0.8, ease: EASE, scrollTrigger: ST(el) });
    });
    each('bar-segments', function (el) {
      gsap.set(el, { opacity: 1 });
      gsap.fromTo(el.children, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left center', duration: 0.8, ease: EASE, stagger: 0.1, scrollTrigger: ST(el) });
    });
    $$('[animate="pin-horizontal"]').forEach(function (sec) {
      var track = sec.querySelector('[class*="track"]') || sec.lastElementChild;
      if (!track || !window.matchMedia('(min-width: 992px)').matches) return;
      var dist = function () { return Math.max(0, track.scrollWidth - document.documentElement.clientWidth + track.getBoundingClientRect().left * 2); };
      gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    });
    root.classList.remove('lx-motion');
    ScrollTrigger.refresh();
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (window.ResizeObserver && !window.lxIx3) {
    var lastH = root.scrollHeight, rt = null;
    new ResizeObserver(function () {
      var h = root.scrollHeight;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h; clearTimeout(rt);
      rt = setTimeout(function () { ScrollTrigger.refresh(); }, 120);
    }).observe(document.body);
  }
})();

/* ---------- Rows that scroll sideways on a phone can be reached with the keyboard ---------- */
(function () {
  function mark() {
    document.querySelectorAll('.h1-top_panels, .h1-product_visuals, .h1-dev_code').forEach(function (el) {
      if (el.scrollWidth > el.clientWidth + 1) { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Scroll sideways to see more'); }
      else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); }
    });
  }
  mark();
  window.addEventListener('resize', mark);
})();
