// Draws a star-and-cross lattice (a jaali) with WebGL. Stars turn and light up near the
// pointer, and a click sends a ring of light through the lattice.

const VERTEX = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float ratio;
uniform float time;
uniform vec2 pointer;
uniform vec3 ripples[4];
uniform vec3 lineColor;
uniform vec3 lightColor;
const float CELL = 88.0;

// Distance to the edge of an eight-pointed star: two squares, 45 degrees apart.
float star(vec2 p, float turn, float r) {
  float c = cos(turn), s = sin(turn);
  p = mat2(c, -s, s, c) * p;
  vec2 a = abs(p);
  vec2 b = abs(vec2(p.x + p.y, p.y - p.x)) * 0.70710678;
  return min(max(a.x, a.y), max(b.x, b.y)) - r;
}

float line(float d, float width) {
  return 1.0 - smoothstep(width, width + 1.2 / ratio, abs(d) * CELL);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / ratio;
  vec2 center = (floor(px / CELL) + 0.5) * CELL;
  vec2 p = (px - center) / CELL;

  float open = smoothstep(330.0, 20.0, distance(center, pointer));
  float swell = 0.5 + 0.5 * sin(center.x * 0.005 + center.y * 0.008 - time * 0.7);
  open = max(open, pow(swell, 8.0) * 0.4);
  for (int i = 0; i < 4; i++) {
    float age = time - ripples[i].z;
    if (age > 0.0 && age < 4.0) {
      float ring = (distance(center, ripples[i].xy) - age * 480.0) / 105.0;
      open = max(open, exp(-ring * ring) * exp(-age * 0.4));
    }
  }

  float turn = open * 0.78539816;
  float outer = line(star(p, turn, 0.3535), 0.55);
  float innerDistance = star(p, -turn, mix(0.05, 0.215, open));
  float inner = line(innerDistance, 0.55);
  float fill = 1.0 - smoothstep(0.0, 0.02, innerDistance);

  float alpha = max(outer * (0.16 + 0.6 * open), inner * (0.1 + 0.8 * open));
  alpha = max(alpha, fill * open * 0.34);
  gl_FragColor = vec4(mix(lineColor, lightColor, open) * alpha, alpha);
}`;

const LINE_COLOR = [0.56, 0.78, 0.68];
const LIGHT_COLOR = [0.96, 0.72, 0.24];
const MAX_RATIO = 1.5;

export type Jaali = {
  start: () => void;
  stop: () => void;
  resize: () => void;
  point: (x: number, y: number) => void;
  ripple: (x: number, y: number) => void;
};

export function createJaali(canvas: HTMLCanvasElement): Jaali | null {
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
  gl.uniform3fv(uniform("lightColor"), LIGHT_COLOR);

  const ripples = new Float32Array(12).fill(-100);
  let nextRipple = 0;
  let frame = 0;
  let time = 0;
  let lastFrame = 0;
  let lastPoint = -10;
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
      // Nobody is pointing (or it's a phone), so let the light wander.
      target.x = width * (0.62 + 0.3 * Math.sin(time * 0.37));
      target.y = height * (0.5 + 0.36 * Math.sin(time * 0.53));
    }
    current.x += (target.x - current.x) * 0.08;
    current.y += (target.y - current.y) * 0.08;
    draw();
    frame = requestAnimationFrame(tick);
  }

  const jaali: Jaali = {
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

  jaali.resize();
  current.x = target.x = width * 0.75;
  current.y = target.y = height * 0.4;
  draw();
  return jaali;
}
