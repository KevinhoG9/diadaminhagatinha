// ============================================================
// SHARED MAGIC — cursor, page transitions, heart trail
// Inclua este script em TODAS as páginas: <script src="shared.js"></script>
// ============================================================

(function() {

  // ── 1. PAGE TRANSITION OVERLAY ──────────────────────────
  const overlay = document.createElement('div');
  overlay.id = 'page-overlay';
  overlay.style.cssText = `
    position:fixed;inset:0;
    background:#1a0a10;
    z-index:9999;
    pointer-events:none;
    opacity:1;
    transition:opacity 0.55s cubic-bezier(.4,0,.2,1);
  `;
  document.body.appendChild(overlay);

  // Fade in on load
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { overlay.style.opacity = '0'; });
  });

  // Intercept all same-origin links for fade-out
  document.addEventListener('click', function(e) {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto')) return;
    e.preventDefault();
    overlay.style.opacity = '1';
    overlay.style.pointerEvents = 'all';
    setTimeout(() => { window.location.href = href; }, 560);
  });


  // ── 2. LOADING SCREEN (only on index.html) ──────────────
  if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
    if (!sessionStorage.getItem('loaded')) {
      sessionStorage.setItem('loaded', '1');

      const loader = document.createElement('div');
      loader.id = 'loader';
      loader.innerHTML = `
        <style>
          #loader {
            position:fixed;inset:0;
            background:#1a0a10;
            z-index:99999;
            display:flex;flex-direction:column;
            align-items:center;justify-content:center;
            gap:1.5rem;
          }
          #loader .l-name {
            font-family:'Playfair Display',serif;
            font-size:clamp(2.5rem,10vw,5rem);
            color:#fff8f5;
            letter-spacing:0.15em;
            overflow:hidden;
            white-space:nowrap;
          }
          #loader .l-name span {
            display:inline-block;
            opacity:0;
            transform:translateY(30px);
            animation:lchar 0.5s ease forwards;
          }
          #loader .l-sub {
            font-family:'Lato',sans-serif;
            font-size:0.7rem;
            letter-spacing:0.5em;
            text-transform:uppercase;
            color:#e8607a;
            opacity:0;
            animation:lfade 0.8s ease 1.8s forwards;
          }
          #loader .l-heart {
            font-size:1.5rem;
            opacity:0;
            animation:lheart 1s ease 2.2s forwards, lhb 1.2s ease-in-out 3s infinite;
          }
          @keyframes lchar { to { opacity:1;transform:translateY(0); } }
          @keyframes lfade { to { opacity:0.7; } }
          @keyframes lheart { to { opacity:1; } }
          @keyframes lhb { 0%,100%{transform:scale(1)}50%{transform:scale(1.25)} }
          #loader.out { opacity:0;transition:opacity 0.6s ease; pointer-events:none; }
        </style>
        <div class="l-name" id="l-name"></div>
        <div class="l-sub">um presente só pra você</div>
        <div class="l-heart">❤️</div>
      `;
      document.body.appendChild(loader);

      // Type name letter by letter
      const name = 'Clara';
      const nameEl = document.getElementById('l-name');
      name.split('').forEach((ch, i) => {
        const s = document.createElement('span');
        s.textContent = ch;
        s.style.animationDelay = (0.3 + i * 0.15) + 's';
        nameEl.appendChild(s);
      });

      setTimeout(() => {
        loader.classList.add('out');
        setTimeout(() => loader.remove(), 700);
      }, 3200);
    }
  }


  // ── 3. CUSTOM CURSOR + HEART TRAIL ──────────────────────
  // Only on non-touch desktop; on touch we do tap hearts
  const isTouchOnly = window.matchMedia('(hover:none)').matches;

  if (!isTouchOnly) {
    // Custom cursor dot
    const cur = document.createElement('div');
    cur.style.cssText = `
      position:fixed;width:10px;height:10px;
      background:#e8607a;border-radius:50%;
      pointer-events:none;z-index:99990;
      transform:translate(-50%,-50%);
      transition:transform 0.1s ease;
      mix-blend-mode:screen;
    `;
    document.body.appendChild(cur);
    document.body.style.cursor = 'none';

    document.addEventListener('mousemove', e => {
      cur.style.left = e.clientX + 'px';
      cur.style.top  = e.clientY + 'px';
      spawnTrailHeart(e.clientX, e.clientY);
    });
  }

  // Touch: tap spawns hearts
  document.addEventListener('touchstart', e => {
    const t = e.touches[0];
    for (let i = 0; i < 5; i++) {
      setTimeout(() => spawnTrailHeart(
        t.clientX + (Math.random()-0.5)*30,
        t.clientY + (Math.random()-0.5)*30
      ), i * 60);
    }
  }, { passive: true });

  let lastHeart = 0;
  function spawnTrailHeart(x, y) {
    const now = Date.now();
    if (now - lastHeart < 80) return;
    lastHeart = now;

    const h = document.createElement('div');
    const size = Math.random() * 14 + 8;
    h.textContent = '❤';
    h.style.cssText = `
      position:fixed;
      left:${x}px;top:${y}px;
      font-size:${size}px;
      color:#e8607a;
      pointer-events:none;
      z-index:99985;
      transform:translate(-50%,-50%);
      opacity:0.9;
      transition:all 0.8s ease;
      will-change:transform,opacity;
    `;
    document.body.appendChild(h);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const dx = (Math.random()-0.5) * 60;
        h.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% - 50px)) scale(0.2)`;
        h.style.opacity = '0';
      });
    });

    setTimeout(() => h.remove(), 900);
  }

})();
