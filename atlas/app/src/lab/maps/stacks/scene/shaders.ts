// Two small programs. Colours pass through as they are in the stylesheet: the light is a choice of tokens per surface, not
// a lighting model, so a sheet's face is exactly the card colour the reader will meet on the page.

/** a = x y z yaw, b = width thickness depth tilt, c = paper, subject, shade below this part of the face, highlight */
export const SHEET_VERT = /* glsl */ `precision highp float;
uniform mat4 projectionMatrix, viewMatrix;
in vec3 position, normal;
in vec4 a, b, c;
out vec3 vAt; out vec2 vHalf; out float vSide;
flat out vec4 vLook;
void main() {
  vec3 p = position * b.xyz;
  float s = sin(a.w), k = cos(a.w);
  p = vec3(p.x * k + p.z * s, p.y, -p.x * s + p.z * k);
  s = sin(b.w); k = cos(b.w);
  p = vec3(p.x, p.y * k - p.z * s, p.y * s + p.z * k);
  vAt = position; vHalf = b.xz * 0.5; vSide = 1.0 - abs(normal.y); vLook = c;
  gl_Position = projectionMatrix * viewMatrix * vec4(p + a.xyz, 1.0);
}`;

export const SHEET_FRAG = /* glsl */ `precision highp float;
uniform vec3 uFace, uSide, uSeam, uDoneFace, uDoneSide, uDoneSeam, uTab, uInk, uMat;
uniform float uOpen, uFade;
uniform vec2 uClip;
const float SHADE = 0.035;
in vec3 vAt; in vec2 vHalf; in float vSide;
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
  colour = vec4(col, 1.0);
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
  colour = col;
}`;
