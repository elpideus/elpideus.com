/**
 * Developing the frame.
 *
 * The scene arrives as linear light with no upper limit. Bloom is what leaves
 * the brightest of it: the frame is halved again and again and added back up,
 * which costs almost nothing and gives one glow from a pixel wide to half the
 * screen. Then everything a camera and a print do happens in a single pass:
 * a trace of colour fringing at speed, exposure, vignette, film curve, grain.
 *
 * Grain is not decoration here. The sky is one long gradient near black, which
 * eight bits cannot hold without visible steps, and noise is what hides them.
 */
import { GLSL_FILM } from "./common";

export const POST_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/* uArea is the part of the source that holds the picture: buffers never shrink. */
export const DOWN_FRAGMENT = /* glsl */ `
  uniform sampler2D uSource;
  uniform vec2 uArea;
  uniform vec2 uTexel;
  uniform float uThreshold;
  varying vec2 vUv;

  vec3 tap(vec2 offset) {
    vec2 uv = clamp(vUv * uArea + offset * uTexel, uTexel, uArea - uTexel);
    vec3 c = min(texture2D(uSource, uv).rgb, vec3(24.0));
    if (uThreshold > 0.0) {
      float peak = max(c.r, max(c.g, c.b));
      float knee = clamp(peak - uThreshold * 0.5, 0.0, uThreshold);
      c *= max(peak - uThreshold, knee * knee / (2.0 * uThreshold)) / max(peak, 1e-4);
      /* Weighing by brightness keeps a single hot pixel from flickering. */
      c /= 1.0 + max(c.r, max(c.g, c.b)) * 0.25;
    }
    return c;
  }

  void main() {
    vec3 sum = tap(vec2(0.0)) * 4.0;
    sum += tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
    gl_FragColor = vec4(sum / 8.0, 1.0);
  }
`;

export const UP_FRAGMENT = /* glsl */ `
  uniform sampler2D uSource;
  uniform vec2 uArea;
  uniform vec2 uTexel;
  uniform float uWeight;
  varying vec2 vUv;

  vec3 tap(vec2 offset) {
    return texture2D(uSource, clamp(vUv * uArea + offset * uTexel, uTexel * 0.5, uArea - uTexel * 0.5)).rgb;
  }

  void main() {
    vec3 sum = tap(vec2(-1.0, 0.0)) + tap(vec2(1.0, 0.0)) + tap(vec2(0.0, 1.0)) + tap(vec2(0.0, -1.0));
    sum += 2.0 * (tap(vec2(-0.5, 0.5)) + tap(vec2(0.5, 0.5)) + tap(vec2(0.5, -0.5)) + tap(vec2(-0.5, -0.5)));
    gl_FragColor = vec4(sum / 12.0 * uWeight, 1.0);
  }
`;

export const DEVELOP_FRAGMENT = /* glsl */ `
  uniform sampler2D uSource;
  uniform sampler2D uGlow;
  uniform vec2 uArea;
  uniform vec2 uGlowArea;
  uniform vec2 uAxis;
  uniform float uGlowLevel;
  uniform float uExposure;
  uniform float uSpeed;
  uniform float uAge;
  uniform float uFrame;
  uniform float uAspect;
  uniform float uGrainSize;

  varying vec2 vUv;

  ${GLSL_FILM}

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  void main() {
    vec2 uv = vUv * uArea;
    vec3 light = texture2D(uSource, uv).rgb;

    /* A fast lens fringes towards its corners, away from where it is pointed. */
    if (uSpeed > 0.02) {
      vec2 away = (vUv - uAxis) * uSpeed * 0.0045;
      light.r = texture2D(uSource, clamp((vUv + away) * uArea, vec2(0.0), uArea)).r;
      light.b = texture2D(uSource, clamp((vUv - away) * uArea, vec2(0.0), uArea)).b;
    }
    vec3 glow = texture2D(uGlow, vUv * uGlowArea).rgb;

    /* Older light: a little more of it scattered on the way, a little warmer. */
    light += glow * uGlowLevel * (1.0 + 0.55 * uAge);
    light *= mix(vec3(1.0), vec3(1.045, 1.0, 0.925), uAge);

    vec2 centred = (vUv - 0.5) * vec2(min(uAspect, 1.9) / 1.6, 1.0);
    float fall = 1.0 - 0.44 * smoothstep(0.32, 1.02, length(centred) * 1.28);
    light *= uExposure * fall;

    vec3 colour = encode(film(light));

    float value = dot(colour, vec3(0.299, 0.587, 0.114));
    vec2 cell = floor(gl_FragCoord.xy / uGrainSize) + fract(uFrame * vec2(0.7548, 0.5698)) * 977.0;
    float noise = hash(cell) + hash(cell + 41.7) - 1.0;
    float amount = mix(0.013, 0.03, smoothstep(0.0, 0.28, value)) * (1.0 - 0.72 * smoothstep(0.35, 0.95, value));
    colour += noise * amount * (0.4 + 0.6 * smoothstep(0.0, 0.05, uExposure)) * (1.0 + 0.25 * uAge);

    gl_FragColor = vec4(colour, 1.0);
  }
`;
