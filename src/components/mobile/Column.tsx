"use client";

/**
 * The nine scenes under each other, or the one project that has taken their place.
 *
 * All of it is laid out before anyone is in: a page whose length changes while it is being
 * scrolled moves under the finger. Under a project the column stays, hidden, so that
 * coming back is coming back to the same line and not to a scene built again.
 */

import { memo, type RefObject } from "react";

import { TitleLevel } from "@/components/ui/Heading";
import { JOURNEY } from "@/lib/graph/nodes";

import { ProjectScene, Scene } from "./Scene";
import { useStage } from "./stage";

const Scenes = memo(function Scenes() {
  return (
    <TitleLevel value={2}>
      {JOURNEY.map((id) => (
        <Scene key={id} id={id} />
      ))}
    </TitleLevel>
  );
});

export function Column({ ref }: { ref: RefObject<HTMLDivElement | null> }) {
  const project = useStage((state) => state.project);
  return (
    <>
      <div ref={ref} className="hand-column" data-parked={project !== null} inert={project !== null}>
        <Scenes />
      </div>
      {project === null ? null : <ProjectScene key={project} id={project} />}
    </>
  );
}
