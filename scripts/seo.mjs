/**
 * Reads the whole site the way a search engine does and says what is wrong with it.
 *
 *   node scripts/seo.mjs [http://localhost:3000]
 *
 * It starts at the sitemap and asks for every page and every link on it. Run it against a
 * production build after changing addresses, titles or languages. It exits with an error
 * when there is anything to fix.
 */

const [site = "http://localhost:3000"] = process.argv.slice(2);

/** What fits in a result before it is cut. */
const TITLE = { least: 15, most: 65 };
const DESCRIPTION = { least: 70, most: 160 };
/** Messengers drop heavier pictures without a word. */
const PICTURE_BYTES = 300_000;
const PARALLEL = 8;
const FALLBACK_LANGUAGE = "x-default";
const ENTITIES = { amp: "&", quot: '"', lt: "<", gt: ">", "#x27": "'", "#39": "'" };

const problems = [];
const note = (address, problem) => problems.push(`${address}  ${problem}`);

const decode = (text) => text.replace(/&(#?\w+);/g, (whole, name) => ENTITIES[name] ?? whole);
const attributesOf = (tag) =>
  Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, value]) => [name.toLowerCase(), decode(value)]));
const tagsOf = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map(([tag]) => attributesOf(tag));

const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
  address: entry.match(/<loc>([^<]+)/)[1],
  modified: entry.match(/<lastmod>([^<]+)/)?.[1],
  translations: Object.fromEntries(
    tagsOf(entry, "xhtml:link").map(({ hreflang, href }) => [hreflang, href]),
  ),
  pictures: [...entry.matchAll(/<image:loc>([^<]+)/g)].map(([, picture]) => picture),
}));
const origin = new URL(entries[0].address).origin;
const listed = new Set(entries.map(({ address }) => address));

/** The same address on the site that is being read. */
const here = (address) => address.replace(origin, site);
/** Without the slash that only the front door may or may not have. */
const plain = (address) => address.replace(/\/$/, "");

const answers = new Map();
/** Asks for an address once, and does not follow it anywhere. */
function ask(address) {
  if (!answers.has(address)) {
    answers.set(
      address,
      fetch(here(address), { redirect: "manual" }).then(async (response) => ({
        status: response.status,
        type: response.headers.get("content-type") ?? "",
        cache: response.headers.get("cache-control") ?? "",
        body: Buffer.from(await response.arrayBuffer()),
      })),
    );
  }
  return answers.get(address);
}

async function inParallel(items, work) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      while (queue.length > 0) await work(queue.shift());
    }),
  );
}

function checkLength(address, what, text, { least, most }) {
  if (!text) note(address, `has no ${what}`);
  else if (text.length > most) note(address, `${what} has ${text.length} letters, more than ${most}: ${text}`);
  else if (text.length < least) note(address, `${what} has only ${text.length} letters: ${text}`);
}

/** Every page of a set names all of them, itself included, or none of the names count. */
function checkTranslations(address, found, expected) {
  const names = new Set([...Object.keys(found), ...Object.keys(expected)]);
  for (const name of names) {
    if (plain(found[name] ?? "") !== plain(expected[name] ?? "")) {
      note(address, `says its ${name} version is ${found[name]}, the sitemap says ${expected[name]}`);
    }
  }
}

const seen = { title: new Map(), description: new Map() };
function checkUnique(address, what, text) {
  const other = seen[what].get(text);
  if (other) note(address, `has the same ${what} as ${other}`);
  seen[what].set(text, address);
}

function checkGraph(address, html, language) {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const [, json] of scripts) {
    let nodes;
    try {
      nodes = JSON.parse(json)["@graph"];
    } catch (error) {
      note(address, `structured data cannot be read: ${error.message}`);
      continue;
    }
    const known = new Set(nodes.map((node) => node["@id"]));
    const page = nodes[0];
    if (plain(page.url) !== plain(address)) note(address, `structured data is about ${page.url}`);
    if (page.inLanguage !== language) note(address, `structured data is in ${page.inLanguage}`);
    for (const [name, value] of nodes.flatMap(Object.entries)) {
      if (["mainEntity", "about", "author", "isPartOf", "video"].includes(name) && !known.has(value["@id"])) {
        note(address, `structured data points at ${value["@id"]}, which is not there`);
      }
    }
  }
  return scripts.length;
}

