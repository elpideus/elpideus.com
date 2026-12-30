/**
 * A star, from a point of light to a world that fills the frame.
 *
 * One camera facing card per star. Inside the disc the card is treated as the
 * front of a sphere, and the surface is convection at two scales. A few plumes
 * (see plumes.ts) divide the sphere between them: each is hot where its gas wells
 * up and cooler where it meets its neighbours and sinks. Fine granules are born
 * in every heart, are carried outwards by that flow and are gone before they
 * reach the border, so the pattern lives without ever sliding as a whole. How
 * much of each scale shows is what separates a red supergiant from a blue star.
 *
 * Heat becomes light along a black body's curve, so brighter is also bluer, and
 * the limb is dimmer and cooler because there we see less deep into the star.
 * Outside the disc is the corona: threads of light that follow the radius, stream
 * outwards and breathe.
 *
 * Far away none of that is visible, so the same shader turns into what a lens
 * makes of a very bright point: a core, a soft halo, and a faint horizontal
 * glint. The two are blended by projected size, which is what lets a flight
 * grow one into the other without a cut.
 *
 * Light is linear. A hot star is exposed so its middle goes over one and reaches
 * the bloom; a cool one is exposed for its surface, and only its hearts do.
 */
import { MOST_PLUMES } from "../plumes";
import { GLSL_COMMON, GLSL_DEVELOP, GLSL_VOLUME } from "./common";
import { GLSL_LIMB } from "./limb";

export const STAR_VERTEX = /* glsl */ `
  uniform float uRadius;
  uniform float uReach;
  uniform float uPointPx;
  uniform float uHaloPx;

  varying vec2 vAt;
  varying float vRadius;
  varying float vExtent;

  ${GLSL_COMMON}

  void main() {
    vec3 centre = modelViewMatrix[3].xyz;
    if (centre.z > -uRadius * 1.02) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    float world = -centre.z / uFocal;
    float real = uRadius / world;
    vRadius = max(real, uPointPx * uPixel);
    vExtent = max(vRadius * uReach, uHaloPx * uPixel);
    vAt = position.xy * vExtent / vRadius;
    gl_Position = projectionMatrix * vec4(centre + vec3(position.xy * vExtent * world, 0.0), 1.0);
  }
`;

