/**
 * Flies the desktop camera.
 *
 * The stores say where the visitor wants to be: on a star, above the whole map,
 * in the ending, or on a star of their own. The rig turns a change of mind into
 * one flight from wherever the camera happens to be, and otherwise stays put and
 * breathes. On top of a resting pose it adds what the visitor's hand does (orbit,
 * dolly) and a slow drift; all of that is folded into the pose at the moment a
 * flight leaves, so nothing has to be undone on the way.
 */

import { Quaternion, Vector3, type PerspectiveCamera } from "three";

import { satellitesOf } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import type { YourStar } from "@/lib/content/yourStars";
import { finale, FinalePhase, useFinale } from "@/lib/state/finale";
import { flight } from "@/lib/state/flight";
import { useGuestStar } from "@/lib/state/guestStar";
import { TravelIntent, TravelPhase, useJourney } from "@/lib/state/journey";
import { mapView, useMap } from "@/lib/state/map";
import { viewIntent, ViewGesture } from "@/lib/state/view";

import { CameraBody } from "./cameraBody";
import { Ending, type EndingLens } from "./ending";
import { sceneFrame, sceneUniforms } from "./frame";
import { GUEST_POSITION, guestApproach, guestSky, guestStation } from "./guest";
import { clamp, damp, lerp, smootherstep } from "./math";
import { Pilot } from "./pilot";
import { PLAIN_SHOT, SHOTS, centreOf, landscapeUnit, shotOf } from "./shots";
import { Shutter } from "./shutter";
import { mapSkyPose, skyPose } from "./skyPoses";
import { SkyTurn } from "./skyTurn";
import {
  createMapView,
  createStation,
  mapViewOf,
  stationOf,
  type Framing,
} from "./stations";
import { closestPlace, faceArrival, faceHome, placeOf } from "./world";

/** Vertical field of view at rest, in degrees. A long lens makes a star look big. */
const FOV = 38;
/** How much wider the sky gets on the map than behind a star. */
const MAP_SKY_ZOOM = 1.3;

const FRAMING: Framing = {
  primary: PLAIN_SHOT.share,
  satellite: 0.2,
  overrides: Object.fromEntries(Object.entries(SHOTS).map(([id, shot]) => [id, shot.share])),
};

/** Milliseconds of the moves the journey store does not time. */
const MAP_OPEN_MS = 2300;
const MAP_CLOSE_MS = 2400;
/** Going to or from a visitor's star: a cut, so it is a slow one. */
const GUEST_DARK_MS = 520;
const GUEST_LIGHT_MS = 1500;
const GUEST_APPROACH_MS = 6200;
/** Coming back from the end of the ending. */
const RETURN_LIGHT_MS = 1600;
/** Seconds into the ending by which the camera lets go, however late it got there. */
const LATEST_RELEASE = 3.5;
/** Below this the picture is as good as black, and a cut does not show. */
const BLACK = 0.02;

/** The opening: how long the sky takes to come to rest, and to brighten. */
const OPENING_SECONDS = 5.5;
const OPENING_EXPOSE_MS = 1900;
const OPENING_SKY_ZOOM = 0.72;

/** The ending's widest frame: the constellation low, under the core. */
const ENDING_LENS: EndingLens = {
  restX: PLAIN_SHOT.x,
  restY: PLAIN_SHOT.y,
  wideX: 0.5,
  wideY: 0.6,
  skyZoom: 1.8,
  portrait: false,
};
/** Where the Milky Way lies from a visitor's star: to the left, a little low. */
const GUEST_BAND = Math.PI * 1.1;

/**
 * A star turns to face the camera only while its disc is under this share of the
 * frame's height, where neither it nor its company can be seen to move.
 */
const TURN_BELOW = 0.0066;
/** What is left after a second of the way to where the hand wants the camera. */
const FOLLOWS = 0.0015;
const DRIFT_YAW = 0.05;
const DRIFT_PITCH = 0.03;
/** From above the whole map the same angle would sweep stars across the frame. */
const MAP_CALM = 0.35;
/** World units of the old dolly to a share of the distance. */
const DOLLY_SHARE = 0.055;
/** Radii from the middle of a star beyond which nobody can lean in. One is its surface. */
const CLOSEST = 1.12;

const FORWARD = new Vector3(0, 0, -1);
const UP = new Vector3(0, 1, 0);
const RIGHT = new Vector3(1, 0, 0);
const direction = new Vector3();
const arm = new Vector3();
const swing = new Quaternion();
const pitchTurn = new Quaternion();
const sky = new Quaternion();

