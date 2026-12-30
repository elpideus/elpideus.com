/**
 * Shader pieces every layer shares.
 *
 * The two builds finish a pixel in different places. The desktop scene draws
 * linear light into a float buffer and develops the whole frame once at the
 * end. A phone draws straight to the screen, so there each layer develops its
 * own light on the way out. `develop()` is that one difference: with `DIRECT`
 * defined it applies the film curve and dithers, without it it does nothing,
 * and no shader has to know which build it is in.
 */

/** Film curve: the ACES fit by Stephen Hill, then display encoding. */
export const GLSL_FILM = /* glsl */ `
  vec3 film(vec3 light) {
    const mat3 toAces = mat3(
      0.59719, 0.07600, 0.02840,
      0.35458, 0.90834, 0.13383,
      0.04823, 0.01566, 0.83777
    );
    const mat3 fromAces = mat3(
       1.60475, -0.10208, -0.00327,
      -0.53108,  1.10813, -0.07276,
      -0.07367, -0.00605,  1.07602
    );
    vec3 v = toAces * light;
    vec3 a = v * (v + 0.0245786) - 0.000090537;
    vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
    return clamp(fromAces * (a / b), 0.0, 1.0);
  }

  vec3 encode(vec3 c) {
    return mix(1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308))));
  }
`;

export const GLSL_COMMON = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  uniform float uFocal;
  uniform float uExposure;
  uniform float uMap;

  float sq(float x) { return x * x; }
`;

/** Fragment stage only: it needs the pixel it is finishing. */
export const GLSL_DEVELOP = /* glsl */ `
  #ifdef DIRECT
    ${GLSL_FILM}
    /* Breaks up the 8 bit steps a phone would otherwise show in the dark. */
    float dither(vec2 p) {
      return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5;
    }
    uniform float uAge;
    vec3 develop(vec3 light) {
      light *= mix(vec3(1.0), vec3(1.045, 1.0, 0.925), uAge);
      return max(encode(film(light * uExposure)) + dither(gl_FragCoord.xy) / 255.0, 0.0);
    }
  #else
    vec3 develop(vec3 light) { return light; }
  #endif
`;

/**
 * Reading the baked noise volume. `volume.ts` says what each channel holds.
 *
 * It is never read along its own axes. The lattice of the noise, and of the
 * texels under it, is square, and a surface lined up with it shows cuts and
 * combs. So every read is turned by an angle that shares nothing with a right
 * angle, and a surface that reads twice turns again in between.
 */
export const GLSL_VOLUME = /* glsl */ `
  uniform sampler3D uVolume;

  const mat3 TURN = mat3(
    0.40586, 0.83437, -0.37296,
    -0.45821, 0.53886, 0.70688,
    0.79077, -0.11600, 0.60102
  );
  const mat3 TURN_AGAIN = mat3(
    0.10210, 0.65222, 0.75112,
    -0.93238, 0.32594, -0.15629,
    -0.34676, -0.68437, 0.64140
  );

  vec4 volume(vec3 p) { return texture(uVolume, TURN * p); }

  /* The span is how much of the volume one pixel covers. Said outright rather than
     left to derivatives, which are undefined inside a branch and wrong at a limb. */
  vec4 volumeOver(vec3 p, float span) {
    return textureLod(uVolume, TURN * p, log2(max(span * float(textureSize(uVolume, 0).x), 1.0)));
  }
`;
