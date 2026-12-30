/**
 * Baking the noise every surface is made of.
 *
 * Granulation, corona, dust and cloud bands all need several octaves of cellular
 * and gradient noise per pixel, which is by far the most expensive thing a star
 * shader can do. So it is done once: the GPU fills a small tiling volume while
 * the loader is up, and from then on each octave is one filtered texture read.
 *
 * Channels:
 * - r: soft clouds, three octaves of gradient noise
 * - g: large convection cells, bright inside and darker towards their borders
 * - b: small cells, the same thing at more than twice the frequency
 * - a: ridged turbulence, thin bright threads
 */
export const VOLUME_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const VOLUME_FRAGMENT = /* glsl */ `
  uniform float uSlice;
  varying vec2 vUv;

  vec3 hash3(ivec3 cell, int period) {
    /* Raised above zero first: a remainder of a negative number is undefined here,
       and gets it wrong, which cuts the volume open along every one of its edges. */
    cell = (cell + period * 4) % period;
    uvec3 v = uvec3(cell) * 1664525u + 1013904223u + uint(period) * 7919u;
    v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
    v ^= v >> 16u;
    v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
    return vec3(v & 0xffffffu) / 16777215.0;
  }

  float gradientNoise(vec3 p, int period) {
    ivec3 i = ivec3(floor(p));
    vec3 f = fract(p);
    vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float result = 0.0;
    for (int corner = 0; corner < 8; corner++) {
      ivec3 o = ivec3(corner & 1, (corner >> 1) & 1, (corner >> 2) & 1);
      vec3 g = normalize(hash3(i + o, period) * 2.0 - 1.0 + 1e-4);
      vec3 w = mix(1.0 - u, u, vec3(o));
      result += dot(g, f - vec3(o)) * w.x * w.y * w.z;
    }
    return result;
  }

  /* Distance between the nearest and the second nearest seed: zero on a border.
     The second can be two cells away. Looking only at the next ones leaves flat
     cuts through the noise, along its axes, wherever that happens. */
  float cells(vec3 p, int period) {
    ivec3 i = ivec3(floor(p));
    vec3 f = fract(p);
    float near = 8.0;
    float next = 8.0;
    for (int z = -2; z <= 2; z++)
    for (int y = -2; y <= 2; y++)
    for (int x = -2; x <= 2; x++) {
      ivec3 o = ivec3(x, y, z);
      vec3 seed = vec3(o) + hash3(i + o, period) - f;
      float d = dot(seed, seed);
      if (d < near) { next = near; near = d; }
      else if (d < next) { next = d; }
    }
    return sqrt(next) - sqrt(near);
  }

  void main() {
    vec3 p = vec3(vUv, uSlice);

    float clouds = gradientNoise(p * 4.0, 4)
      + 0.5 * gradientNoise(p * 8.0, 8)
      + 0.25 * gradientNoise(p * 16.0, 16);

    /* Granules are domes with soft valleys between them. Squared, because the
       distance to a border has a crease on the border, and a crease is a crack. */
    float large = cells(p * 6.0, 6);
    float small = cells(p * 14.0, 14);
    large = 1.0 - exp(-large * large * 11.0);
    small = 1.0 - exp(-small * small * 11.0);

    float ridge = 1.0 - abs(gradientNoise(p * 7.0, 7)) * 2.6;
    ridge += 0.55 * (1.0 - abs(gradientNoise(p * 15.0, 15)) * 2.6);
    ridge += 0.3 * (1.0 - abs(gradientNoise(p * 29.0, 29)) * 2.6);
    ridge = max(ridge / 1.85, 0.0);

    gl_FragColor = vec4(clouds * 0.75 + 0.5, large, small, ridge * ridge);
  }
`;