/** What the camera is for. */
enum Subject {
  Star = "star",
  Map = "map",
  Finale = "finale",
  Guest = "guest",
}

/** How a subject is framed, apart from where the camera stands. */
interface Frame {
  axisX: number;
  axisY: number;
  skyZoom: number;
  /** 1 when the whole constellation is the subject. */
  map: number;
}

const FRAME_STAR: Frame = { axisX: PLAIN_SHOT.x, axisY: PLAIN_SHOT.y, skyZoom: 1, map: 0 };
const FRAME_MAP: Frame = { axisX: 0.5, axisY: 0.5, skyZoom: MAP_SKY_ZOOM, map: 1 };

/** The framing a subject comes to rest in. Copies nothing: read it, do not keep it. */
const resting: Frame = { ...FRAME_STAR };
function restingFrame(subject: Subject, focus: StarId | null, width: number, height: number): Frame {
  if (subject === Subject.Map) return FRAME_MAP;
  const shot = subject === Subject.Star && focus ? shotOf(focus) : PLAIN_SHOT;
  resting.axisX = shot.x;
  resting.axisY = centreOf(shot, width, height);
  return resting;
}

export class DesktopRig {
  readonly body = new CameraBody();
  private readonly pilot = new Pilot();
  private readonly skyTurn = new SkyTurn();
  private readonly shutter = new Shutter();
  private readonly ending = new Ending();
  private readonly station = createStation();
  private readonly map = createMapView();
  private readonly mapSky = mapSkyPose(false);
  private readonly guestSky = new Quaternion();

  private subject = Subject.Star;
  private focus: StarId | null = null;
  private from = StarId.Sirius;
  private guestIs: YourStar | null = null;
  /** Which run of the ending is on, by its start time. */
  private endingRun = -1;
  private yaw = 0;
  private pitch = 0;
  private dolly = 0;
  /** How much of the visitor's own handling is let through, 0 in flight. */
  private grip = 0;
  private openedAt: number | null = null;
  /** The framing now, and what it was when the current flight left. */
  private readonly shown: Frame = { ...FRAME_STAR };
  private readonly left: Frame = { ...FRAME_STAR };
  /** False while the constellation is only in view because the ending showed it. */
  private mapped = false;

  /** `onTurned` runs whenever stars have been moved to face the camera. */
  constructor(private readonly onTurned: () => void) {}

  /** Starts, or restarts, the opening move. */
  open(now: number): void {
    this.openedAt = now;
    this.shutter.open(now, OPENING_EXPOSE_MS);
    // Someone who came straight to a star has not seen the way to it yet.
    if (this.subject === Subject.Guest) this.focus = null;
  }

  update(camera: PerspectiveCamera, width: number, height: number, now: number): void {
    const { delta } = sceneFrame;
    const { pilot, shutter } = this;
    const journey = useJourney.getState();
    mapViewOf(width / height, FOV, this.map);

    shutter.update(now);
    if (this.focus === null) this.cutTo(this.wanted(journey.focus), journey.focus, width, height, now);
    else if (!shutter.closing) this.follow(journey.focus, width, height, now);

    const focus = this.focus ?? journey.focus;
    const inFinale = this.subject === Subject.Finale;
    if (inFinale) this.ending.frame(finale.elapsed, pilot.position, pilot.rotation);
    else if (pilot.flying) pilot.fly(now);
    if (pilot.flying || inFinale) this.grip = 0;
    else {
      if (journey.phase === TravelPhase.Traveling && !shutter.closing) journey.markSettled();
      this.rest(width, height, delta);
    }
    pilot.settle(delta);

    this.compose(width, height);
    this.turnSky(focus, delta);
    this.body.hold(
      camera,
      {
        position: pilot.position,
        rotation: pilot.rotation,
        velocity: pilot.velocity,
        spin: pilot.spin,
        sky: this.skyTurn.rotation,
        fov: FOV,
        axisX: this.shown.axisX,
        axisY: this.shown.axisY,
        speed: inFinale ? this.ending.speed : pilot.speed,
        reach: this.reach(focus),
        glanceX: viewIntent.pointerX,
        glanceY: viewIntent.pointerY,
        skyZoom: this.shown.skyZoom * this.openingZoom(now),
      },
      width,
      height,
      delta,
    );
    const light = shutter.light(now) * (inFinale ? this.ending.light : 1);
    sceneUniforms.uExposure.value = light;
    finale.light = inFinale ? Math.min(light, 1) : 1;
    this.signal(focus);
  }

