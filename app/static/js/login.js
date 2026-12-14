// MatiPanel — inicio de sesión: el fondo animado de cada estilo (red, ondas, arranque, núcleo 3D), la terminal
// que se escribe sola y las ayudas del formulario. Cada parte solo corre si su elemento está en la página.
// Sin dependencias. Con «reducir movimiento» (sistema o Apariencia) todo queda quieto.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'off';

  // Bucle de animación común: corre solo con movimiento permitido y con la pestaña visible.
  const loop = (frame, onResize, onTheme) => {
    let raf = 0, last = 0, rt = 0;
    const step = now => { const dt = Math.min(48, now - (last || now)); last = now; frame(dt, now); raf = requestAnimationFrame(step); };
    const start = () => { if (!reduce && !raf && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(onResize, 150); });
    window.addEventListener('themechange', onTheme);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
  };
  const fit = cv => {  // ajusta el canvas a su tamaño en pantalla y a la densidad de píxeles
    const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    return [r.width, r.height];
  };
  const css = n => getComputedStyle(root).getPropertyValue(n).trim();

  // ── Aurora: red de nodos que derivan; de vez en cuando un paquete viaja por un enlace y el nodo late ──
  const net = document.getElementById('login-net');
  if (net && net.getContext) {
    const ctx = net.getContext('2d'), LINK = 160, MAX_PACKETS = 5;
    let W = 0, H = 0, nodes = [], links = [], packets = [], pulses = [], col = {};
    const colors = () => { col = { node: css('--accent') || '#0E7C6B', line: css('--text-faint') || '#8A8983' }; };
    const size = () => {
      [W, H] = fit(net);
      const n = Math.max(14, Math.min(48, Math.round(W * H / 14000)));  // ponytail: n² enlaces, con 48 nodos sobra
      nodes = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.018, vy: (Math.random() - 0.5) * 0.018, r: 1.6 + Math.random() * 1.8,
      }));
      packets = []; pulses = [];
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      links = [];
      ctx.lineWidth = 1; ctx.strokeStyle = col.line;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d >= LINK) continue;
        links.push([i, j]);
        ctx.globalAlpha = (1 - d / LINK) * 0.32;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.fillStyle = col.node; ctx.strokeStyle = col.node;
      for (const p of pulses) {
        const k = p.age / 1400;
        ctx.globalAlpha = (1 - k) * 0.55; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.n.x, p.n.y, 3 + k * 22, 0, Math.PI * 2); ctx.stroke();
      }
      for (const n of nodes) { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill(); }
      for (const p of packets) {
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    colors(); size(); draw();
    loop(dt => {
      for (const n of nodes) {
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }
      if (links.length && packets.length < MAX_PACKETS && Math.random() < dt / 650) {
        const [i, j] = links[Math.floor(Math.random() * links.length)], fwd = Math.random() < 0.5;
        packets.push({ a: nodes[fwd ? i : j], b: nodes[fwd ? j : i], t: 0, dur: 900 + Math.random() * 900 });
      }
      packets = packets.filter(p => { p.t += dt / p.dur; if (p.t < 1) return true; pulses.push({ n: p.b, age: 0 }); return false; });
      pulses = pulses.filter(p => (p.age += dt) < 1400);
      draw();
    }, () => { size(); draw(); }, () => { colors(); draw(); });
  }

  // ── Ondas: cinco capas de ondas translúcidas que fluyen a distinto ritmo por la parte baja ──
  const waves = document.getElementById('login-waves');
  if (waves && waves.getContext) {
    const ctx = waves.getContext('2d');
    let W = 0, H = 0, t = 0, cols = [];
    const LAYERS = [  // altura base (fracción de H), amplitud, longitud de onda, velocidad, color
      [0.62, 34, 0.0032, 0.00022, 0], [0.68, 42, 0.0024, -0.00016, 1], [0.74, 30, 0.0040, 0.00030, 2],
      [0.80, 38, 0.0028, -0.00024, 0], [0.87, 26, 0.0036, 0.00034, 1],
    ];
    const colors = () => {
      const dark = root.dataset.theme === 'dark';
      cols = dark ? ['16,185,129', '6,182,212', '59,130,246'] : ['52,211,153', '34,211,238', '96,165,250'];
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      LAYERS.forEach(([base, amp, len, speed, c], i) => {
        const y0 = H * base, ph = t * speed * 1000;
        const g = ctx.createLinearGradient(0, y0 - amp, 0, H);
        g.addColorStop(0, `rgba(${cols[c]},${0.34 - i * 0.03})`); g.addColorStop(1, `rgba(${cols[c]},0.02)`);
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W + 8; x += 8) {
          const y = y0 + Math.sin(x * len + ph) * amp + Math.sin(x * len * 2.3 - ph * 0.7 + i) * amp * 0.35;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
        // cresta: una línea fina y brillante encima de cada onda
        ctx.beginPath();
        for (let x = 0; x <= W + 8; x += 8) {
          const y = y0 + Math.sin(x * len + ph) * amp + Math.sin(x * len * 2.3 - ph * 0.7 + i) * amp * 0.35;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = `rgba(${cols[c]},${0.55 - i * 0.06})`; ctx.lineWidth = 1.2; ctx.stroke();
      });
    };
    colors(); [W, H] = fit(waves); draw();
    loop(dt => { t += dt / 1000; draw(); }, () => { [W, H] = fit(waves); draw(); }, () => { colors(); draw(); });
  }

  // ── Terminal: el arranque del sistema corre detrás (mensajes genéricos, no del servidor real) ──
  const boot = document.querySelector('[data-boot]');
  if (boot) {
    const UNITS = ['systemd-journald', 'networking', 'ssh', 'nginx', 'docker', 'containerd', 'cron', 'ufw',
      'fail2ban', 'postgresql', 'redis-server', 'matipanel', 'certbot.timer', 'chrony', 'rsyslog', 'unattended-upgrades'];
    const MSGS = [() => ['ok', 'Started ' + pick(UNITS) + '.service'], () => ['ok', 'Reached target ' + pick(['Network', 'Multi-User System', 'Timers', 'Sockets']) + '.'],
      () => ['ok', 'Mounted ' + pick(['/boot', '/var', '/srv/data', '/home']) + '.'], () => ['', 'eth0: link up, 1000 Mbps full duplex'],
      () => ['ok', 'Listening on ' + pick(['docker.socket', 'ssh.socket', 'dbus.socket']) + '.'], () => ['', 'docker0: port ' + rnd(1, 9) + ' entered forwarding state']];
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = a => a[rnd(0, a.length - 1)];
    let clock = rnd(1, 4) + Math.random();
    const add = () => {
      const [kind, text] = pick(MSGS)(), d = document.createElement('div');
      clock += Math.random() * 0.9;
      d.textContent = `[${clock.toFixed(6).padStart(12)}] `;
      if (kind) { const b = document.createElement('b'); b.textContent = '[  OK  ] '; d.appendChild(b); }
      d.appendChild(document.createTextNode(text));
      boot.appendChild(d);
      while (boot.children.length > 60) boot.firstChild.remove();
    };
    for (let i = 0; i < 40; i++) add();
    if (!reduce) (function tick() { add(); setTimeout(tick, 180 + Math.random() * 900); })();
  }

  // ── Núcleo: esfera 3D de puntos que gira, con enlaces, pulsos que la recorren y dos anillos con satélites ──
  const cv = document.getElementById('login-orb');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    const N = 380, LINK = 0.21, TILT = -0.38, MAX_PACKETS = 7;
    const LABELS = [['nginx', 'docker', 'ssl'], ['respaldos', 'postgres', 'firewall']];
    let W = 0, H = 0, R = 0, rot = 0, raf = 0, last = 0, pal = [], dark = false;
    let tx = 0, ty = 0, mx = 0, my = 0;  // inclinación hacia el puntero (objetivo y actual)

    // Puntos repartidos con la espiral de Fibonacci; enlaces entre vecinos cercanos (una vez, en la esfera unidad)
    const pts = Array.from({ length: N }, (_, i) => {
      const y = 1 - (i + 0.5) * 2 / N, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
      return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, glow: 0, sx: 0, sy: 0, d: 0 };
    });
    const nb = pts.map(() => []), links = [];
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {  // ponytail: n² una sola vez al cargar (72k pares)
      const a = pts[i], b = pts[j];
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < LINK) { links.push([i, j]); nb[i].push(j); nb[j].push(i); }
    }
    let packets = [];

    const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
    const theme = () => {
      dark = root.dataset.theme === 'dark';
      pal = (dark ? ['#34D399', '#22D3EE', '#60A5FA'] : ['#059669', '#0891B2', '#2563EB']).map(hex);
    };
    const mix = t => {  // degradado verde → cian → azul
      const [a, b, k] = t < 0.5 ? [pal[0], pal[1], t * 2] : [pal[1], pal[2], t * 2 - 1];
      return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
    };

    const size = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; R = Math.min(W, H) * 0.34;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Rota (y luego inclina) un punto de la esfera unidad y lo proyecta con perspectiva
    const project = (x, y, z, o, ry = rot + mx) => {
      const rx = TILT + my;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      const f = 3.2 / (3.2 + z2);
      o.sx = W / 2 + x1 * R * f; o.sy = H / 2 + y2 * R * f; o.d = (1 - z2) / 2;  // d: 1 delante, 0 detrás
      return o;
    };

    // Anillo k: círculo inclinado y girado en diagonal. No rota con la esfera (si lo hiciera, a
    // ratos se vería de canto); solo sus satélites avanzan.
    const ring = (k, t) => {
      const inc = k ? 1.0 : -0.14, roll = k ? 0.6 : -0.16, rad = k ? 1.28 : 1.55, spin = t * (k ? -0.00011 : 0.00008);
      const cr = Math.cos(roll), sr = Math.sin(roll);
      return a => {
        const x = Math.cos(a + spin) * rad, z0 = Math.sin(a + spin) * rad, y = -z0 * Math.sin(inc), z = z0 * Math.cos(inc);
        return [x * cr - y * sr, x * sr + y * cr, z];
      };
    };
    const rp = (f, a, o = {}) => project(...f(a), o, mx);

    const drawRing = (f, front) => {
      const o = {};
      ctx.lineWidth = 1.2;
      for (let s = 0; s < 96; s++) {
        const a0 = s / 96 * Math.PI * 2, a1 = (s + 1) / 96 * Math.PI * 2;
        const p = rp(f, a0), q = rp(f, a1, o);
        if ((p.d > 0.5) !== front) continue;
        ctx.globalAlpha = 0.1 + p.d * 0.35; ctx.strokeStyle = mix(s / 96);
        ctx.beginPath(); ctx.moveTo(p.sx, p.sy); ctx.lineTo(q.sx, q.sy); ctx.stroke();
      }
    };
    const drawSats = (k, f, front, t) => {
      ctx.font = '500 11px ' + (getComputedStyle(root).getPropertyValue('--mono') || 'monospace');
      LABELS[k].forEach((label, i) => {
        const p = rp(f, i / 3 * Math.PI * 2 + k);
        if ((p.d > 0.5) !== front) return;
        const c = mix(k ? 0.85 : 0.25), s = 4 + p.d * 3;
        ctx.globalAlpha = 0.25 + p.d * 0.75;
        ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 14 * p.d;
        ctx.beginPath(); ctx.roundRect(p.sx - s, p.sy - s, s * 2, s * 2, 2.5); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.15 + p.d * 0.8;
        ctx.fillStyle = dark ? '#DDEBE7' : '#25403A';
        ctx.fillText(label, p.sx + s + 6, p.sy + 4);
      });
    };

    const draw = t => {
      ctx.clearRect(0, 0, W, H);
      // Halo del núcleo
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, R * 1.5);
      g.addColorStop(0, `rgba(${pal[1].join(',')},${dark ? 0.22 : 0.16})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      const r0 = ring(0, t), r1 = ring(1, t);
      drawRing(r0, false); drawRing(r1, false); drawSats(0, r0, false, t); drawSats(1, r1, false, t);

      for (const p of pts) project(p.x, p.y, p.z, p);
      ctx.lineWidth = 0.8;
      for (const [i, j] of links) {
        const a = pts[i], b = pts[j], d = (a.d + b.d) / 2;
        ctx.globalAlpha = d * d * (dark ? 0.42 : 0.34); ctx.strokeStyle = mix((a.y + 1) / 2);
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      }
      for (const p of pts) {
        const c = mix((p.y + 1) / 2);
        ctx.fillStyle = c; ctx.globalAlpha = 0.18 + p.d * 0.8;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, 0.7 + p.d * 1.5 + p.glow * 2.5, 0, Math.PI * 2); ctx.fill();
        if (p.glow > 0.02) {  // latido del nodo al que llegó un pulso
          ctx.globalAlpha = p.glow * 0.6 * p.d; ctx.strokeStyle = c; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(p.sx, p.sy, 3 + (1 - p.glow) * 16, 0, Math.PI * 2); ctx.stroke();
        }
      }
      for (const k of packets) {  // pulso con estela
        const a = pts[k.path[k.i]], b = pts[k.path[k.i + 1]];
        const x = a.sx + (b.sx - a.sx) * k.t, y = a.sy + (b.sy - a.sy) * k.t, d = a.d + (b.d - a.d) * k.t;
        ctx.strokeStyle = ctx.fillStyle = mix((a.y + 1) / 2); ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5 * d; ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = 0.25 * d; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = d; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
      }

      drawRing(r0, true); drawRing(r1, true); drawSats(0, r0, true, t); drawSats(1, r1, true, t);
      ctx.globalAlpha = 1;
    };

    const step = now => {
      const dt = Math.min(48, now - (last || now)); last = now;
      rot += dt * 0.00016;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      for (const p of pts) p.glow = Math.max(0, p.glow - dt / 1100);
      if (packets.length < MAX_PACKETS && Math.random() < dt / 420) {  // nuevo pulso: un paseo de 4–8 saltos
        let i = Math.floor(Math.random() * N); const path = [i];
        for (let h = 0, n = 4 + Math.floor(Math.random() * 5); h < n && nb[i].length; h++) path.push(i = nb[i][Math.floor(Math.random() * nb[i].length)]);
        if (path.length > 1) packets.push({ path, i: 0, t: 0 });
      }
      packets = packets.filter(k => {
        k.t += dt / 260;
        if (k.t < 1) return true;
        k.t = 0; k.i++;
        if (k.i < k.path.length - 1) return true;
        pts[k.path[k.i]].glow = 1;
        return false;
      });
      draw(now);
      raf = requestAnimationFrame(step);
    };

    const start = () => { if (!reduce && !raf && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    window.addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5) * 0.5; ty = (e.clientY / innerHeight - 0.5) * 0.3; });
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(0); }, 150); });
    window.addEventListener('themechange', () => { theme(); draw(0); });
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    theme(); size(); draw(0); start();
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

  // ── Servidor: la terminal flotante escribe comandos y muestra su salida (datos de ejemplo, no del servidor real) ──
  const srv = document.querySelector('[data-srv]');
  if (srv) {
    const scene = srv.closest('.login-srv');
    const SCRIPT = [
      ['uptime', [['', ' 10:42:07 up 42 days, load 0.18 0.22 0.19']]],
      ['docker ps', [['dim', 'NAME        STATUS        PORTS'], ['', 'nginx       '], ['', 'app-web     '], ['', 'postgres    '], ['', 'redis       ']].map(([c, t], i) =>
        i ? [c, t + ['Up 12 days    80, 443', 'Up 12 days    8000', 'Up 30 days    5432', 'Up 30 days    6379'][i - 1]] : [c, t])],
      ['systemctl is-active nginx docker', [['ok', 'active'], ['ok', 'active']]],
      ['df -h /', [['dim', 'Filesystem  Size  Used  Avail  Use%'], ['', '/dev/sda1    80G   31G    49G   39%']]],
      ['matipanel backup --apps', [['bar', ''], ['ok', '✓ respaldo completado · 3 apps · 1.2G']]],
      ['free -h', [['dim', '       total   used   free'], ['', 'Mem:    15Gi  4.2Gi   10Gi']]],
      ['ufw status', [['ok', 'Status: active'], ['', '22, 80, 443, 9443/tcp   ALLOW']]],
    ];
    const MAX = 10, wait = ms => new Promise(r => setTimeout(r, ms));
    const line = (cls, text) => {
      const d = document.createElement('div');
      if (cls) d.className = cls;
      d.textContent = text;
      srv.appendChild(d);
      while (srv.children.length > MAX) srv.firstChild.remove();
      return d;
    };
    const prompt = () => {
      const d = line('', ''), p = document.createElement('span'), c = document.createElement('span'), cur = document.createElement('span');
      p.className = 'p'; p.textContent = 'root@srv:~# '; cur.className = 'login-cursor';
      d.append(p, c, cur);
      return [c, cur];
    };
    const bar = pct => `[${'█'.repeat(Math.round(pct / 5)).padEnd(20, '░')}] ${String(pct).padStart(3)}%`;
    if (reduce) {
      SCRIPT.slice(0, 2).forEach(([cmd, out]) => { prompt()[0].textContent = cmd; out.forEach(o => line(...o)); });
      srv.querySelectorAll('.login-cursor').forEach(c => c.remove());
      prompt();
    } else {
      (async () => {
        for (let k = 0; ; k = (k + 1) % SCRIPT.length) {
          const [cmd, out] = SCRIPT[k], [c, cur] = prompt();
          await wait(700);
          for (let i = 1; i <= cmd.length; i++) { c.textContent = cmd.slice(0, i); await wait(35 + Math.random() * 60); }
          await wait(260); cur.remove(); scene.classList.add('busy');
          for (const [cls, text] of out) {
            if (cls === 'bar') {
              const d = line('warn', bar(0));
              for (let p = 0; p <= 100; p += 4) { d.textContent = bar(p); await wait(45 + Math.random() * 70); }
              d.className = 'ok';
            } else { line(cls, text); await wait(90); }
          }
          scene.classList.remove('busy');
          await wait(1600);
        }
      })();
      const cpu = document.querySelector('[data-cpu]'), ram = document.querySelector('[data-ram]');
      let c = 18, r = 27;
      setInterval(() => {
        if (document.hidden) return;
        c = Math.max(4, Math.min(64, c + Math.round((Math.random() - 0.45) * 9) + (scene.classList.contains('busy') ? 6 : -2)));
        r = Math.max(22, Math.min(41, r + Math.round((Math.random() - 0.5) * 3)));
        cpu.textContent = c; ram.textContent = r;
      }, 1400);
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
