// Shared by the nodes and the lines between them. Each node knows two homes:
// its place on the brain and its place on the globe. uMorph carries it across.
const place = /* glsl */ `
  uniform mat4 uBrain;
  uniform mat4 uGlobe;
  uniform float uMorph;
  uniform float uReveal;
  uniform float uSwirl;
  attribute vec3 aGlobe;
  attribute float aLobe;
  attribute float aRand;

  vec3 placeNode() {
    float born = clamp(uReveal * 1.7 - length(position) * 0.45 - aRand * 0.25, 0.0, 1.0);
    born = 1.0 - pow(1.0 - born, 3.0);
    vec3 brain = (uBrain * vec4(position * born, 1.0)).xyz;
    vec3 globe = (uGlobe * vec4(aGlobe, 1.0)).xyz;
    float t = clamp(uMorph * 1.5 - aRand * 0.5, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(brain, globe, t);
    float drift = sin(t * 3.14159) * uSwirl;
    p += drift * vec3(sin(aRand * 40.0 + position.y * 3.0), cos(aRand * 57.0), sin(aRand * 91.0)) * 0.28;
    return p;
  }
`

// A thought firing: a bright ring that travels out from the node that was picked.
const fire = /* glsl */ `
  uniform vec4 uFireA; // xyz where, w seconds since
  uniform vec4 uFireB;
  uniform vec3 uFireColor;
  uniform vec3 uBase;
  uniform vec3 uHot;
  uniform vec3 uLobeColor;
  uniform float uLobe;
  uniform float uLobeAmount;

  float ring(vec4 f) {
    float d = distance(position, f.xyz) + (aRand - 0.5) * 0.09;
    float front = f.w * 1.15;
    float trail = smoothstep(front - 0.42, front, d) * step(d, front);
    return trail * exp(-f.w * 1.1);
  }
  float inLobe() { return uLobeAmount * (1.0 - step(0.5, abs(aLobe - uLobe))); }
`

export const nodeVertex = /* glsl */ `
  ${place}
  ${fire}
  uniform float uSize;
  uniform float uTime;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 view = viewMatrix * vec4(placeNode(), 1.0);
    float a = ring(uFireA), b = ring(uFireB) * 0.8;
    float lobe = inLobe() * (1.0 - uMorph);
    float twinkle = 0.75 + 0.25 * sin(uTime * (0.6 + aRand) + aRand * 60.0);
    float big = step(0.93, aRand);
    vColor = mix(uBase, uHot, big * 0.6);
    vColor = mix(vColor, uLobeColor, lobe * 0.85);
    vColor = mix(vColor, uFireColor, clamp(a * 1.6, 0.0, 1.0));
    vColor = mix(vColor, uHot, clamp(b * 1.4, 0.0, 1.0));
    float onBrain = (0.55 + big * 0.35) * twinkle * mix(1.0, 0.45, uLobeAmount * (1.0 - inLobe()));
    vAlpha = mix(onBrain, 0.8, uMorph);
    vAlpha = clamp(vAlpha + (a + b) * 0.9, 0.0, 1.0) * smoothstep(0.0, 0.08, uReveal);
    gl_PointSize = uSize * (1.0 + big * 0.9 + lobe * 0.4 + (a + b) * 1.8) * mix(1.0, 0.92, uMorph) / -view.z;
    view.xyz *= 0.994; // sit just in front of the surface
    gl_Position = projectionMatrix * view;
  }
`
export const nodeFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.3, d);
    if (disc * vAlpha < 0.01) discard;
    gl_FragColor = vec4(vColor, disc * vAlpha);
  }
`

export const lineVertex = /* glsl */ `
  ${place}
  ${fire}
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 view = viewMatrix * vec4(placeNode(), 1.0);
    float a = ring(uFireA), b = ring(uFireB) * 0.8;
    float lobe = inLobe();
    vColor = mix(uBase, uLobeColor, lobe * 0.8);
    vColor = mix(vColor, uFireColor, clamp(a * 1.6, 0.0, 1.0));
    vColor = mix(vColor, uHot, clamp(b * 1.2, 0.0, 1.0));
    float rest = 0.17 + lobe * 0.16 - 0.08 * uLobeAmount * (1.0 - lobe);
    vAlpha = clamp(rest + (a + b) * 0.9, 0.0, 1.0);
    vAlpha *= (1.0 - smoothstep(0.0, 0.3, uMorph)) * smoothstep(0.45, 0.95, uReveal);
    view.xyz *= 0.996;
    gl_Position = projectionMatrix * view;
  }
`
export const lineFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    if (vAlpha < 0.004) discard;
    gl_FragColor = vec4(vColor, vAlpha);
  }
`

// The body of the brain: dark, wet, lit from behind in red.
export const shellVertex = /* glsl */ `
  attribute float aShade;
  attribute float aLobe;
  uniform float uLobe;
  varying float vShade;
  varying float vLobe;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vShade = aShade;
    vLobe = 1.0 - step(0.5, abs(aLobe - uLobe));
    vNormal = normalMatrix * normal;
    vView = -view.xyz;
    gl_Position = projectionMatrix * view;
  }
`
export const shellFragment = /* glsl */ `
  uniform float uOpacity;
  uniform float uLobeAmount;
  uniform vec3 uLobeColor;
  varying float vShade;
  varying float vLobe;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    float facing = max(dot(n, v), 0.0);
    float rim = pow(1.0 - facing, 2.6);
    float key = max(dot(n, normalize(vec3(-0.55, 0.75, 0.45))), 0.0);
    float gloss = pow(max(dot(reflect(-normalize(vec3(-0.4, 0.8, 0.6)), n), v), 0.0), 22.0);
    float fold = mix(0.18, 1.0, vShade);
    vec3 col = vec3(0.075, 0.022, 0.030);
    col += vec3(0.30, 0.050, 0.075) * key * fold;
    col += vec3(0.85, 0.13, 0.13) * rim * 0.55 * fold;
    col += vec3(1.0, 0.55, 0.45) * gloss * 0.16 * fold;
    float on = vLobe * uLobeAmount;
    col = mix(col, col * 0.6, uLobeAmount * (1.0 - vLobe));
    col += uLobeColor * on * fold * (0.10 + 0.12 * key);
    gl_FragColor = vec4(col, uOpacity);
  }
`

export const seaVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalMatrix * normal;
    vView = -view.xyz;
    gl_Position = projectionMatrix * view;
  }
`
export const seaFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(vNormal);
    float rim = pow(1.0 - max(dot(n, normalize(vView)), 0.0), 2.4);
    float lit = max(dot(n, normalize(vec3(-0.6, 0.7, 0.4))), 0.0);
    vec3 col = vec3(0.070, 0.022, 0.030) + vec3(0.13, 0.02, 0.035) * lit + vec3(0.9, 0.16, 0.15) * rim * 0.55;
    gl_FragColor = vec4(col, uOpacity);
  }
`

export const routeVertex = /* glsl */ `
  varying float vAlong;
  void main() {
    vAlong = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
export const routeFragment = /* glsl */ `
  uniform float uProgress;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying float vAlong;
  void main() {
    float flown = step(vAlong, uProgress);
    float ahead = (1.0 - flown) * step(0.5, fract(vAlong * 34.0)) * 0.35;
    float a = (flown + ahead) * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
  }
`
