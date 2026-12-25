/* The moving background behind the whole page, drawn with WebGL and no library.
   One small program (the "shader") runs for every pixel and mixes three things:
     1. large soft shapes that drift slowly,
     2. beams of light, strongest in the Contact section,
     3. film grain.
   Each section has its own quiet colour, and the background fades to it as you scroll. */
window.Backdrop = (() => {
  //            red   green  blue  light beams
  const LOOK = {
    home:    [0.105, 0.070, 0.085, 0.25],
    work:    [0.105, 0.065, 0.165, 0.00],
    roadmap: [0.120, 0.105, 0.045, 0.00],
    company: [0.150, 0.055, 0.080, 0.00],
    career:  [0.060, 0.085, 0.130, 0.15],
    skills:  [0.050, 0.110, 0.095, 0.00],
    journal: [0.130, 0.080, 0.050, 0.00],
    about:   [0.125, 0.060, 0.125, 0.15],
    resume:  [0.080, 0.080, 0.110, 0.45],
    contact: [0.080, 0.076, 0.078, 1.00],
    case:    [0.090, 0.060, 0.110, 0.10]
  };

  const FRAGMENT = `
    precision highp float;
    uniform vec2 size; uniform float time, scroll; uniform vec4 look;
    float random(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float noise(vec2 p){                       // smooth random hills
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(random(i), random(i + vec2(1, 0)), f.x), mix(random(i + vec2(0, 1)), random(i + vec2(1, 1)), f.x), f.y);
    }
    float beam(float x, float at, float width){ x = (x - at) / width; return exp(-x * x); }
    void main(){
      vec2 p = (gl_FragCoord.xy - 0.5 * size) / size.y;
      // 1. shapes: bend the space with one noise, then cut a second noise into flat layers
      vec2 q = p * 1.25 + vec2(time * 0.018, -scroll * 0.55);
      vec2 bend = vec2(noise(q + time * 0.05), noise(q + 7.3 - time * 0.04)) - 0.5;
      float hills = noise(q * 1.35 + bend * 2.6);
      float shapes = 0.25 + 0.45 * smoothstep(0.47, 0.49, hills) + 0.55 * smoothstep(0.64, 0.655, hills);
      vec3 colour = look.rgb * shapes;
      // 2. beams of light, brightest in the middle of their height
      float sway = sin(time * 0.13) * 0.05;
      float light = beam(p.x, 0.10 + sway, 0.035) + 0.7 * beam(p.x, 0.27 - sway, 0.02) + 0.6 * beam(p.x, -0.12 + sway * 1.6, 0.025) + 0.55 * beam(p.x, 0.1, 0.42);
      colour += look.a * light * vec3(0.16, 0.135, 0.14) * (0.35 + 0.65 * noise(vec2(p.x * 9.0, p.y * 1.6 + time * 0.25))) * beam(p.y, 0.05, 0.55);
      // 3. grain, changing twelve times a second
      float grain = random(gl_FragCoord.xy + mod(floor(time * 12.0) * 17.3, 997.0)) - 0.5;
      colour += grain * (0.028 + 0.10 * look.a * light * beam(p.y, 0.0, 0.6));
      colour *= 1.0 - 0.45 * dot(p, p);        // darker corners
      gl_FragColor = vec4(vec3(0.031, 0.024, 0.027) + max(colour, 0.0), 1.0);
    }`;

  const canvas = document.createElement("canvas");
  canvas.className = "backdrop"; canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) { canvas.remove(); return { start() {}, stop() {} }; }   // the plain black page is still fine

  let at = {}, ok = false;
  function setup() {
    const program = gl.createProgram();
    const VERTEX = "attribute vec2 corner; void main(){ gl_Position = vec4(corner, 0.0, 1.0); }";
    for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    ok = gl.getProgramParameter(program, gl.LINK_STATUS);
    if (!ok) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);  // one triangle covers the screen
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner); gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    at = {};
    ["size", "time", "scroll", "look"].forEach((name) => { at[name] = gl.getUniformLocation(program, name); });
  }

  // The section that crosses the middle of the screen decides the colour.
  function wanted() {
    if (document.getElementById("main").hidden) return LOOK.case;
    for (const name in LOOK) {
      const box = name !== "case" && document.getElementById(name).getBoundingClientRect();
      if (box && box.top <= innerHeight / 2 && box.bottom >= innerHeight / 2) return LOOK[name];
    }
    return null;                                 // between two sections: keep the colour
  }

  let look = [...LOOK.home], moving = false, frame = 0, clock = 20, last = 0;
  function draw() {
    if (!ok) return;
    // Half size is enough for soft shapes, and much lighter for the computer.
    const w = Math.ceil(innerWidth / 2), h = Math.ceil(innerHeight / 2);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(at.size, w, h);
    gl.uniform1f(at.time, clock);
    gl.uniform1f(at.scroll, moving ? scrollY / innerHeight : 0);
    gl.uniform4f(at.look, ...look);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (now - last < 30) return;                 // about 30 pictures a second
    clock += Math.min(0.1, (now - last) / 1000); last = now;
    const next = wanted();
    if (next) look = look.map((v, i) => v + (next[i] - v) * 0.05);
    draw();
  }
  setup(); draw();
  addEventListener("resize", () => { if (!moving) draw(); });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); ok = false; });
  canvas.addEventListener("webglcontextrestored", () => { setup(); draw(); });

  return {
    start() { if (!moving) { moving = true; last = performance.now(); frame = requestAnimationFrame(loop); } },
    stop() { moving = false; cancelAnimationFrame(frame); draw(); }
  };
})();
