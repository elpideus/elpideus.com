/**
 * The readable twin of a star.
 *
 * The map is a canvas, and a canvas is a blank page to a crawler, an AI
 * overview or a model that has been asked who Stefan is. Every route therefore
 * also ships the section's real copy as plain, server rendered HTML: same
 * words, same links, same order as the panel a visitor sees.
 *
 * It is clipped to a single pixel rather than removed, so it costs nothing on
 * screen. While the map is running it is also `inert`, because the overlay panels
 * are already the accessible copy of this text; without script it is the page. See
 * `ReadableTwin`. Its title is an `h2`, because the scene in the same document already
 * has the `h1`.
 *
 * Nothing here is written by hand. It all comes from `lib/content`, so the
 * document and the panels cannot drift apart.
 */

import type { Copy } from "@/lib/content/copy";
import type { JourneyTrack } from "@/lib/content/journey";
import { SOCIALS } from "@/lib/content/links";
import type { Pages } from "@/lib/content/pages";
import { PROFILE, ageAt, yearsCoding } from "@/lib/content/profile";
import type { Project } from "@/lib/content/projects";
import { copyIn, pagesIn } from "@/lib/content/server";
import { CHANNEL } from "@/lib/content/studio";
import { JOURNEY, getStar, satellitesOf, starByRef } from "@/lib/graph/nodes";
import { PanelKind, StarId } from "@/lib/graph/types";
import type { Language } from "@/lib/i18n/language";
import { scriptOf, starGraph } from "@/lib/seo/jsonLd";
import { starPageCopy } from "@/lib/seo/pages";
import { curriculumPath, starPath, yourStarPath } from "@/lib/seo/routes";

import { ReadableTwin } from "./ReadableTwin";
import { Translations } from "./Translations";

function Paragraphs({ of }: { readonly of: readonly string[] }) {
  return of.map((paragraph) => <p key={paragraph}>{paragraph}</p>);
}

function JourneyList({ label, entries }: JourneyTrack) {
  return (
    <section>
      <h3>{label}</h3>
      {entries.map((entry) => (
        <article key={entry.chapter}>
          <h4>
            {entry.years}: {entry.title}
          </h4>
          <p>{entry.body}</p>
          <p>
            {entry.focus}. {entry.tags.join(", ")}.
          </p>
          {entry.href ? <a href={entry.href}>{entry.title}</a> : null}
        </article>
      ))}
    </section>
  );
}