  /** What the stores ask for, in order of who outranks whom. */
  private wanted(focus: StarId): Subject {
    if (useGuestStar.getState().star) return Subject.Guest;
    if (useMap.getState().open) return Subject.Map;
    if (useFinale.getState().phase === FinalePhase.Idle) return Subject.Star;
    // It falls back from Canopus, so it waits for the camera to be there.
    const there =
      this.subject === Subject.Finale ||
      this.subject === Subject.Guest ||
      (this.subject === Subject.Star && this.focus === focus && !this.pilot.flying);
    return there ? Subject.Finale : Subject.Star;
  }

  /** Answers a change of mind, if there has been one. */
  private follow(focus: StarId, width: number, height: number, now: number): void {
    const { shutter } = this;
    const wanted = this.wanted(focus);
    const again = () => {
      const { focus: latest } = useJourney.getState();
      this.cutTo(this.wanted(latest), latest, width, height, now);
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
      if (this.subject === Subject.Finale) this.cutTo(wanted, focus, width, height, now);
      else this.beginEnding(width, height);
      return;
    }
    if (wanted === this.subject && focus === this.focus) return;

    const { ready, intent } = useJourney.getState();
    if (this.subject === Subject.Finale && this.ending.light < BLACK) {
      this.cutTo(wanted, focus, width, height, now);
      shutter.raise(now, 0, RETURN_LIGHT_MS);
    } else if (!ready && intent === TravelIntent.Deeplink) {
      this.cutTo(wanted, focus, width, height, now);
    } else this.depart(wanted, focus, width, height, now);
  }

  /** Through black, to or from a star that is nowhere near. */
  private darken(now: number, act: () => void): void {
    const black = this.subject === Subject.Finale && this.ending.light < BLACK;
    this.shutter.close(now, black ? 0 : GUEST_DARK_MS, GUEST_LIGHT_MS, act);
  }

  private beginEnding(width: number, height: number): void {
    const { pilot } = this;
    const canopus = placeOf(StarId.Canopus);
    this.endingRun = useFinale.getState().startedAt;
    this.subject = Subject.Finale;
    this.focus = StarId.Canopus;
    this.from = StarId.Canopus;
    this.mapped = false;
    this.ending.begin(
      {
        // Joining late means joining what is already on screen, not starting then.
        from: Math.min(finale.elapsed, LATEST_RELEASE),
        position: pilot.position,
        rotation: pilot.rotation,
        distance: pilot.position.distanceTo(canopus.position),
        aspect: width / height,
        fov: FOV,
      },
      this.skyTurn.rotation,
      ENDING_LENS,
    );
    this.letGo();
  }

