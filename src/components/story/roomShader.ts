/** Draws the window scene: three aligned photographs, a moving day, and a little wind. */
const VERTEX = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; v.y = 1.0 - v.y; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D day, dusk, gift;
uniform vec2 offset, span;      // which part of the photograph the screen shows
uniform float evening, night, dawn, time;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
float area(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x) * (1.0 - smoothstep(b - s, b + s, x)); }

void main(){
  vec2 u = offset + v * span;
  vec2 q = u;
  // leaves on the branch, the curtain breathing, light on the sea
  float leaves = 1.0 - smoothstep(0.24, 0.38, u.x);
  q += leaves * u.x * 0.014 * vec2(sin(time * 1.3 + u.y * 11.0 + noise(u * 9.0) * 3.0), cos(time * 1.1 + u.x * 14.0));
  float cloth = area(u.x, 0.76, 0.90, 0.04) * (1.0 - smoothstep(0.22, 0.36, u.y));
  q.x += cloth * sin(time * 0.9 - u.y * 7.0) * 0.008;
  float sea = smoothstep(0.88, 0.94, u.x) * area(u.y, 0.56, 0.73, 0.02);
  q.x += sea * sin(time * 2.2 + u.y * 260.0) * 0.0012;

  // the afternoon arrives from the sea and crosses the wall
  float grain = noise(u * vec2(5.0, 3.0)) * 0.22;
  float e = smoothstep(-0.25, 0.25, evening * 2.0 - 0.5 - ((1.0 - u.x) * 0.85 + u.y * 0.15 + grain - 0.1));
  vec3 c = mix(texture2D(day, q).rgb, texture2D(dusk, q).rgb, e);
  c += vec3(1.0, 0.55, 0.2) * e * (1.0 - e) * 0.22;

  // night: blue and quiet, except for a little warmth that stays with the flowers
  float warmth = 1.0 - smoothstep(0.02, 0.36, length((u - vec2(0.625, 0.62)) * vec2(1.6, 1.0)));
  vec3 moon = c * mix(vec3(0.19, 0.22, 0.42), vec3(0.78, 0.55, 0.5), warmth);
  c = mix(c, moon, night);

  // morning sweeps across, and leaves the gifts behind it
  float front = dawn * 1.7 - 0.35;
  float line = u.x * 0.92 + (1.0 - u.y) * 0.08 + noise(u * 7.0 + time * 0.15) * 0.09;
  float d = smoothstep(-0.07, 0.07, front - line);
  c = mix(c, texture2D(gift, q).rgb, d);
  float edge = exp(-pow((front - line) / 0.075, 2.0)) * step(0.001, dawn) * step(dawn, 0.999);
  c += vec3(1.0, 0.78, 0.42) * edge * (0.5 + 0.22 * noise(u * 40.0 + time));

  gl_FragColor = vec4(c, 1.0);
}`;

export type RoomState = { evening: number; night: number; dawn: number; time: number };
export type View = { x: number; y: number; w: number; h: number };

export function createRoom(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
  const gl = canvas.getContext("webgl", { antialias: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  images.forEach((image, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  });
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  ["day", "dusk", "gift"].forEach((name, i) => gl.uniform1i(uniform(name), i));
  const at2 = {
    offset: uniform("offset"),
    span: uniform("span"),
    evening: uniform("evening"),
    night: uniform("night"),
    dawn: uniform("dawn"),
    time: uniform("time"),
  };

  return (state: RoomState, view: View) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at2.offset, view.x, view.y);
    gl.uniform2f(at2.span, view.w, view.h);
    gl.uniform1f(at2.evening, state.evening);
    gl.uniform1f(at2.night, state.night);
    gl.uniform1f(at2.dawn, state.dawn);
    gl.uniform1f(at2.time, state.time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