function ProjectBody({ project, labels }: { readonly project: Project; readonly labels: Pages["labels"] }) {
  return (
    <>
      <p>{project.summary}</p>
      <Paragraphs of={project.body} />
      <p>
        {labels.status}: {project.standing}.
      </p>
      <p>
        {labels.period}: {project.period}.
      </p>
      {project.client ? (
        <p>
          {labels.client}: {project.client}.
        </p>
      ) : null}
      <p>
        {labels.stack}: {project.stack.join(", ")}.
      </p>
      <ul>
        {project.links.map((link) => (
          <li key={link.href}>
            <a href={link.href}>
              {labels.links[link.kind]}: {project.name}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

interface PanelBodyProps {
  readonly kind: PanelKind;
  readonly payload?: string;
  readonly copy: Copy;
  readonly labels: Pages["labels"];
}

function PanelBody({ kind, payload, copy, labels }: PanelBodyProps) {
  const { profile, contact, journal, channel, language } = copy;

  switch (kind) {
    case PanelKind.Origin:
      return (
        <>
          <p>{profile.lede}</p>
          <Paragraphs of={profile.intro} />
          <ul>
            <li>
              {labels.name}: {profile.name}
            </li>
            <li>
              {labels.knownAs}: {profile.handle}
            </li>
            <li>
              {labels.role}: {profile.role}
            </li>
            <li>
              {labels.age}: {ageAt()}
            </li>
            <li>
              {labels.coding}: {labels.years(yearsCoding())}
            </li>
            <li>
              {labels.location}: {profile.location}. {profile.locationNote}
            </li>
            <li>{contact.availability}</li>
          </ul>
        </>
      );

    case PanelKind.About:
      return (
        <>
          <Paragraphs of={profile.intro} />
          {profile.principles.map((principle) => (
            <section key={principle.title}>
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
            </section>
          ))}
          <ul>
            {profile.facts.map((fact) => (
              <li key={fact.label}>
                {fact.label}: {fact.value}
              </li>
            ))}
          </ul>
          <section>
            <h3>{profile.learning.title}</h3>
            <p>{profile.learning.body}</p>
          </section>
        </>
      );

    case PanelKind.Journey:
      return copy.tracks.map((track) => <JourneyList key={track.track} {...track} />);

    case PanelKind.Projects:
      return copy.projects.map((project) => (
        <article key={project.slug}>
          <h3>
            <a href={starPath(starByRef(project.slug)?.id ?? StarId.Betelgeuse, language)}>{project.name}</a>
          </h3>
          <ProjectBody project={project} labels={labels} />
        </article>
      ));

    case PanelKind.Project: {
      const project = copy.projectOf(payload);
      return project ? <ProjectBody project={project} labels={labels} /> : null;
    }

    case PanelKind.Studio:
      return (
        <>
          <Paragraphs of={channel.body} />
          <p>{labels.channelOpened(channel.opened)}</p>
          <p>
            {labels.tools}: {CHANNEL.tools.join(", ")}.
          </p>
          <p>
            <a href={CHANNEL.featuredVideo.href}>{CHANNEL.featuredVideo.title}</a>
          </p>
          <p>
            <a href={CHANNEL.href}>{labels.onYouTube(CHANNEL.name)}</a>
          </p>
        </>
      );

    case PanelKind.Toolkit:
      return copy.kit.sections.map((section) => (
        <section key={section.id}>
          <h3>{section.group}</h3>
          <p>{section.note}</p>
          <ul>
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ));

    case PanelKind.Passions:
      return copy.passions.map((passion) => (
        <section key={passion.kind}>
          <h3>{passion.title}</h3>
          <Paragraphs of={passion.body} />
          <p>{passion.notes.join(", ")}.</p>
          {passion.href ? <a href={passion.href}>{passion.hrefLabel ?? passion.href}</a> : null}
        </section>
      ));

    case PanelKind.Blog:
      return (
        <>
          <p>{journal.badge}</p>
          <Paragraphs of={journal.body} />
        </>
      );

    case PanelKind.Contact:
      return (
        <>
          <Paragraphs of={contact.body} />
          <p>{contact.availability}</p>
          <p>{contact.responseTime}</p>
          <ul>
            {SOCIALS.map((link) => (
              <li key={link.href}>
                <a href={link.href} rel="me">
                  {link.label}: {link.handle}
                </a>
              </li>
            ))}
          </ul>
        </>
      );
  }
}

/** Every star there is, in the order the map walks them, the projects last. */
const ALL_STARS: readonly StarId[] = [...JOURNEY, ...satellitesOf(StarId.Betelgeuse).map(({ id }) => id)];

/** Links to every other star, so the map has a crawlable link graph. */
function StarIndex({ current, language }: { readonly current: StarId; readonly language: Language }) {
  const { labels, yourStar } = pagesIn(language);
  const copy = copyIn(language);
  return (
    <nav aria-label={labels.sections}>
      <h3>{labels.sections}</h3>
      <ul>
        {ALL_STARS.filter((id) => id !== current).map((id) => (
          <li key={id}>
            <a href={starPath(id, language)}>
              {copy.star(id).section}: {starPageCopy(id, language).line}
            </a>
          </li>
        ))}
        <li>
          <a href={yourStarPath(language)}>{yourStar.mention}</a>
        </li>
      </ul>
    </nav>
  );
}

export interface StarDocumentProps {
  readonly id: StarId;
  readonly language: Language;
}

export function StarDocument({ id, language }: StarDocumentProps) {
  const { panel, ref } = getStar(id);
  const { heading, summary } = starPageCopy(id, language);
  const { labels } = pagesIn(language);

  return (
    <>
      <script
        type="application/ld+json"
        // Structured data is data, not markup: it is stringified once on the
        // server and never touched on the client.
        dangerouslySetInnerHTML={{ __html: scriptOf(starGraph(id, language)) }}
      />
      <ReadableTwin>
        <h2>{heading}</h2>
        <p>{summary}</p>
        <PanelBody kind={panel} payload={ref} copy={copyIn(language)} labels={labels} />
        <StarIndex current={id} language={language} />
        <p>
          <a href={curriculumPath(language)}>{labels.curriculum(PROFILE.name)}</a>
        </p>
        <Translations language={language} pathIn={(each) => starPath(id, each)} />
      </ReadableTwin>
    </>
  );
}
