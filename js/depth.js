/* 3D backgrounds for Career, Skills and Journal, drawn with WebGL and no library.
   Each scene is a solid shape covered in thousands of small points:
     career  = a spiral staircase you climb as you scroll
     skills  = the layers of a web app, which come apart as you scroll
     journal = a book whose pages keep turning
   A scene only runs while its section is on screen. With motion off it is a still picture. */
window.Depth = (() => {
  const VERTEX = `
    attribute vec3 pos; attribute vec3 normal; attribute vec2 extra;   // extra: part number, accent (0 or 1)
    uniform float time, scroll, scene, aspect, dotSize; uniform vec2 pointer;
    varying float light, accent;
    mat2 turn(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    void main(){
      vec3 p = pos, n = normal; float yaw, tilt, far = 6.4;
      if (scene < 0.5) {            // staircase
        yaw = time * 0.10 + scroll * 3.4; tilt = 0.42; p.y -= mix(-2.6, 2.6, scroll);
      } else if (scene < 1.5) {     // layers
        yaw = 0.7 + time * 0.12 + scroll * 1.1; tilt = 0.52;
        p.y += extra.x * mix(0.34, 1.15, smoothstep(0.1, 0.7, scroll)) + sin(time * 0.6 + extra.x * 1.7) * 0.05;
      } else {                      // book: pos.x = distance from the spine, pos.z = along the spine
        float turning = extra.x < 0.0 ? (extra.x < -1.5 ? 1.0 : 0.0) : fract(extra.x + time * 0.035 + scroll * 0.6);
        float a = 3.14159 * (extra.x < 0.0 ? turning : smoothstep(0.08, 0.92, turning));
        float bend = extra.x < 0.0 ? 0.0 : sin(a) * 0.55;
        float b = a - bend * pos.x * 0.55;
        p = vec3(cos(b) * pos.x, sin(b) * pos.x + pos.y, pos.z);
        n = vec3(-sin(b), cos(b), 0.0);
        yaw = -0.5 + sin(time * 0.12) * 0.25 + scroll * 0.7; tilt = 0.72; far = 6.0; p.y -= 0.5;
      }
      yaw += pointer.x * 0.12; tilt += pointer.y * 0.08;
      p.xz = turn(yaw) * p.xz; n.xz = turn(yaw) * n.xz;
      p.yz = turn(-tilt) * p.yz; n.yz = turn(-tilt) * n.yz;
      if (scene > 1.5 && n.z < 0.0) n = -n;
      float z = far - p.z;
      float shade = max(dot(n, normalize(vec3(-0.5, 0.75, 0.55))), 0.0);
      light = (0.2 + 0.8 * shade) * clamp(1.75 - z / far, 0.15, 1.0);
      accent = extra.y;
      float zoom = aspect < 0.8 ? 1.25 : 2.0;
      // On wide screens the shape sits right of centre, away from the headings.
      gl_Position = vec4(p.x * zoom / aspect + (aspect > 1.1 ? 0.34 * z : 0.0), p.y * zoom, (z - 6.0) * 0.12 * z, z);
      gl_PointSize = dotSize * far / z;
    }`;
  const FRAGMENT = `
    precision mediump float; varying float light, accent;
    void main(){
      vec2 d = gl_PointCoord - 0.5; if (dot(d, d) > 0.25) discard;
      gl_FragColor = vec4(mix(vec3(0.96, 0.94, 0.91), vec3(1.0, 0.35, 0.21), accent) * light, 1.0);
    }`;

  // Same "random" points on every visit.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function box(out, count, center, size, angle, part, accent) {
    const [w, h, d] = size, areas = [w * d, w * d, w * h, w * h, h * d, h * d], total = areas.reduce((a, b) => a + b);
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let i = 0; i < count; i++) {
      let r = random() * total, face = 0;
      while (face < 5 && r > areas[face]) r -= areas[face++];
      const side = face % 2 ? -1 : 1, u = random() - 0.5, v = random() - 0.5;
      const [p, n] = face < 2 ? [[u * w, side * h / 2, v * d], [0, side, 0]]
        : face < 4 ? [[u * w, v * h, side * d / 2], [0, 0, side]] : [[side * w / 2, u * h, v * d], [side, 0, 0]];
      const x = p[0] + center[0], z = p[2] + center[2];
      out.push(x * c - z * s, p[1] + center[1], x * s + z * c, n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c, part, accent);
    }
  }

  const build = {
    career(out) {
      const steps = 40;
      for (let i = 0; i < steps; i++) box(out, 1500, [1.15, (i - steps / 2) * 0.24, 0], [1.7, 0.09, 0.52], i * 0.36, 0, i % 8 === 4 ? 1 : 0);
      for (let i = 0; i < 24; i++) box(out, 260, [0, (i - 12) * 0.42, 0], [0.3, 0.42, 0.3], i * 0.36, 0, 0);
    },
    skills(out) {
      [-1.5, -0.5, 0.5, 1.5].forEach((part) => box(out, 13000, [0, 0, 0], [3.1, 0.12, 3.1], 0, part, 0));
      const add = (part, x, z, w, h, d, hot) => box(out, Math.round(700 + 4000 * w * d), [x, 0.06 + h / 2, z], [w, h, d], 0, part, hot || 0);
      for (let i = 0; i < 9; i++) add(-1.5, (i % 3 - 1) * 0.95, (Math.floor(i / 3) - 1) * 0.95, 0.5, 0.22, 0.5, i === 4 ? 1 : 0);  // data blocks
      for (let i = 0; i < 4; i++) add(-0.5, -1.05 + i * 0.7, 0, 0.36, 0.2, 2.5, i === 2 ? 1 : 0);                                      // server racks
      add(0.5, -0.8, 0, 1.0, 0.16, 2.5); add(0.5, 0.65, -0.7, 1.4, 0.16, 1.0, 1); add(0.5, 0.65, 0.65, 1.4, 0.16, 1.1);              // components
      add(1.5, 0, -1.2, 2.7, 0.1, 0.32); add(1.5, -0.55, 0.3, 1.6, 0.1, 2.0); add(1.5, 0.95, 0.3, 0.8, 0.1, 2.0, 1);                 // the page
    },
    journal(out) {
      const sheet = (count, part, y, accent) => {
        for (let i = 0; i < count; i++) {
          const x = random() * 2.1, z = (random() - 0.5) * 2.9;
          // Lines of writing: rows of points in the accent-free middle of each page are left out.
          const row = Math.abs(z) < 1.2 && x > 0.3 && x < 1.85 && Math.floor((z + 1.2) / 0.16) % 2 === 0;
          if (row && part >= 0) continue;
          out.push(x, y, z, 0, 1, 0, part, accent);
        }
      };
      for (let i = 0; i < 4; i++) { sheet(5000, -1, -0.05 * i, i === 3 ? 1 : 0); sheet(5000, -2, 0.05 * i, i === 3 ? 1 : 0); }
      for (let i = 0; i < 7; i++) sheet(9000, i / 7, 0, 0);
    }
  };

  const scenes = [];
  let moving = false, frame = 0, clock = 0, last = 0;
  const pointer = [0, 0], aim = [0, 0];
  addEventListener("pointermove", (e) => { aim[0] = e.clientX / innerWidth * 2 - 1; aim[1] = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  function setup(s) {
    const gl = s.canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return false;
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    const points = [];
    build[s.name](points);
    s.count = points.length / 8;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    [["pos", 3, 0], ["normal", 3, 12], ["extra", 2, 24]].forEach(([name, size, offset]) => {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 32, offset);
    });
    s.at = {};
    ["time", "scroll", "scene", "aspect", "dotSize", "pointer"].forEach((u) => { s.at[u] = gl.getUniformLocation(program, u); });
    gl.enable(gl.DEPTH_TEST);
    s.gl = gl;
    return true;
  }

  function draw(s) {
    if (s.failed || (!s.gl && !setup(s))) { s.failed = true; return; }
    const { gl, canvas, at } = s, scale = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const r = s.section.getBoundingClientRect();
    gl.viewport(0, 0, w, h);
    gl.uniform1f(at.time, moving ? clock : 8);
    gl.uniform1f(at.scroll, moving ? Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight))) : 0.5);
    gl.uniform1f(at.scene, s.number);
    gl.uniform1f(at.aspect, w / h);
    gl.uniform1f(at.dotSize, Math.max(1.6, h / 380));
    gl.uniform2f(at.pointer, moving ? pointer[0] : 0, moving ? pointer[1] : 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, s.count);
  }

  function loop(now) {
    clock += Math.min(0.05, (now - last) / 1000); last = now;
    pointer[0] += (aim[0] - pointer[0]) * 0.05; pointer[1] += (aim[1] - pointer[1]) * 0.05;
    const seen = scenes.filter((s) => s.visible);
    seen.forEach(draw);
    frame = moving && seen.length ? requestAnimationFrame(loop) : 0;
  }
  const wake = () => {
    if (!moving) scenes.filter((s) => s.visible).forEach(draw);
    else if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
  };

  ["career", "skills", "journal"].forEach((name, number) => {
    const section = document.getElementById(name), holder = document.createElement("div"), canvas = document.createElement("canvas");
    holder.className = "depth"; holder.setAttribute("aria-hidden", "true");
    holder.append(canvas); section.prepend(holder);
    const s = { name, number, section, canvas, visible: false };
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); s.gl = null; });
    scenes.push(s);
    new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; if (s.visible) wake(); }, { rootMargin: "100px" }).observe(section);
  });
  addEventListener("resize", wake);

  return {
    start() { moving = true; wake(); },
    stop() { moving = false; cancelAnimationFrame(frame); frame = 0; wake(); }
  };
})();
