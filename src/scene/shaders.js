// Shared by the nodes and the lines between them.
const place = /* glsl */ `
  uniform float uReveal;
  uniform float uFade;
  attribute float aLobe;
  attribute float aRand;

  // The splash has already drawn the outline, so nodes wake up where they are.
  float awake() { return smoothstep(0.0, 0.3, uReveal * 1.5 - aRand * 0.8 - length(position) * 0.2); }
`

const lobe = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uHot;
  uniform vec3 uLobeColor;
  uniform float uLobe;
  uniform float uLobeAmount;
  float inLobe() { return uLobeAmount * (1.0 - step(0.5, abs(aLobe - uLobe))); }
`

export const nodeVertex = /* glsl */ `
  ${place}
  ${lobe}
  uniform float uSize;
  uniform float uTime;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    float lobe = inLobe();
    float twinkle = 0.75 + 0.25 * sin(uTime * (0.6 + aRand) + aRand * 60.0);
    float big = step(0.93, aRand);
    vColor = mix(uBase, uHot, big * 0.6);
    vColor = mix(vColor, uLobeColor, lobe * 0.85);
    vAlpha = (0.55 + big * 0.35) * twinkle * mix(1.0, 0.45, uLobeAmount * (1.0 - lobe));
    vAlpha *= awake() * (1.0 - uFade);
    gl_PointSize = uSize * (1.0 + big * 0.9 + lobe * 0.4) / -view.z;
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
  ${lobe}
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    float lobe = inLobe();
    vColor = mix(uBase, uLobeColor, lobe * 0.8);
    vAlpha = 0.17 + lobe * 0.16 - 0.08 * uLobeAmount * (1.0 - lobe);
    vAlpha *= awake() * (1.0 - uFade);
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

// A signal on its way along the mesh, and the lit path it leaves behind.
export const signalVertex = /* glsl */ `
  uniform float uLength;
  varying float vAlong;
  void main() {
    vAlong = uv.x * uLength;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    view.xyz *= 0.985; // clear of the folds next to it
    gl_Position = projectionMatrix * view;
  }
`
export const signalFragment = /* glsl */ `
  uniform float uLength;
  uniform float uHead;
  uniform float uClock;
  uniform float uOpacity;
  uniform float uStrength;
  uniform float uFlow;
  uniform vec3 uFrom;
  uniform vec3 uTo;
  uniform vec3 uHot;
  varying float vAlong;
  void main() {
    if (vAlong > uHead) discard;
    float front = exp((vAlong - uHead) * 7.0);
    // After the first run, small pulses keep showing which way it went.
    float beat = fract(vAlong / 1.1 - uClock * 0.55);
    float pulse = uFlow * smoothstep(0.8, 0.97, beat) * (1.0 - smoothstep(0.97, 1.0, beat)) * step(uLength, uHead);
    vec3 col = mix(uFrom, uTo, smoothstep(0.1, 0.9, vAlong / uLength));
    float hot = clamp(front + pulse * 0.8, 0.0, 1.0);
    gl_FragColor = vec4(mix(col, uHot, hot), (0.72 + 0.28 * hot) * uStrength * uOpacity);
  }
`
