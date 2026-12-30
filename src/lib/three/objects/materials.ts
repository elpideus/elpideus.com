/** Material settings the scene's layers share. */

import {
  AddEquation,
  AdditiveBlending,
  CustomBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OneMinusSrcColorFactor,
  ShaderMaterial,
  type IUniform,
} from "three";

import { sceneUniforms } from "../frame";

/** How a layer meets what is already in the frame. */
export enum Laying {
  /** Adds light. */
  Light = "light",
  /** Covers what is behind it by its alpha and adds its own light. */
  Cover = "cover",
}

export interface LayerShader {
  readonly vertexShader: string;
  readonly fragmentShader: string;
  readonly uniforms: Record<string, IUniform>;
  readonly laying: Laying;
  /** True when drawing straight to the screen, without the desktop pipeline. */
  readonly direct: boolean;
}

const ADD = { blending: AdditiveBlending } as const;

/**
 * Adding two developed layers counts the film curve twice and burns out. Screen
 * is what adding light looks like once it is on the display.
 */
const SCREEN = {
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcColorFactor,
} as const;

const COVER = {
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
} as const;

function meeting(laying: Laying, direct: boolean) {
  if (laying === Laying.Cover) return COVER;
  return direct ? SCREEN : ADD;
}

export function layerMaterial(layer: LayerShader): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: layer.vertexShader,
    fragmentShader: layer.fragmentShader,
    defines: layer.direct ? { DIRECT: "" } : {},
    uniforms: { ...sceneUniforms, ...layer.uniforms },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    ...meeting(layer.laying, layer.direct),
  });
}
