/**
 * The stars nobody visits.
 *
 * Two kinds. `FAR` stars are part of the sky: they go through its wider lens,
 * so they stay in register with the Milky Way they are scattered along, and
 * they can never be reached. `FIELD` stars are really there: they fill a box
 * that travels with the camera and wraps around it, so there is always a next
 * one however far a flight goes.
 *
 * Every point is drawn as the light it would leave on film during one exposure.
 * At rest that is a soft dot. During a flight the same star has crossed part of
 * the frame while the shutter was open, so the card is stretched between where
 * it was and where it is: real streaks, longer for near stars, streaming out of
 * wherever the camera is heading, and bending when it turns.
 *
 * A star narrower than a couple of pixels cannot be drawn smaller, only
 * unstable: it would jump from pixel to pixel as the camera drifts and a sky of
 * them would sparkle. So the size has a floor and the light is thinned instead.
 */
import { GLSL_COMMON, GLSL_DEVELOP } from "./common";

const FLOOR_PX = 1.35;

export const FAR_VERTEX = /* glsl */ `
  uniform vec4 uSkyLens;
  uniform mat3 uSkyRotation;

  attribute float aFlux;
  attribute vec3 aColor;

  varying vec3 vLight;

  ${GLSL_COMMON}

  void main() {
    vec3 d = position * uSkyRotation;
    if (d.z > -0.05) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 1.0;
      return;
    }
    gl_Position = vec4(d.xy / -d.z / uSkyLens.xy + uSkyLens.zw, 0.0, 1.0);

    float radius = ${FLOOR_PX.toFixed(2)} * max(uPixel, 1.0) * (1.0 + 0.34 * max(log2(aFlux * 1.6), 0.0));
    gl_PointSize = radius * 2.6;
    vLight = aColor * aFlux * (1.0 + 0.5 * uMap);
  }
`;

export const FAR_FRAGMENT = /* glsl */ `
  varying vec3 vLight;
  ${GLSL_COMMON}
  ${GLSL_DEVELOP}

  void main() {
    float d2 = dot(gl_PointCoord - 0.5, gl_PointCoord - 0.5) * 4.0;
    if (d2 > 1.0) discard;
    gl_FragColor = vec4(develop(vLight * exp(-4.8 * d2) * (1.0 - d2)), 1.0);
  }
`;

export const FIELD_VERTEX = /* glsl */ `
  uniform vec4 uSkyLens;
  uniform vec2 uBuffer;
  uniform vec3 uMotion;
  uniform vec3 uSpin;
  uniform vec3 uOffset;
  uniform float uSpan;
  uniform float uGrain;
  uniform float uLevel;
  uniform float uSpeed;

  attribute vec4 aSeed;
  attribute vec3 aColor;

  varying vec3 vLight;
  varying vec2 vAt;
  varying float vHalf;
  varying float vRadius;

  ${GLSL_COMMON}

  const float NEAR = 0.35;

  vec2 toPixels(vec3 p) { return p.xy / -p.z * uFocal; }

  void main() {
    vec3 local = mod(aSeed.xyz * uSpan - uOffset + 0.5 * uSpan, uSpan) - 0.5 * uSpan;
    vec3 now = mat3(viewMatrix) * local;
    vec3 before = now + uMotion + cross(uSpin, now);

    float reach = length(local) / uSpan;
    float fade = smoothstep(0.5, 0.3, reach) * smoothstep(0.0, 0.02, reach);

    if ((now.z > -NEAR && before.z > -NEAR) || fade <= 0.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    /* Whichever end is behind the lens is pulled back to it along the streak. */
    if (now.z > -NEAR) now = mix(before, now, (-NEAR - before.z) / (now.z - before.z));
    if (before.z > -NEAR) before = mix(now, before, (-NEAR - now.z) / (before.z - now.z));

    vec2 a = toPixels(now);
    vec2 b = toPixels(before);
    vec2 along = b - a;
    float span = min(length(along), uBuffer.y * 1.4);
    along = span > 0.01 ? normalize(along) : vec2(1.0, 0.0);
    b = a + along * span;

    float size = uGrain * uFocal / -now.z;
    float floorPx = ${FLOOR_PX.toFixed(2)} * max(uPixel, 1.0);
    float radius = clamp(size, floorPx, floorPx * 3.4);

    vHalf = span * 0.5;
    vRadius = radius;
    vAt = position.xy * vec2(vHalf + radius * 1.3, radius * 1.3);
    vec2 at = (a + b) * 0.5 + along * vAt.x + vec2(-along.y, along.x) * vAt.y;

    /* A streak spreads the same light over more film, but the eye wants it anyway. */
    float spread = radius / (radius + span * 0.035);
    float thin = min(sq(size / floorPx), 1.0);
    vLight = aColor * aSeed.w * uLevel * fade * spread * mix(1.0, thin, 0.65);
    vLight *= 1.0 + 5.0 * uSpeed * uSpeed;
    gl_Position = vec4(at / uBuffer * 2.0 + uSkyLens.zw, 0.0, 1.0);
  }
`;

export const FIELD_FRAGMENT = /* glsl */ `
  varying vec3 vLight;
  varying vec2 vAt;
  varying float vHalf;
  varying float vRadius;

  ${GLSL_COMMON}
  ${GLSL_DEVELOP}

  void main() {
    vec2 q = vec2(max(abs(vAt.x) - vHalf, 0.0), vAt.y) / (vRadius * 1.3);
    float d2 = dot(q, q);
    if (d2 > 1.0) discard;
    /* The leading end is brighter, the way a decelerating light is on film. */
    float tail = mix(1.0, 0.35, smoothstep(-vHalf, vHalf, vAt.x) * step(vRadius, vHalf));
    gl_FragColor = vec4(develop(vLight * tail * exp(-4.8 * d2) * (1.0 - d2)), 1.0);
  }
`;
