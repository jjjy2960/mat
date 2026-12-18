# Field data-collection and inventory tools: feature and UX benchmarks for Shelf44

Scope: concrete features and UX patterns that a small offline records-shelf listing / inventory web app (phones, tablets, PCs in archive stacks; poor signal, gloves/dust, standing work, older staff) could borrow from ODK, KoboToolbox, Survey123, Fulcrum, warehouse scanning apps, and label-printing tools.

Method note: The session's network blocked direct fetches of developer.mozilla.org, docs.getodk.org, www.w3.org and fulcrumapp.com (DNS not allowed). Findings below come from web-search result summaries of those pages and others. URLs point at the original pages, but the wording was not checked against the full page text. Claims that are only in secondary sources or single forum posts are labelled.

## 1. Offline data collection platforms (ODK, KoboToolbox, Survey123, Fulcrum): storage, validation, duplicates, sync, conflicts, audit, encryption

### Takeaway
The mature platforms all use the same core pattern: a local outbox of finalized records, each with a client-generated UUID; idempotent upload keyed on that UUID; server-side detection of duplicates and conflicts, with a human-visible conflict list rather than silent overwrite; and an append-only audit log. Even these platforms still get duplicates (about 0.5% at Kobo) and outbox bugs. Shelf44 should therefore treat dedup by stable ID and explicit conflict flags as required features, not optional extras.

