/**
 * Gargantua, rendered inside the 404's scene.
 *
 * The hole is a full screen quad that raymarches null geodesics per pixel, driven
 * by the scene camera: the quad reads position, orientation and field of view from
 * whatever camera is rendering it, so moving the camera moves the lensing.
 *
 * The sky it bends is the one behind the rest of the site, the same photograph of
 * the Milky Way read along the bent ray. Nothing about the distortion is painted.
 */

import {
  GLSL3,
  Matrix3,
  Matrix4,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  type PerspectiveCamera,
  type WebGLRenderer,
} from "three";

import { damp } from "@/lib/three/math";
import { GLSL_FILM } from "@/lib/three/shaders/common";
import { SkyMap, SkyResolution } from "@/lib/three/skyMap";
import { lostSkyPose } from "@/lib/three/skyPoses";

/** Share of the way to full that is left after a second, when the photograph comes in. */
const SKY_LEFT = 0.02;
/** How bright the Milky Way is next to the disc. */
const SKY_GAIN = 0.62;

const VERTEX = /* glsl */ `
  void main() {
    // The geometry is a unit quad used only to cover the frame.
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;

  uniform vec2 uRes;
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform mat3 uCamBasis;
  uniform float uTanHalfFov;
  uniform float uAspect;
  /* 1 on capable hardware, lower where the tier says to spend less. */
  uniform float uQuality;

  /* Where in the frame the hole stands, in clip space. */
  uniform vec2 uCentre;

  uniform sampler2D uSky;
  uniform vec2 uSkySize;
  uniform mat3 uSkyTurn;
  /* 0 while there is no photograph, or none could be had. */
  uniform float uSkyReady;

  out vec4 fragColor;

  /* Horizon radius. Every other length in the scene is a multiple of it. */
  const float RS = 1.0;
  const float DISC_IN = 2.6;
  const float DISC_OUT = 11.5;
  /* Scale height of the gas at the inner edge; it tapers outward from here. */
  const float DISC_H = 0.19;
  const int STEPS = 300;

  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);

    float n000 = hash13(i);
    float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash13(i + vec3(1.0, 1.0, 1.0));

    return mix(
      mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
      mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
      u.z
    );
  }

  ${GLSL_FILM}

  float fbm3(vec3 p, int octaves) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 6; i++) {
      if (i >= octaves) break;
      value += amplitude * noise3(p);
      p *= 2.02;
      amplitude *= 0.5;
    }
    return value;
  }

  /*
   * Colour of the disc across its width: white hot at the inner edge, falling
   * through amber to a dusty ember at the rim. The ramp is deliberately weighted
   * to the warm end, because past the first third of the disc almost all of the
   * area is the cooler gas, and that is what gives the body its colour.
   */
  vec3 discColour(float t) {
    vec3 hot = vec3(1.0, 0.95, 0.84);
    vec3 amber = vec3(1.0, 0.64, 0.31);
    vec3 ember = vec3(0.92, 0.34, 0.13);
    vec3 dust = vec3(0.55, 0.17, 0.08);
    vec3 warm = mix(hot, amber, smoothstep(0.0, 0.34, t));
    warm = mix(warm, ember, smoothstep(0.3, 0.72, t));
    return mix(warm, dust, smoothstep(0.7, 1.0, t));
  }

  /*
   * Density of the gas at a point, and the radial coordinate that colours it.
   *
   * The disc is a slab rather than a surface: banked up where the gas piles
   * against the inner edge, and drawn down to a wisp by the rim, so it reads
   * as one body thinning out instead of a slab of even width. Vertically it
   * falls off with a soft shouldered exponential, so it has no edge to catch
   * the eye, and across the plane it is carved by warped noise into filaments
   * and holes. Sheared sampling does the rotation: the point is turned about
   * the axis by an angle that depends on radius before the noise is read,
   * which winds one field into trailing arms and leaves no seam where the
   * azimuth wraps.
   */
  /* Thick at the inside, tapering to a sliver at the rim. */
  float discHeight(float radial) {
    float k = 1.0 - 0.84 * radial;
    return DISC_H * k * k * sqrt(k) + 0.015;
  }

  float discDensity(vec3 p, out float radial) {
    float rr = length(p.xz);
    radial = clamp((rr - DISC_IN) / (DISC_OUT - DISC_IN), 0.0, 1.0);
    if (rr < DISC_IN * 0.82 || rr > DISC_OUT * 1.08) return 0.0;

    float h = discHeight(radial);
    float y = abs(p.y) / h;
    if (y > 3.2) return 0.0;
    float vert = exp(-y * sqrt(y));

    float taper = 1.0 - radial;
    float edges = smoothstep(0.0, 0.12, radial) * taper * sqrt(taper);
    float envelope = vert * edges;
    /*
     * The analytic envelope is read first and the noise only where it is worth
     * paying for. Most samples in a zoomed in frame land in the faint tails of
     * the slab, and this is what stops them costing seven octaves each.
     */
    if (envelope < 0.012) return 0.0;

    /*
     * Rotation, plus a standing twist that grows with radius. The twist is
     * what draws the clouds out into trailing arms: neighbouring radii read
     * the field at different angles, so an isotropic blob arrives sheared.
     */
    float spin = uTime * 1.35 * pow(DISC_IN / rr, 1.5) + 3.4 * log(rr);
    float c = cos(spin);
    float sn = sin(spin);
    vec3 q = vec3(p.x * c - p.z * sn, p.z * c + p.x * sn, p.y * 2.4 / h);

    int bodyOctaves = uQuality > 0.75 ? 4 : 3;
    int wispOctaves = uQuality > 0.75 ? 3 : 2;
    float body = fbm3(q * 1.15 + 11.0, bodyOctaves);
    float wisp = fbm3(q * 2.9 + vec3(0.0, 0.0, uTime * 0.06) + 3.0, wispOctaves);
    /* Puffs rather than a wash: the gaps between the clouds matter as much. */
    float clouds = smoothstep(0.30, 0.74, body * 0.8 + wisp * 0.32);
    float grain = mix(0.08, 1.0, clouds) * (0.6 + 0.7 * wisp);

    return envelope * grain;
  }

  /* Four linear reads that add up to a cubic B spline: the map is magnified. */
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
    return (texture(uSky, a).rgb * g0.x + texture(uSky, vec2(b.x, a.y)).rgb * g1.x) * g0.y
      + (texture(uSky, vec2(a.x, b.y)).rgb * g0.x + texture(uSky, b).rgb * g1.x) * g1.y;
  }

  /* The sky in one direction, as linear light. Encoded like the map in shaders/sky.ts. */
  vec3 sky(vec3 dir, float starMask) {
    const float TAU = 6.28318530718;
    vec3 d = uSkyTurn * dir;
    vec2 uv = vec2(atan(d.x, -d.z) / TAU + 0.5, acos(clamp(d.y, -1.0, 1.0)) / (TAU * 0.5));
    vec3 colour = pow(cubic(uv), vec3(2.4)) * 0.55 * float(${SKY_GAIN.toFixed(2)}) * uSkyReady;

    /*
     * Stars sit on a grid over the cube face the bent ray points at, so
     * lensing smears them into arcs that sweep around the hole. That is what
     * the light actually does, and it is the best evidence on screen that
     * these are geodesics rather than a screen space warp.
     *
     * A grid in spherical coordinates would stretch towards the poles, and one
     * in three dimensions is worse: a cubic cell cuts the sphere in a long
     * thin sliver and a star anywhere inside it smears along the whole of it.
     */
    vec3 a = abs(dir);
    vec2 face = a.x >= a.y && a.x >= a.z ? dir.yz / a.x : (a.y >= a.z ? dir.xz / a.y : dir.xy / a.z);
    float faceId = a.x >= a.y && a.x >= a.z ? 0.0 : (a.y >= a.z ? 2.0 : 4.0);

    for (int layer = 0; layer < 2; layer++) {
      float scale = 110.0 + float(layer) * 150.0;
      vec2 grid = face * scale;
      vec2 cell = floor(grid);
      float seed = hash13(vec3(cell, faceId + float(layer) * 17.0));

      if (seed > 0.979) {
        vec2 centre = cell + vec2(hash13(vec3(cell, 3.1)), hash13(vec3(cell, 7.7)));
        float d = length(grid - centre);
        float twinkle = 0.7 + 0.3 * sin(uTime * 1.7 + seed * 40.0);
        colour += mix(vec3(0.72, 0.78, 1.0), vec3(1.0, 0.94, 0.86), seed)
          * exp(-d * d * 42.0) * twinkle * starMask * (0.25 + 1.6 * fract(seed * 971.0));
      }
    }

    return colour;
  }

  void main() {
    vec2 ndc = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
    /* Everything is measured from the hole, wherever in the frame it stands. */
    vec2 from = ndc - uCentre;
    vec2 uv = vec2(from.x * uAspect, from.y) * uTanHalfFov;

    vec3 eye = uCamPos;
    vec3 dir = normalize(uCamBasis * vec3(uv, -1.0));

    vec3 pos = eye;
    /* Conserved angular momentum of the ray, which sets how hard it bends. */
    vec3 h = cross(pos, dir);
    float h2 = dot(h, h);

    vec3 accum = vec3(0.0);
    float transmittance = 1.0;
    bool captured = false;
    /* Closest approach of the ray, which is what the photon ring is made of. */
    float rmin = 1e9;

    /*
     * A per pixel offset on the first step. Fixed steps through a cloud lay
     * down visible shells; scattering where each ray starts turns those into
     * grain the eye reads as gas.
     */
    float jitter = hash13(vec3(gl_FragCoord.xy, 1.0));

    /*
     * Steps, and the share of them a single ray may spend inside the gas. The
     * budget is the reason a zoomed in shot costs about what a wide one does:
     * without it every pixel of a hole that fills the frame marches the slab
     * end to end at full detail.
     */
    int steps = int(float(STEPS) * (0.55 + 0.45 * uQuality));
    float volBudget = 30.0 + 22.0 * uQuality;
    float spent = 0.0;

    for (int i = 0; i < STEPS; i++) {
      if (i >= steps) break;

      float r = length(pos);
      rmin = min(rmin, r);
      /* Past the horizon nothing returns. What glows on this side of it still does. */
      if (r < RS * 1.02) { captured = true; break; }
      /* Out here the deflection is spent and there is no gas left to cross. */
      if (r > 60.0 && dot(pos, dir) > 0.0) break;
      if (transmittance < 0.01) break;

      float dt = clamp(r * 0.06, 0.02, 3.0);

      /*
       * Where the slab is, relative to this point. The bound follows the local
       * scale height rather than a fixed slice, so the thin outer disc is
       * cheap and only the banked inner edge asks for close steps.
       */
      float rr = length(pos.xz);
      float radial = clamp((rr - DISC_IN) / (DISC_OUT - DISC_IN), 0.0, 1.0);
      float reach = 3.4 * discHeight(radial);
      bool inside = rr > DISC_IN * 0.6 && rr < DISC_OUT * 1.12 && abs(pos.y) < reach;

      if (inside) {
        /* Once a ray has spent its share of samples the step relaxes. */
        float relax = 1.0 + max(0.0, spent - volBudget) * 0.4;
        dt = min(dt, max(0.045, discHeight(radial) * 0.6) * relax);
        spent += 1.0;
      } else {
        /* Empty above or below: jump to the face of the slab in one step. */
        float gap = abs(pos.y) - reach;
        float fall = abs(dir.y);
        if (gap > 0.0 && fall > 0.001) dt = clamp(gap / fall * 0.9, dt, 4.0);
      }

      /* However the step was chosen, the geodesic still has to be resolved. */
      dt = min(dt, max(0.1, r * 0.1));
      if (i == 0) dt *= 0.35 + jitter * 0.65;

      vec3 next = pos + dir * dt;

      /*
       * Emission and absorption over the step, sampled at its midpoint. The
       * disc used to be an infinitely thin plane read wherever the ray crossed
       * it, which was crisp but read as a solid ribbon; integrating through a
       * slab is what makes it look like something burning.
       */
      if (inside) {
        float t;
        vec3 mid = pos + dir * (dt * 0.5);
        float density = discDensity(mid, t);

        if (density > 0.0) {
          /* A gentle beam on the approaching side, not the full relativistic one. */
          float doppler = 1.0 + 0.55 * clamp(mid.x / DISC_OUT, -1.0, 1.0);
          accum += discColour(t) * density * doppler * dt * 7.4 * transmittance;
          transmittance *= exp(-density * dt * 3.1);
        }
      }

      /* Deflection of a null geodesic in a Schwarzschild field. */
      float r5 = r * r * r * r * r;
      dir += (-1.5 * h2 / r5) * pos * dt;
      pos = next;
    }

    /*
     * The arcs are the point, but right against the shadow and the rings they
     * pile up into a scratched mess, so the star field fades out there and the
     * disc gets that space to itself.
     */
    float impact = sqrt(h2) / (2.6 * RS);
    float starMask = smoothstep(1.7, 3.0, impact);

    vec3 colour = accum;

    /*
     * The photon ring: light that circled the hole at the unstable orbit at
     * 1.5 Rs before leaving. The march bends rays correctly but cannot spend
     * the hundreds of steps those near critical orbits need, so the ring is
     * added analytically from each ray's closest approach. It is the sharpest
     * feature in the frame and the thing that draws the edge of the shadow.
     */
    float grazing = (rmin - 1.5 * RS) / (0.5 * RS);
    float ring = exp(-grazing * grazing * 220.0);
    float halo = exp(-grazing * grazing * 12.0);
    colour += vec3(1.0, 0.84, 0.68) * ring * 1.5 * transmittance;
    colour += vec3(1.0, 0.62, 0.34) * halo * 0.14 * transmittance;

    colour = colour / (colour + vec3(0.9));
    colour = pow(colour, vec3(0.88));

    /* The sky is developed like everywhere else on the site and laid under the gas. */
    if (!captured) {
      vec3 behind = encode(film(sky(normalize(dir), starMask))) * transmittance;
      colour = 1.0 - (1.0 - clamp(colour, 0.0, 1.0)) * (1.0 - behind);
    }
    colour *= 1.0 - 0.3 * smoothstep(0.9, 1.7, length(ndc));

    /*
     * Dither, under one output level. Almost everything in this frame is a
     * long slow gradient, and eight bit output turns those into contour bands;
     * a little noise costs nothing and breaks them into grain.
     */
    colour += (hash13(vec3(gl_FragCoord.xy, 7.0)) - 0.5) * (1.3 / 255.0);

    fragColor = vec4(max(colour, 0.0), 1.0);
  }
`;

