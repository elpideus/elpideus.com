/**
 * Flies the handheld camera.
 *
 * On a phone the journey is scrubbed, not stepped: scrolling the column runs the
 * flights the desktop plays by the clock, forwards and backwards, at whatever
 * speed the thumb likes. Every leg is the same path the desktop would take,
 * planned once for the size of the screen, and the scroll position picks a point
 * along it. For the first part of a section the camera holds still, because that
 * is where the reading is.
 *
 * Projects and the map are not on the column, so those are real flights, and
 * coming back from one is a flight to wherever the column has been left. The
 * ending and a visitor's own star take the camera away from it altogether.
 */

import { Quaternion, Vector3, type PerspectiveCamera } from "three";

import { JOURNEY, getStar, satellitesOf } from "@/lib/graph/nodes";
import type { YourStar } from "@/lib/content/yourStars";
import { StarDepth, StarId } from "@/lib/graph/types";
import { finale, FinalePhase, useFinale } from "@/lib/state/finale";
import { flight } from "@/lib/state/flight";
import { useGuestStar } from "@/lib/state/guestStar";
import { TravelPhase, useJourney } from "@/lib/state/journey";
import { mapView, useMap } from "@/lib/state/map";
import { telemetry } from "@/lib/state/mobile";

import { CameraBody } from "./cameraBody";
import { Ending } from "./ending";
import { FlightPath, travelEase } from "./flightPath";
import { sceneFrame, sceneUniforms } from "./frame";
import { GUEST_POSITION, guestApproach, guestSky, guestStation } from "./guest";
import { clamp, damp, lerp, smootherstep } from "./math";
import { Pilot } from "./pilot";
import { Shutter } from "./shutter";
import { mapSkyPose, skyPose } from "./skyPoses";
import { SkyTurn } from "./skyTurn";
import { createMapView, createStation, mapViewOf, stationOf, type Framing, type Station } from "./stations";
import { closestPlace, placeOf } from "./world";

/** Vertical field of view, upright and on its side. */
const FOV_PORTRAIT = 50;
const FOV_LANDSCAPE = 38;
const MAP_SKY_ZOOM = 1.12;

const FRAMING: Framing = {
  primary: 0.31,
  satellite: 0.24,
  overrides: {
    [StarId.Betelgeuse]: 0.27,
    [StarId.Antares]: 0.36,
    [StarId.Rigel]: 0.33,
    [StarId.Proxima]: 0.22,
  },
};

interface Shot {
  /** How far the star stands from the clear space's middle, in working sizes. */
  readonly x: number;
  readonly y: number;
  readonly share: number;
}

/**
 * The journey as a list of shots on an upright screen, so that no two scenes in a
 * row are framed alike. Sirius and Canopus are missing on purpose: the opening's
 * eclipse sits on the first, and the ending lets go of the last. So is Betelgeuse,
 * whose shot is worked out from the room its projects need. On its side a phone has
 * the words beside the star, and there it stays where it is.
 */
const SHOTS: Partial<Record<StarId, Shot>> = {
  // Small enough for most of its ring.
  [StarId.Vega]: { x: 0.1, y: 0, share: 0.27 },
  // High and near, running out of the frame.
  [StarId.Polaris]: { x: 0.26, y: -0.1, share: 0.42 },
  // Far away and brilliant.
  [StarId.Rigel]: { x: -0.14, y: -0.08, share: 0.19 },
  // Too large for the frame.
  [StarId.Antares]: { x: 0.36, y: -0.11, share: 0.46 },
  [StarId.Aldebaran]: { x: 0.14, y: -0.02, share: 0.33 },
  // The nearest and the smallest.
  [StarId.Proxima]: { x: 0.2, y: -0.04, share: 0.19 },
};

const CENTRED: Shot = { x: 0, y: 0, share: FRAMING.primary };

/**
 * How much of the clear space around the focus point one working size may take,
 * and how far the projects reach out from Betelgeuse, in its radii. The ring is
 * wider to one side; a finger's width is kept free beyond it.
 */