  /** Works out this frame's framing from the subject, or from the way to it. */
  private compose(width: number, height: number): void {
    const { pilot, shown, left, ending } = this;
    if (this.subject === Subject.Finale) {
      shown.axisX = ending.axisX;
      shown.axisY = ending.axisY;
      shown.skyZoom = ending.skyZoom;
      shown.map = ending.wide;
    } else {
      const target = restingFrame(this.subject, this.focus, width, height);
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

  private turnSky(focus: StarId, delta: number): void {
    const { pilot, skyTurn } = this;
    if (this.subject === Subject.Finale) {
      skyTurn.cut(this.ending.sky);
      return;
    }
    this.skyOf(focus, sky);
    if (!pilot.flying) sky.multiply(this.swing());
    const weight = pilot.flying ? smootherstep(0.04, 0.9, pilot.progress) : 1;
    skyTurn.follow(pilot.rotation, sky, weight, delta);
  }

  private skyOf(focus: StarId, out: Quaternion): Quaternion {
    if (this.subject === Subject.Map) return out.copy(this.mapSky);
    if (this.subject === Subject.Guest) return out.copy(this.guestSky);
    const parent = placeOf(focus).parent?.id;
    const order = parent ? satellitesOf(parent).findIndex((star) => star.id === focus) + 1 : 0;
    return out.copy(skyPose(focus, parent, order));
  }

  private reach(focus: StarId): number {
    const { pilot } = this;
    if (this.subject === Subject.Finale) return this.ending.reach;
    if (pilot.flying) return this.station.distance;
    return pilot.position.distanceTo(this.pivot(focus));
  }

  /** What the camera turns about at rest. */
  private pivot(focus: StarId): Vector3 {
    if (this.subject === Subject.Map) return this.map.centre;
    if (this.subject === Subject.Guest) return GUEST_POSITION;
    return placeOf(focus).position;
  }

  private depart(subject: Subject, focus: StarId, width: number, height: number, now: number): void {
    const { pilot } = this;
    const leavingMap = this.subject === Subject.Map;
    const leavingFinale = this.subject === Subject.Finale;
    const near = leavingFinale
      ? closestPlace(pilot.position)
      : this.focus !== null && !leavingMap
        ? placeOf(this.focus)
        : null;
    // Counted from the last frame: a launch dated now would hold still for one.
    const start = now - sceneFrame.delta * 1000;
    Object.assign(this.left, this.shown);
    this.from = this.focus ?? focus;
    if (leavingFinale) this.shutter.raise(now, this.ending.light, RETURN_LIGHT_MS / 2);
    this.mapped = subject === Subject.Map || (leavingMap && this.mapped);

    if (subject === Subject.Map) {
      pilot.launch(
        {
          toPosition: this.map.position,
          toRotation: this.map.rotation,
          leaving: near?.position ?? null,
          target: null,
          fromScale: Math.max(near ? pilot.position.distanceTo(near.position) : 1, 1),
          toScale: this.map.position.distanceTo(this.map.centre),
        },
        start,
        MAP_OPEN_MS,
        near,
      );
    } else {
      const place = placeOf(focus);
      this.turnToCamera(focus);
      const fromScale = leavingMap
        ? this.map.position.distanceTo(this.map.centre)
        : Math.max(near ? pilot.position.distanceTo(near.position) : 1, 0.5);
      stationOf(focus, FRAMING, landscapeUnit(width, height), height, FOV, this.station);
      const { phase, travelEnd, travelStart } = useJourney.getState();
      const timed = phase === TravelPhase.Traveling && focus !== this.focus;
      pilot.launch(
        {
          toPosition: this.station.position,
          toRotation: this.station.rotation,
          leaving: near && near.id !== focus ? near.position : null,
          target: place.position,
          fromScale,
          toScale: this.station.distance,
        },
        start,
        timed ? Math.max(travelEnd - now, (travelEnd - travelStart) * 0.8) : MAP_CLOSE_MS,
        near,
      );
    }
    this.skyTurn.leave(pilot.rotation);
    this.subject = subject;
    this.focus = focus;
    this.letGo();
  }

  /**
   * A star far enough away to be a point is turned so that the camera arrives in
   * front of it. From above the map there is no "in front", so it is entered the
   * way that needs no roll: the top of the map becomes the horizon ahead.
   */
  private turnToCamera(focus: StarId): void {
    const place = placeOf(focus);
    const root = place.parent ?? place;
    direction.copy(root.position).sub(this.pilot.position);
    const size = (root.radius * sceneFrame.focal) / Math.max(direction.length(), 0.01);
    if (size > TURN_BELOW * sceneFrame.height) return;
    if (this.subject === Subject.Map) direction.copy(UP).applyQuaternion(this.map.rotation).setY(0);
    faceArrival(focus, direction.normalize());
    this.onTurned();
  }

  private cutTo(
    subject: Subject,
    focus: StarId,
    width: number,
    height: number,
    now: number,
  ): void {
    const { pilot, station } = this;
    const unit = landscapeUnit(width, height);
    // The ending starts from its star like any other visit to it.
    this.subject = subject === Subject.Finale ? Subject.Star : subject;
    this.from = this.focus ?? focus;
    this.focus = focus;
    this.guestIs = null;
    this.letGo();
    this.body.steady();

    if (subject === Subject.Guest) this.meetGuest(unit, height, now);
    else if (subject === Subject.Map) pilot.cut(this.map.position, this.map.rotation);
    else {
      faceHome(focus);
      this.onTurned();
      stationOf(focus, FRAMING, unit, height, FOV, station);
      pilot.cut(station.position, station.rotation);
    }
    this.skyOf(focus, sky);
    this.skyTurn.cut(sky);
    if (pilot.flying) this.skyTurn.leave(pilot.rotation);

    Object.assign(this.shown, restingFrame(this.subject, focus, width, height));
    Object.assign(this.left, this.shown);
    this.mapped = subject === Subject.Map;
    if (subject !== Subject.Finale) return;
    const late = finale.elapsed > RETURN_LIGHT_MS / 1000;
    if (!late) this.shutter.raise(now, 0, RETURN_LIGHT_MS);
    this.beginEnding(width, height);
  }

  /** Turns to a visitor's star from far off. */
  private meetGuest(unit: number, height: number, now: number): void {
    const { star } = useGuestStar.getState();
    if (!star) return;
    const { pilot, station } = this;
    this.guestIs = star;
    guestSky(star, GUEST_BAND, this.guestSky);
    guestApproach(station.position, station.rotation);
    pilot.cut(station.position, station.rotation);
    const fromScale = station.position.distanceTo(GUEST_POSITION);
    guestStation(star, unit, height, FOV, station);
    pilot.launch(
      {
        toPosition: station.position,
        toRotation: station.rotation,
        leaving: null,
        target: GUEST_POSITION,
        fromScale,
        toScale: station.distance,
      },
      now,
      GUEST_APPROACH_MS,
      null,
    );
  }

  private letGo(): void {
    viewIntent.yaw = 0;
    viewIntent.pitch = 0;
    viewIntent.dolly = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.dolly = 0;
    this.grip = 0;
  }

  /** The visitor's orbit and the idle drift, as one turn about what is in view. */
  private swing(): Quaternion {
    return swing
      .setFromAxisAngle(UP, this.yaw)
      .multiply(pitchTurn.setFromAxisAngle(RIGHT, this.pitch));
  }

  private rest(width: number, height: number, delta: number): void {
    const { pilot, station, map } = this;
    this.grip = damp(this.grip, 1, 0.12, delta);

    const onMap = this.subject === Subject.Map;
    const calm =
      viewIntent.gesture === ViewGesture.Idle ? this.grip * (onMap ? MAP_CALM : 1) : 0;
    const t = sceneFrame.time;
    const driftYaw = Math.sin(t * 0.09) * DRIFT_YAW * calm;
    const driftPitch = Math.sin(t * 0.071 + 0.6) * DRIFT_PITCH * calm;
    this.yaw = damp(this.yaw, viewIntent.yaw + driftYaw, FOLLOWS, delta);
    this.pitch = damp(this.pitch, viewIntent.pitch + driftPitch, FOLLOWS, delta);
    this.dolly = damp(this.dolly, viewIntent.dolly, FOLLOWS, delta);

    const focus = this.focus ?? StarId.Sirius;
    const unit = landscapeUnit(width, height);
    if (this.guestIs && this.subject === Subject.Guest) {
      guestStation(this.guestIs, unit, height, FOV, station);
    } else if (!onMap) stationOf(focus, FRAMING, unit, height, FOV, station);
    const base = onMap ? map : station;
    const pivot = this.pivot(focus);
    const least = this.subject === Subject.Star ? placeOf(focus).radius * CLOSEST : 0;
    const distance = Math.max(base.position.distanceTo(pivot) * Math.exp(this.dolly * DOLLY_SHARE), least);

    pilot.rotation.copy(base.rotation).multiply(this.swing());
    arm.copy(FORWARD).multiplyScalar(-distance).applyQuaternion(pilot.rotation);
    pilot.position.copy(pivot).add(arm);
  }

  /** The sky opens slightly too close and drifts back as the eclipse ends. */
  private openingZoom(now: number): number {
    if (this.openedAt === null) return 1;
    const t = clamp((now - this.openedAt) / 1000 / OPENING_SECONDS, 0, 1);
    return lerp(OPENING_SKY_ZOOM, 1, 1 - Math.pow(1 - t, 3.2));
  }

  private signal(focus: StarId): void {
    const { pilot, body } = this;
    const flying = pilot.flying && this.subject === Subject.Star;
    flight.active = flying;
    flight.from = this.from;
    flight.to = focus;
    flight.progress = flying ? pilot.progress : 1;
    flight.speed = body.speed;
    flight.turn = body.turn;
  }

  /** The star the camera left last, and the one it is on or on its way to. */
  get origin(): StarId {
    return this.subject === Subject.Finale ? this.ending.passed : this.from;
  }

  get destination(): StarId {
    return this.subject === Subject.Finale ? this.ending.next : (this.focus ?? this.from);
  }

  /** True while the visitor has no hold on the camera. */
  get flying(): boolean {
    return this.pilot.flying || this.subject === Subject.Finale;
  }

  /** How strongly the constellation is drawn, and extra light in the sky behind it. */
  get lines(): number {
    return this.subject === Subject.Finale ? this.ending.lines : 1;
  }

  get bold(): number {
    return this.subject === Subject.Finale ? this.ending.bold : 1;
  }

  get skyLift(): number {
    return this.subject === Subject.Finale ? this.ending.skyLift : 0;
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