interface Shot {
  readonly camera: PerspectiveCamera;
  readonly width: number;
  readonly height: number;
  readonly ratio: number;
  readonly time: number;
  /** Seconds since the last frame. */
  readonly delta: number;
  /** Where the hole stands, as fractions of the frame from its top left. */
  readonly centre: { readonly x: number; readonly y: number };
}

export class BlackHole extends Mesh<PlaneGeometry, ShaderMaterial> {
  /** The photograph has been loaded, or it is certain that it will not be. */
  settled = false;

  private skyIn = false;
  private readonly map = new SkyMap();
  /** Counts loads, so that one that was given up cannot answer for the next. */
  private run = 0;
  private readonly resolution: SkyResolution;
  private readonly uniforms = {
    uRes: { value: new Vector2(1, 1) },
    uTime: { value: 0 },
    uCamPos: { value: new Vector3() },
    uCamBasis: { value: new Matrix3() },
    uTanHalfFov: { value: 0.5 },
    uAspect: { value: 1 },
    uQuality: { value: 1 },
    uCentre: { value: new Vector2() },
    uSky: { value: this.map.texture },
    uSkySize: { value: this.map.size },
    uSkyTurn: {
      value: new Matrix3().setFromMatrix4(
        new Matrix4().makeRotationFromQuaternion(lostSkyPose()),
      ),
    },
    uSkyReady: { value: 0 },
  };

