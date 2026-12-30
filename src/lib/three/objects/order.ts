/**
 * Back to front, spelled out.
 *
 * Nothing in the scene writes depth: every body is a camera facing card with
 * its own analytic edge, which gives perfect silhouettes without multisampling.
 * The price is that order is a decision, and this is it. Things that share a
 * step are sorted by distance, so a companion passes behind its star and then
 * in front of it.
 */
export enum DrawOrder {
  Sky = 0,
  FarStars = 1,
  Field = 2,
  Links = 3,
  Bodies = 4,
  Dust = 6,
}