const ROOM = 2.4;
const RING_UP = 1.63;
const RING_SIDE = 1.745;
const RING_MARGIN = 24;
/** How far the ring may be lifted off the title, in working sizes, where there is sky above it. */
const RING_LIFT = 0.14;
const RING_SHARE = 0.23;

/** Share of a section's scroll that flies to the next one: the rest holds still. */
const LEAVE_AT = 0.36;
const ARRIVE_AT = 0.985;
/** Legs per second at which a scrubbed flight counts as full warp. */
const WARP_PACE = 0.75;
/** Below this the camera counts as standing. */
const MOVING = 0.03;

const SATELLITE_MS = 1900;
const MAP_MS = 2200;
const GUEST_DARK_MS = 520;
const GUEST_LIGHT_MS = 1500;
const GUEST_APPROACH_MS = 5600;
const RETURN_LIGHT_MS = 1600;
/** Seconds into the ending by which the camera lets go, however late it got there. */
const LATEST_RELEASE = 3.5;
/** Below this the picture is as good as black, and a cut does not show. */
const BLACK = 0.02;
const OPENING_SECONDS = 5;
const OPENING_EXPOSE_MS = 1700;
const OPENING_SKY_ZOOM = 0.76;
/** The ending's widest frame: how low the constellation lies, and how wide the sky. */
const WIDE_Y = 0.6;
const ENDING_SKY_ZOOM = 1.32;
/** Where the Milky Way lies from a visitor's star: above it, away from the words. */
const GUEST_BAND = Math.PI * 0.6;

/**
 * The framings keep the band of the Milky Way out of the half that has the words, which on
 * an upright screen is the lower one. In flight nothing is written there, and the frame
 * would be mostly black. So the camera looks up on the way, by this many radians, which
 * brings the band down into the middle, and lets a little more light in.
 */
const LOOKS_UP = 0.5;
const FLIGHT_LIGHT = 0.5;
/** Shares of a flight: it is looking up by the second, and on the star again by the last. */
const LOOKS_FROM = 0.02;
const LOOKS_BY = 0.34;
const LOOKS_UNTIL = 0.5;
const LOOKS_BACK = 0.92;

/** What is left of the sky's light with the lens stopped down for words. The stars lose more. */
const SKY_STOPPED = 0.5;
/** The share of a flight after which its star is stopped down again for words that wait there. */
const STOPS_FROM = 0.8;

/** Tilt in radians that counts as a full lean. */
const FULL_TILT = 0.085;
const TILT_REACH = 1.35;
const DRIFT = 0.045;

const FORWARD = new Vector3(0, 0, -1);
const UP = new Vector3(0, 1, 0);
const RIGHT = new Vector3(1, 0, 0);
const BACK = new Vector3(0, 0, 1);
const arm = new Vector3();
const swing = new Quaternion();
const turn = new Quaternion();
const sky = new Quaternion();
const nextSky = new Quaternion();

enum Subject {
  /** On the column, wherever it is scrolled to. */
  Journey = "journey",
  Project = "project",
  Map = "map",
  Finale = "finale",
  Guest = "guest",
}

interface Frame {
  axisX: number;
  axisY: number;
  skyZoom: number;
  map: number;
}

const createFrame = (): Frame => ({ axisX: 0.5, axisY: 0.5, skyZoom: 1, map: 0 });

function lens(width: number, height: number): number {
  return width < height ? FOV_PORTRAIT : FOV_LANDSCAPE;
}

export class HandheldRig {
  readonly body = new CameraBody();
  private readonly pilot = new Pilot();
  private readonly skyTurn = new SkyTurn();
  private readonly map = createMapView();
  private readonly stations: readonly Station[] = JOURNEY.map(() => createStation());
  private readonly legs: readonly FlightPath[] = JOURNEY.slice(1).map(() => new FlightPath());
  private readonly project = createStation();
  private readonly shutter = new Shutter();
  private readonly ending = new Ending();
  private readonly guestSky = new Quaternion();