  /** `quality` is 1 on capable hardware and lower where less may be spent. */
  constructor(quality: number) {
    super(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        glslVersion: GLSL3,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    this.material.uniforms = this.uniforms;
    this.uniforms.uQuality.value = quality;
    this.resolution = quality > 0.75 ? SkyResolution.Full : SkyResolution.Half;
    this.frustumCulled = false;
  }

  async load(renderer: WebGLRenderer): Promise<void> {
    this.run += 1;
    const { run } = this;
    const loaded = await this.map.load(renderer, this.resolution, () => {});
    if (run !== this.run) return;
    this.skyIn = loaded;
    this.settled = true;
  }

  frame({ camera, width, height, ratio, time, delta, centre }: Shot): void {
    const { uniforms } = this;
    uniforms.uSkyReady.value = this.skyIn ? damp(uniforms.uSkyReady.value, 1, SKY_LEFT, delta) : 0;
    uniforms.uTime.value = time;
    uniforms.uRes.value.set(width * ratio, height * ratio);
    uniforms.uCamPos.value.copy(camera.position);
    // Columns of the world matrix are the camera's right, up and back axes.
    uniforms.uCamBasis.value.setFromMatrix4(camera.matrixWorld);
    uniforms.uTanHalfFov.value = Math.tan((camera.fov * Math.PI) / 360);
    uniforms.uAspect.value = width / height;
    uniforms.uCentre.value.set(centre.x * 2 - 1, 1 - centre.y * 2);
  }

  /** Lets go of what is on the graphics card. It can be loaded again after this. */
  dispose(): void {
    this.run += 1;
    this.settled = false;
    this.skyIn = false;
    this.map.dispose();
    this.geometry.dispose();
    this.material.dispose();
  }
}
