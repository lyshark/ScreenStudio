(function(){
  "use strict";

  var header = document.getElementById('siteHeader');
  var navToggle = document.getElementById('navToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  var scrollProgress = document.getElementById('scrollProgress');
  var toTop = document.getElementById('toTop');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer:fine)').matches;

  function onScroll(){
    var y = window.scrollY;
    if (y > 8) { header.classList.add('scrolled'); }
    else { header.classList.remove('scrolled'); }
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, y / max) : 0;
    if (scrollProgress) {
      scrollProgress.style.transform = 'scaleX(' + progress + ')';
    }
    if (toTop) {
      toTop.style.setProperty('--progress', progress.toFixed(4));
      toTop.classList.toggle('show', y > 640);
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  function closeMenu(){
    mobileMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
  navToggle.addEventListener('click', function(){
    var open = mobileMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mobileMenu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', closeMenu);
  });

  // 滚动入场
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add('in'); });
  }

  // Hero 指针视差 + 光斑
  var hero = document.querySelector('.hero');
  if (hero && !reduceMotion && finePointer) {
    hero.addEventListener('pointermove', function(e){
      var r = hero.getBoundingClientRect();
      var mx = (e.clientX - r.left) / r.width - 0.5;
      var my = (e.clientY - r.top) / r.height - 0.5;
      hero.style.setProperty('--mx', (mx * 1.5).toFixed(3));
      hero.style.setProperty('--my', (my * 1.2).toFixed(3));
      hero.style.setProperty('--gx', ((mx + 0.5) * 100).toFixed(1) + '%');
      hero.style.setProperty('--gy', ((my + 0.5) * 100).toFixed(1) + '%');
    });
    hero.addEventListener('pointerleave', function(){
      hero.style.setProperty('--mx', '0');
      hero.style.setProperty('--my', '0');
      hero.style.setProperty('--gx', '50%');
      hero.style.setProperty('--gy', '34%');
    });
  }

  // 截图卡片 3D 倾斜 + 高光
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('.shot-frame').forEach(function(frame){
      var ticking = false, lastX = 0, lastY = 0;
      function updateTilt(){
        ticking = false;
        var r = frame.getBoundingClientRect();
        if (!r.width || !r.height) { return; }
        var px = Math.max(0, Math.min(1, (lastX - r.left) / r.width));
        var py = Math.max(0, Math.min(1, (lastY - r.top) / r.height));
        frame.style.setProperty('--ry', ((px - 0.5) * 3.4).toFixed(2) + 'deg');
        frame.style.setProperty('--rx', ((0.5 - py) * 2.6).toFixed(2) + 'deg');
        frame.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        frame.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      }
      frame.addEventListener('pointermove', function(e){
        lastX = e.clientX; lastY = e.clientY;
        if (!ticking) { ticking = true; requestAnimationFrame(updateTilt); }
      }, { passive: true });
      frame.addEventListener('pointerleave', function(){
        frame.style.setProperty('--rx', '0deg');
        frame.style.setProperty('--ry', '0deg');
        frame.style.setProperty('--gx', '50%');
        frame.style.setProperty('--gy', '50%');
      });
    });
  }

  // 按钮磁性跟随
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('.btn').forEach(function(btn){
      btn.addEventListener('pointermove', function(e){
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        btn.style.setProperty('--bx', (x * 6).toFixed(2) + 'px');
        btn.style.setProperty('--by', (y * 4).toFixed(2) + 'px');
      });
      btn.addEventListener('pointerleave', function(){
        btn.style.setProperty('--bx', '0px');
        btn.style.setProperty('--by', '0px');
      });
    });
  }

  // 按钮点击水波纹
  document.addEventListener('click', function(e){
    if (reduceMotion || !e.target.closest) { return; }
    var btn = e.target.closest('.btn');
    if (!btn) { return; }
    var r = btn.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 1.1;
    var x = e.detail ? e.clientX - r.left : r.width / 2;
    var y = e.detail ? e.clientY - r.top : r.height / 2;
    var ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', function(){ ripple.remove(); }, { once: true });
  });

  // CTA 卡片光斑
  var ctaCard = document.querySelector('.cta-card');
  if (ctaCard && !reduceMotion && finePointer) {
    ctaCard.addEventListener('pointermove', function(e){
      var r = ctaCard.getBoundingClientRect();
      ctaCard.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      ctaCard.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  // Hero 首屏扫光
  var heroShot = document.querySelector('.hero-shot');
  if (heroShot && !reduceMotion) {
    window.addEventListener('load', function(){ heroShot.classList.add('sheen'); });
  }

  // 截图滚动视差
  var parallaxFrames = document.querySelectorAll('.feature-media .shot-frame, .tools-shot .shot-frame, .about-shot .shot-frame');
  if (parallaxFrames.length && !reduceMotion) {
    parallaxFrames.forEach(function(el){ el.parentElement.classList.add('parallax'); });
    var pTick = false;
    function updateParallax(){
      var vh = window.innerHeight;
      parallaxFrames.forEach(function(el){
        var r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) { return; }
        var offset = (r.top + r.height / 2 - vh / 2) * -0.035;
        offset = Math.max(-16, Math.min(16, offset));
        el.parentElement.style.setProperty('--py', offset.toFixed(2) + 'px');
      });
      pTick = false;
    }
    function queueParallax(){
      if (pTick) { return; }
      pTick = true;
      requestAnimationFrame(updateParallax);
    }
    window.addEventListener('scroll', queueParallax, { passive: true });
    window.addEventListener('resize', queueParallax);
    updateParallax();
  }

  // 数据条数字滚动
  var counters = document.querySelectorAll('.stat-num .num[data-count]');
  function animateCount(el){
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var start = null;
    var duration = 1100;
    function tick(now){
      if (start === null) { start = now; }
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) { requestAnimationFrame(tick); }
    }
    el.textContent = '0';
    requestAnimationFrame(tick);
  }
  if (counters.length) {
    if (reduceMotion) {
      counters.forEach(function(el){ el.textContent = el.getAttribute('data-count'); });
    } else if ('IntersectionObserver' in window) {
      var countObserver = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function(el){ countObserver.observe(el); });
    }
  }

  // 工具卡聚光跟随
  if (!reduceMotion) {
    document.querySelectorAll('.tool-card').forEach(function(card){
      card.addEventListener('pointermove', function(e){
        var r = card.getBoundingClientRect();
        card.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        card.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  // 导航高亮：按滚动位置取最后一个越过顶部的分区
  var sections = ['workbench','record','capture','tools','faq','about'].map(function(id){
    return document.getElementById(id);
  }).filter(Boolean);
  var navLinks = document.querySelectorAll('.nav-links a');
  function updateActive(){
    var current = '';
    if (window.scrollY > 160) {
      sections.forEach(function(sec){
        if (sec.offsetTop - 180 <= window.scrollY) { current = sec.id; }
      });
    }
    navLinks.forEach(function(link){
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }
  updateActive();
  window.addEventListener('scroll', updateActive, { passive: true });

  // 截图放大
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCap = document.getElementById('lightboxCap');
  var lightboxClose = document.getElementById('lightboxClose');
  var lastFocus = null;

  function openLightbox(img){
    lastFocus = img;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || 'ScreenStudio 界面截图';
    var cap = img.closest('section') ? img.closest('section').querySelector('.shot-cap span') : null;
    lightboxCap.textContent = cap ? cap.textContent.replace('点击放大','').trim() : '真实界面截图';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    lightboxClose.focus();
  }
  function closeLightbox(){
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
    if (lastFocus) { lastFocus.focus({ preventScroll: true }); }
  }

  document.querySelectorAll('.shot-frame img').forEach(function(img){
    img.addEventListener('click', function(){ openLightbox(img); });
    img.setAttribute('tabindex', '0');
    img.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(img); }
    });
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function(e){
    if (e.target === lightbox) { closeLightbox(); }
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && lightbox.classList.contains('open')) { closeLightbox(); }
  });

  if (toTop) {
    toTop.addEventListener('click', function(){
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // 同页锚点平滑滚动（尊重系统减弱动效设置）
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.scrollBehavior = 'auto';
  }
})();
