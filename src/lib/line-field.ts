// Draws drifting vertical, horizontal and diagonal lines with WebGL. They bend and glow
// near the pointer, light runs along them, and a click sends a wave through.

const VERTEX = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float ratio;
uniform float time;
uniform vec2 pointer;
uniform vec3 ripples[4];
uniform vec3 lineColor;
uniform vec3 glowColor;

float hash(float n) {
  return fract(sin(n * 127.1 + 311.7) * 43758.5453);
}

// One set of parallel lines, drifting along the normal n.
// Returns how solid the line is here, and how lit. Near is how close the pointer is.
vec2 lines(vec2 p, float near, vec2 n, float spacing, float drift, float density, float seed) {
  float u = (dot(p, n) + time * drift) / spacing;
  float id = floor(u);
  if (hash(id + seed) > density) return vec2(0.0);

  float d = abs(u - id - 0.3 - 0.4 * hash(id * 1.7 + seed)) * spacing;
  float width = hash(id * 5.3 + seed) > 0.8 ? 1.1 : 0.45;
  float core = 1.0 - smoothstep(width, width + 1.1 / ratio, d);

  float side = hash(id * 7.9 + seed) > 0.5 ? 1.0 : -1.0;
  float along = dot(p, vec2(-n.y, n.x)) * side;
  float speed = mix(110.0, 260.0, hash(id * 2.3 + seed));
  float run = fract((along - time * speed) / 1500.0 + hash(id * 3.1 + seed));
  float pulse = pow(run, 12.0) * smoothstep(1.0, 0.996, run);

  float lit = clamp(near + pulse, 0.0, 1.0);
  return vec2(core * (0.17 + 0.83 * lit) + exp(-d / 6.0) * lit * 0.32, lit);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / ratio;
  vec2 away = px - pointer;
  float reach = dot(away, away);
  float near = exp(-reach / 48000.0);
  vec2 p = px - away * 0.5 * exp(-reach / 26000.0);

  for (int i = 0; i < 4; i++) {
    float age = time - ripples[i].z;
    if (age > 0.0 && age < 4.0) {
      vec2 out_ = px - ripples[i].xy;
      float far = max(length(out_), 1.0);
      float ring = (far - age * 520.0) / 90.0;
      float wave = exp(-ring * ring) * exp(-age * 0.7);
      p -= out_ / far * wave * 30.0;
      near = max(near, wave * 0.9);
    }
  }

  vec2 vertical = lines(p, near, vec2(1.0, 0.0), 92.0, 9.0, 0.72, 3.0);
  vec2 horizontal = lines(p, near, vec2(0.0, 1.0), 104.0, -7.0, 0.62, 41.0);
  vec2 diagonal = lines(p, near, vec2(0.70710678, 0.70710678), 128.0, 15.0, 0.68, 83.0);

  // Where lines cross, the brightest one wins.
  vec2 top = vertical.x > horizontal.x ? vertical : horizontal;
  if (diagonal.x > top.x) top = diagonal;

  float alpha = min(top.x, 1.0);
  gl_FragColor = vec4(mix(lineColor, glowColor, top.y) * alpha, alpha);
}`;

const LINE_COLOR = [0.62, 0.84, 0.74];
const MAX_RATIO = 1.5;

export type LineField = {
  start: () => void;
  stop: () => void;
  resize: () => void;
  point: (x: number, y: number) => void;
  ripple: (x: number, y: number) => void;
};

/** "#rrggbb" to the 0-1 numbers WebGL wants. */
function toRgb(hex: string): number[] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
}

export function createLineField(canvas: HTMLCanvasElement, glow: string): LineField | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const locations = {
    size: uniform("size"),
    ratio: uniform("ratio"),
    time: uniform("time"),
    pointer: uniform("pointer"),
    ripples: uniform("ripples"),
  };
  gl.uniform3fv(uniform("lineColor"), LINE_COLOR);
  gl.uniform3fv(uniform("glowColor"), toRgb(glow));

  const ripples = new Float32Array(12).fill(-100);
  let nextRipple = 0;
  let frame = 0;
  let time = 20; // Start with light already on its way along the lines.
  let lastFrame = 0;
  let lastPoint = 0;
  let width = 0;
  let height = 0;
  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };

  function draw() {
    if (!gl) return;
    gl.uniform1f(locations.time, time);
    gl.uniform2f(locations.pointer, current.x, current.y);
    gl.uniform3fv(locations.ripples, ripples);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function tick(now: number) {
    // Time only moves while drawing, so nothing jumps after a pause.
    time += Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    if (time - lastPoint > 2.5) {
      // Nobody is pointing (or it's a phone), so let the glow wander.
      target.x = width * (0.62 + 0.3 * Math.sin(time * 0.37));
      target.y = height * (0.45 + 0.36 * Math.sin(time * 0.53));
    }
    current.x += (target.x - current.x) * 0.09;
    current.y += (target.y - current.y) * 0.09;
    draw();
    frame = requestAnimationFrame(tick);
  }

  const field: LineField = {
    start() {
      if (frame) return;
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_RATIO);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(locations.size, canvas.width, canvas.height);
      gl.uniform1f(locations.ratio, ratio);
      draw();
    },
    point(x, y) {
      target.x = x;
      target.y = y;
      lastPoint = time;
    },
    ripple(x, y) {
      ripples.set([x, y, time], nextRipple * 3);
      nextRipple = (nextRipple + 1) % 4;
    },
  };

  field.resize();
  current.x = target.x = width * 0.75;
  current.y = target.y = height * 0.35;
  draw();
  return field;
}