  private subject: Subject | null = null;
  private focus: StarId = JOURNEY[0];
  private from: StarId = JOURNEY[0];
  private guestIs: YourStar | null = null;
  private endingRun = -1;
  private width = 0;
  private height = 0;
  private focusX = 0;
  private focusY = 0;
  /** Working size of the frame: what a star's share of it is a share of. */
  private unit = 1;
  private shares = FRAMING;
  private ringShot = CENTRED;
  /** Where along the column the camera is, eased towards the scroll position. */
  private along = 0;
  private pace = 0;
  private backwards = false;
  private openedAt: number | null = null;
  private readonly shown = createFrame();
  private readonly left = createFrame();
  private readonly target = createFrame();
  /** How far the lens is stopped down right now, 0 to 1. */
  stopped = 0;
  /** False while the constellation is only in view because the ending showed it. */
  private mapped = false;

  open(now: number): void {
    this.openedAt = now;
    this.shutter.open(now, OPENING_EXPOSE_MS);
    // Someone who came straight to a star has not seen the way to it yet.
    if (this.subject === Subject.Guest) this.subject = null;
  }

  update(camera: PerspectiveCamera, width: number, height: number, now: number): void {
    const { delta } = sceneFrame;
    const { pilot, shutter } = this;
    const { focusX, focusY } = telemetry;
    const moved = focusX !== this.focusX || focusY !== this.focusY;
    if (moved || width !== this.width || height !== this.height) this.layOut(width, height);

    this.scroll(delta);
    shutter.update(now);
    const { focus } = useJourney.getState();
    if (this.subject === null) this.cutTo(this.wanted(focus), focus, now);
    else if (!shutter.closing) this.follow(focus, now);

    const inFinale = this.subject === Subject.Finale;
    if (inFinale) this.ending.frame(finale.elapsed, pilot.position, pilot.rotation);
    else if (pilot.flying) pilot.fly(now);
    if (!pilot.flying && !inFinale) {
      if (useJourney.getState().phase === TravelPhase.Traveling && this.pace < MOVING) {
        useJourney.getState().markSettled();
      }
      this.stand();
    }
    pilot.settle(delta);

    this.compose();
    if (inFinale) this.skyTurn.cut(this.ending.sky);
    else {
      this.framing(sky);
      if (!pilot.flying) sky.multiply(this.swing());
      this.skyTurn.follow(
        pilot.rotation,
        sky,
        pilot.flying ? smootherstep(0.04, 0.9, pilot.progress) : 1,
        delta,
      );
    }

    this.body.hold(
      camera,
      {
        position: pilot.position,
        rotation: pilot.rotation,
        velocity: pilot.velocity,
        spin: pilot.spin,
        sky: this.skyTurn.rotation,
        fov: lens(width, height),
        axisX: this.shown.axisX,
        axisY: this.shown.axisY,
        speed: this.speed(),
        reach: this.reach(),
        glanceX: (telemetry.tiltY / FULL_TILT) * TILT_REACH,
        glanceY: (telemetry.tiltX / FULL_TILT) * TILT_REACH,
        skyZoom: this.shown.skyZoom * this.openingZoom(now),
      },
      width,
      height,
      delta,
    );
    const toStop = this.toStop();
    this.stopped = damp(this.stopped, toStop, 0.0003, delta);
    if (Math.abs(this.stopped - toStop) < 0.002) this.stopped = toStop;
    const light = shutter.light(now) * (inFinale ? this.ending.light : 1);
    sceneUniforms.uExposure.value = light * lerp(1, SKY_STOPPED, this.stopped);
    finale.light = inFinale ? Math.min(light, 1) : 1;
    this.signal();
  }

  /**
   * How far the lens should be stopped down. Upright, what is read passes over the star.
   * On its side the words stand beside it, and it can burn as it likes.
   */
  private toStop(): number {
    const { pilot, subject } = this;
    if (this.width >= this.height) return 0;
    if (subject !== Subject.Journey && subject !== Subject.Project) return 0;
    return pilot.flying && pilot.progress < STOPS_FROM ? 0 : telemetry.stopped;
  }