export const STAR_FRAGMENT = /* glsl */ `
  #define MOST_PLUMES ${MOST_PLUMES}
  /* Texels of the full volume, and on purpose not of the one in use: a phone keeps
     a smaller one and has no pixels to spare for a second reading. */
  #define CLOSE_TEXELS 128.0

  uniform vec3 uMid;
  uniform vec3 uHot;
  uniform vec3 uSlope;
  uniform vec3 uBend;
  uniform vec3 uCoronaColor;
  uniform mat3 uBody;
  uniform vec4 uPlumes[MOST_PLUMES];
  uniform float uWarmth[MOST_PLUMES];
  uniform int uPlumeCount;
  uniform float uSharpness;
  uniform float uSpan;
  uniform vec2 uWhole;
  uniform float uRelief;
  uniform float uDrift;
  uniform float uGranules;
  uniform float uGrain;
  uniform float uClouds;
  uniform float uHaze;
  uniform float uChurn;
  uniform float uPlage;
  uniform vec3 uLimb;
  uniform float uFloor;
  uniform float uEven;
  uniform float uCorona;
  uniform float uExtent;
  uniform float uTwist;
  uniform float uThreads;
  uniform float uGlint;
  uniform float uLevel;
  uniform float uHover;
  uniform vec4 uFlare;

  varying vec2 vAt;
  varying float vRadius;
  varying float vExtent;

  ${GLSL_COMMON}
  ${GLSL_DEVELOP}
  ${GLSL_VOLUME}
  ${GLSL_LIMB}

  /* What each channel of the volume is on average. */
  const vec4 MEAN = vec4(0.5, 0.333, 0.345, 0.386);

  /* Turned sines, each bending what the one before it left: a slow fluid's
     motion, smooth at any size because there is nothing in it to filter. */
  vec3 stir(vec3 p) {
    float size = uSpan;
    vec3 q = p;
    q += sin((TURN * q).yzx * 1.7 / size + vec3(0.0, 1.3, 2.9) + uTime * uChurn * 0.9) * TURN * size * 0.2;
    q += sin((TURN_AGAIN * q).zxy * 3.3 / size + vec3(4.1, 0.7, 5.3) - uTime * uChurn * 1.3) * TURN_AGAIN * size * 0.11;
    q += sin((TURN * q).zxy * 6.1 / size + vec3(2.2, 3.9, 0.4) + uTime * uChurn * 1.9) * TURN * size * 0.05;
    return normalize(q);
  }

  /* One generation of granules, carried away from where the gas comes up. */
  vec4 generation(vec3 n, vec3 away, float age, float born, float span, float size) {
    vec3 home = fract(vec3(0.377, 0.731, 0.193) * (born + uSeed)) * 7.0;
    return volumeOver(TURN_AGAIN * (n - away * age) * size + home, span * size);
  }

  /* Granules of one size: two generations, each gone before it reaches a border.
     A blend of two patterns is flatter than either, so its contrast is restored. */
  vec4 granules(vec3 n, vec3 away, float clock, float span, float size) {
    float first = fract(clock);
    float weight = 1.0 - abs(2.0 * first - 1.0);
    vec4 a = generation(n, away, first, floor(clock), span, size);
    vec4 b = generation(n, away, fract(clock + 0.5), floor(clock + 0.5) + 31.7, span, size);
    return (mix(b, a, weight) - MEAN) / sqrt(weight * weight + sq(1.0 - weight));
  }

  vec3 surface(vec3 n, float mu) {
    /* The surface is divided between the plumes, twice: softly for the light, so it
       has faded by the time it meets a border, and sharply for the flow. Every share is smooth, and
       from the shares follow the border (nobody has much), the distance to the
       heart one is nearest to, and the way the gas flows out of it. */
    vec3 bent = stir(n);
    float total = 0.0;
    float soft = 0.0;
    float squares = 0.0;
    float warmth = 0.0;
    vec3 middle = vec3(0.0);
    for (int i = 0; i < uPlumeCount; i++) {
      float mild = exp((dot(bent, uPlumes[i].xyz) + uPlumes[i].w) * 0.33333);
      float share = mild * mild * mild;
      soft += mild;
      squares += mild * mild;
      total += share;
      warmth += share * uWarmth[i];
      middle += share * uPlumes[i].xyz;
    }
    total = max(total, 1e-20);
    warmth /= total;
    middle /= total * uSharpness;
    float held = smoothstep(1.0, 3.2, -warmth);
    warmth = max(warmth, -0.9);
    float whole = squares / max(soft * soft, 1e-20);
    float far = max(1.0 - dot(bent, middle), 0.0) / (uSpan * uSpan);
    float heart = exp(-far * 1.7);
    vec3 away = (bent - middle) * uDrift;

    /* How much of the star one pixel sees: more towards the limb. */
    float span = 1.0 / (vRadius * pow(max(mu, 0.04), 0.6));

    float clock = uTime * uChurn * 2.0 + uSeed;
    vec4 cells = granules(n, away, clock, span, uGranules);

    vec4 broad = volumeOver(bent * uClouds + uSeed * 0.37, span * uClouds) - MEAN;

    /* Clouds in the grain suit a cool star. A hot one is all cells. */
    float grain = (cells.g * 0.42 + cells.b * 0.3) * (1.0 + 2.2 * broad.r) * (1.0 + 0.5 * uEven)
      + cells.r * 0.8 * (1.0 - 1.3 * uEven) + cells.a * 0.16;

    /* A star that fills the frame runs out of volume to show, and would go soft.
       From there on the same gas is read once more, much finer. */
    float close = smoothstep(1.5, 4.5, vRadius / (uGranules * CLOSE_TEXELS));
    if (close > 0.0) {
      vec4 fine = granules(n, away, clock * 1.7 + 0.37, span, uGranules * 4.3);
      grain += close * (fine.g * 0.34 + fine.b * 0.3 + fine.a * 0.22 + fine.r * 0.2) * (1.0 + 1.6 * cells.r);
    }

    /* The film flattens what is brightest, which is the middle, so that is where
       the grain is given most. */
    grain *= mix(1.0, mu * (0.55 + 0.45 * mu), uEven);
    float heat = uRelief * ((whole - uWhole.x) * uWhole.y * (1.0 + 0.4 * warmth) + (heart - 0.5) * 0.7 + warmth * 0.25)
      + uGrain * grain * (1.25 - 0.5 * heart)
      + uHaze * broad.r;

    /* Active regions: bright magnetic threads, best seen near the limb. */
    float region = smoothstep(0.02, 0.22, broad.r + held * 0.25);
    heat += uPlage * region * max(cells.a + 0.12, 0.0) * (1.6 - mu);

    /* A spot is a plume that was stopped: a cold heart, and a penumbra combed
       outwards by the same flow that carries granules everywhere else. */
    float ragged = far + cells.r * 0.09 + cells.b * 0.03;
    float umbra = 1.0 - smoothstep(0.03, 0.09, ragged);
    float penumbra = 1.0 - smoothstep(0.12, 0.3, ragged);
    heat = mix(heat, -0.55 + 0.9 * grain * uGrain + cells.a * 0.35, held * penumbra * 0.75);
    heat -= held * umbra;

    /* A fast rotator is hotter at its poles, where it is squeezed flat. */
    heat += uOblate * (sq(n.y) - 0.3) * 2.4;

    /* Two ribbons where the field reconnects, in a small glow of their own. */
    float near = 1.0 - dot(n, uFlare.xyz);
    float flare = uFlare.w * (exp(-near * 90.0) * 0.3 + exp(-near * 170.0) * smoothstep(-0.1, 0.35, cells.a));
    heat += flare * 1.6;

    /* A black body's own curve: colour and brightness go together, blue first. */
    heat /= 1.0 + 0.3 * abs(heat);
    vec3 light = uMid * exp(heat * (uSlope + heat * uBend));

    /* Towards the limb we see only the cooler layers above. */
    vec3 limb = pow(vec3(sqrt(uFloor + (1.0 - uFloor) * mu * mu)), uLimb);
    return light * limb + uHot * flare * 1.6;
  }

  /* Light above the surface, h radii up, in the direction d. */
  vec3 corona(vec2 d, float h) {
    float outward = uTime * 0.016 * (0.6 + uChurn * 6.0);
    float lean = h * uTwist;
    vec3 ring = vec3(d.x - d.y * lean, d.y + d.x * lean, 0.0);

    vec4 broad = volume(ring * 0.34 + vec3(uSeed, uSeed * 0.7, h * 0.16 - outward * 0.5));
    vec4 threads = volume(ring * uThreads + vec3(uSeed * 1.9, broad.r * 0.18, h * 0.2 - outward));

    float streamer = smoothstep(0.36, 0.78, broad.r);
    float reach = mix(5.6, 2.1, streamer) / uExtent;
    float body = exp(-h * reach) * (0.2 + 0.8 * streamer);
    float strands = 0.42 + 0.95 * sq(threads.a) + 0.4 * (threads.g - 0.2) * smoothstep(0.0, 0.25, h);
    /* Where the disc itself spills over, that light has taken the skin's place. */
    float skin = exp(-h * 22.0) * (0.34 + 0.4 * threads.a) / (1.0 + uSpill * 12.0);

    float breath = 1.0 + 0.07 * sin(uTime * 0.31 + uSeed * 9.0);
    return uCoronaColor * (body * max(strands, 0.0) * breath + skin) * uCorona;
  }

  void main() {
    float reach = vExtent / vRadius;
    float r = length(vAt);
    if (r > reach) discard;

    vec2 q = rounded(vAt);
    float s = length(q);

    float point = 1.0 - smoothstep(3.5 * uPixel, 10.0 * uPixel, vRadius);
    float edgeNoise = 0.0;
    vec2 d = q / max(s, 1e-4);
    if (uFray > 0.0 && s > 0.8 && s < 1.25 && point < 1.0) edgeNoise = frayed(d);
    float edge = s - edgeNoise;
    float disc = covered(edge, vRadius);

    vec3 light = vec3(0.0);
    if (disc > 0.0 && point < 1.0) {
      vec2 flat_ = q * min(1.0, 0.9995 / max(s, 1e-4));
      float mu = sqrt(max(1.0 - dot(flat_, flat_), 0.0));
      light = surface(uBody * vec3(flat_, mu), mu) * disc;
    }

    float window = sq(1.0 - sq(r / reach));

    /* A very bright disc is never sharp in a lens: its light runs over the edge
       both ways, far into the dark and a little over the limb. So there is a step
       there but no line, and the edge is as bright as what leaves it. */
    if (uSpill > 0.0 && point < 1.0) {
      float off = edge - 1.0;
      float near = off < 0.0 ? exp(off * 20.0) : 0.62 * exp(-off * 24.0) + 0.38 * exp(-off * 6.5);
      light += uMid * near * uSpill * window;
    }
    if (point < 1.0 && disc < 1.0) {
      float h = max(edge - 1.0, 0.0);
      vec3 above = h < 1.7 ? corona(d, h) * (1.0 - smoothstep(1.1, 1.7, h)) : vec3(0.0);
      float veil = 0.11 / (1.0 + 9.0 * h * h) + 0.03 / (1.0 + 1.4 * h * h);
      light += (above + uCoronaColor * veil * uCorona) * (1.0 - disc) * window;
    }

    /* The far end of the same star: a lens looking at a point. */
    float px = r * vRadius / uPixel;
    float core = exp(-sq(r) * 1.1) * 3.2 * (1.0 + uHover * 0.5);
    float halo = (0.5 / (1.0 + sq(px / 3.2)) + 0.05 / (1.0 + sq(px / 15.0))) * (1.0 + uHover * 1.2);
    vec3 spark = (mix(uMid, vec3(1.0), 0.55) * core + uCoronaColor * halo) * window;
    light = mix(light, spark, point);

    /* Anamorphic glint: one thin line, brightest where it leaves the star. */
    float line = exp(-abs(vAt.y) * vRadius / (uPixel * 1.1));
    float length_ = 1.0 - smoothstep(0.0, reach, abs(vAt.x));
    float outside = smoothstep(0.0, 0.5, r - 1.0 + point);
    light += uCoronaColor * line * length_ * length_ * outside * window * uGlint * (1.0 + uHover);

    light *= uLevel;
    #ifdef DIRECT
      vec3 seen = develop(light);
      /* On a display the halo is laid over the sky like a second exposure. */
      gl_FragColor = vec4(seen, max(disc * (1.0 - point), max(seen.r, max(seen.g, seen.b))));
    #else
      gl_FragColor = vec4(light, disc * (1.0 - point));
    #endif
  }
`;
