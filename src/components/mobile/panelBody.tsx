"use client";

/**
 * Which words belong to which star.
 *
 * The bodies are the ones the desktop shows. Only the filmography is not: there a
 * title lights its star and a still under the pointer, and a thumb has no pointer, so
 * the stills are the list. See `Works`.
 */

import type { ReactNode } from "react";

import { AboutSection } from "@/components/sections/About";
import { ContactSection } from "@/components/sections/Contact";
import { JournalSection } from "@/components/sections/Journal";
import { OriginBody } from "@/components/sections/Origin";
import { PassionsSection } from "@/components/sections/Passions";
import { ProjectDetailSection } from "@/components/sections/ProjectDetail";
import { StudioSection } from "@/components/sections/Studio";
import { ToolkitSection } from "@/components/sections/Toolkit";
import { TrajectorySection } from "@/components/sections/Trajectory";
import { PanelKind, type StarNode } from "@/lib/graph/types";

import { Works } from "./Works";

export function panelBody(star: StarNode): ReactNode {
  switch (star.panel) {
    case PanelKind.Origin:
      return <OriginBody />;
    case PanelKind.About:
      return <AboutSection />;
    case PanelKind.Journey:
      return <TrajectorySection />;
    case PanelKind.Projects:
      return <Works />;
    case PanelKind.Studio:
      return <StudioSection />;
    case PanelKind.Toolkit:
      return <ToolkitSection />;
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