  /** What the stores ask for, in order of who outranks whom. */
  private wanted(focus: StarId): Subject {
    if (useGuestStar.getState().star) return Subject.Guest;
    if (useMap.getState().open) return Subject.Map;
    const ending = useFinale.getState().phase !== FinalePhase.Idle;
    if (ending && (this.subject !== Subject.Journey || this.atTheEnd())) return Subject.Finale;
    return getStar(focus).depth === StarDepth.Satellite ? Subject.Project : Subject.Journey;
  }

  /** True once the column has come to rest on the last star. */
  private atTheEnd(): boolean {
    return !this.pilot.flying && this.along > JOURNEY.length - 1 - 0.002;
  }

  private follow(focus: StarId, now: number): void {
    const { shutter } = this;
    const wanted = this.wanted(focus);
    const again = () => {
      const { focus: latest } = useJourney.getState();
      this.cutTo(this.wanted(latest), latest, now);
    };

    if (wanted === Subject.Guest) {
      if (useGuestStar.getState().star !== this.guestIs) this.darken(now, again);
      return;
    }
    if (this.subject === Subject.Guest) {
      this.darken(now, again);
      return;
    }
    if (wanted === Subject.Finale) {
      if (useFinale.getState().startedAt === this.endingRun) return;
      if (this.subject === Subject.Journey) this.beginEnding();
      else this.cutTo(wanted, focus, now);
      return;
    }

    const changed = wanted !== this.subject || (wanted === Subject.Project && focus !== this.focus);
    if (this.subject === Subject.Finale && this.ending.light < BLACK) {
      this.cutTo(wanted, focus, now);
      shutter.raise(now, 0, RETURN_LIGHT_MS);
    } else if (changed) this.depart(wanted, focus, now);
  }

  private darken(now: number, act: () => void): void {
    const black = this.subject === Subject.Finale && this.ending.light < BLACK;
    this.shutter.close(now, black ? 0 : GUEST_DARK_MS, GUEST_LIGHT_MS, act);
  }

  private beginEnding(): void {
    const { pilot, width, height } = this;
    const last = JOURNEY[JOURNEY.length - 1];
    this.endingRun = useFinale.getState().startedAt;
    this.subject = Subject.Finale;
    this.focus = last;
    this.from = last;
    this.mapped = false;
    this.ending.begin(
      {
        from: Math.min(finale.elapsed, LATEST_RELEASE),
        position: pilot.position,
        rotation: pilot.rotation,
        distance: pilot.position.distanceTo(placeOf(last).position),
        aspect: width / height,
        fov: lens(width, height),
      },
      this.skyTurn.rotation,
      {
        restX: telemetry.focusX,
        restY: telemetry.focusY,
        wideX: 0.5,
        wideY: WIDE_Y,
        skyZoom: ENDING_SKY_ZOOM,
        portrait: width < height,
      },
    );
  }

  /** This frame's framing, from the subject or from the way to it. */
  private compose(): void {
    const { pilot, shown, left, ending, target } = this;
    const onMap = this.subject === Subject.Map;
    if (this.subject === Subject.Finale) {
      shown.axisX = ending.axisX;
      shown.axisY = ending.axisY;
      shown.skyZoom = ending.skyZoom;
      shown.map = ending.wide;
    } else {
      this.aim(target);
      target.skyZoom = onMap ? MAP_SKY_ZOOM : 1;
      target.map = onMap ? 1 : 0;
      const weight = pilot.flying ? smootherstep(0.02, 0.92, pilot.progress) : 1;
      shown.axisX = lerp(left.axisX, target.axisX, weight);
      shown.axisY = lerp(left.axisY, target.axisY, weight);
      shown.skyZoom = lerp(left.skyZoom, target.skyZoom, weight);
      shown.map = lerp(left.map, target.map, weight);
    }
    sceneFrame.map = shown.map;
    sceneUniforms.uMap.value = shown.map;
    mapView.blend = this.mapped ? shown.map : 0;
  }

  private shotOf(id: StarId): Shot {
    return id === StarId.Betelgeuse ? this.ringShot : (SHOTS[id] ?? CENTRED);
  }

