/**
 * A planet lit by its star.
 *
 * The same trick as the stars: a camera facing card shaded as the front of a
 * sphere. What sells it is the light, not the surface, so most of it is dark:
 * a hard sunlit side, a terminator that falls off over a few degrees, a thin
 * line of air along the lit limb, and a night side that hides the sky behind it.
 */
import { GLSL_COMMON, GLSL_DEVELOP, GLSL_VOLUME } from "./common";

export const PLANET_VERTEX = /* glsl */ `
  uniform float uRadius;
  varying vec2 vAt;
  varying float vRadius;
  ${GLSL_COMMON}

  void main() {
    vec3 centre = modelViewMatrix[3].xyz;
    if (centre.z > -uRadius * 1.05) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    float world = -centre.z / uFocal;
    vRadius = max(uRadius / world, uPixel);
    float extent = vRadius * 1.12 + 1.5;
    vAt = position.xy * extent / vRadius;
    gl_Position = projectionMatrix * vec4(centre + vec3(position.xy * extent * world, 0.0), 1.0);
  }
`;

export const PLANET_FRAGMENT = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uAccent;
  uniform vec3 uSun;
  uniform vec3 uToSun;
  uniform mat3 uBody;
  uniform float uBands;
  uniform float uRough;
  uniform float uAir;
  uniform float uSeed;
  uniform float uHover;

  varying vec2 vAt;
  varying float vRadius;

  ${GLSL_COMMON}
  ${GLSL_DEVELOP}
  ${GLSL_VOLUME}

  void main() {
    float s = length(vAt);
    float feather = 1.0 / vRadius;
    float disc = 1.0 - smoothstep(1.0 - feather, 1.0 + feather, s);
    float haze = exp(-max(s - 1.0, 0.0) * 34.0) * step(1.0, s);
    if (disc <= 0.0 && haze < 0.01) discard;

    vec2 q = vAt * min(1.0, 0.9995 / max(s, 1e-4));
    float mu = sqrt(max(1.0 - dot(q, q), 0.0));
    vec3 n = vec3(q, mu);
    vec3 b = uBody * n;

    vec4 broad = volume(b * 0.42 + uSeed);
    vec4 fine = volume(b * 1.7 + uSeed * 1.7);
    /* Clouds drawn out along the rotation, sheared by what lies under them. */
    float storm = volume(vec3(b.x, b.y * 5.0, b.z) * 0.34 + broad.r * 0.12 + uSeed).r;
    float bands = 0.5 + 0.5 * sin(b.y * 17.0 + (storm - 0.5) * 7.0);
    float rock = broad.a * 0.35 + (fine.r - 0.5) * 1.2 + 0.45 - (0.68 - fine.g) * 0.25;
    float mixing = clamp(mix(rock, bands, uBands), 0.0, 1.0);
    vec3 ground = mix(uBase, uAccent, mixing) * (0.75 + 0.35 * fine.r);

    /* Relief shows only where the light is low. */
    float relief = (fine.r - 0.5) * uRough;
    float sun = dot(n, uToSun) + relief * 0.5;
    float day = smoothstep(-0.06, 0.5, sun) * max(sun, 0.0) + smoothstep(-0.1, 0.12, sun) * 0.05;
    vec3 light = ground * uSun * day;

    float limb = pow(1.0 - mu, 3.0);
    light += uAccent * uSun * limb * smoothstep(-0.25, 0.5, dot(n, uToSun)) * uAir;
    light *= disc;
    light += uAccent * uSun * haze * (1.0 - disc) * smoothstep(-0.1, 0.7, dot(vec3(q, 0.0), uToSun)) * uAir * 0.6;
    light *= 1.0 + uHover * 0.5;

    #ifdef DIRECT
      gl_FragColor = vec4(develop(light), disc);
    #else
      gl_FragColor = vec4(light, disc);
    #endif
  }
`;
