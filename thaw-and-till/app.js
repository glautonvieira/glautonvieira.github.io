(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');

  /* ---------- Season: follows the calendar in Edmonton, or the visitor ---------- */
  const edmontonMonth =
    Number(new Intl.DateTimeFormat('en-CA', { month: 'numeric', timeZone: 'America/Edmonton' }).format(new Date())) - 1;
  const isWinterMonth = edmontonMonth >= 10 || edmontonMonth <= 2;
  let season = root.dataset.season;

  const COPY = {
    winter: {
      title: 'Snowed in? <br>Not for long.',
      lead: 'We clear your walk, steps and driveway before you’re looking for your boots.',
      hint: 'Your quote is under the snow. Drag to shovel.',
      auto: 'Clear it for me',
      done: (s) => `Cleared in ${s} ${s === 1 ? 'second' : 'seconds'}. Now picture the whole driveway at 6 a.m.`,
    },
    summer: {
      title: 'Your yard, <br>minus the weekends.',
      lead: 'We mow, plant and tidy, so Saturday goes back to being Saturday.',
      hint: 'Your quote is in the long grass. Drag to mow.',
      auto: 'Mow it for me',
      done: (s) => `Mowed in ${s} ${s === 1 ? 'second' : 'seconds'}. The other 40 feet take a little longer.`,
    },
  };

  function setSeason(next, { byVisitor = false } = {}) {
    season = next;
    root.dataset.season = next;
    const copy = COPY[next];
    $('#hero-title').innerHTML = copy.title;
    $('#hero-lead').textContent = copy.lead;
    $('#cover-hint').textContent = copy.hint;
    $('#cover-auto').textContent = copy.auto;
    document.querySelectorAll('[data-set-season]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.setSeason === next));
    });
    if (byVisitor && !form.dataset.touched) {
      form.elements.snow.checked = next === 'winter';
      form.elements.mow.checked = next === 'summer';
      updateEstimate();
    }
    cover.reset();
    air.reset();
  }

  /* ---------- Quote form: a live estimate, nothing is sent ---------- */
  const form = $('#quote-form');
  const estimate = $('#estimate');
  const PRICES = {
    snow: { label: 'Snow and ice', unit: 'a month', small: 95, standard: 145, big: 195 },
    mow: { label: 'Mowing', unit: 'a visit', small: 42, standard: 58, big: 79 },
    cleanup: { label: 'Cleanup', unit: 'once', small: 180, standard: 260, big: 380 },
    beds: { label: 'Garden beds', unit: 'a visit', small: 70, standard: 95, big: 130 },
  };

  function chosenServices() {
    return Object.keys(PRICES).filter((key) => form.elements[key].checked);
  }

  function updateEstimate() {
    const size = form.elements.size.value;
    const lines = chosenServices().map((key) => {
      const row = document.createElement('li');
      const name = document.createElement('span');
      const price = document.createElement('strong');
      name.textContent = PRICES[key].label;
      price.textContent = `about $${PRICES[key][size]} ${PRICES[key].unit}`;
      row.append(name, price);
      return row;
    });
    if (!lines.length) {
      const row = document.createElement('li');
      row.textContent = 'Pick at least one job to see a price.';
      lines.push(row);
    }
    estimate.replaceChildren(...lines);
    $('#quote-error').textContent = '';
  }

  form.addEventListener('change', () => {
    form.dataset.touched = 'true';
    updateEstimate();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!chosenServices().length) {
      $('#quote-error').textContent = 'Pick at least one job first.';
      form.elements.snow.focus();
      return;
    }
    const name = form.elements.name.value.trim();
    const area = form.elements.area.value;
    $('#sent-title').textContent = name ? `Thanks, ${name}.` : 'Thanks, neighbour.';
    $('#sent-area').textContent = area
      ? `On a real site, the ${area} crew would have this on their phone by now.`
      : 'On a real site, the crew would have this on their phone by now.';
    $('#sent-list').replaceChildren(...[...estimate.children].map((row) => row.cloneNode(true)));
    form.hidden = true;
    $('#sent').hidden = false;
    $('#sent-title').focus({ preventScroll: true });
  });

  $('#sent-back').addEventListener('click', () => {
    $('#sent').hidden = true;
    form.hidden = false;
    form.elements.name.focus({ preventScroll: true });
  });

  /* ---------- The cover: snow to shovel, or long grass to mow ---------- */
  const cover = (() => {
    const section = $('#quote');
    const canvas = $('#cover');
    const fx = $('#cover-fx');
    const tool = $('#tool');
    const bar = $('#cover-bar');
    const card = $('#slip');
    const ctx = canvas.getContext('2d');
    const fxCtx = fx.getContext('2d');
    const probe = document.createElement('canvas');
    probe.width = 48;
    probe.height = 48;
    const probeCtx = probe.getContext('2d', { willReadFrequently: true });

    let width = 0;
    let height = 0;
    let scale = 1;
    let open = false;
    let last = null;
    let startedAt = 0;
    let strokes = 0;
    let bits = [];
    let frame = 0;
    let autoFrame = 0;

    const toolWidth = () => (width < 700 ? 92 : 150);

    function random(seed) {
      let value = seed;
      return () => {
        value = (value * 16807) % 2147483647;
        return value / 2147483647;
      };
    }

    function lettering(text, shadow, light) {
      const size = Math.min(width * 0.19, 210);
      const y = Math.min(height * 0.42, 420);
      ctx.save();
      ctx.translate(width / 2, y);
      ctx.rotate(-0.05);
      ctx.textAlign = 'center';
      ctx.font = `${size}px "Bagel Fat One", "Arial Black", sans-serif`;
      text.split(' ').forEach((word, i) => {
        ctx.fillStyle = shadow;
        ctx.fillText(word, 0, i * size * 0.92);
        ctx.fillStyle = light;
        ctx.fillText(word, 0, i * size * 0.92 + size * 0.045);
      });
      ctx.restore();
    }

    function paintSnow() {
      const next = random(41);
      const base = ctx.createLinearGradient(0, 0, 0, height);
      base.addColorStop(0, '#f1f6fb');
      base.addColorStop(1, '#fbfdff');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, width, height);
      const count = Math.round((width * height) / 9000);
      for (let i = 0; i < count; i += 1) {
        const x = next() * width;
        const y = next() * height;
        const r = 40 + next() * 130;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
        const tone = next() < 0.5 ? '190, 208, 230' : '255, 255, 255';
        glow.addColorStop(0, `rgba(${tone}, 0.34)`);
        glow.addColorStop(1, `rgba(${tone}, 0)`);
        ctx.fillStyle = glow;
        ctx.save();
        ctx.translate(0, y * 0.55);
        ctx.scale(1, 0.45);
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
        ctx.restore();
      }
      lettering('SHOVEL ME', '#9fb6d3', '#d5e2f0');

      // Magpie tracks
      ctx.strokeStyle = '#a9bdd6';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < width / 34; i += 1) {
        const x = 20 + i * 34;
        const y = height * 0.86 + Math.sin(i / 2.4) * 26 + (i % 2) * 15;
        ctx.beginPath();
        [-0.5, 0, 0.5, Math.PI].forEach((angle) => {
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(angle) * 11, y + Math.sin(angle) * 11);
        });
        ctx.stroke();
      }
    }

    function paintGrass() {
      const next = random(97);
      const greens = ['#4c8a2c', '#5b9e34', '#6cb03d', '#3f7a27', '#82c14a'];
      ctx.fillStyle = '#3f7a27';
      ctx.fillRect(0, 0, width, height);
      ctx.lineCap = 'round';
      const stepX = 7;
      const blades = greens.map(() => new Path2D());
      const draw = () => {
        blades.forEach((path, i) => {
          ctx.strokeStyle = greens[i];
          ctx.lineWidth = 2.6;
          ctx.stroke(path);
        });
      };
      for (let y = 6; y < height + 40; y += 11) {
        for (let x = -4; x < width + 6; x += stepX) {
          const px = x + next() * 7;
          const length = 24 + next() * 26;
          const lean = (next() - 0.5) * 22;
          const path = blades[Math.floor(next() * blades.length)];
          path.moveTo(px, y);
          path.quadraticCurveTo(px + lean * 0.2, y - length * 0.6, px + lean, y - length);
        }
      }
      draw();
      lettering('MOW ME', '#2f641d', '#b5e06c');
      const heads = Math.round((width * height) / 15000);
      for (let i = 0; i < heads; i += 1) {
        const x = next() * width;
        const y = next() * height;
        const seed = next() < 0.28;
        ctx.fillStyle = seed ? 'rgba(255, 255, 255, 0.78)' : '#ffc91f';
        ctx.beginPath();
        ctx.arc(x, y, seed ? 11 : 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = seed ? '#8aa06c' : '#f2a900';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function clearLine(from, to) {
      const w = toolWidth();
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y + 0.01);
      ctx.stroke();
      ctx.restore();
    }

    function throwBits(point, dx, dy) {
      if (reduced.matches) return;
      const winter = season === 'winter';
      const speed = Math.min(14, Math.hypot(dx, dy));
      for (let i = 0; i < 5 && bits.length < 260; i += 1) {
        const side = (Math.random() - 0.5) * toolWidth();
        bits.push({
          x: point.x + (dy ? side : 0),
          y: point.y + (dx ? side * 0.8 : 0),
          vx: dx * 0.22 + (Math.random() - 0.5) * speed * 0.7,
          vy: dy * 0.2 - Math.random() * (3 + speed * 0.4),
          r: winter ? 3 + Math.random() * 8 : 7 + Math.random() * 9,
          a: Math.random() * 6,
          life: 1,
          color: winter ? ['#ffffff', '#e4eef8', '#cddcec'][i % 3] : ['#82c14a', '#5b9e34', '#b5e06c'][i % 3],
        });
      }
      if (!frame) frame = requestAnimationFrame(moveBits);
    }

    function moveBits() {
      fxCtx.clearRect(0, 0, width, height);
      bits = bits.filter((bit) => bit.life > 0);
      bits.forEach((bit) => {
        bit.x += bit.vx;
        bit.y += bit.vy;
        bit.vy += 0.42;
        bit.a += 0.16;
        bit.life -= 0.026;
        fxCtx.globalAlpha = Math.max(0, Math.min(1, bit.life * 2));
        if (season === 'winter') {
          fxCtx.fillStyle = bit.color;
          fxCtx.beginPath();
          fxCtx.arc(bit.x, bit.y, bit.r, 0, Math.PI * 2);
          fxCtx.fill();
        } else {
          fxCtx.strokeStyle = bit.color;
          fxCtx.lineWidth = 3;
          fxCtx.beginPath();
          fxCtx.moveTo(bit.x, bit.y);
          fxCtx.lineTo(bit.x + Math.cos(bit.a) * bit.r, bit.y + Math.sin(bit.a) * bit.r);
          fxCtx.stroke();
        }
      });
      fxCtx.globalAlpha = 1;
      frame = bits.length ? requestAnimationFrame(moveBits) : 0;
    }

    function placeTool(point, dx = 0) {
      if (Math.abs(dx) > 1) tool.style.setProperty('--flip', dx < 0 ? -1 : 1);
      tool.style.transform = `translate(${point.x}px, ${point.y}px)`;
      tool.classList.add('is-on');
    }

    // Share of the quote card that is already visible
    function clearedShare() {
      const area = section.getBoundingClientRect();
      const box = card.getBoundingClientRect();
      probeCtx.clearRect(0, 0, 48, 48);
      probeCtx.drawImage(
        canvas,
        (box.left - area.left) * scale, (box.top - area.top) * scale, box.width * scale, box.height * scale,
        0, 0, 48, 48
      );
      const data = probeCtx.getImageData(0, 0, 48, 48).data;
      let clear = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] < 90) clear += 1;
      return clear / (48 * 48);
    }

    function stroke(point) {
      if (!startedAt) startedAt = performance.now();
      const from = last || point;
      const dx = point.x - from.x;
      const dy = point.y - from.y;
      clearLine(from, point);
      throwBits(point, dx, dy);
      placeTool(point, dx);
      last = point;
      strokes += 1;
      if (strokes % 10 === 0 && clearedShare() > 0.62) finish({ byHand: true });
    }

    function finish({ byHand = false } = {}) {
      if (open) return;
      open = true;
      cancelAnimationFrame(autoFrame);
      section.classList.add('is-open');
      tool.classList.remove('is-on');
      last = null;
      if (byHand) {
        const seconds = Math.max(1, Math.round((performance.now() - startedAt) / 1000));
        $('#slip-note').textContent = COPY[season].done(seconds);
      }
    }

    function autoClear() {
      if (open) return;
      if (reduced.matches) {
        finish();
        return;
      }
      const area = section.getBoundingClientRect();
      const box = card.getBoundingClientRect();
      const top = box.top - area.top;
      const rows = Math.ceil(box.height / (toolWidth() * 0.8));
      const left = Math.max(0, box.left - area.left - 30);
      const right = Math.min(width, box.right - area.left + 30);
      const start = performance.now();
      const duration = 1900;
      last = null;
      const step = (now) => {
        const progress = Math.min(1, Math.max(0, (now - start) / duration)) * rows;
        const row = Math.min(rows - 1, Math.floor(progress));
        const part = Math.min(1, progress - row);
        const along = row % 2 ? 1 - part : part;
        const point = { x: left + (right - left) * along, y: top + (row + 0.5) * (box.height / rows) };
        clearLine(last || point, point);
        throwBits(point, row % 2 ? -12 : 12, 0);
        placeTool(point, row % 2 ? -5 : 5);
        last = point;
        if (progress < rows) autoFrame = requestAnimationFrame(step);
        else finish();
      };
      autoFrame = requestAnimationFrame(step);
    }

    function paint() {
      const box = section.getBoundingClientRect();
      width = Math.round(box.width);
      height = Math.round(box.height);
      scale = Math.min(devicePixelRatio || 1, width < 700 ? 1.5 : 1.25);
      [canvas, fx].forEach((layer) => {
        layer.width = Math.round(width * scale);
        layer.height = Math.round(height * scale);
      });
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      fxCtx.setTransform(scale, 0, 0, scale, 0, 0);
      if (season === 'winter') paintSnow();
      else paintGrass();
    }

    function reset() {
      cancelAnimationFrame(autoFrame);
      open = false;
      last = null;
      startedAt = 0;
      strokes = 0;
      bits = [];
      $('#slip-note').textContent = '';
      section.classList.remove('is-open');
      paint();
    }

    const pointFrom = (event) => {
      const box = canvas.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };

    canvas.addEventListener('pointerdown', (event) => {
      if (event.button) return;
      last = null;
      stroke(pointFrom(event));
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic pointers cannot be captured
      }
    });
    canvas.addEventListener('pointermove', (event) => {
      if (open) return;
      const point = pointFrom(event);
      if (event.buttons || event.pointerType === 'touch') stroke(point);
      else placeTool(point);
    });
    ['pointerup', 'pointercancel'].forEach((type) => canvas.addEventListener(type, () => {
      last = null;
      if (!open && strokes && clearedShare() > 0.62) finish({ byHand: true });
      if (coarse.matches) tool.classList.remove('is-on');
    }));
    canvas.addEventListener('pointerleave', () => tool.classList.remove('is-on'));

    $('#cover-auto').addEventListener('click', autoClear);
    // Keyboard and screen reader users reach the form directly
    card.addEventListener('focusin', () => finish());
    bar.addEventListener('pointerdown', (event) => event.stopPropagation());

    let resizeTimer = 0;
    let lastWidth = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === lastWidth) return; // Mobile browser bars only change the height
      lastWidth = innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { if (!open) paint(); }, 200);
    });

    return { reset, paint, isOpen: () => open };
  })();

  /* ---------- What floats in the air: flakes or dandelion seeds ---------- */
  const air = (() => {
    const canvas = $('#air');
    const ctx = canvas.getContext('2d');
    let list = [];
    let frame = 0;
    let visible = true;
    let width = 0;
    let height = 0;

    function seedOne(anywhere) {
      const winter = season === 'winter';
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -12,
        r: winter ? 1.4 + depth * 3.6 : 5 + depth * 4,
        v: winter ? 0.5 + depth * 1.4 : 0.25 + depth * 0.4,
        sway: Math.random() * 6,
        depth,
      };
    }

    function reset() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const amount = season === 'winter' ? Math.min(150, width / 8) : 14;
      list = Array.from({ length: reduced.matches ? 0 : Math.round(amount) }, () => seedOne(true));
      ctx.clearRect(0, 0, width, height);
      play();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      list.forEach((item, i) => {
        item.sway += 0.012;
        item.y += item.v;
        item.x += Math.sin(item.sway) * 0.5 + (season === 'winter' ? 0.25 : 0.7);
        if (item.y > height + 12 || item.x > width + 14) list[i] = seedOne(false);
        ctx.globalAlpha = 0.5 + item.depth * 0.5;
        if (season === 'winter') {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          for (let k = 0; k < 7; k += 1) {
            const angle = Math.PI + (Math.PI * k) / 6 + Math.sin(item.sway) * 0.3;
            ctx.moveTo(item.x, item.y);
            ctx.lineTo(item.x + Math.cos(angle) * item.r, item.y + Math.sin(angle) * item.r);
          }
          ctx.moveTo(item.x, item.y);
          ctx.lineTo(item.x, item.y + item.r * 1.3);
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    }

    function play() {
      cancelAnimationFrame(frame);
      if (visible && list.length && !document.hidden) frame = requestAnimationFrame(tick);
    }

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      play();
    }).observe(canvas);
    document.addEventListener('visibilitychange', play);
    addEventListener('resize', () => { if (canvas.clientWidth !== width) reset(); });
    return { reset };
  })();

  /* ---------- Year chart: mark the current month ---------- */
  // The chart runs from April to March
  $('#year').style.setProperty('--now', String((edmontonMonth + 9) % 12));
  document.querySelectorAll('.months span')[(edmontonMonth + 9) % 12].classList.add('is-now');
  $('#now-label').textContent = isWinterMonth ? 'We’re here. Dress warm.' : 'We’re here.';

  document.querySelectorAll('[data-set-season]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.setSeason !== season) setSeason(button.dataset.setSeason, { byVisitor: true });
    });
  });

  form.elements.snow.checked = season === 'winter';
  form.elements.mow.checked = season === 'summer';
  updateEstimate();
  setSeason(season);

  // Repaint once the lettering font has arrived
  if (document.fonts) {
    document.fonts.load('80px "Bagel Fat One"', 'SHOVELMOW').then(() => {
      if (!cover.isOpen()) cover.reset();
    }).catch(() => {});
  }
})();
