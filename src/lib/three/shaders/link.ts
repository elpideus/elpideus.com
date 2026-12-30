/**
 * The lines that make the stars a constellation.
 *
 * Hairlines of constant width on screen, whatever the distance. Next to a star
 * they are almost gone; they matter from far away, on the map, where they are
 * the drawing. Each one stops short of its stars so the light has room.
 */
import { GLSL_COMMON, GLSL_DEVELOP } from "./common";

export const LINK_VERTEX = /* glsl */ `
  uniform vec4 uSkyLens;
  uniform vec2 uBuffer;
  uniform float uPath;
  uniform float uPathLevel;
  uniform float uLines;

  attribute vec3 aFrom;
  attribute vec3 aTo;
  /* Radius of the star at each end, brightness on the map, and its number. */
  attribute vec4 aLook;
  attribute float aRest;

  varying vec3 vSpan;
  varying float vSide;
  varying float vLevel;

  ${GLSL_COMMON}

  const float NEAR = 0.05;

  void main() {
    vec3 a = (viewMatrix * vec4(aFrom, 1.0)).xyz;
    vec3 b = (viewMatrix * vec4(aTo, 1.0)).xyz;
    float level = mix(aRest, aLook.z, uMap) * uLines;
    level = max(level, uPathLevel * step(abs(aLook.w - uPath), 0.5));

    if ((a.z > -NEAR && b.z > -NEAR) || level < 0.002) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    float whole = distance(a, b);
    float start = 0.0;
    float end = 1.0;
    if (a.z > -NEAR) start = (-NEAR - a.z) / (b.z - a.z);
    if (b.z > -NEAR) end = (-NEAR - a.z) / (b.z - a.z);
    vec3 p = mix(a, b, start);
    vec3 q = mix(a, b, end);

    vec2 pa = p.xy / -p.z * uFocal;
    vec2 pb = q.xy / -q.z * uFocal;
    vec2 along = pb - pa;
    float size = length(along);
    along = size > 0.01 ? along / size : vec2(1.0, 0.0);

    float half_ = 1.6 * uPixel;
    vec2 at = mix(pa, pb, position.x) + vec2(-along.y, along.x) * position.y * half_;
    float depth = -mix(p.z, q.z, position.x);

    float t = mix(start, end, position.x);
    vSpan = vec3(t * whole / aLook.x, (1.0 - t) * whole / aLook.y, depth);
    vSide = position.y * half_ / uPixel;
    vLevel = level;
    vec2 ndc = at / uBuffer * 2.0 + uSkyLens.zw;
    gl_Position = vec4(ndc * depth, 0.0, depth);
  }
`;

export const LINK_FRAGMENT = /* glsl */ `
  varying vec3 vSpan;
  varying float vSide;
  varying float vLevel;

  ${GLSL_COMMON}
  ${GLSL_DEVELOP}

  void main() {
    float line = 1.0 - smoothstep(0.25, 1.05, abs(vSide));
    float ends = smoothstep(1.35, 2.6, vSpan.x) * smoothstep(1.35, 2.6, vSpan.y);
    float clear = smoothstep(0.4, 4.0, vSpan.z);
    vec3 light = vec3(0.93, 0.9, 0.86) * line * ends * clear * vLevel;
    gl_FragColor = vec4(develop(light), 1.0);
  }
`;
