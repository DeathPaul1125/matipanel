// MatiPanel — inicio de sesión: red de servidores animada, terminal que se escribe sola y ayudas del formulario.
// Sin dependencias. Con «reducir movimiento» (sistema o Apariencia) todo queda quieto.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'off';

  // ── Red: nodos que derivan despacio; de vez en cuando un paquete viaja por un enlace y el nodo late ──
  const cv = document.getElementById('login-net');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    const LINK = 160, MAX_PACKETS = 5;
    let W = 0, H = 0, nodes = [], links = [], packets = [], pulses = [], col = {}, raf = 0, last = 0;
    const css = n => getComputedStyle(root).getPropertyValue(n).trim();
    const colors = () => { col = { node: css('--accent') || '#0E7C6B', line: css('--text-faint') || '#8A8983' }; };

    const size = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(14, Math.min(48, Math.round(W * H / 14000)));  // ponytail: n² enlaces, con 48 nodos sobra
      nodes = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.018, vy: (Math.random() - 0.5) * 0.018,  // px por ms
        r: 1.6 + Math.random() * 1.8,
      }));
      packets = []; pulses = [];
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      links = [];
      ctx.lineWidth = 1; ctx.strokeStyle = col.line;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d >= LINK) continue;
          links.push([i, j]);
          ctx.globalAlpha = (1 - d / LINK) * 0.32;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      ctx.fillStyle = col.node; ctx.strokeStyle = col.node;
      for (const p of pulses) {  // latido: un anillo que crece y se apaga
        const k = p.age / 1400;
        ctx.globalAlpha = (1 - k) * 0.55; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.n.x, p.n.y, 3 + k * 22, 0, Math.PI * 2); ctx.stroke();
      }
      for (const n of nodes) {
        ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      for (const p of packets) {  // el paquete: un punto brillante con halo
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const step = now => {
      const dt = Math.min(48, now - (last || now)); last = now;
      for (const n of nodes) {
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }
      if (links.length && packets.length < MAX_PACKETS && Math.random() < dt / 650) {
        const [i, j] = links[Math.floor(Math.random() * links.length)], fwd = Math.random() < 0.5;
        packets.push({ a: nodes[fwd ? i : j], b: nodes[fwd ? j : i], t: 0, dur: 900 + Math.random() * 900 });
      }
      packets = packets.filter(p => {
        p.t += dt / p.dur;
        if (p.t < 1) return true;
        pulses.push({ n: p.b, age: 0 });
        return false;
      });
      pulses = pulses.filter(p => (p.age += dt) < 1400);
      draw();
      raf = requestAnimationFrame(step);
    };

    const start = () => { if (!reduce && !raf && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(); }, 150); });
    window.addEventListener('themechange', () => { colors(); draw(); });
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    colors(); size(); draw(); start();
  }

  // ── Terminal: escribe un comando, muestra su resultado, espera y pasa al siguiente ──
  const terms = [...document.querySelectorAll('[data-term]')];
  const LINES = [
    ['systemctl status nginx', '● active (running)'],
    ['docker compose ps', '✓ 3 contenedores healthy'],
    ['matipanel backup --apps', '✓ respaldo completado'],
    ['ufw status', '✓ firewall activo'],
    ['df -h /', '✓ 60% libre'],
    ['certbot renew --dry-run', '✓ certificados al día'],
  ];
  const paint = (cmd, out) => terms.forEach(el => {
    el.textContent = '$ ' + cmd;
    if (out) { const s = document.createElement('span'); s.className = 'ok'; s.textContent = '  ' + out; el.appendChild(s); }
  });
  if (terms.length) {
    if (reduce) paint(...LINES[0]);
    else {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      (async () => {
        for (let k = 0; ; k = (k + 1) % LINES.length) {
          const [cmd, out] = LINES[k];
          for (let i = 0; i <= cmd.length; i++) { paint(cmd.slice(0, i)); await wait(38 + Math.random() * 55); }
          await wait(420); paint(cmd, out);
          await wait(2600); paint(''); await wait(350);
        }
      })();
    }
  }

  // ── Escena: terminal del monitor con datos ficticios (la página es pública: nada real del servidor) ──
  const feed = document.querySelector('[data-feed]'), monitor = document.querySelector('[data-monitor]');
  if (feed) {
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = a => a[rnd(0, a.length - 1)];
    const meter = (name, v) => [[name.padEnd(6), 'dim'], ['█'.repeat(Math.round(v / 10)) + '░'.repeat(10 - Math.round(v / 10)), v > 80 ? 'warn' : 'bar'], [String(v).padStart(4) + '%', '']];
    const now = () => new Date().toTimeString().slice(0, 8);
    const APPS = ['web', 'api', 'worker', 'postgres', 'redis', 'nginx'];
    const SCRIPTS = [
      ['matipanel status', () => [meter('CPU', rnd(6, 48)), meter('RAM', rnd(38, 74)), meter('Disco', rnd(22, 64)),
        [['● ', 'ok'], ['nginx  ', ''], ['● ', 'ok'], ['docker  ', ''], ['● ', 'ok'], ['ufw', '']]], 170],
      ['docker ps', () => APPS.slice(0, 4).map(a => [[a.padEnd(10), 'blue'], ['Up ' + rnd(2, 40) + ' días', 'ok'], [a === 'web' || a === 'api' ? ' (healthy)' : '', 'dim']]), 150],
      ['tail -f access.log', () => Array.from({ length: 5 }, () => {
        const code = pick([200, 200, 200, 200, 304, 201, 404]);
        return [[now() + ' ', 'dim'], [pick(['GET /', 'GET /api/stats', 'POST /api/login', 'GET /app.js', 'GET /img/logo.svg']).padEnd(16), ''], [' ' + code, code < 400 ? 'ok' : 'warn'], [' ' + rnd(2, 90) + 'ms', 'dim']];
      }), 420],
      ['matipanel backup --apps', () => [...APPS.slice(0, 3).map(a => [['→ ', 'dim'], [(a + ' ').padEnd(12, '.'), ''], [' ✓', 'ok']]),
        [['✓ respaldo listo en ' + rnd(14, 70) + ' s', 'ok']]], 380],
      ['ufw status', () => [[['Estado: ', 'dim'], ['activo', 'ok']], [['22/tcp   ', ''], ['ALLOW', 'ok']], [['443/tcp  ', ''], ['ALLOW', 'ok']]], 160],
    ];
    const line = segs => {
      const d = document.createElement('div');
      for (const [t, c] of segs) { const s = document.createElement('span'); if (c) s.className = c; s.textContent = t; d.appendChild(s); }
      feed.appendChild(d);
      while (feed.children.length > 14) feed.firstChild.remove();
      return d;
    };
    const cursor = document.createElement('span'); cursor.className = 'login-cursor';
    if (reduce) {
      for (const [cmd, out] of SCRIPTS.slice(0, 2)) { line([['$ ', 'p'], [cmd, '']]); out().forEach(line); }
    } else {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      // Cada contenedor que llega al monitor: destello y una línea de «desplegado».
      let queued = 0;
      document.querySelectorAll('[data-box]').forEach(b => b.addEventListener('animationiteration', () => {
        monitor.classList.remove('hit'); void monitor.offsetWidth; monitor.classList.add('hit');
        setTimeout(() => monitor.classList.remove('hit'), 260);
        queued++;
      }));
      (async () => {
        for (let k = 0; ; k = (k + 1) % SCRIPTS.length) {
          const [cmd, out, gap] = SCRIPTS[k];
          const l = line([['$ ', 'p'], ['', '']]), typed = l.lastChild;
          l.appendChild(cursor);
          for (let i = 1; i <= cmd.length; i++) { typed.textContent = cmd.slice(0, i); await wait(35 + Math.random() * 50); }
          await wait(300); cursor.remove();
          for (const segs of out()) { line(segs); await wait(gap * (0.6 + Math.random() * 0.8)); }
          if (queued) { line([['⇣ ', 'blue'], ['contenedor ' + pick(APPS) + ' desplegado', ''], [' ✓', 'ok']]); queued = 0; }
          const idle = line([['$ ', 'p']]); idle.appendChild(cursor);
          await wait(1900); idle.remove();
        }
      })();
    }
  }

  // ── Formulario ──
  document.querySelectorAll('[data-eye]').forEach(btn => btn.addEventListener('click', () => {
    const inp = document.getElementById(btn.dataset.eye), show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    btn.setAttribute('aria-pressed', String(show));
    btn.title = btn.ariaLabel = show ? 'Ocultar contraseña' : 'Mostrar contraseña';
    inp.focus();
  }));

  const caps = document.querySelector('[data-caps]'), pass = document.getElementById('login-pass');
  if (caps && pass) {
    const check = e => { if (e.getModifierState) caps.hidden = !e.getModifierState('CapsLock'); };
    pass.addEventListener('keydown', check); pass.addEventListener('keyup', check);
    pass.addEventListener('blur', () => { caps.hidden = true; });
  }

  // Al enviar: «Verificando…» y sin doble envío (PAM tarda ~2 s). Al volver con «Atrás» se restaura.
  document.querySelectorAll('[data-login-form]').forEach(form => {
    const btn = form.querySelector('[type=submit]'), html = btn.innerHTML;  // texto + flecha
    form.addEventListener('submit', () => {
      btn.classList.add('btn-loading'); btn.textContent = btn.dataset.busyText || btn.textContent;
      setTimeout(() => { btn.disabled = true; });  // después del envío: un botón deshabilitado antes no envía
    });
    window.addEventListener('pageshow', () => { btn.classList.remove('btn-loading'); btn.innerHTML = html; btn.disabled = false; });
  });

  // «Conexión cifrada» solo si de verdad la página va por HTTPS
  const secure = document.querySelector('[data-secure]');
  if (secure) secure.hidden = location.protocol !== 'https:';

  // Error de acceso: la tarjeta se sacude
  const card = document.getElementById('login-card');
  if (card && document.querySelector('.flash-error') && !reduce) {
    card.classList.add('shake');
    card.addEventListener('animationend', () => card.classList.remove('shake'), { once: true });
  }
})();
