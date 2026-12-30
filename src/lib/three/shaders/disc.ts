/**
 * Vega's debris disc: rubble and dust in a plane, lit from the middle.
 *
 * A flat ring in the world, so it narrows and turns with the view. The star stands
 * in the hole and the far half of the ring has to pass behind it, which is worked
 * out per pixel, since nothing here has a depth buffer: the star is a card, so what
 * is behind that card is hidden by exactly as much of it as the star draws there.
 * Dust throws light forward, so the half between us and the star is the brighter one.
 */
import { GLSL_COMMON, GLSL_DEVELOP, GLSL_VOLUME } from "./common";
import { GLSL_LIMB } from "./limb";

export const DISC_VERTEX = /* glsl */ `
  uniform float uOuter;
  varying vec3 vLocal;
  varying vec3 vSeen;
  varying vec3 vStar;
  void main() {
    vLocal = vec3(position.x, 0.0, position.y) * uOuter;
    vStar = modelViewMatrix[3].xyz;
    vec4 seen = modelViewMatrix * vec4(vLocal, 1.0);
    vSeen = seen.xyz;
    gl_Position = projectionMatrix * seen;
  }
`;

export const DISC_FRAGMENT = /* glsl */ `
  uniform vec3 uEye;
  uniform vec3 uCool;
  uniform vec3 uWarm;
  uniform float uInner;
  uniform float uOuter;
  uniform float uStar;
  uniform float uLevel;
  uniform float uHover;

  varying vec3 vLocal;
  varying vec3 vSeen;
  varying vec3 vStar;

  ${GLSL_COMMON}
  ${GLSL_DEVELOP}
  ${GLSL_VOLUME}
  ${GLSL_LIMB}

  /* How much of what is here the star leaves to be seen. */
  float open() {
    if (vSeen.z > vStar.z || vStar.z > -uStar * 1.02) return 1.0;
    vec2 q = rounded((vSeen.xy * vStar.z / vSeen.z - vStar.xy) / uStar);
    float s = length(q);
    if (s > 1.25) return 1.0;
    float stray = uFray > 0.0 && s > 0.8 ? frayed(q / s) : 0.0;
    return 1.0 - covered(s - stray, uStar * uFocal / -vStar.z);
  }

  void main() {
    float r = length(vLocal.xz);
    float t = (r - uInner) / (uOuter - uInner);
    if (t <= 0.0 || t >= 1.0) discard;

    /* Inner orbits run faster, so the pattern is wound up and re-seeded slowly. */
    float angle = atan(vLocal.z, vLocal.x) + uTime * 0.012 / pow(max(t + 0.35, 0.1), 1.5);
    vec3 at = vec3(cos(angle), sin(angle), 0.0);
    vec4 lanes = volume(vec3(r * 1.35 / uStar, at.x * 0.045, at.y * 0.045));
    vec4 fine = volume(vec3(r * 3.6 / uStar, at.x * 0.19, at.y * 0.19 + 0.4));
    vec4 grit = volume(vec3(at.xy * r * 1.6 / uStar, 0.3));

    float body = smoothstep(0.0, 0.1, t) * pow(1.0 - t, 1.5);
    float gap = 1.0 - 0.8 * exp(-pow((t - 0.36) * 13.0, 2.0));
    float dust = body * gap * (0.25 + 1.1 * smoothstep(0.3, 0.78, lanes.r) + 0.5 * (fine.r - 0.5));
    dust *= 0.72 + 0.5 * grit.a;

    float forward = 0.55 + 0.9 * pow(0.5 + 0.5 * dot(normalize(vLocal - uEye), normalize(vLocal)) * -1.0, 3.0);
    vec3 light = mix(uWarm, uCool, smoothstep(0.0, 0.7, t)) * max(dust, 0.0);
    light *= forward * open() * uLevel * (1.0 + uHover * 0.6) * sq(uInner / r) * 1.6;

    gl_FragColor = vec4(develop(light), 1.0);
  }
`;
