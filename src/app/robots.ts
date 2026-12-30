import type { MetadataRoute } from "next";

import { SITE } from "@/lib/content/links";

/**
 * Who may read the map.
 *
 * Everything readable is open, to search engines and to language models alike:
 * being quotable by an assistant is the same kind of discovery as ranking in a
 * result page, and this site has nothing to hide from either. The AI crawlers
 * are named one by one rather than left to the wildcard, because several of
 * them only look for their own user agent and because naming them makes the
 * decision explicit rather than accidental.
 *
 * Only the API is closed, because it returns data rather than documents.
 */

/** Crawlers that feed answer engines, model training or both. */
const AI_AGENTS: readonly string[] = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Amazonbot",
  "Bytespider",
  "CCBot",
  "cohere-ai",
  "DuckAssistBot",
  "meta-externalagent",
  "MistralAI-User",
  "YouBot",
];

const CLOSED_PATHS: readonly string[] = ["/api/"];

export default function robots(): MetadataRoute.Robots {
  // The curriculum used to be served from here. The old address stays open, so that
  // whoever knows it finds out where the document went.
  const allowance = { allow: ["/", "/api/cv"], disallow: [...CLOSED_PATHS] };

  return {
    rules: [
      { userAgent: "*", ...allowance },
      ...AI_AGENTS.map((userAgent) => ({ userAgent, ...allowance })),
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