### Cited Findings
**ODK (Collect + Central)**
- Offline Entities (shared, updatable records that can be edited offline) became usable with Central v2024.3 and Collect v2024.3. In the 2024.2 beta they were a prototype, and offline entities were erased on a later upgrade. — [ODK forum: Collect v2024.3 release](https://forum.getodk.org/t/odk-collect-v2024-3-counter-and-buddhist-calendar-question-types-map-scale-offline-entities/50898); [ODK forum: v2024.2 beta](https://forum.getodk.org/t/odk-collect-v2024-2-beta-prompt-to-recover-select-from-map-line-and-shape-styling-offline-entities-prototype/47002)
- ODK's conflict rule for offline entity updates (Aug 2024): an offline update whose base version is "not contiguous with its trunk version" is flagged as a conflict and shown in a conflict summary and in the entity's change feed, rather than silently merged. Fixed in central-backend#1187. — [getodk/central issue #698](https://github.com/getodk/central/issues/698)
- Central docs: client performance (Collect / Enketo) degrades above about 50,000 entities, and one submission can create or update only one entity. — [ODK Docs: Managing Entities in Central](https://docs.getodk.org/central-entities) (via search summary)
- Collect v2024.2 added a "prompt to recover" for unsaved or interrupted work (task resumption after crash or app kill). — [ODK forum: Collect v2024.2 release](https://forum.getodk.org/t/odk-collect-v2024-2-import-offline-layers-style-lines-and-shapes-recover-saved-work/48006)
- Collect v2024.3 added a "counter" question type, a big +/- tap counter useful for tallying. — [ODK forum: Collect v2024.3 release](https://forum.getodk.org/t/odk-collect-v2024-3-counter-and-buddhist-calendar-question-types-map-scale-offline-entities/50898)
- A real-world desync report: "Collect and Central out of sync because of multiple Entity processing". This shows that multi-device entity edits remain a pain point. — [ODK forum thread](https://forum.getodk.org/t/collect-and-central-out-of-sync-because-of-multiple-entity-processing/58074)
- Central records server actions in an audit log, and there is a dedicated server audit-log docs page. — [ODK Docs: Security](https://docs.getodk.org/security/)
- Encryption: Collect encrypts finalized submissions on the device, so they stay encrypted in transit even without HTTPS. Central supports self-supplied keys or project-managed encryption. — [ODK Docs: Collect security](https://docs.getodk.org/collect-security/); [ODK Docs: Encrypted Forms in Central](https://docs.getodk.org/central-encryption/)
- A Central release fixed duplicate submissions appearing in the OData feed when an instanceID was reused, so instanceID is the dedup key. — [getodk/central releases](https://github.com/getodk/central/releases)

**KoboToolbox**
- In 2018, Kobo measured a duplicate rate of about 0.5% in a sample of 50k submissions via KoboCollect and could not reliably reproduce the cause. The recommended check is to look for duplicate UUIDs and then compare the XML. — [Kobo community: A note about duplicate submissions](https://community.kobotoolbox.org/t/a-note-about-duplicate-submissions-via-kobocollect/120); [Kobo community: duplicated with same UUID](https://community.kobotoolbox.org/t/submissions-being-duplicated-with-same-uuid/12503/10)
- A later fix (reported in a CI/Coveralls build description, a secondary source) attributes duplicates to a race condition under unreliable networks. It rejects submissions with an identical UUID and XML hash and adds a `root_uuid` field. — [Coveralls build](https://coveralls.io/builds/71741877)
- Kobo's bulk manual upload "does not prevent you from creating duplicate submissions". — [Kobo support: manual upload](https://support.kobotoolbox.org/manual_upload.html)
- Kobo's project-level encryption encrypts submissions before they reach the server, with a private key held locally. The trade-off is that the server-side map view and export stop working. — [Kobo support: Encrypting forms](https://support.kobotoolbox.org/encrypting_forms.html); [Kobo: Is my data safe](https://support.kobotoolbox.org/is_my_data_safe.html)

**Survey123 (Esri)**
- Survey123 uses Drafts and an Outbox. Outbox records can be edited before sending. — [Esri KB 000034608](https://support.esri.com/en-us/knowledge-base/problem-unable-to-edit-and-submit-individual-survey-rec-000034608)
- Known bug: pending Outbox surveys fail with "Code 0" after the device goes from offline to online. The workaround is to restart the app, after which the records remain in the Outbox. — [Esri bug BUG-000108893](https://support.esri.com/en-us/bug/when-using-the-survey123-for-arcgis-field-app-if-a-surv-bug-000108893); [Esri Community](https://community.esri.com/t5/arcgis-survey123-questions/code-0-on-survey123/td-p/705179)
- Recovery path: the app checks for an autosave file on startup. Support can copy the device's .sqlite database to a desktop app to send stranded records. — [Esri doc: Troubleshoot (field app)](https://doc.arcgis.com/en/survey123/capture/field-app/troubleshootgetanswers.htm)

**Fulcrum**
- Sync is incremental (only records changed since the last sync) and runs automatically on sign-in, on app launch, and on returning to the app list. Fulcrum "attempts to resolve conflicts when two users work on the same record simultaneously". — [Fulcrum help: How does syncing work](https://help.fulcrumapp.com/en/articles/8104466-how-does-syncing-on-the-mobile-app-work); [Fulcrum blog: data auto merge](https://fulcrumapp.com/blog/data-auto-merge) (not fetched; details unverified)

**Comparable conflict models**
- Microsoft Dynamics 365 Field Service offline sync detects conflicts at table level, not field level. ArcGIS versioned data uses attribute-based conflict detection with manual resolution. — [MS Learn: offline sync](https://learn.microsoft.com/en-us/dynamics365/field-service/mobile-power-app-system-offline-sync); [ArcGIS: offline maps and versioned data](https://www.fairfaxcounty.gov/euclid/help/en/server/10.9.1/publish-services/windows/offline-maps-and-versioned-data.htm)

### Inferences
- Shelf44 candidate features:
  1. Every record (shelf row, box, item) gets a client-generated UUID plus `createdBy`, `deviceId`, `updatedAt` and a `baseVersion`/revision counter at creation.
  2. Merge and import are idempotent on UUID, so the same file imported twice creates no duplicates.
  3. If both sides changed the same record since a common base, flag it as a conflict and list it on a "충돌 검토" screen. Do not apply last-write-wins silently. This follows ODK's non-contiguous-version rule.
  4. Keep a separate "possible duplicate" check on business keys (for example same shelf + same box number + same title), since UUID dedup misses records that two people entered independently.
  5. Keep an append-only change log per record (who, when, old → new) to support audit and undo.
  6. Prompt to recover an unsaved draft on reopen (ODK 2024.2), and offer a "send stuck records" or export-raw-DB escape hatch (Survey123 .sqlite recovery).
- Encryption at rest on-device is probably over-scoped for an internal archive tool. Passphrase-encrypted export files are worth considering only if files travel by USB or messenger.

### Gaps
- Could not fetch ODK docs directly, so the exact Central conflict UI and the exact XLSForm constraint behavior were not verified.
- Fulcrum's actual merge rules (field-level vs record-level) were not confirmed. Its blog page could not be fetched.
- No published "lessons learned" paper (2022–2026) specifically comparing these platforms' sync designs was found.

## 2. Warehouse/library scanning: camera scanning APIs, libraries, Bluetooth HID scanners, scan-confirm UX, feedback

### Takeaway
A cross-platform web scanner cannot rely on the native BarcodeDetector API, because iOS Safari still has it disabled. It needs a WASM fallback (ZXing-based), and the commonly used html5-qrcode / zxing-js stack is unmaintained. Bluetooth or USB HID scanners act as keyboards and are the most robust option for gloved, high-volume work. Vibration is unavailable on iOS, so feedback must combine a sound and a large visual flash.

### Cited Findings
- BarcodeDetector support: available in Chrome for Android (about v80+; requires Google Play Services) and Samsung Internet 13+. Not supported in Firefox. On iOS Safari 17.0–26.x it is "disabled by default" (behind a Shape Detection flag). — [caniuse: BarcodeDetector](https://caniuse.com/mdn-api_barcodedetector); [MDN: Barcode Detection API](https://developer.mozilla.org/docs/Web/API/Barcode_Detection_API)
- A WebKit bug reports that detection worked behind the flag until Safari 17.6.x and then broke. A commenter says it still fails on iOS 18.5. — [WebKit Bug 281848](https://bugs.webkit.org/show_bug.cgi?id=281848)
- Conflict between sources: MDN compat notes describe Chrome support as limited to ChromeOS/macOS, while caniuse and Chromium's Intent to Ship list Android. Use feature detection plus `BarcodeDetector.getSupportedFormats()` at runtime. — [caniuse](https://caniuse.com/mdn-api_barcodedetector); [Chromium Intent to Ship](https://groups.google.com/a/chromium.org/d/msg/blink-dev/j-PLtssE5fo/budv_U6fCwAJ); [Chrome dev: shape detection](https://developer.chrome.com/articles/shape-detection/)
- A WebAssembly ZXing build is the common iOS workaround. — [DEV: Barcode scanning on iOS, the missing web API and a WASM solution](https://dev.to/ilhannegis/barcode-scanning-on-ios-the-missing-web-api-and-a-webassembly-solution-2in2)
- html5-qrcode is in maintenance mode (no releases since April 2023; the author is seeking new owners). Its zxing-js dependency is also unmaintained, and upstream ZXing accepts only security patches. — [GitHub mebjas/html5-qrcode](https://github.com/mebjas/html5-qrcode); [Scanbot blog: open-source JS barcode scanners](https://scanbot.io/blog/popular-open-source-javascript-barcode-scanners/) (vendor source, with a commercial interest)
- Quagga2 (1D barcodes) is described as regularly updated. — [Scanbot: Quagga2 vs html5-qrcode](https://scanbot.io/blog/quagga2-vs-html5-qrcode-scanner/) (vendor source)
- HID / keyboard-wedge scanners: a page can receive scans by listening to key events on `document` without a focused input. End of scan is detected by an Enter suffix and/or an inter-character pause ("humans can only scan so fast"). DataWedge sends ASCII 13 for both CR and LF. — [Zebra dev blog: Listening for KeyPress events with DataWedge](https://developer.zebra.com/blog/listening-keypress-events-datawedge)
- Device-specific pitfalls: on one device (WT600) only the Enter key fires `keyup`. On Android DataWedge, `keydown` showed "Unidentified" keys. Test on the actual hardware. — [Zebra forum 33244](https://developer.zebra.com/thread/33244); [Zebra forum 34536](https://developer.zebra.com/thread/34536)
- Scanners have configurable keystroke delay and "Fast HID" settings, which matter if the web app drops characters. — [Zebra DS4678 guide: HID host parameters / keystroke delay](https://docs.zebra.com/us/en/scanners/general/ds4-series/ds4678-prg/radio-communications/hid-host-parameters/keyboard-keystroke-delay.html)
- Vibration API: not supported on iOS Safari (through 26.x per caniuse). WebKit has not shipped it, and the W3C implementation report shows iOS failing all tests. Recommended practice is feature detection plus audio and visual fallback. — [caniuse: vibrate](https://caniuse.com/mdn-api_navigator_vibrate); [W3C Vibration implementation report](https://w3c.github.io/vibration/reports/implementation.html); [web-haptics browser support](https://www.mintlify.com/lochie/web-haptics/advanced/browser-support)

### Inferences
- Recommended Shelf44 input stack, in priority order:
  1. A global "scan listener" (HID wedge) that buffers keys, flushes on Enter/Tab or a ~50–100 ms gap, and ignores input while a text field is focused, unless that field is the scan field.
  2. Native BarcodeDetector where it exists.
  3. A maintained ZXing-WASM fallback (for example the `barcode-detector` polyfill or `zxing-wasm`; their maintenance status was not verified in this research).
  4. Manual typed entry as a last resort.
- Scan-confirm UX:
  - A full-screen green flash with a short beep for success, and red with a distinct double beep for unknown, duplicate or wrong-shelf.
  - Show the scanned code in large type.
  - Use "already counted on this shelf" duplicate detection with an explicit "count again?" choice.
  - Show a running count ("23 / 40 on shelf B-12") and add a one-tap "undo last scan".
- Batch / cycle-count mode: pick a shelf → scan all items → the app shows expected-but-missing and unexpected items, with an end-of-shelf summary before committing.

### Gaps
- No primary source was found on the current maintenance status of `barcode-detector` (polyfill) or `zxing-wasm`. Verify on npm/GitHub before adopting.
- No published study was found quantifying the camera vs HID scanner speed or error difference for inventory work.
- No source was found on touchscreen use with gloves (capacitive gloves, stylus). This needs field testing.

## 3. Label printing from browsers (Zebra, Brother, CSS print)

### Takeaway
Reliable, silent, correctly sized label printing from a pure web page generally needs a vendor bridge: Zebra Browser Print (a local agent sending ZPL), Brother b-PAC (a Windows extension plus P-touch templates), or WebUSB (Chromium only). Plain CSS `@page` printing works with any printer but depends on the OS print dialog and driver paper size.

### Cited Findings
- Zebra Browser Print is a locally installed app plus a JS library that lets web pages send raw ZPL to USB or network Zebra printers, using local ports 9100/9101. The common failure is "Browser Print not installed/running". — [Zebra Browser Print user guide v1.3 (PDF)](https://www.zebra.com/content/dam/zebra_dam/en/guide/portfolio/zebra-browser-print-user-guide-v1-3-en-us.pdf); [Zebra dev: Printing from websites part 3](https://developer.zebra.com/blog/printing-websites-part-3)
- Zebra also documents direct HTTP POST to network printers with no client software, plus a cloud SendFileToPrinter API. — [Zebra web printing solutions app note (PDF)](https://www.zebra.com/content/dam/support-dam/en/documentation/unrestricted/application-notes/zebra-web-printing-solutions-app-notes.pdf); [Zebra forum 26087](https://developer.zebra.com/forum/26087)
- Reported issue: images in ZPL sometimes do not print via Browser Print. — [Zebra forum 25736](https://developer.zebra.com/forum/25736)
- Brother b-PAC: on Windows, it is installed either on the web server or in the client browser. Chrome, Firefox and Edge need the "Brother b-PAC Extension" (Windows only, b-PAC ≥ 3.2.31). Edge support arrived in v3.4.007 (Dec 2022). Templates are made in P-touch Editor. — [Brother b-PAC web application guide (PDF)](https://support.brother.com/g/s/es/htmldoc/dev/bpac_webapplication_eng.pdf); [Brother b-PAC download history](https://support.brother.com/g/s/es/dev/en/bpac/download/history/index.html)
- A third-party library (`@thermal-label/brother-ql-web`) prints to Brother QL printers over WebUSB with no drivers or backend. It runs in Chrome/Edge only, needs HTTPS, and needs a user gesture to pair. — [thermal-label brother-ql web docs](https://thermal-label.github.io/brother-ql/web.html)

### Inferences
- Default path for Shelf44: an HTML/CSS label sheet with `@page { size: <W>mm <H>mm; margin:0 }` and one label per page. Provide templates for common sizes (for example 62 mm continuous Brother QL, 100×50 mm Zebra, A4 sticker sheets like 3×8), a print preview, and a "test print / calibrate offset" page with ruler marks.
- Generate barcodes and QR codes as SVG (vector, crisp at 203/300 dpi) entirely offline.
- Optional advanced path: a ZPL export (text download or Browser Print) for Zebra sites, and WebUSB for Brother QL on Chromium.
- Put human-readable text (shelf code, box number) under every code so a scan failure can be handled by eye.

### Gaps
- No primary source was found that systematically tests CSS `@page size` reliability across Chrome, Safari, Edge and label-printer drivers. This needs hands-on testing with the target printers.
- Brother's newer Web/Mobile SDK options beyond b-PAC were not researched.

## 4. Data merge across devices without a server (file export/import, QR transfer, WebRTC, LAN)

### Takeaway
For a small tool, the proven low-tech approach is file-based change sets (JSON/xlsx) merged by UUID with per-record revision metadata. Peer-to-peer options (WebRTC with CRDTs such as Yjs or Automerge, QR-based signaling) exist as building blocks, but no turnkey, browser-only, offline, QR-signaled solution was found.

### Cited Findings
- Local-first principles: the user's device holds the primary copy, the app reads and writes a local DB, and sync happens in the background with merge rules. — [Ink & Switch: Local-first software](https://inkandswitch.com/local-first/); [Smashing (May 2026): Architecture of local-first web development](https://smashingmagazine.com/2026/05/architecture-local-first-web-development/)
- Automerge is a CRDT library for JSON-like documents. Yjs has a WebRTC provider for backend-less peer sync. RxDB has a WebRTC peer-to-peer replication example. — [Automerge docs](https://automerge.org/docs/hello/); [DEV: offline-first collaborative editors with CRDTs and IndexedDB](https://dev.to/hexshift/building-offline-first-collaborative-editors-with-crdts-and-indexeddb-no-backend-needed-4p7l); [rxdb-quickstart](https://github.com/pubkey/rxdb-quickstart)
- A proof of concept uses QR codes scanned by webcams to carry the WebRTC offer and answer (signaling) between laptop and phone. — [GitHub tomashubelbauer/webrtc-qr-signaling-channel](https://github.com/tomashubelbauer/webrtc-qr-signaling-channel)
- Obsidian LAN Vault Sync notes that UDP-broadcast auto-discovery "may not work on mobile" and falls back to QR pairing or manual peers. — [GitHub lan-vault-sync](https://github.com/senjanson/lan-vault-sync)
- Kobo's manual bulk upload creates duplicates if a file is imported twice, which is a cautionary example for file-based merge. — [Kobo support: manual upload](https://support.kobotoolbox.org/manual_upload.html)

### Inferences
- Recommended design for Shelf44:
  - Each device exports a "change package" (JSON, optionally zipped with photos) containing records plus change-log entries since the last export.
  - The importer shows a preview first: "new 120 / updated 34 / conflicts 3 / possible duplicates 5". The user resolves conflicts field by field (mine / theirs / both), and only then commits.
  - Import is idempotent by UUID and revision.
- QR transfer is only practical for small payloads, such as a single record or a pairing token, given QR capacity. Use files (USB, shared drive, messenger) for bulk.
- CRDTs are probably overkill for structured shelf records. Per-field last-writer-wins with conflict flagging, as in ODK, is simpler to explain to staff.

### Gaps
- No field reports from archives or libraries using WebRTC or QR sync in production were found.
- QR capacity limits and animated multi-QR transfer reliability were not researched.

## 5. UX research for field/mobile work: target sizes, one-handed use, older adults, error prevention, resumption, data entry errors

### Takeaway
WCAG 2.2 AA requires 24×24 CSS px targets, but platform guidance is 44 pt (Apple) or 48 dp (Material). Given gloves, dust and older staff, Shelf44 should target at least 44–48 px, and larger for primary scan/count actions. Users aged 65+ are much slower and are tripped up by strict input formats. Mobile entry beats paper in most studies, but free-text fields are the main source of on-device errors.

### Cited Findings
- WCAG 2.2 SC 2.5.8 Target Size (Minimum, AA) requires 24×24 CSS px, or spacing such that a 24 px circle centered on each target does not overlap other targets. SC 2.5.5 (AAA) requires 44×44 CSS px. — [W3C Understanding SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html); [Smashing (Jul 2024): minimum WCAG-conformant interactive element size](https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/)
- Apple recommends a 44×44 pt minimum and Material recommends 48×48 dp. These are platform guidelines, not conformance rules. — [Smashing (Jul 2024)](https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/); [W3C Mobile A11y TF: Proposed SC Target Size](https://www.w3.org/WAI/GL/mobile-a11y-tf/wiki/Proposed_SC_Target_Size)
- NN/g reports that users 65+ are 43% slower on websites than users aged 21–55. Declining vision and dexterity make small fonts and targets a barrier. NN/g's report gives 87 guidelines from tests with 93 seniors. — [NN/g: UX Design for Seniors report](https://www.nngroup.com/reports/senior-citizens-on-the-web/); [NN/g: usability for seniors improvements](https://www.nngroup.com/articles/usability-seniors-improvements/); [NN/g: Why design for older adults](https://www.nngroup.com/alertbox/seniors.html)
- Forgiving input: older users were thwarted by minor typos and strict formats (for example parentheses in phone numbers), so inputs should accept multiple formats. This comes from a secondary summary of NN/g work. — [ZURB Radar](https://radar.zurb.com/article/design-for-seniors-ship-a-better-product-for-everyone)
- Hoober's observational study (about 1,300 people, 2013): 49% one-handed, 36% cradled, 15% two-handed. Grips shift often to reach the top of the screen. One-handed use is likely higher on the move. — [UXmatters: How do users really hold mobile devices](https://uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php); [Smashing: one-hand usage](https://smashingmagazine.com/2020/02/design-mobile-apps-one-hand-usage/)
- Mobile vs paper data quality:
  - Tanzania HDSS: errors in 2% of electronic vs 17% of paper records. — [PMC5700525](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5700525/)
  - Rural China RCT: smartphone forms had no entry errors, while paper had many. — [PubMed 22989894](https://pubmed.ncbi.nlm.nih.gov/22989894/)
  - Ethiopia: electronic forms had a higher error rate (2.8% vs 1.1%), mostly in free-text fields. — [PubMed 28347452](https://pubmed.ncbi.nlm.nih.gov/28347452/)
  - Forms 4.2%, SMS 4.5% and voice 0.45% error per datum. — [Microsoft Research: accuracy of data collection on mobile phones](https://www.microsoft.com/en-us/research/?p=160117)
  - All figures are from abstracts or snippets. Most of these studies are older than 2022.
- Task resumption: ODK Collect 2024.2 added a prompt to recover interrupted work, and Survey123 autosaves and checks for the autosave on startup. — [ODK forum v2024.2](https://forum.getodk.org/t/odk-collect-v2024-2-import-offline-layers-style-lines-and-shapes-recover-saved-work/48006); [Esri troubleshoot](https://doc.arcgis.com/en/survey123/capture/field-app/troubleshootgetanswers.htm)

### Inferences
- Concrete Shelf44 UX rules:
  - Minimum 48 px targets with ≥8 px gaps. Primary actions (Scan, +1, Next shelf, Undo) should be 56–64 px and placed in a bottom bar within thumb reach.
  - Base font 18–20 px, with a user font-size setting (보통/크게/아주 크게) and a high-contrast mode for dim stacks.
  - Replace free text with pick-lists, steppers and scan wherever possible. The Ethiopia study shows free text drives errors.
  - Make inputs forgiving: accept "B-12", "b12" and "B 12" and normalize them.
  - Every destructive action gets an Undo toast instead of a confirm dialog. For bulk operations, use a confirm screen with counts.
  - Show persistent progress per shelf and range ("서가 3/12, 상자 17/40"). Autosave every field change, and offer "이어서 하기" (resume where you left off) on reopen.
  - Make offline/sync status always visible, for example as an "저장됨 (이 기기)" vs "내보내기 필요: 37건" badge.

### Gaps
- No 2022–2026 HCI study (CHI/MobileHCI) was found on glove use or dusty-environment touch accuracy, or on standing inventory work specifically.
- The full NN/g senior guidelines are paywalled and were not read.

## 6. Spreadsheet-centric workflows: Excel import/export pitfalls, SheetJS vs ExcelJS

### Takeaway
Dates and merged cells are the main traps. SheetJS returns dates as serial numbers unless `cellDates` is set, and has known timezone and 1904-date-system bugs. Merged cells place the value only in the top-left cell. Styling in SheetJS requires the paid Pro edition, while ExcelJS has a styling API.

### Cited Findings
- SheetJS stores dates as numbers by default and creates type "d" date cells only with `cellDates: true`. — [SheetJS PR #581](https://git.sheetjs.com/sheetjs/sheetjs/pulls/581); [SheetJS data types doc](https://deno.land/x/sheetjs/docbits/52_datatype.md?source=)
- Timezone bug report: dates parsed in Korea lose about 52 seconds, because of historical LMT offsets in JS Date. — [SheetJS issue #1565](https://git.sheetjs.com/sheetjs/sheetjs/issues/1565)
- Report that the parser did not respect a workbook's `date1904` flag. — [SheetJS issue #2515](https://github.com/SheetJS/sheetjs/issues/2515)
- The SheetJS community edition does not include styling, which is a SheetJS Pro feature. Current releases are distributed from the SheetJS CDN rather than npm (the npm `xlsx` package is outdated; this is a widely reported fact, but the npm page was only seen via search). — [npm: xlsx](https://www.npmjs.com/xlsx)
- ExcelJS: merged cells are linked to a master (top-left) cell and share one style object, and ExcelJS provides a styling API. — [ExcelJS README (unpkg)](https://unpkg.com/exceljs@3.8.2/README.md)

### Inferences
- Import wizard pattern:
  1. Detect the header row, which may not be row 1.
  2. Auto-map headers using synonyms (for example "서가번호/서가/Shelf"), then let the user confirm or override, and save the mapping as a reusable template.
  3. Show a preview of the first 20 rows with per-cell validation (bad date, duplicate key, empty required field).
  4. Forward-fill merged cells with explicit user consent.
- Dates: read with `cellDates`, then normalize to an ISO `YYYY-MM-DD` string at noon UTC, or keep a date-only string to avoid the KST/LMT drift. Also accept Korean formats such as "2024.3.5", "24-03-05" and "2024년 3월 5일".
- Export: a plain data sheet (no merges, one header row, frozen header, ID column) plus an optional human-formatted print sheet. Use ExcelJS if styled output (column widths, bold header, freeze panes) is required without paying for SheetJS Pro.

### Gaps
- No up-to-date, authoritative head-to-head comparison of SheetJS and ExcelJS (bundle size, streaming, browser memory with large files) was found.

## 7. Photo capture for condition reporting (보존상태) and storing images offline

### Takeaway
Use `<input type="file" accept="image/*" capture>` (or getUserMedia) and downscale and compress client-side before storing in IndexedDB. Beware that Safari/iOS has historically had trouble with Blobs in IndexedDB and has storage eviction rules. Request persistent storage and push users to export regularly.

### Cited Findings
- web.dev IndexedDB best practices recommend storing large user files as File/Blob, but note that Safari on iOS could not store Blobs in IndexedDB (the workaround is ArrayBuffer plus a MIME type). This note may be dated. — [web.dev: IndexedDB best practices](https://web.dev/indexeddb-best-practices)
- Offline image-upload pattern (Apr 2025): store the image in IndexedDB, queue it, upload via a service worker with Background Sync when back online, then clear it. — [Smashing: Building an offline-friendly image upload system](https://smashingmagazine.com/2025/04/building-offline-friendly-image-upload-system)
- File input with `capture` for taking a photo and storing it in IndexedDB. — [DEV (Raymond Camden): storing and retrieving photos in IndexedDB](https://dev.to/raymondcamden/storing-and-retrieving-photos-in-indexeddb-2582)
- Safari has a 7-day cap on script-writable storage (IndexedDB, Cache, SW) since iOS 13.4 / Safari 13.1. web.dev says installed home-screen PWAs are exempt, but Apple has not documented this. `navigator.storage.persist()` is supported since Safari 15.2, though developers report the grant does not reliably persist. — [web.dev: Storage for the web](https://web.dev/articles/storage-for-the-web); [web.dev: Persistent storage](https://web.dev/articles/persistent-storage); [Apple Developer Forums 710157](https://developer.apple.com/forums/thread/710157)
- On iOS, a home-screen PWA gets a separate storage container from Safari, so data is not shared between them. — [web.dev: Offline data (Learn PWA)](https://web.dev/learn/pwa/offline-data)
- Dexie Cloud notes that inline Blobs complicate sync in service-worker contexts and offloads blobs separately. — [Dexie Cloud: blob offloading](https://dexie.org/cloud/docs/blob-offloading)

### Inferences
- Photo pipeline:
  1. Capture.
  2. Downscale to about 1600 px on the long edge with JPEG/WebP quality about 0.8, which typically yields a few hundred KB (an estimate, not sourced).
  3. Generate a small thumbnail for lists.
  4. Store the original and thumbnail in a separate IndexedDB store keyed by photo UUID, linked to the record.
  5. Attach condition tags (곰팡이, 훼손, 습기, 결속 불량 …) as a pick-list, not free text.
  6. Show storage usage via `navigator.storage.estimate()`.
- Export photos together with data as a ZIP (records.json plus a photos/ folder, with filenames carrying shelf and box IDs), so nothing lives only in the browser.
- On iOS, tell users to install to the Home Screen and to always use that same entry point, since the Safari and PWA storage containers differ.

### Gaps
- No source was found on canvas/WebP compression behavior across iOS and Android, on `capture="environment"` behavior in iOS PWAs, or on whether the Safari Blob-in-IndexedDB limitation still applies in 2025–2026.
- Whether a Safari `persist()` grant protects against the 7-day eviction is unresolved in the sources. Real-device testing is required.