  /** Where the star belongs: in the space left for it, moved by its own shot. */
  private aim(out: Frame): void {
    if (this.subject === Subject.Map) {
      out.axisX = 0.5;
      out.axisY = 0.5;
      return;
    }
    out.axisX = telemetry.focusX;
    out.axisY = telemetry.focusY;
    if (this.subject !== Subject.Journey || this.width >= this.height) return;

    const { index, part } = this.leg();
    const from = this.shotOf(JOURNEY[index]);
    const to = this.shotOf(JOURNEY[index + 1]);
    const weight = smootherstep(0.02, 0.92, part);
    // Words that already leave the star one side of the frame leave it less to move in.
    const room = 1 - 2 * Math.abs(telemetry.focusX - 0.5);
    out.axisX += (lerp(from.x, to.x, weight) * room * this.unit) / this.width;
    out.axisY += (lerp(from.y, to.y, weight) * this.unit) / this.height;
  }

  private speed(): number {
    if (this.subject === Subject.Finale) return this.ending.speed;
    if (this.pilot.flying) return this.pilot.speed;
    return this.subject === Subject.Journey ? this.scrubSpeed() : 0;
  }

  /** The star must stand clear in the part of the screen that is left for it. */
  private measure(): void {
    const { width, height } = this;
    this.focusX = telemetry.focusX;
    this.focusY = telemetry.focusY;
    const across = Math.min(this.focusX, 1 - this.focusX) * width;
    const above = Math.min(this.focusY, 1 - this.focusY) * height;
    this.unit = Math.min(width, height * 0.62, above * ROOM);
    const ring = Math.min((above - RING_MARGIN) / RING_UP, (across - RING_MARGIN) / RING_SIDE) / this.unit;
    const overrides = { ...FRAMING.overrides };
    const upright = width < height;
    if (upright) for (const id of JOURNEY) overrides[id] = SHOTS[id]?.share ?? overrides[id];
    const share = Math.min(upright ? RING_SHARE : (overrides[StarId.Betelgeuse] ?? FRAMING.primary), ring);
    overrides[StarId.Betelgeuse] = share;
    const spare = (above - RING_MARGIN) / this.unit - share * RING_UP;
    this.ringShot = { x: 0, y: -clamp(spare, 0, RING_LIFT), share };
    this.shares = { ...FRAMING, overrides };
  }

  /** Stations and legs depend on the shape of the screen, so they are redone with it. */
  private layOut(width: number, height: number): void {
    this.width = width;
    this.height = height;
    const fov = lens(width, height);
    this.measure();
    const { unit, shares } = this;
    JOURNEY.forEach((id, i) => stationOf(id, shares, unit, height, fov, this.stations[i]));
    this.legs.forEach((leg, i) => {
      const from = this.stations[i];
      const to = this.stations[i + 1];
      leg.plan({
        fromPosition: from.position,
        fromRotation: from.rotation,
        toPosition: to.position,
        toRotation: to.rotation,
        leaving: placeOf(JOURNEY[i]).position,
        target: placeOf(JOURNEY[i + 1]).position,
        fromScale: from.distance,
        toScale: to.distance,
      });
    });
    mapViewOf(width / height, fov, this.map);
    if (this.subject === Subject.Project) stationOf(this.focus, shares, unit, height, fov, this.project);
    if (this.guestIs) guestStation(this.guestIs, unit, height, fov, this.project);
  }

  /** Follows the column. A flick is smoothed into a flight, a slow drag is not. */
  private scroll(delta: number): void {
    const wanted = clamp(telemetry.progress, 0, JOURNEY.length - 1);
    const index = Math.min(Math.floor(wanted), JOURNEY.length - 2);
    const part = clamp((wanted - index - LEAVE_AT) / (ARRIVE_AT - LEAVE_AT), 0, 1);
    const target = index + part;
    const before = this.along;
    this.along = damp(this.along, target, 0.0012, delta);
    if (Math.abs(this.along - target) < 1e-4) this.along = target;
    const step = (this.along - before) / Math.max(delta, 1e-4);
    this.pace = damp(this.pace, Math.abs(step), 0.0001, delta);
    if (Math.abs(step) > 0.01) this.backwards = step < 0;
  }

