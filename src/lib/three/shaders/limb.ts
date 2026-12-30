/**
 * Where a star ends, for the star and for whatever passes behind it.
 *
 * A star that turns fast is not round, and the edge of a hot one is ragged and soft.
 * So the outline is written once: a body that asked a plain sphere whether it is
 * hidden would stop short of the limb at the poles. Needs `GLSL_COMMON` and
 * `GLSL_VOLUME` before it.
 */
export const GLSL_LIMB = /* glsl */ `
  uniform vec2 uAxis;
  uniform float uOblate;
  uniform float uFray;
  uniform float uSpill;
  uniform float uSeed;

  /* Star radii on the frame, in which the limb is at one all the way round:
     squashed along the projected spin axis. */
  vec2 rounded(vec2 at) {
    return at + uAxis * dot(at, uAxis) * uOblate * 0.32;
  }

  /* How far the edge strays from there, in the direction d. */
  float frayed(vec2 d) {
    vec4 rag = volume(vec3(d * 0.42, uTime * 0.0035 + uSeed));
    vec4 fine = volume(vec3(d * 1.3, uTime * 0.006 + uSeed));
    return ((rag.r - 0.5) * 1.5 + (fine.r - 0.5) * 0.3) * uFray;
  }

  /* How much of a pixel the star covers, for a star this many pixels in radius. */
  float covered(float edge, float radius) {
    float feather = max(1.0 / radius, uFray * 0.7 + uSpill * 0.014);
    return 1.0 - smoothstep(1.0 - feather, 1.0 + feather * 0.6, edge);
  }
`;
