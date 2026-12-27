// Two small programs. Colours pass through as they are in the stylesheet: the light is a choice of tokens per surface, not
// a lighting model, so a sheet's face is exactly the card colour the reader will meet on the page.

/** a = x y z yaw, b = width thickness depth tilt, c = paper, subject, shade below this part of the face, highlight */
export const SHEET_VERT = /* glsl */ `precision highp float;
uniform mat4 projectionMatrix, viewMatrix;
uniform float uThick;
in vec3 position, normal;
in vec4 a, b, c;
out vec3 vAt; out vec2 vHalf; out float vSide, vHigh;
flat out vec4 vLook;
void main() {
  vec3 p = position * vec3(b.x, b.y * uThick, b.z);
  float s = sin(a.w), k = cos(a.w);
  p = vec3(p.x * k + p.z * s, p.y, -p.x * s + p.z * k);
  s = sin(b.w); k = cos(b.w);
  p = vec3(p.x, p.y * k - p.z * s, p.y * s + p.z * k);
  vAt = position; vHalf = b.xz * 0.5; vSide = 1.0 - abs(normal.y); vLook = c;
  p += vec3(a.x, a.y * uThick, a.z);
  vHigh = p.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

/** One lamp over the middle of the view: uLamp = centre and reach in device pixels, uDim = how far the edges fall off. */
const LAMP = /* glsl */ `uniform vec4 uLamp; uniform float uDim;
float lamp() { return 1.0 - uDim * smoothstep(0.35, 1.55, length((gl_FragCoord.xy - uLamp.xy) / uLamp.zw)); }`;

export const SHEET_FRAG = /* glsl */ `precision highp float;
${LAMP}
uniform vec3 uFace, uSide, uSeam, uDoneFace, uDoneSide, uDoneSeam, uTab, uInk, uMat;
uniform float uOpen, uFade;
uniform vec2 uClip;
const float SHADE = 0.035;
in vec3 vAt; in vec2 vHalf; in float vSide, vHigh;
flat in vec4 vLook;
out vec4 colour;
void main() {
  if (gl_FragCoord.y < uClip.x || gl_FragCoord.y > uClip.y) discard;
  bool done = vLook.x > 0.5 && vLook.x < 1.5;
  vec3 face = done ? uDoneFace : uFace, side = done ? uDoneSide : uSide, seam = done ? uDoneSeam : uSeam;
  if (vLook.x > 1.5) { face = side = seam = uTab; }
  vec3 col;
  if (vSide > 0.5) {
    float v = vAt.y + 0.5, w = fwidth(v);
    float line = 1.0 - smoothstep(0.0, max(0.3, w), v);
    col = mix(side, seam, mix(line, 0.3, smoothstep(0.4, 1.0, w)));
    // the side away from the light, and the foot of a stack where little light comes
    col *= 1.0 - 0.2 * step(0.499, vAt.x) - 0.24 * (1.0 - smoothstep(0.0, 0.7, vHigh));
  } else {
    vec2 p = vAt.xz * vHalf * 2.0, q = vHalf - abs(p);
    float edge = min(q.x, q.y), w = fwidth(edge);
    float rim = 1.0 - smoothstep(w * 0.6, w * 1.6, edge);
    col = mix(face, done ? side : seam, rim * (done ? 0.55 : 0.4) * smoothstep(0.12, 0.02, w));
    float under = vLook.z > 0.0 ? smoothstep(vLook.z - SHADE, vLook.z, vAt.z + 0.5) : 0.0;
    col = mix(col, seam, under * 0.13);
    if (vLook.w > 0.0) col = mix(col, uInk, (1.0 - smoothstep(w * 1.6, w * 2.6, edge)) * vLook.w);
  }
  if (uOpen >= 0.0 && abs(vLook.y - uOpen) > 0.5) col = mix(col, uMat, uFade);
  colour = vec4(col * lamp(), 1.0);
}`;

/** a = x y z tilt, b = width depth radius soft (below zero: a border that many pixels wide), c = fill, border, alpha, subject */
export const FLAT_VERT = /* glsl */ `precision highp float;
uniform mat4 projectionMatrix, viewMatrix;
in vec3 position;
in vec4 a, b, c;
out vec2 vAt;
flat out vec4 vBox, vLook;
void main() {
  vec2 half_ = b.xy * 0.5 + max(b.w, 0.0) + 0.06;
  vAt = position.xz * 2.0 * half_; vBox = b; vLook = c;
  float s = sin(a.w), k = cos(a.w);
  vec3 p = vec3(vAt.x, -vAt.y * s, vAt.y * k);
  gl_Position = projectionMatrix * viewMatrix * vec4(p + a.xyz, 1.0);
}`;

export const FLAT_FRAG = /* glsl */ `precision highp float;
${LAMP}
uniform vec4 uPal[7];
uniform float uOpen, uFade;
in vec2 vAt;
flat in vec4 vBox, vLook;
out vec4 colour;
void main() {
  vec2 q = abs(vAt) - vBox.xy * 0.5 + vBox.z;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - vBox.z;
  float w = fwidth(d);
  int fill = int(vLook.x), line = int(vLook.y);
  vec4 col = fill < 0 ? vec4(line < 0 ? vec3(0.0) : uPal[line].rgb, 0.0) : uPal[fill];
  if (line >= 0) {
    float band = smoothstep(-w * (0.5 - vBox.w), -w * (-0.5 - vBox.w), d);
    vec4 l = uPal[line];
    col = vec4(mix(col.rgb, l.rgb, col.a > 0.0 ? band * l.a : 1.0), max(col.a, band * l.a));
  }
  col.a *= vBox.w > 0.0 ? pow(1.0 - smoothstep(-vBox.w, vBox.w, d), 1.5) : 1.0 - smoothstep(-0.5 * w, 0.5 * w, d);
  col.a *= vLook.z;
  if (uOpen >= 0.0 && vLook.w >= 0.0 && abs(vLook.w - uOpen) > 0.5) col = vec4(mix(col.rgb, uPal[0].rgb, uFade), col.a);
  colour = vec4(col.rgb * lamp(), col.a);
}`;

/** The shadow a stack throws from a light at the upper left: its foot drawn out along the light, softer the further it
 * falls. a = x height z, b = width depth radius, c.z = strength. */
export const SHADOW_VERT = /* glsl */ `precision highp float;
uniform mat4 projectionMatrix, viewMatrix;
uniform vec2 uCast;
uniform float uThick;
in vec3 position;
in vec4 a, b, c;
out vec2 vAt;
flat out vec4 vBox; flat out vec4 vLook; flat out vec2 vFall;
void main() {
  vFall = uCast * a.y * uThick;
  float soft = 0.2 + length(vFall) * 0.4;
  vec2 half_ = b.xy * 0.5 + soft + abs(vFall) * 0.5;
  vAt = position.xz * 2.0 * half_ + vFall * 0.5; vBox = b; vLook = c;
  if (b.x <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  gl_Position = projectionMatrix * viewMatrix * vec4(a.x + vAt.x, 0.0, a.z + vAt.y, 1.0);
}`;
export const SHADOW_FRAG = /* glsl */ `precision highp float;
uniform vec4 uPal[7];
uniform float uOpen, uFade;
in vec2 vAt;
flat in vec4 vBox; flat in vec4 vLook; flat in vec2 vFall;
out vec4 colour;
void main() {
  float dark = 0.0, far = length(vFall);
  for (int i = 0; i < 6; i++) {
    float s = float(i) / 5.0;
    vec2 q = abs(vAt - vFall * s) - vBox.xy * 0.5 + vBox.z;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - vBox.z;
    float soft = 0.09 + s * far * 0.36;
    dark = max(dark, (1.0 - smoothstep(-soft, soft, d)) * (1.0 - 0.55 * s));
  }
  float alpha = uPal[2].a * dark * vLook.z;
  if (uOpen >= 0.0 && abs(vLook.w - uOpen) > 0.5) alpha *= 1.0 - uFade;
  colour = vec4(uPal[2].rgb, alpha);
}`;