  /** The leg the camera is on, and how far along it. */
  private leg(): { index: number; part: number } {
    const index = Math.min(Math.floor(this.along), this.legs.length - 1);
    return { index, part: this.along - index };
  }

  private scrubSpeed(): number {
    const { index, part } = this.leg();
    const slope = (travelEase(part + 0.01) - travelEase(part - 0.01)) / 0.02;
    return clamp((slope / 2.05) * (this.pace / WARP_PACE) * this.legs[index].range, 0, 1);
  }

  private reach(): number {
    if (this.subject === Subject.Finale) return this.ending.reach;
    if (this.subject === Subject.Map) return this.map.position.distanceTo(this.map.centre);
    if (this.subject === Subject.Guest) return this.project.distance;
    if (this.subject === Subject.Project) return this.project.distance;
    const { index, part } = this.leg();
    return lerp(this.stations[index].distance, this.stations[index + 1].distance, part);
  }

  private stand(): void {
    const { pilot, map } = this;
    if (this.subject === Subject.Journey) {
      const { index, part } = this.leg();
      this.legs[index].sample(part, pilot.position, pilot.rotation);
      const nearest = part < 0.5 ? index : index + 1;
      const pivot = placeOf(JOURNEY[nearest]).position;
      // Off the star the drift would swing the whole leg, so it dies away with it.
      const close = 1 - smootherstep(0, 0.12, Math.min(part, 1 - part));
      this.orbit(pivot, close);
      return;
    }
    const base = this.subject === Subject.Map ? map : this.project;
    pilot.position.copy(base.position);
    pilot.rotation.copy(base.rotation);
    this.orbit(this.pivot(), 1);
  }

  /** What the camera turns about at rest, off the column. */
  private pivot(): Vector3 {
    if (this.subject === Subject.Map) return this.map.centre;
    if (this.subject === Subject.Guest) return GUEST_POSITION;
    return placeOf(this.focus).position;
  }

  private yaw = 0;
  private pitch = 0;

  private swing(): Quaternion {
    return swing
      .setFromAxisAngle(UP, this.yaw)
      .multiply(turn.setFromAxisAngle(RIGHT, this.pitch));
  }

  private orbit(pivot: Vector3, share: number): void {
    const { pilot } = this;
    const t = sceneFrame.time;
    this.yaw = Math.sin(t * 0.11) * DRIFT * share;
    this.pitch = Math.sin(t * 0.083 + 0.6) * DRIFT * 0.6 * share;
    const distance = pilot.position.distanceTo(pivot);
    if (share <= 0) return;
    pilot.rotation.multiply(this.swing());
    arm.copy(FORWARD).multiplyScalar(-distance).applyQuaternion(pilot.rotation);
    pilot.position.copy(pivot).add(arm);
  }

  /** Framing of the sky for where the camera is standing, or is bound for. */
  private framing(out: Quaternion): void {
    if (this.subject === Subject.Map) {
      out.copy(mapSky(this.width < this.height));
      return;
    }
    if (this.subject === Subject.Guest) {
      out.copy(this.guestSky);
      return;
    }
    if (this.subject === Subject.Project) {
      const parent = placeOf(this.focus).parent?.id;
      const order = parent ? satellitesOf(parent).findIndex((star) => star.id === this.focus) + 1 : 0;
      out.copy(upright(skyPose(this.focus, parent, order)));
      return;
    }
    const { index, part } = this.leg();
    out.copy(upright(skyPose(JOURNEY[index], undefined, 0)));
    nextSky.copy(upright(skyPose(JOURNEY[index + 1], undefined, 0)));
    out.slerp(nextSky, smootherstep(0.04, 0.9, part));
    const up = this.lookingUp();
    if (up > 0) out.multiply(turn.setFromAxisAngle(RIGHT, up * LOOKS_UP));
  }

