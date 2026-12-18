# Architecture options for an offline-first field data-collection tool (Shelf44), compared with a single self-contained HTML file opened from disk

> Method note (2026-12-15): In this session, direct page fetches failed for developer.mozilla.org, webkit.org, web.dev, sqlite.org and inkandswitch.com because those hosts were not on the session's network allowlist. The findings below come from web-search result summaries and snippets of those pages and of other pages. The URLs point to the primary pages where possible, but some exact numbers (quotas, versions) were not read directly from the page. Before quoting them in a final report, re-check the items marked "verify".

## 1. What are the documented limitations of file:// pages?

### Takeaway
A page opened via file:// cannot use a service worker. Its storage origin is opaque or implementation-defined and differs by browser. The File System Access API (which would let the page save over its own file) works only in Chromium. On iOS there is no reliable way to open a local HTML file in Safari with its scripts running. Android Chrome can open local HTML, but how storage behaves there is poorly documented.

### Cited Findings
- The URL spec leaves the origin of file: URLs implementation-defined. MDN says modern browsers usually treat file:/// origins as opaque, and some browsers may treat files in the same directory as same-origin. — [MDN Same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy)
- The WHATWG issue "Define behavior for file:// documents' origin" (#3099) records inconsistent browser behavior. It reports that Chrome shares localStorage across all file: URLs and that Firefox blocks localStorage for file: documents. The issue is still open or undecided. — [whatwg/html#3099](https://github.com/whatwg/html/issues/3099). The Firefox point conflicts with older Bugzilla discussion of path-scoped file localStorage: [Mozilla bug 507361](https://bugzilla.mozilla.org/show_bug.cgi?id=507361). Current Firefox behavior is version-dependent; verify.
- Service worker registration from a file:// page fails. A Firefox bug about this was closed INVALID, and the Cache API rejects file:// URIs. — [Mozilla bug 1236941](https://bugzilla.mozilla.org/show_bug.cgi?id=1236941). Chromium shows the error "The URL protocol of the current origin ('file://') is not supported." — [Ionic forum report](https://forum.ionicframework.com/t/serviceworker-registration-failed-domexception-failed-to-register-a-serviceworker-the-url-protocol-of-the-current-origin-file-is-not-supported/94434); [chromium-dev thread on allowing file:// SW](https://groups.google.com/a/chromium.org/g/chromium-dev/c/Ylfh8kjOdec)
- MDN lists file: URLs as potentially trustworthy (a secure context), but that alone does not allow service worker registration. — [MDN Secure contexts](https://developer.mozilla.org/docs/Web/Security/Secure_Contexts); [MDN ServiceWorkerContainer.register()](https://developer.mozilla.org/docs/Web/API/ServiceWorkerContainer/register)
- Support for showSaveFilePicker (File System Access API): Chrome and Edge since 86, Opera since 72. Caniuse lists Chrome for Android from 149 and Samsung Internet from 29. Firefox (desktop and Android, through 151) and Safari (desktop and iOS, through 26.5) do not support it. MDN says it is not Baseline and needs a secure context. — [caniuse showSaveFilePicker](https://caniuse.com/mdn-api_window_showsavefilepicker); [Chrome for Developers: File System Access API](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access); [MDN showSaveFilePicker](https://developer.mozilla.org/docs/web/api/window/showsavefilepicker)
- web.dev recommends feature-detecting `showSaveFilePicker` and falling back to an `<a download>` link. — [web.dev: How to save a file](https://web.dev/articles/files/save-a-file)
- iOS: the Files app's Quick Look preview of .html may not run scripts. Sources disagree on whether Safari can open a local HTML file at all. An Apple Developer Forums thread reports that opening local files in Safari was disabled, so pages with relative references do not load. — [htmlviewer.io guide](https://www.htmlviewer.io/blog/open-html-file-on-iphone-android/); [githtml guide](https://githtml.com/guides/open-html-file-on-iphone-or-ipad); [Apple Developer Forums 710001](https://developer.apple.com/forums/thread/710001); [Apple Developer Forums 701845](https://developer.apple.com/forums/thread/701845). These are mostly third-party guides of low to medium authority.
- Android: one guide says Android opens .html files in Chrome straight from the Files app. — [codelivestudio guide](https://codelivestudio.cyou/blogs/run-html-file-on-mobile-phone). I found no authoritative source.
- The vite-plugin-singlefile README notes that a file opened from disk cannot fetch external domains and that routing must use hash paths, because the History API does not work for local files. — [vite-plugin-singlefile (GitHub)](https://www.github.com/richardtallent/vite-plugin-singlefile); [npm](https://npmjs.com/package/vite-plugin-singlefile)

### Inferences
- If Chromium treats each file path as a distinct origin (verify; the #3099 thread is inconclusive), then renaming or moving Shelf44.html, or opening a new version from a different folder such as Downloads, could cut the page off from its earlier IndexedDB/localStorage data. This is a plausible data-loss mechanism specific to option (a), and it should be tested directly on the target browsers.
- Option (a) cannot have true offline caching or app updates through a service worker. "Offline" works only because the file itself is local.
- iOS is the weakest platform for option (a). Tablets and phones running iOS would effectively need a hosted page (PWA) or a native wrapper.

### Gaps
- No authoritative 2024–2026 test matrix of file:// localStorage/IndexedDB behavior per browser (Chrome, Edge, Firefox, Safari, Samsung Internet, Android Chrome via content://). The project should test this itself.
- Whether Korean institutional PCs use browsers or group policies that block file:// scripts or downloads was not researched.

## 2. Browser storage durability: quotas, eviction, persist(), the Safari 7-day rule, data-loss risk

### Takeaway
All browsers treat storage as "best-effort" (evictable) by default. Chrome grants persistence silently based on heuristics such as install, bookmark or engagement. Firefox asks the user. Safari 17+ supports persist(), but Safari in the browser deletes script-writable storage for sites that go 7 days without user interaction, while Home Screen web apps keep their own counter. Browser storage should never be the only copy of field data, so the current xlsx/ZIP export habit is a necessary backup layer, not an optional one.

### Cited Findings
- Chromium (Chrome and Edge): an origin can store up to 60% of total disk in both best-effort and persistent modes. — [MDN Storage quotas and eviction criteria](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) (verify exact figure)
- Firefox: persistent origins can use up to 50% of disk (capped at 8 TiB) and are not subject to the group limit. Firefox shows a permission popup when a site calls persist(). — [MDN Storage quotas and eviction criteria](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- Chrome does not prompt for persist(). It grants it automatically based on heuristics: the site is bookmarked, has high site engagement, is installed to the home screen, or has push notifications enabled. Otherwise the request is denied, and it can be requested again later. — [web.dev Persistent storage](https://web.dev/articles/persistent-storage); [Chromium design discussion (blink-dev Durable Storage)](https://groups.google.com/a/chromium.org/d/msg/blink-dev/5Sihi1iAXYc/wnvNDFIPAQAJ)
- WebKit's "Updates to Storage Policy" (Safari 17 / iOS 17, 2023) changes the following:
  - The overall quota is about 80% of disk for browser apps and 20% for other apps that embed WebKit.
  - Web apps on the Home Screen or Dock get the same origin quota as the browser.
  - An origin is exempt from eviction if it has an active page or is in persistent mode.
  - persist() and persisted() are supported.

  MDN gives about 60% per origin, which differs from WebKit's wording; verify. — [WebKit blog: Updates to Storage Policy](https://webkit.org/?p=14403)
- Safari ITP's 7-day cap on script-writable storage (2020) applies to Safari itself. Apple clarified that Home Screen web apps keep their own days-of-use counter. Some users still reported data loss in Home Screen apps. — [WebKit bug 209501](https://bugs.webkit.org/show_bug.cgi?id=209501); [WebKit bug 211775](https://bugs.webkit.org/show_bug.cgi?id=211775); [WebKit bug 237350 (Home Screen app cookies deleted after 7 days)](https://bugs.webkit.org/show_bug.cgi?id=237350); [OSNews on the WebKit clarification](https://www.osnews.com/story/131566/apple-just-killed-offline-web-apps-while-purporting-to-protect-your-privacy/); [iTnews coverage](https://www.itnews.com.au/news/apple-cops-flak-for-deleting-local-browser-storage-after-7-days-539833)
- An Apple Developer Forums thread discusses Safari iOS PWA data persistence beyond 7 days. — [Apple Developer Forums 710157](https://developer.apple.com/forums/thread/710157)
- A 2023 write-up notes the persistent flag is remembered across sessions. — [Raymond Camden, Working with the Storage API (2023-08-25)](https://raymondcamden.com/2023/08/25/working-with-the-storage-api)
- localStorage is synchronous and not accessible from web workers or service workers. — [web.dev Storage for the web](https://web.dev/articles/storage-for-the-web)
- SQLite's persistence documentation warns that incognito and guest modes restrict storage. — [SQLite WASM persistence doc](https://sqlite.org/wasm/doc/trunk/persistence.md)

### Inferences
- With option (a) on Chrome, persist() is likely to be denied, because a file:// page is not installable and probably has little engagement signal (verify). With option (b), an installed PWA is a strong signal for an automatic grant.
- On iPhone and iPad, Safari-in-browser use risks 7-day deletion of IndexedDB and localStorage if the tool is idle between survey trips. Installing it to the Home Screen and calling persist() reduces but does not remove that risk.
- Users clearing browser data, enterprise cleanup policies, and profile resets are further eviction paths that no API controls. Regular exported "work files" (xlsx/ZIP) remain the true durability mechanism. A "last backup N days ago" warning in the UI would directly reduce risk.

### Gaps
- No quantitative data-loss incidence studies were found. The evidence is bug reports and anecdotes.
- localStorage behavior for file:// origins under the quota system (and whether it counts as best-effort) is not documented.

## 3. PWA capabilities and limits on iOS, Android and desktop (2024–2026)

### Takeaway
A PWA served over HTTPS (or from an intranet host with a valid certificate) gives offline caching through a service worker, installability, a better chance of persistent storage, and an update channel. Apple threatened to remove Home Screen web apps in the EU in 2024 but reversed course. iOS 26 makes every site added to the Home Screen open as a web app by default. Writing files directly to disk is still limited to Chromium.

### Cited Findings
- In February 2024, Apple said iOS 17.4 would disable Home Screen web apps in the EU under the DMA. On 1 March 2024 it reversed this, saying it would "continue to offer the existing Home Screen web apps capability in the EU", built on WebKit. The European Commission said removal was "neither required, nor justified" under the DMA. — [TechCrunch 2024-03-01](https://techcrunch.com/2024/03/01/apple-reverses-decision-about-blocking-web-apps-on-iphones-in-the-eu/); [MacRumors 2024-03-01](https://www.macrumors.com/2024/03/01/apple-walks-back-decision-to-disable-eu-web-apps/); [The Register 2024-03-02](https://www.theregister.com/2024/03/02/apple_reverses_pwa_decision/); [MacRumors 2024-02-15](https://macrumors.com/2024/02/15/ios-17-4-web-apps-removed-apple)
- iOS and iPadOS 26 (WWDC25, June 2025): every site added to the Home Screen opens as a web app by default unless the user turns off "Open as Web App". Previously this required a meta tag or manifest display value. — [WebKit: News from WWDC25](https://webkit.org/?p=16993); [WebKit Features in Safari 26.0](https://webkit.org/?p=17333); [heise](https://heise.de/-10749652); [MacRumors 2025-06-18](https://www.macrumors.com/2025/06/18/safari-changes-on-ios-26/)
- Bugs reported after the iOS 26 change include Add to Home Screen failing (blank modal) and `<video>` not playing after relaunch in Home Screen web apps. — [Apple Developer Forums 794662](https://developer.apple.com/forums/thread/794662); [WebKit bug 300115](https://bugs.webkit.org/show_bug.cgi?id=300115)
- Home Screen web apps get the same quota as the browser on Safari 17+. — [WebKit Updates to Storage Policy](https://webkit.org/?p=14403)
- Service workers require an http(s) origin (localhost counts). Serving the same files from a local web server makes registration work. — [Mozilla bug 1236941](https://bugzilla.mozilla.org/show_bug.cgi?id=1236941); [MDN Secure contexts](https://developer.mozilla.org/docs/Web/Security/Secure_Contexts)
- File writing: showSaveFilePicker is Chromium-only (desktop, and Android Chrome 149+ per caniuse). Safari and Firefox need download-based export. — [caniuse](https://caniuse.com/mdn-api_window_showsavefilepicker)

### Inferences
- For Shelf44, a PWA hosted on any static HTTPS host (an institutional intranet server, or a public static host if policy allows) would fix the main weaknesses of option (a): no service worker, unstable origin, no persist() grant, and the iOS file-opening problem. The single-file build can still be shipped as a secondary "portable" distribution.
- The PWA path depends on the institution allowing an HTTPS host that field devices can reach at least once to install. Records-center devices on closed networks may not meet that.

### Gaps
- I did not research desktop PWA File Handling API support, Android WebAPK specifics, or iOS 26 storage changes in 2026.
- Korean public-sector policies on intranet hosting and mobile device management were not researched.

## 4. Desktop wrappers: Tauri, Electron, Neutralinojs, WebView2

### Takeaway
Wrappers give a real file system, stable storage and native file dialogs. Electron installers are typically hundreds of MB because Electron bundles Chromium and Node. Tauri and Neutralino use the OS webview, so they are much smaller, but they depend on WebView2 on Windows. Either way the app must be installed, signed and updated, which is a heavier distribution burden than a single HTML file. And none of these wrappers serves phones or tablets; Tauri 2 does target mobile, but that is out of scope here.

### Cited Findings
- Tauri bundles are far smaller than Electron's. Reported examples are 8.6 MB vs 244 MB for a complex six-window app, and 57 MB vs 323 MB in another benchmark. The difference comes from Tauri using the OS WebView (WebView2 on Windows) while Electron ships Chromium and Node.js. — [DEV: Tauri vs Electron performance, bundle size](https://dev.to/gethopp/tauri-vs-electron-performance-bundle-size-and-the-real-trade-offs-1el4); [Better Stack comparison](https://betterstack.com/community/guides/scaling-nodejs/tauri-vs-electron-vs-deno-vs-electrobun/). These are blog benchmarks of medium authority.
- Memory advantages are disputed. One benchmark reports 172 MB (Tauri) vs 409 MB (Electron). Another comparison warns the "much lighter memory" impression is misleading because the WebView's processes also use memory. — [DEV: Tauri vs Electron technical comparison](https://dev.to/vorillaz/tauri-vs-electron-a-technical-comparison-5f37); [gethopp](https://dev.to/gethopp/tauri-vs-electron-performance-bundle-size-and-the-real-trade-offs-1el4)
- Security: Tauri's selling points are fine-grained capability permissions, a smaller attack surface and a Rust backend. Many enterprises nonetheless run Electron successfully. — [OpenReplay comparison](https://blog.openreplay.com/comparing-electron-tauri-desktop-applications/)
- WebView2 distribution: an Evergreen bootstrapper (about 2 MB, needs internet) or an Evergreen standalone installer (offline, bundleable, x86/x64/ARM64, per-machine when elevated). Microsoft notes a small number of Windows 10 devices still lack the runtime. A Fixed Version runtime is not auto-updated, and from version 120 on Windows 10 it needs AppContainer permissions set on its folder. — [Microsoft Learn: Distribute WebView2](https://learn.microsoft.com/microsoft-edge/webview2/concepts/distribution); [Evergreen vs Fixed Version](https://learn.microsoft.com/en-gb/microsoft-edge/webview2/concepts/evergreen-vs-fixed-version)
- A community Tauri installer notes that WebView2 ships with Windows 10 20H2 and later and bundles the bootstrapper for older builds. — [tauri-windows-installer (GitHub)](https://github.com/Gussy/tauri-windows-installer)
- Scott Logic (2023) surveys WebView2-based "Electron challengers". — [Scott Logic 2023-02-01](https://blog.scottlogic.com/2023/02/01/webview2-electron-challengers-and-slightly-lighter-desktop-web-applications.html)

### Inferences
- In Korean public institutions, installing unsigned executables on work PCs typically requires security review or approval. This is an inference I could not source and should be verified locally. Compared with a single HTML file needing no install, this is a significant adoption barrier.
- Wrappers only help PCs. Phones and tablets would still need a web or PWA build, so a wrapper adds a second distribution channel rather than replacing one.

### Gaps
- Neutralinojs's WebView2 dependency and its enterprise deployment options were not found in search.
- No information was gathered on code-signing costs or Korean government software security review (e.g., 보안성 검토) for desktop apps.

## 5. Server-based web app with a central DB (multi-user)

### Takeaway
A central server removes merge problems and gives a single source of truth. But it contradicts the stated context: offline fieldwork, no server, and a small team. It also brings hosting, authentication, security certification and operations burdens. I found little evidence specific to this context.

### Cited Findings
- Notion is "collaborative" but uses server-decided last-write-wins rather than CRDTs for text. This shows that a server-authoritative model can handle concurrency simply when clients are online. — [Hacker News comment (item 28717848)](https://news.ycombinator.com/item?id=28717848)
- Ably argues that you don't need CRDTs for real-time collaboration when online, but that offline-first is "way harder" without them. Without CRDTs you are "pretty much destined to have LWW." — [Ably: You don't need CRDTs for collaborative experiences](https://ably.com/blog/you-dont-need-crdts-for-collaborative-experiences)

### Inferences
- Option (d) fits only if the institution provides an always-reachable intranet server and the stacks being surveyed have network coverage. Otherwise it still needs an offline queue, which is option (b), (e) or (f) plus a server.

### Gaps
- No research was done on Korean public-sector hosting requirements (e.g., cloud security certification, CSAP) or on the costs of running a small multi-user server.

## 6. In-browser databases: SQLite WASM + OPFS, IndexedDB wrappers (Dexie)

### Takeaway
SQLite WASM with OPFS is mature in all current engines, including Safari 17+ for the default OPFS VFS and Safari 16.4+ for opfs-sahpool. It needs an http(s) origin and workers, so it suits option (b) or (c), not option (a). For an app of Shelf44's data size, IndexedDB (optionally through Dexie) is simpler and works everywhere, including file:// in Chromium.

### Cited Findings
- SQLite's documentation recommends the "opfs-sahpool" VFS for clients that "value performance more than concurrency, or are unable to set the COOP/COEP response headers". The default "opfs" VFS needs COOP/COEP (SharedArrayBuffer). — [SQLite WASM persistence](https://sqlite.org/wasm/doc/trunk/persistence.md)
- Per the same document, "Safari versions less than version 17 are incompatible with the current OPFS VFS implementation". opfs-sahpool and WASMFS "should work with Safari versions 16.4 or higher". — [SQLite WASM persistence](https://sqlite.org/wasm/doc/tip/persistence.md)
- opfs-sahpool allows only one open connection, so a second tab opening the same DB fails. — [OpenReplay: SQLite in the browser with OPFS](https://blog.openreplay.com/sqlite-browser-opfs/). A third-party SDK page lists OPFS on Safari as "Yes, with COOP/COEP", which conflicts with the no-headers claim for sahpool. — [Wavelength browser support](https://wavelength.lightning.engineering/web/support/browser-support/)
- Chrome team article on SQLite Wasm backed by OPFS (2023). — [Chrome for Developers](https://developer.chrome.com/blog/sqlite-wasm-in-the-browser-backed-by-the-origin-private-file-system)
- PowerSync's comparison of SQLite persistence options on the web. — [PowerSync blog](https://powersync.com/blog/sqlite-persistence-on-the-web)
- OPFS is still subject to the same quota and eviction rules as other origin storage. — [MDN Storage quotas and eviction criteria](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

### Inferences
- OPFS data is origin-private, so it is just as exposed to eviction and to the file:// origin problems as IndexedDB. It improves query power and performance, not durability.
- Using SQLite WASM would add roughly 1 MB or more of WASM to a file that is already 3.2 MB (not sourced; verify). The benefit is SQL queries for ledger-to-shelf reconciliation, and that benefit is modest unless datasets reach hundreds of thousands of rows.

### Gaps
- I did not fetch Dexie documentation or adoption numbers. I also did not find measurements of IndexedDB performance at Shelf44's likely data scale (tens of thousands of folder or box records).

## 7. Local-first software, CRDTs and sync engines; when CRDTs are overkill

### Takeaway
Kleppmann et al. (Onward! 2019) set out seven ideals: fast, multi-device, offline, collaboration, longevity, privacy, and user control. They proposed CRDTs as a foundation and found that no existing approach met all seven. Practitioner reports agree that CRDTs earn their complexity for concurrent offline edits to shared structured or text data. Per-field last-write-wins (ideally with hybrid logical clocks) is adequate for scalar fields. Shelf44's export-and-merge of xlsx/ZIP files is effectively a manual, file-based sync, and the paper discusses such file-based workflows.

### Cited Findings
- Kleppmann, Wiggins, van Hardenberg and McGranaghan, "Local-first software: you own your data, in spite of the cloud", Onward! '19, Athens, pp. 154–178, DOI 10.1145/3359591.3359737. An earlier version was an Ink & Switch essay (April 2019). — [Ink & Switch](https://inkandswitch.com/local-first/); [PDF](https://inkandswitch.com/essay/local-first/local-first.pdf); [Kleppmann blog 2019-10-23](https://martin.kleppmann.com/2019/10/23/local-first-at-onward.html); [researchr](https://researchr.org/publication/KleppmannWHM19)
- The seven ideals include no spinners (fast), multi-device, offline, collaboration, longevity, privacy and user ownership/control. The paper finds that none of the existing approaches meets all of them. One review notes that Git plus GitHub comes closest. — [the morning paper review 2019-11-20](https://blog.acolyer.org/2019/11/20/local-first-software/); [Wikipedia: Local-first software](https://en.wikipedia.org/wiki/Local-first_software)
- Kleppmann later (2024 talk) framed the ideals as a gradient, not a checklist. — [Wikipedia: Local-first software](https://en.wikipedia.org/wiki/Local-first_software)
- Experience reports on LWW vs CRDTs:
  - A solo-developer write-up says Yjs and Automerge solve conflicts you may not have, and recommends per-field LWW with timestamps for titles, prices and single choices. — [DEV: Local-first architecture for solo apps](https://dev.to/raxxostudios/local-first-architecture-for-solo-apps-when-crdts-help-and-when-they-hurt-4pj0)
  - A sync-engine builder reports LWW silently losing an edit ("whichever syncs second loses") and suggests hybrid logical clocks. — [DEV: I built a sync engine](https://dev.to/ctrotech/i-built-a-sync-engine-for-a-0-dep-client-side-database-heres-what-i-learned-b29)
  - Ditto describes cases where LWW is unsafe, such as concurrent void and payment events. — [Ditto 2025-06-24](https://www.ditto.com/blog/how-to-build-robust-offline-first-apps-a-technical-guide-to-conflict-resolution-with-crdts-and-ditto)
  - An LWW-map approach "works well for structured data" but not for collaborative prose. — [James Long, CRDTs for mortals (dotJS slides)](https://archive.jlongster.com/s/dotjs-crdt-slides.pdf); [dimfeld, Reading the CRDTs for Mortals example code](https://dev.to/dimfeld/reading-the-crdts-for-mortals-example-code-2pb)
  - PowerSync documents CRDT use alongside its SQLite sync. — [PowerSync docs: CRDTs](https://docs.powersync.com/usage/use-case-examples/crdts)
  - A 2025 post argues that CRDTs alone are not enough, because of cascading sync complexity (auth, schema, partial sync). — [DEV: The cascading complexity of offline-first sync](https://dev.to/biozal/the-cascading-complexity-of-offline-first-sync-why-crdts-alone-arent-enough-2gf)
  - Automerge combined with Convex as a sync server is one practitioner example. — [Convex Stack](https://stack.convex.dev/automerge-and-convex)
- Smashing Magazine (May 2026) published an overview of local-first web architecture. — [Smashing Magazine 2026-05](https://smashingmagazine.com/2026/05/architecture-local-first-web-development/)

### Inferences
- Shelf44's data is mostly structured records: shelves, boxes, ledger rows, check status and move plans. Concurrent edits typically fall on different shelves or sections. A per-record or per-field LWW merge with stable IDs, HLC or "last modified" timestamps, a device ID and a conflict report covers most needs without a CRDT library. A CRDT such as Automerge or Yjs, or a sync engine, becomes worthwhile only if two people regularly edit the same records offline, or the floor-plan drawing is co-edited.
- File-based merging (exported work files) fits the "you own your data" and longevity ideals well. It needs deterministic merge rules and a merge preview to avoid silent LWW loss.

### Gaps
- I did not read the paper's own "open problems" section. Its CRDT performance and schema-migration caveats could not be quoted because fetching the PDF was blocked.
- I found no current Automerge or Yjs bundle-size or performance numbers.

## 8. Single-file app experience (TiddlyWiki, Feather Wiki) and maintainability of large single-file codebases

### Takeaway
TiddlyWiki's long history shows that browsers were not designed to let a page save over itself. Saving degrades to downloads, with renamed files such as "empty (1).html" and "-1, -2" suffixes, and lost-changes confusion, unless the user adds a saver extension, a desktop wrapper or the Chromium File System Access API. The maintainability problem of a 3.2 MB hand-edited file is solvable with a build step (e.g., Vite plus vite-plugin-singlefile) that keeps modular source and still emits one HTML file.

### Cited Findings
- TiddlyWiki users report that browsers do not allow a page to overwrite its own file ("browsers were not designed for this usage"). Chrome download-saving produced "empty (1).html" and Safari appended -1, -2 on each save. A 2017 post warned browsers would end simple overwrite saving by early 2018, and TiddlyFox stopped working in newer Firefox. — [TiddlyWiki group: The last word in Saving?](https://groups.google.com/g/tiddlywiki/c/98-q0H0q6bA); [Saving in Safari](https://groups.google.com/g/tiddlywiki/c/yDPm_J7EpZ4); [Can't Save TW5 on Chrome 65](https://groups.google.com/g/tiddlywiki/c/YVue0AjqXr8). These are mostly 2017–2019 posts.
- Workarounds include the Node.js server edition, TiddlyDesktop, and a Chromium File System Access API "native saver" that can avoid repeated file selection. — [Experimental Chromium native saver](https://groups.google.com/g/tiddlywiki/c/IczqdIdC3lE); [Major updates to Chromium native file system saver](https://groups.google.com/g/tiddlywiki/c/ihoCXMIkz9I)
- vite-plugin-singlefile inlines all JS and CSS into dist/index.html. Its limitations:
  - one entry point only (multi-entry is wontfix);
  - files in public/ are not inlined;
  - SVG needs a loader;
  - sourcemaps are not useful;
  - no inline size threshold;
  - not recommended for sites served from a web server, but suited to offline tools and demos.

  — [vite-plugin-singlefile GitHub](https://www.github.com/richardtallent/vite-plugin-singlefile); [README on unpkg 2.1.0](https://app.unpkg.com/vite-plugin-singlefile@2.1.0/files/README.md); [issue #94](https://www.github.com/richardtallent/vite-plugin-singlefile/issues/94)

### Inferences
- Shelf44 already avoids TiddlyWiki's core problem by keeping data in browser storage and exporting separate work files rather than rewriting itself. This is the more robust single-file pattern, but it inherits all the storage durability risks in section 2.
- Moving to modular source plus a single-file build output keeps the distribution advantage of option (a) while enabling tests, linting and code splitting during development. The same source could also emit a PWA build for option (b).

### Gaps
- I found no Feather Wiki documentation through search, so its saving approach is not covered.
- I found no published studies on the maintainability of very large single-file codebases.

## 9. Decision framework for a small team, offline fieldwork, no server, multi-device merging, low-maintenance distribution

### Takeaway
Given the constraints, the evidence favors a hybrid. Keep one codebase built into (1) the single-file HTML for no-install, no-server use on PCs, and (2) an optional PWA build on any HTTPS static host for tablets and phones, especially iOS. Keep IndexedDB as the working store, request persist(), and treat exported work files as the durable source of truth, merged with deterministic per-record rules. SQLite WASM, CRDTs, desktop wrappers and a central server are higher-cost upgrades, justified only by specific triggers.

### Cited Findings (supporting comparisons)
- file:// gives no service worker and inconsistent origin and storage behavior. — [whatwg/html#3099](https://github.com/whatwg/html/issues/3099); [Mozilla bug 1236941](https://bugzilla.mozilla.org/show_bug.cgi?id=1236941)
- An installed PWA earns a persist() grant in Chrome and the Home Screen exemption from Safari's 7-day counter. — [web.dev Persistent storage](https://web.dev/articles/persistent-storage); [WebKit Storage Policy](https://webkit.org/?p=14403)
- iOS 26 turns any Home Screen site into a web app. — [WebKit WWDC25](https://webkit.org/?p=16993)
- Saving directly to a file is Chromium-only. — [caniuse](https://caniuse.com/mdn-api_window_showsavefilepicker)
- Wrappers have large (Electron) or WebView2-dependent (Tauri) installers. — [Microsoft Learn WebView2 distribution](https://learn.microsoft.com/microsoft-edge/webview2/concepts/distribution)
- LWW is adequate for structured, rarely-conflicting data, and CRDTs are for heavy concurrent offline edits. — [Ably](https://ably.com/blog/you-dont-need-crdts-for-collaborative-experiences); [DEV solo-apps](https://dev.to/raxxostudios/local-first-architecture-for-solo-apps-when-crdts-help-and-when-they-hurt-4pj0)

### Inferences: option summary (my synthesis)

| Option | Offline | iOS/Android | Storage durability | Install/distribution | Merge | Team cost |
|---|---|---|---|---|---|---|
| (a) single-file file:// | Yes (file is local) | Poor on iOS; Android OK-ish (unverified) | Weakest: best-effort, origin tied to path, persist unlikely | Easiest (copy file) | Manual file merge | Lowest |
| (b) PWA on HTTPS host | Yes (SW cache) | Good: iOS 26 Home Screen web app, Android install | Better: persist grant, Home Screen exemption | Needs a host reachable once; auto-update | Manual file merge, or sync later | Low–medium |
| (c) Tauri/Electron | Yes | Desktop only (Tauri mobile not assessed) | Best on PC (real files) | Installer, signing, updates, security review | Real files | Medium–high |
| (d) Server + central DB | Needs network or an offline queue | Any browser | Server-side durable | Server ops, auth, certification | Server resolves | High |
| (e) SQLite WASM/OPFS or Dexie | Layer, not an architecture | OPFS: Safari 17+ | Same eviction rules as IndexedDB | Requires http(s) for OPFS workers | No change | Medium |
| (f) CRDT/sync engine | Yes | Any | Depends on storage | Plus a sync server for automatic sync | Automatic | Medium–high |

- Triggers to escalate:
  - Frequent same-record concurrent offline edits: move to (f).
  - An always-on intranet with many concurrent users: move to (d).
  - A need for unattended file autosave on PCs where policy allows installs: move to (c).
  - Datasets too large for IndexedDB queries: move to (e).

### Gaps
- No Korean public-sector-specific evidence was gathered: network separation (망분리), software approval, or browser mandates. These may dominate the decision and should be checked with the institution's IT and security staff.
- No user-study or field-reliability data compares these architectures for this kind of records-center fieldwork.
