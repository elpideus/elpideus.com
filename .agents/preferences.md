# Project preferences

These are the owner's standing decisions. Do not build against them.

- **Two builds, not breakpoints.** The desktop chrome lives in `src/components/overlay`; the phone
  and tablet build lives in `src/components/mobile`. They share content, the star graph, the journey
  store and the scene (`src/lib/three`, `SkyCanvas`), and no chrome. Do not add responsive layouts
  to the desktop build, and do not make one build import the other's chrome.
  `next.config.ts` makes the first guess from the user agent and `src/components/SiteRoot.tsx` picks
  between them.
- **Dark only.** No light theme.
- **Three languages.** English, Italian and Romanian, the ones he speaks. English is the default and
  keeps its addresses. The address decides the language, never the browser. No machine sounding
  translations: he reads all three.
- **The same for everyone.** The site ignores what the system says about reduced motion, contrast,
  transparency or saving data. No `prefers-*` query anywhere, in styles or scripts. What a device can
  carry is another matter: resolution still follows measured frame times.
- **The journal is coming.** Proxima Centauri stays dormant until the blog exists. It will be dark
  mode with a small custom CMS. Do not build anything blog shaped yet, and do not make it harder.
- **Projects link out.** A project satellite links to its repository or site. Case studies come
  later; the panel is where they will go.
- **Open source.** The repository is public. Keep secrets in environment variables, keep the code
  readable by strangers, and keep the documentation honest.
- **No em-dashes** in code, copy, comments or commits.
- **Attention to detail is the point.** Form matters as much as content here.