  /** How far the camera has its eyes on the sky instead of on a star, 0 to 1. */
  private lookingUp(): number {
    if (this.subject !== Subject.Journey || this.width >= this.height) return 0;
    const { part } = this.leg();
    return smootherstep(LOOKS_FROM, LOOKS_BY, part) * (1 - smootherstep(LOOKS_UNTIL, LOOKS_BACK, part));
  }

  private depart(subject: Subject, focus: StarId, now: number): void {
    const { pilot } = this;
    const leavingFinale = this.subject === Subject.Finale;
    const near = leavingFinale
      ? closestPlace(pilot.position).id
      : this.subject === Subject.Map
        ? null
        : this.standingOn();
    const fromScale =
      this.subject === Subject.Map
        ? this.map.position.distanceTo(this.map.centre)
        : pilot.position.distanceTo(placeOf(near ?? this.focus).position);
    const ahead = near ? placeOf(near) : null;
    // Counted from the last frame: a launch dated now would hold still for one.
    const start = now - sceneFrame.delta * 1000;
    Object.assign(this.left, this.shown);
    this.mapped = subject === Subject.Map || (this.subject === Subject.Map && this.mapped);
    if (leavingFinale) this.shutter.raise(now, this.ending.light, RETURN_LIGHT_MS / 2);
    this.from = near ?? this.from;

    if (subject === Subject.Map) {
      pilot.launch(
        {
          toPosition: this.map.position,
          toRotation: this.map.rotation,
          leaving: null,
          target: null,
          fromScale: Math.max(fromScale, 1),
          toScale: this.map.position.distanceTo(this.map.centre),
        },
        start,
        MAP_MS,
        ahead,
      );
    } else {
      let station = this.project;
      if (subject === Subject.Project) {
        stationOf(focus, this.shares, this.unit, this.height, lens(this.width, this.height), station);
      } else {
        // The column follows the choice, so the flight ends where it is going.
        const index = Math.max(JOURNEY.indexOf(focus), 0);
        this.along = index;
        station = this.stations[index];
      }
      pilot.launch(
        {
          toPosition: station.position,
          toRotation: station.rotation,
          leaving: near && near !== focus ? placeOf(near).position : null,
          target: placeOf(focus).position,
          fromScale: Math.max(fromScale, 0.3),
          toScale: station.distance,
        },
        start,
        this.subject === Subject.Map || leavingFinale ? MAP_MS : SATELLITE_MS,
        ahead,
      );
    }
    this.skyTurn.leave(pilot.rotation);
    this.subject = subject;
    this.focus = focus;
  }

  /** The star the camera is at, if it is at one. */
  private standingOn(): StarId | null {
    if (this.subject !== Subject.Journey) return this.focus;
    const { index, part } = this.leg();
    return JOURNEY[part < 0.5 ? index : index + 1];
  }

  private cutTo(subject: Subject, focus: StarId, now: number): void {
    const { pilot, width, height } = this;
    // The ending starts from its star like any other visit to it.
    this.subject = subject === Subject.Finale ? Subject.Journey : subject;
    this.focus = focus;
    this.guestIs = null;
    if (subject === Subject.Project) {
      stationOf(focus, this.shares, this.unit, height, lens(width, height), this.project);
    }
    // A link straight to a section has already been scrolled to.
    const last = JOURNEY.length - 1;
    this.along = subject === Subject.Finale ? last : clamp(Math.round(telemetry.progress), 0, last);
    pilot.flying = false;
    if (subject === Subject.Guest) this.meetGuest(now);
    else {
      this.stand();
      pilot.cut(pilot.position, pilot.rotation);
    }
    this.framing(sky);
    this.skyTurn.cut(sky);
    if (pilot.flying) this.skyTurn.leave(pilot.rotation);
    this.body.steady();

    const onMap = subject === Subject.Map;
    const { shown } = this;
    this.aim(shown);
    shown.skyZoom = onMap ? MAP_SKY_ZOOM : 1;
    shown.map = onMap ? 1 : 0;
    Object.assign(this.left, shown);
    this.mapped = onMap;

    if (subject !== Subject.Finale) return;
    if (finale.elapsed < RETURN_LIGHT_MS / 1000) this.shutter.raise(now, 0, RETURN_LIGHT_MS);
    this.beginEnding();
  }

