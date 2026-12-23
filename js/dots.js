/* The hero picture: a field of dots that forms one shape after another.
   1. Each shape is drawn, invisibly, on a small canvas.
   2. Wherever that drawing has colour, a dot is wanted there.
   3. Every dot moves a little closer to its place on each frame,
      and is pushed away when the pointer comes near. */
window.Dots = (() => {
  const canvas = document.querySelector(".dots");
  const ctx = canvas.getContext("2d");
  const COLS = 74, ROWS = 58, HOLD = 3600;
  const pointer = { x: -9999, y: -9999 };
  let dots = [], shapes = [], current = 0, timer = 0, frame = 0, moving = false, visible = true;
  let W = 0, H = 0, ox = 0, oy = 0, gap = 10;

  const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const hole = (c, draw) => { c.globalCompositeOperation = "destination-out"; draw(); c.globalCompositeOperation = "source-over"; };

  const drawings = {
    tractor(c) {
      c.fillRect(35, 19, 33, 15);                       // bonnet
      c.fillRect(57, 7, 3, 13);                         // exhaust
      c.fillRect(13, 5, 26, 3); c.fillRect(15, 6, 3, 18); c.fillRect(34, 6, 3, 18); // cab
      c.fillRect(12, 22, 27, 11);
      hole(c, () => { circle(c, 21, 37, 18); circle(c, 60, 43, 12); });
      circle(c, 21, 37, 16); circle(c, 60, 43, 10);
      hole(c, () => { circle(c, 21, 37, 10); circle(c, 60, 43, 5.5); });
      circle(c, 21, 37, 5); circle(c, 60, 43, 2.5);
    },
    drop(c) {
      c.beginPath(); c.moveTo(37, 2);
      c.bezierCurveTo(44, 16, 56, 26, 56, 38);
      c.bezierCurveTo(56, 50, 47, 56, 37, 56);
      c.bezierCurveTo(27, 56, 18, 50, 18, 38);
      c.bezierCurveTo(18, 26, 30, 16, 37, 2); c.fill();
      hole(c, () => { c.lineWidth = 3.4; c.lineCap = "round"; c.beginPath(); c.arc(37, 38, 12, 1.7, 3.1); c.stroke(); });
    },
    cart(c) {
      c.lineWidth = 4; c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(5, 8); c.lineTo(15, 8); c.lineTo(25, 40); c.lineTo(60, 40); c.stroke();
      c.beginPath(); c.moveTo(19, 14); c.lineTo(68, 14); c.lineTo(61, 33); c.lineTo(25, 33); c.fill();
      circle(c, 30, 50, 5); circle(c, 55, 50, 5);
    },
    code(c) {
      c.lineWidth = 6; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(22, 12); c.lineTo(5, 29); c.lineTo(22, 46);
      c.moveTo(52, 12); c.lineTo(69, 29); c.lineTo(52, 46);
      c.moveTo(43, 6); c.lineTo(31, 52); c.stroke();
    }
  };

  function sample(draw) {
    const off = document.createElement("canvas");
    off.width = COLS; off.height = ROWS;
    const c = off.getContext("2d");
    draw(c);
    const px = c.getImageData(0, 0, COLS, ROWS).data;
    const points = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (px[(y * COLS + x) * 4 + 3] > 120) points.push([x, y]);
    return points;
  }

  function assign(points) {
    // Shuffle so dots cross the field when the shape changes.
    const order = points.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
    dots.forEach((d, i) => {
      const p = order[i % order.length];
      d.gx = p[0]; d.gy = p[1]; d.spare = i >= order.length;
    });
  }

  function resize() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const small = W < 760;
    gap = small ? W * 0.62 / COLS : Math.min(W * 0.56 / COLS, H * 0.74 / ROWS);
    ox = small ? 18 : W - gap * COLS - Math.max(24, (W - 1240) / 2 * 0.3);
    oy = small ? 84 : H * 0.13;
    if (!moving) settle();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const size = Math.max(1.6, gap * 0.62), reach = 90;
    for (const pass of [0, 1]) {
      ctx.fillStyle = pass ? "#ff5a36" : "#f4efe8";
      for (const d of dots) {
        if (d.spare || d.hot !== !!pass) continue;
        const dx = d.x - pointer.x, dy = d.y - pointer.y, near = Math.hypot(dx, dy);
        let x = d.x, y = d.y;
        if (near < reach) { const push = (1 - near / reach) * 34 / (near || 1); x += dx * push; y += dy * push; }
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
  }

  const goal = (d) => [ox + d.gx * gap, oy + d.gy * gap];
  function settle() { dots.forEach((d) => { [d.x, d.y] = goal(d); }); draw(); }

  function tick() {
    frame = 0;
    if (!moving || !visible) return;
    for (const d of dots) { const [x, y] = goal(d); d.x += (x - d.x) * d.speed; d.y += (y - d.y) * d.speed; }
    draw();
    frame = requestAnimationFrame(tick);
  }
  const wake = () => { if (!frame && moving && visible) frame = requestAnimationFrame(tick); };

  shapes = ["tractor", "drop", "cart", "code"].map((n) => sample(drawings[n]));
  const most = Math.max(...shapes.map((s) => s.length));
  dots = Array.from({ length: most }, () => ({ x: 0, y: 0, gx: 0, gy: 0, hot: Math.random() < 0.13, speed: 0.045 + Math.random() * 0.07, spare: false }));
  assign(shapes[0]);
  resize();
  addEventListener("resize", resize);
  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; });
  hero.addEventListener("pointerleave", () => { pointer.x = pointer.y = -9999; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(hero);

  return {
    start() {
      if (moving) return;
      moving = true;
      dots.forEach((d) => { d.x = Math.random() * W; d.y = Math.random() * H; });
      timer = setInterval(() => { if (visible && !document.hidden) { current = (current + 1) % shapes.length; assign(shapes[current]); } }, HOLD);
      wake();
    },
    stop() { moving = false; clearInterval(timer); pointer.x = pointer.y = -9999; settle(); },
    resize
  };
})();
