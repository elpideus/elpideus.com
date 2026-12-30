/**
 * The Milky Way behind everything.
 *
 * One triangle over the whole frame. Each pixel works out which way it looks
 * through the sky's own lens and reads the map there. The map is stored with a
 * power curve so eight bits are spent in the shadows, where all of it lives,
 * and it is read with a cubic filter because it is always magnified: linear
 * filtering would show its pixels as diamonds in the dust lanes.
 */
import { GLSL_COMMON, GLSL_DEVELOP } from "./common";

export const SKY_VERTEX = /* glsl */ `
  uniform vec4 uSkyLens;
  uniform mat3 uSkyRotation;
  varying vec3 vRay;

  void main() {
    vRay = uSkyRotation * vec3((position.xy - uSkyLens.zw) * uSkyLens.xy, -1.0);
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

export const SKY_FRAGMENT = /* glsl */ `
  uniform sampler2D uSky;
  uniform vec2 uSkySize;
  uniform float uGain;
  uniform float uReady;

  varying vec3 vRay;

  ${GLSL_COMMON}
  ${GLSL_DEVELOP}

  const float TAU = 6.28318530718;

  /* Four linear reads that add up to a cubic B spline. */
  vec3 cubic(vec2 uv) {
    vec2 at = uv * uSkySize - 0.5;
    vec2 f = fract(at);
    at -= f;
    vec2 f2 = f * f;
    vec2 f3 = f2 * f;
    vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
    vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
    vec2 w3 = f3 / 6.0;
    vec2 w2 = 1.0 - w0 - w1 - w3;
    vec2 g0 = w0 + w1;
    vec2 g1 = w2 + w3;
    vec2 a = (at + w1 / g0 - 0.5) / uSkySize;
    vec2 b = (at + w3 / g1 + 1.5) / uSkySize;
    return (texture2D(uSky, a).rgb * g0.x + texture2D(uSky, vec2(b.x, a.y)).rgb * g1.x) * g0.y
      + (texture2D(uSky, vec2(a.x, b.y)).rgb * g0.x + texture2D(uSky, b).rgb * g1.x) * g1.y;
  }

  void main() {
    vec3 d = normalize(vRay);
    vec2 uv = vec2(atan(d.x, -d.z) / TAU + 0.5, acos(clamp(d.y, -1.0, 1.0)) / (TAU * 0.5));
    vec3 light = pow(cubic(uv), vec3(2.4)) * 0.55;

    /* Without the map the frame still has a floor: barely lifted from black. */
    vec3 empty = vec3(0.0042, 0.0040, 0.0038) * (1.0 + 0.6 * d.y);
    light = mix(empty, light * uGain, uReady);
    gl_FragColor = vec4(develop(light), 1.0);
  }
`;