  /** Turns to a visitor's star from far off. */
  private meetGuest(now: number): void {
    const { star } = useGuestStar.getState();
    if (!star) return;
    const { pilot, project, unit, width, height } = this;
    const fov = lens(width, height);
    this.guestIs = star;
    guestSky(star, width < height ? GUEST_BAND : Math.PI, this.guestSky);
    guestApproach(project.position, project.rotation);
    pilot.cut(project.position, project.rotation);
    const fromScale = project.position.distanceTo(GUEST_POSITION);
    guestStation(star, unit, height, fov, project);
    pilot.launch(
      {
        toPosition: project.position,
        toRotation: project.rotation,
        leaving: null,
        target: GUEST_POSITION,
        fromScale,
        toScale: project.distance,
      },
      now,
      GUEST_APPROACH_MS,
      null,
    );
  }

  private openingZoom(now: number): number {
    if (this.openedAt === null) return 1;
    const t = clamp((now - this.openedAt) / 1000 / OPENING_SECONDS, 0, 1);
    return lerp(OPENING_SKY_ZOOM, 1, 1 - Math.pow(1 - t, 3.2));
  }

  private signal(): void {
    const { pilot, body } = this;
    flight.speed = body.speed;
    flight.turn = body.turn;
    const onStar = this.subject === Subject.Journey || this.subject === Subject.Project;
    if (pilot.flying) {
      flight.active = onStar;
      flight.from = this.from;
      flight.to = this.focus;
      flight.progress = flight.active ? pilot.progress : 1;
      return;
    }
    if (this.subject !== Subject.Journey) {
      flight.active = false;
      flight.from = this.focus;
      flight.to = this.focus;
      flight.progress = 1;
      return;
    }
    const { index, part } = this.leg();
    const between = part > 0.001 && part < 0.999;
    flight.active = between && this.pace > MOVING;
    flight.from = JOURNEY[this.backwards ? index + 1 : index];
    flight.to = JOURNEY[this.backwards ? index : index + 1];
    flight.progress = this.backwards ? 1 - part : part;
    if (!between) {
      const at = JOURNEY[Math.round(this.along)];
      flight.from = at;
      flight.to = at;
      flight.progress = 1;
    }
  }

  get origin(): StarId {
    return this.subject === Subject.Finale ? this.ending.passed : flight.from;
  }

  get destination(): StarId {
    return this.subject === Subject.Finale ? this.ending.next : flight.to;
  }

  get flying(): boolean {
    return this.pilot.flying || this.subject === Subject.Finale || flight.active;
  }

  /** How strongly the constellation is drawn, and extra light in the sky behind it. */
  get lines(): number {
    return this.subject === Subject.Finale ? this.ending.lines : 1;
  }

  get bold(): number {
    return this.subject === Subject.Finale ? this.ending.bold : 1;
  }

  get skyLift(): number {
    if (this.subject === Subject.Finale) return this.ending.skyLift;
    return this.pilot.flying ? 0 : this.lookingUp() * FLIGHT_LIGHT;
  }

  /** The visitor's own star, once the camera is really on it. */
  get guest(): YourStar | null {
    return this.subject === Subject.Guest ? this.guestIs : null;
  }

  /** How far the camera has come to it, 0 to 1. */
  get arrival(): number {
    return this.pilot.flying ? this.pilot.progress : 1;
  }
}

const mapSkies = [mapSkyPose(false), mapSkyPose(true)] as const;
const mapSky = (portrait: boolean) => mapSkies[portrait ? 1 : 0];

/**
 * The framings were composed for a wide frame with the star on the left. Turned
 * most of the way towards upright, the same stretch of band runs down a phone
 * instead of across it.
 */
const UPRIGHT = new Quaternion().setFromAxisAngle(BACK, -0.55);
const uprightPose = new Quaternion();
const upright = (pose: Quaternion) => uprightPose.copy(pose).multiply(UPRIGHT);
