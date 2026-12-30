"use client";

/**
 * How each scene is laid out on a wide screen: its title, and what stands under it.
 *
 * What a scene says is in `components/sections`, shared with the touch build. This is
 * the other half: the title set large, held alone for a beat, and then the rest.
 */

import { memo, type ReactNode } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { AboutSection } from "@/components/sections/About";
import { ContactSection } from "@/components/sections/Contact";
import { JournalSection } from "@/components/sections/Journal";
import { OriginBody } from "@/components/sections/Origin";
import { PassionsSection } from "@/components/sections/Passions";
import { ProjectDetailSection } from "@/components/sections/ProjectDetail";
import { ProjectsSection } from "@/components/sections/Projects";
import { StudioSection } from "@/components/sections/Studio";
import { ToolkitSection } from "@/components/sections/Toolkit";
import { TrajectorySection } from "@/components/sections/Trajectory";
import { gapBefore } from "@/components/ui/gapBefore";
import { getStar } from "@/lib/graph/nodes";
import { PanelKind, type StarId, type StarNode } from "@/lib/graph/types";
import { useToday } from "@/lib/hooks/useToday";

/** The heading every scene has exactly one of. Focus is placed on it after a flight. */
export const SCENE_TITLE_ID = "scene-title";

/**
 * The name, where the opening left it. The scene is laid out so that these three
 * lines land on the pixels the opening was holding them at.
 */
function OriginScene() {
  const { profile } = useCopy();
  return (
    <>
      <div data-name-successor="" className="scene-title">
        <h1 id={SCENE_TITLE_ID} tabIndex={-1} className="type-title origin-name">
          {profile.name.split(" ").map((word) => (
            <span key={word}>
              {word}
              <br />
            </span>
          ))}
        </h1>
        <p className="origin-role">
          {profile.role}
          <span className="origin-place">{profile.whereabouts}</span>
        </p>
      </div>
      <OriginBody />
    </>
  );
}

function sceneBody(star: StarNode): ReactNode {
  switch (star.panel) {
    case PanelKind.About:
      return <AboutSection />;
    case PanelKind.Journey:
      return <TrajectorySection />;
    case PanelKind.Projects:
      return <ProjectsSection />;
    case PanelKind.Studio:
      return <StudioSection />;
    case PanelKind.Toolkit:
      return <ToolkitSection across />;
    case PanelKind.Passions:
      return <PassionsSection />;
    case PanelKind.Blog:
      return <JournalSection />;
    case PanelKind.Contact:
      return <ContactSection ending />;
    case PanelKind.Project:
      return star.ref ? <ProjectDetailSection slug={star.ref} /> : null;
    default:
      return null;
  }
}

export const Scene = memo(function Scene({ id }: { id: StarId }) {
  const copy = useCopy();
  const today = useToday();
  const star = getStar(id);
  if (star.panel === PanelKind.Origin) return <OriginScene />;
  const title = copy.star(id).section;
  return (
    <>
      <h1
        id={SCENE_TITLE_ID}
        tabIndex={-1}
        className="scene-title type-title"
        style={{ marginLeft: `-${gapBefore(title)}em` }}
      >
        {title}
      </h1>
      <p className="scene-caption type-caption">{copy.light.caption(id, today)}</p>
      <div className="scene-body">{sceneBody(star)}</div>
    </>
  );
});