const links = new Map();

async function checkPage({ address, modified, translations }) {
  const { status, type, cache, body } = await ask(address);
  if (status !== 200) return note(address, `answers ${status}`);
  if (!modified) note(address, "has no date in the sitemap");
  if (!listed.has(address)) note(address, "is not in the sitemap");
  if (/no-store|private/.test(cache)) note(address, `may not be cached: ${cache}`);
  if (!type.startsWith("text/html")) return;

  const html = body.toString();
  const metas = tagsOf(html, "meta");
  const meta = (name) => metas.find((tag) => tag.name === name || tag.property === name)?.content;
  const alternates = tagsOf(html, "link").filter(({ rel }) => rel === "alternate" || rel === "canonical");

  const title = decode(html.match(/<title>([^<]*)/)?.[1] ?? "");
  const description = meta("description");
  checkLength(address, "title", title, TITLE);
  checkLength(address, "description", description, DESCRIPTION);
  checkUnique(address, "title", title);
  checkUnique(address, "description", description);

  const canonical = alternates.find(({ rel }) => rel === "canonical")?.href;
  if (plain(canonical ?? "") !== plain(address)) note(address, `canonical is ${canonical}`);
  const found = Object.fromEntries(
    alternates.filter(({ hreflang }) => hreflang).map(({ hreflang, href }) => [hreflang, href]),
  );
  checkTranslations(address, found, translations);

  const language = tagsOf(html, "html")[0]?.lang;
  if (plain(translations[language] ?? "") !== plain(address)) note(address, `is in ${language}`);
  if (/noindex/.test(meta("robots") ?? "")) note(address, "asks not to be indexed");

  const headings = (html.match(/<h1\b/g) ?? []).length;
  if (headings !== 1) note(address, `has ${headings} first headings`);
  const graphs = checkGraph(address, html, language);
  if (graphs > 1) note(address, "has structured data more than once");

  for (const name of ["og:title", "og:description", "og:url", "og:image", "og:locale", "og:site_name", "twitter:card"]) {
    if (!meta(name)) note(address, `has no ${name}`);
  }
  if (plain(meta("og:url") ?? "") !== plain(address)) note(address, `og:url is ${meta("og:url")}`);
  const picture = meta("og:image");
  if (picture) {
    const shown = await ask(picture);
    if (shown.status !== 200 || !shown.type.startsWith("image/")) note(address, `picture ${picture} answers ${shown.status}`);
    else if (shown.body.length > PICTURE_BYTES) note(address, `picture weighs ${shown.body.length} bytes`);
  }

  for (const { href } of tagsOf(html, "a")) {
    if (!href || href.startsWith("#") || /^(mailto|tel):/.test(href)) continue;
    const target = new URL(href, address);
    target.hash = "";
    if (target.origin === origin) links.set(target.href, address);
  }
}

await inParallel(entries, checkPage);
await inParallel(links.entries(), async ([target, from]) => {
  const { status } = await ask(target);
  if (status !== 200) note(from, `links to ${target}, which answers ${status}`);
});
await inParallel(new Set(entries.flatMap(({ pictures }) => pictures)), async (picture) => {
  const { status } = await ask(picture);
  if (status !== 200) note(picture, `is in the sitemap and answers ${status}`);
});
for (const { address, translations } of entries) {
  if (!translations[FALLBACK_LANGUAGE]) note(address, `has no ${FALLBACK_LANGUAGE} in the sitemap`);
}

console.log(`${entries.length} pages, ${links.size} links, ${problems.length} problems`);
for (const problem of problems.sort()) console.log(`  ${problem}`);
process.exitCode = problems.length > 0 ? 1 : 0;
