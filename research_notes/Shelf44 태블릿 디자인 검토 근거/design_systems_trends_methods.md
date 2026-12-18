# Design systems, 2025–2026 trends, designer references and expert-review methods for a Korean public-institution field tablet tool (Shelf44)

Research date: 2026-12-16. Method note: only web search was available this session. Page fetches to design.google and krds.go.kr failed because of the sandbox network allowlist, so the KRDS and Google Expressive details below come from search-result excerpts, not full-page reads. Each item gives the guideline's date or version where one was found.

## Q1. What do leading design systems say about tablets, dense work UIs, forms, button hierarchy, status/feedback and empty states?

### Takeaway
All the major systems agree on four points. Use one primary (filled/emphasized) action per screen or container. Rank the other actions as secondary/tertiary/ghost or transparent. Make touch targets at least 44pt/44px (WCAG 2.2 AA's minimum is 24px). On tablets (600–840dp and wider), move to list-detail panes and a navigation rail. KRDS, the binding reference for Korean public bodies, sets the same 44×44px touch area and five button size steps, and states WCAG 2.1 conformance for each component.

### Cited Findings
**KRDS (Korea, 범정부 디자인 시스템; based on MOIS "디지털 정부서비스 UI/UX 가이드라인", distributed Feb 2024; site krds.go.kr; an archived v04 site also exists)**
- KRDS gives UI/UX principles and detailed guidelines that administrative and public institutions follow when they build or redesign digital government services. It covers styles, components, patterns and service patterns, plus Figma files and code. — [KRDS Overview (eng)](https://www.krds.go.kr/html/eng/outline/outline_01.html); [designcompass.org on KRDS, 2024-04-17](https://designcompass.org/2024/04/17/krds/)
- MOIS developed the guideline so that people unused to digital devices could use government services, and distributed it to agencies in February 2024. — [boannews](https://m.boannews.com/html/detail.html?idx=130321); [MOIS UI/UX innovation page](https://mois.go.kr/frt/sub/a06/b04/uixInnovation/screen.do)
- Button page: sizes xsmall/small/medium/large/xlarge, plus `.text` and `.icon` variants. Text buttons are the lowest-emphasis level. Recommended reactive area: 17×17px or more for mouse, **44×44px or more for touch**. — [KRDS 버튼 (Button)](https://www.krds.go.kr/html/site/component/component_05_02.html); [KRDS v04 Button](https://v04.krds.go.kr/guide/component/component_05_02.html) (search excerpt, not full page)
- Third-party summaries give heights of xsmall 32 / small 40 / **medium 48 (default)** / large 56 / xlarge 64px. These are not confirmed on the official page. — [oppadu KRDS gallery](https://www.oppadu.com/tools/design-systems-site/brand/krds.html); [GitHub summary of KRDS guideline (2025.08)](https://github.com/gjh999/egov-support-skill/blob/main/Docs/krds-uiux-%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8(2025.08)-%EC%9A%94%EC%95%BD.md)
- Third-party sources say KRDS states WCAG 2.1 conformance for each component. — [designcompass](https://designcompass.org/2024/04/17/krds/); [dak-krds React library (WCAG 2.1 AA, 55 components)](https://github.com/jeff0410/dak-krds)
- New in 2026: on 2026-11-24 MOIS released the 「공공 AI 서비스 UI/UX 가이드라인」 (99 detailed requirements, 148 checklist items). It applies first to conversational services such as civil-petition guidance and counselling. — [KDI EIEC](https://eiec.kdi.re.kr/policy/materialView.do?num=290028) (search excerpt)

**Material 3 / Android large screens (current 2025–2026)**
- Window width classes: compact <600dp, medium 600–840dp, expanded ≥840dp. Later releases added large (1200–1600dp) and extra-large (≥1600dp). — [Android canonical layouts](https://developer.android.com/develop/ui/views/layout/canonical-layouts); [Use window size classes](https://developer.android.google.cn/develop/ui/compose/layouts/adaptive/use-window-size-classes?hl=el)
- The canonical layouts are list-detail, supporting pane and feed. List-detail shows both panes only at expanded width. Medium windows can use one or two panes. — [Android canonical layouts](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts); [Adapt layouts](https://developer.android.com/design/ui/mobile/guides/layout-and-content/adapt-layout)
- On large screens the navigation rail keeps primary destinations in reach. Bottom navigation becomes a rail or drawer at medium and wider. — [Design for large screens](https://developer.android.com/design/ui/large-screens); [SAP Fiori Android adaptive navigation](https://experience.sap.com/fiori-design-android/2024/10)
- Material 3 Adaptive 1.2.0 went stable in October 2025. — [Android Developers Blog, 2025-10](https://android-developers.googleblog.com/2025/10/material-3-adaptive-120-is-stable.html)
- Google's large-screen reach data advises against putting critical or frequent controls near the bottom edge and corners of large screens. — [Android Developers Blog, "Reach your users on large screens", 2022-11](https://android-developers.googleblog.com/2022/11/reach-your-users-on-large-screens.html)

**Material 3 Expressive (announced May 2025)**
- Google reports 46 studies with more than 18,000 participants. Expressive designs scored higher on "energetic/playful/friendly". A leaked draft of the post claimed the key button was spotted up to 4× faster. Google's own guidance tells teams to run usability research to check they "haven't gone too far". — [Google Design: Expressive Material research](https://design.google/library/expressive-material-design-google-research) (not fetchable here; via search excerpt); [9to5Google leak, 2025-05-05](https://9to5google.com/2025/05/05/material-3-expressive-leak/); [Dezeen, 2025-05-28](https://dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/); [Google Research paper "Usability Hasn't Peaked"](https://research.google/pubs/usability-hasnt-peaked-exploring-how-expressive-design-overcomes-the-usability-plateau/)

**Samsung One UI (relevant to Galaxy Tab)**
- One UI splits the screen into a top **viewing area** (titles and read-only content, no touch components) and a lower **interaction area** (grouped, logically ordered controls within thumb reach). Tablets and foldables should show more content. — [Samsung One UI Basic layout](https://developer.samsung.com/one-ui/layout/basic.html); [One UI design guide (KOR PDF)](https://www.design.samsung.com/kr/contents/one-ui/download/oneui_design_guide_kor.pdf). Note: the version of these pages is unclear, and no One UI 7/8-specific document was found.

**Apple HIG / Liquid Glass (iOS/iPadOS 26, June 2025; revised iOS/iPadOS 27, June 2026)**
- Liquid Glass responds to Reduce Transparency, Increase Contrast and Show Borders. System components adapt automatically, but custom elements need their own fallbacks. — [Firefox Acorn: iOS 26 and Liquid Glass](https://acorn.firefox.com/latest/mobile/patterns/i-os-26-and-liquid-glass-w2oH48nk); [Apple Liquid Glass tech overview](https://developer.apple.com/documentation/technologyoverviews/liquid-glass)
- iOS 26.1 (Oct 2025) added a Clear/Tinted toggle. — [MacRumors 2025-10-20](https://www.macrumors.com/2025/10/20/ios-26-1-transparency-option-liquid-glass/)
- At WWDC 2026, iOS/iPadOS 27 added a system-wide clear-to-opaque slider for the Liquid Glass effect. iPadOS 27 adds a legibility preview. Apple framed this as a response to user and developer feedback, widely reported as feedback about readability. — [MacRumors 2026-06-10](https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27/); [TweakTown](https://www.tweaktown.com/news/112090/apple-is-adding-a-liquid-glass-slider-in-ios-27-after-a-year-of-user-complaints-about-readability/index.html)

**SAP Fiori (web v1.13x–1.15x; iOS v24.12; Android v26.4)**
- Emphasized (primary) buttons are for the single primary action on a page. Header and footer toolbars use emphasized for primary, ghost for secondary and transparent for negative-path actions. Content toolbars (tables, forms, charts) use transparent buttons. — [Fiori Web Button usage v1.154](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/button/usage); [Action placement](https://www.sap.com/design-system/fiori-design-web/v1-136/foundations/best-practices/global-patterns/action-placement)
- Fiori for iOS: button touch area at least 44pt. Styles are tint, normal and negative. Android styles are tint and neutral. — [Fiori iOS Buttons v24.12](https://www.sap.com/design-system/fiori-design-ios/v24-12/components/buttons/usage); [Fiori Android Button v26.4](https://www.sap.com/design-system/fiori-design-android/v26-4/components/buttons/button/usage)
- Fiori Android recommends one pane for compact and medium windows and two for expanded and large. — [Fiori Android canonical layouts v26.4](https://www.sap.com/design-system/fiori-design-android/v26-4/foundations/adaptive-layout/canonical-layouts)

**IBM Carbon (v11, current)**
- Primary is the principal call to action. Secondary only appears alongside a primary, usually for the negative action (Cancel/Back). Tertiary can stand alone or pair with a primary. Ghost is for the lowest emphasis. Don't mix primary, secondary and tertiary in one group. If a layout needs many actions, prefer low-emphasis (tertiary/ghost) buttons. — [Carbon Button usage](https://carbondesignsystem.com/components/button/usage); [Carbon v10](https://v10.carbondesignsystem.com/components/button/usage/); [Common actions pattern](https://carbondesignsystem.com/patterns/common-actions/)
- "Primary buttons should only appear once per screen (not including header, modal, side panel)". This wording comes only from a hypothes.is annotation of Carbon. — [hypothes.is](https://api.hypothes.is/users/silentkrange)

**Microsoft Fluent 2**
- Use only one primary button per layout, for the most important action, and give it prominent placement (top or left; right in RTL). Appearances are primary, secondary (default), outline, subtle and transparent. — [Fluent 2 Button (web)](https://fluent2.microsoft.design/components/web/react/button/usage); [Fluent 2 Button (Android)](https://fluent2.microsoft.design/components/android/button/usage)

**GOV.UK Design System (and derivative government systems)**
- Default (primary) button for the main call to action. Secondary buttons for secondary calls to action. Warning (red) buttons only for serious, hard-to-undo destructive actions, used very sparingly, and never relying on colour alone. Avoid disabled buttons: they have poor contrast, confuse users and can block keyboard access. — [GOV.UK Button](https://design-system.service.gov.uk/components/button/); [MOD mirror](https://design-system.service.mod.gov.uk/components/button); [gov.gr adaptation](https://guide.services.gov.gr/docs/components/button); [NZ govt design system](https://design-system-alpha.digital.govt.nz/components/Button)

**Accessibility baseline**
- WCAG 2.2 SC 2.5.8 (AA, published 2023): targets at least 24×24 CSS px, or spaced so that 24px circles don't overlap. SC 2.5.5 (AAA): 44×44. — [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)

### Inferences
- Shelf44's target users are Korean public institutions, so KRDS should be the primary yardstick: 44×44px touch, medium 48px default button height (unconfirmed), WCAG 2.1 AA. Fiori, Carbon, Fluent and GOV.UK can back up the button hierarchy: one filled primary per screen or panel, secondary/ghost for the rest, no disabled-looking buttons, red only for destructive actions.
- A Galaxy Tab S7+ held landscape (about 1280dp wide or more) falls in the expanded or large class. Material and Fiori both point to list-detail plus a navigation rail. One UI's viewing/interaction split supports putting frequent actions in the lower-middle area, but Google's data also warns against the extreme bottom corners.
- A field data-entry tool is a sovereign-posture app (see Q3). Carbon, Fiori and Fluent are dense, productivity-first systems and fit better than consumer "expressive" styles.

### Gaps
- I could not open KRDS pages. Official button heights, form/input heights, empty-state and feedback (토스트/알림) patterns, and the current KRDS version/revision date are unconfirmed. A visible "(2025.08)" guideline label in a GitHub summary hints at a 2025 revision, but I found no primary source for it.
- No Salesforce Lightning (SLDS 2 / Cosmos, 2025) or Atlassian button or empty-state guidance came up in searches.
- No One UI 7/8-specific design document was found. Samsung's public guide appears older.
- No design-system empty-state guidance was retrieved this session.
- Apple HIG's 44×44pt minimum hit target is standard, but I did not re-verify it on the HIG page this session (Fiori iOS repeats 44pt).

## Q2. Which 2025–2026 UI trends are risky for legibility and accessibility in field conditions?

### Takeaway
The best-documented risk is translucency (Liquid Glass and glassmorphism). NN/g's 2025 review found that it cuts legibility and target clarity. Apple itself added transparency controls in 26.1 and a clear-to-opaque slider in iOS 27. Expressive motion and shape-shifting controls can also hurt predictability. For an outdoor, gloved or hurried field tool, the safe choices are opaque surfaces, high contrast, still controls and stable layouts.

### Cited Findings
- NN/g ("Liquid Glass Is Cracked, and Usability Suffers in iOS 26", Raluca Budiu, 2025-10-10) made four findings. Translucent controls are hard to see over busy backgrounds, and anything placed on top of something else becomes harder to see. Animated controls that keep moving distract from content. Tab bars feel cramped and target spacing has been loosened. Controls that appear, vanish or move by context hurt learnability. — [NN/g](https://www.nngroup.com/articles/liquid-glass/)
- NN/g on glassmorphism (before 2025): it can create significant accessibility and usability problems if overused. OS settings (Reduce Transparency, Increase Contrast) can remove the blur. — [NN/g Glassmorphism](https://www.nngroup.com/articles/glassmorphism/)
- Other critiques: legibility in translucent areas is "as poor as it has ever been" (Nick Heer). Floating tab bars fade into the background. Translucency has no guardrail comparable to WCAG contrast checks. — [TidBITS on Nick Heer](https://talk.tidbits.com/t/nick-heer-peers-through-liquid-glass/32044); [pimpmytype](https://pimpmytype.com/?p=23406); [UX Collective, "aesthetic entropy"](https://uxdesign.cc/liquid-glass-aesthetic-entropy-your-interface-your-problem-c0f514f7f87f); [Michael Tsai roundup](https://mjtsai.com/blog/?p=49653)
- Apple's own changes: a Clear/Tinted option in iOS 26.1 (Oct 2025), then a clear-to-opaque slider with a legibility preview on iPadOS in iOS/iPadOS 27 (June 2026). — [MacRumors 26.1](https://www.macrumors.com/2025/10/20/ios-26-1-transparency-option-liquid-glass/); [MacRumors iOS 27](https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27/)
- Material 3 Expressive: Google cautions teams to verify with usability research that expressiveness hasn't "gone too far". Its evidence centres on emotional and preference ratings plus speed of spotting the key action. — [Google Design (search excerpt)](https://design.google/library/expressive-material-design-google-research); [Dezeen](https://dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/)
- AI assistants in public services: Korea now has a dedicated 2026-11 MOIS guideline for public AI service UI/UX with 148 checklist items. — [KDI EIEC](https://eiec.kdi.re.kr/policy/materialView.do?num=290028)

### Inferences
- For Shelf44, flag as risky: translucent or blurred panels over photos or lists, low-contrast floating bars, controls that persistently animate or change shape, and controls that move with context. Treat as low-risk: the expressive-style move to bigger, more distinct primary buttons, which Google says speeds up finding the key action. Bento grids and variable fonts are fine for dashboards if contrast and hierarchy hold. They add little to a data-entry tool.
- Any AI feature (for example synonym or department suggestions) should be checked against the 2026 MOIS public AI UI/UX guideline.

### Gaps
- No controlled study was found on sunlight or outdoor readability of translucent UI specifically. NN/g's piece is an expert review, not a measured study.
- No authoritative critiques of bento grids or variable fonts were retrieved. Any claim about them would be opinion.

## Q3. Practical rules from well-known designers

### Takeaway
Cooper's posture concept is the most directly useful frame. A field inventory tool used for long sessions is sovereign: full-screen, conservative visuals, rich feedback, optimised for repeat expert use. The other authors supply rule checklists for hierarchy, signifiers and mode errors. Most of these authors' details were not re-verified this session (see Gaps).

### Cited Findings
- Cooper (*About Face*, 3rd ed. 2007; 4th ed. 2014, chapter "Platform and Posture") names four postures: sovereign, transient, daemonic and parasitic. Sovereign apps hold attention for long periods and should use the full screen, a conservative visual style and rich feedback. Transient apps present a single high-relief function with few controls. The same product can be sovereign for one user and transient for another. — [Wikipedia: Application posture](https://Www.Wikipedia.org/wiki/Application_posture); [MIT/Tidwell: Sovereign Posture](https://www.mit.edu/%7Ejtidwell/language/sovereign_posture.html); [Taylor Univ. slides](https://cse.taylor.edu/~jdenning/classes/sys214/slides/24_PosturePlatform.html); [UX Collective](https://uxdesign.cc/product-posture-sovereign-vs-transient-vs-daemonic-8ecc1f7e6a18)

### Inferences
- Treat Shelf44's main entry screens as sovereign: dense, stable, optimised for experts after the first few uses. Treat occasional dialogs (settings, export) as transient: single focus, few controls.
- Well-known rules that are useful as review lenses. These are from background knowledge and were not re-verified this session; the writer should cite the primary works:
  - Refactoring UI (Wathan & Schoger, 2018): build hierarchy with weight and colour, not only size; de-emphasise secondary content; limit palettes and use spacing scales. (refactoringui.com)
  - Laws of UX (Yablonski, 2nd ed. 2024): Fitts's, Hick's, Jakob's, Miller's and Doherty threshold. (lawsofux.com)
  - Norman (*Design of Everyday Things*, revised 2013): affordances vs signifiers, feedback, mapping, constraints; slips vs mistakes.
  - Raskin (*The Humane Interface*, 2000): modes cause mode errors, so prefer modeless designs or make modes highly visible (quasimodes). This bears directly on Shelf44's earlier "역할·모드 통합" work.
  - Shneiderman's 8 Golden Rules (*Designing the User Interface*): consistency, universal usability, informative feedback, dialogs that yield closure, error prevention, easy reversal, user in control, low memory load.
  - Nielsen's 10 heuristics (1994, updated 2020 on NN/g).
  - Dieter Rams' 10 principles ("as little design as possible").
  - Josh Clark (*Designing for Touch*, 2015): thumb zones; on tablets, hands grip the sides, so controls go toward the side and top edges rather than bottom centre.
  - Brad Frost (*Atomic Design*, 2016): atoms, molecules, organisms, templates, pages, used for component consistency.

### Gaps
- Searches did not return verifiable primary sources for Refactoring UI, Laws of UX, Norman, Raskin, Shneiderman, Rams, Josh Clark or Brad Frost. The summaries in Inferences are background knowledge and need citations before use in a formal report. Suggested primary URLs: refactoringui.com, lawsofux.com, nngroup.com/articles/ten-usability-heuristics/, cs.umd.edu/~ben/goldenrules.html, atomicdesign.bradfrost.com.

## Q4. Expert review methods: heuristic evaluation, cognitive walkthrough, severity, KLM, SUS/UMUX-Lite, critique structure

### Takeaway
Run a heuristic evaluation with 3–5 independent evaluators against Nielsen's heuristics. Rate severity separately on NN/g's 0–4 scale. Add a cognitive walkthrough of the key tasks (new list entry, record edit) using its four yes/no questions per step. Estimate entry-time savings with KLM. Measure later with SUS (benchmark mean 68) or UMUX-Lite/UX-Lite.

### Cited Findings
- Heuristic evaluation: Nielsen & Molich, CHI 1990. — [paper PDF](https://blogs.fu-berlin.de/hci2023/files/2023/06/Nielsen-and-Molich-1990-Heuristic-evaluation-of-user-interfaces.pdf); [Nielsen, "Finding usability problems through heuristic evaluation", CHI '92](https://course.khoury.northeastern.edu/is4300sp13/ssl/articles/p373-nielsen.pdf)
- 3–5 evaluators recommended. One evaluator finds about 35% of problems and five find about 75%; this figure comes from a Cornell course slide, not a primary paper. More than 5 gives diminishing returns. — [Wikipedia](https://Www.Wikipedia.org/wiki/Heuristic_evaluation); [Cornell slides](https://kharms.infosci.cornell.edu/downloads/cse-556a/10-heuristic-evaluation.pdf); [NN/g theory](https://nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/theory-heuristic-evaluations/)
- Severity scale 0–4: 0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 catastrophe. Rate after the sessions, with each evaluator rating independently. A single evaluator's severity ratings are unreliable. — [NN/g Severity Ratings](https://www.nngroup.com/papers/heuristic/severityrating.html)
- Cognitive walkthrough: Wharton, Rieman, Lewis & Polson (1994, in Nielsen & Mack, *Usability Inspection Methods*). Four yes/no questions per task step: will the user try to achieve the right effect, notice the correct action is available, associate the action with the effect, and see progress after the action. Exact wording is partly confirmed. — [Wharton et al. PDF](https://course.khoury.northeastern.edu/is4300sp13/ssl/articles/p381-wharton.pdf); [Wikipedia](https://en.wikipedia.org/wiki/Cognitive_walkthrough); [Userfocus](https://medium.com/@userfocus/the-4-questions-to-ask-in-a-cognitive-walkthrough-55d547a0644a)
- KLM (Card, Moran & Newell, CACM 1980; book 1983). Operators: K = 0.12s (good typist) to 1.2s (non-typist), 0.28s for typical users; P (point) = 1.10s; H (home) = 0.40s; M (mental) = 1.35s; R/W = system response time. — [Wikipedia KLM](https://en.wikipedia.org/wiki/Keystroke-level_model); [UMD KLM notes](https://www.cs.umd.edu/~golbeck/INST631/KSM.pdf)
- SUS: mean is about 68 across 500 products (50th percentile; not a pass mark). UMUX-Lite is put on the same 0–100 scale and tracks SUS closely. UX-Lite runs about 3 points higher than SUS. The current UX-Lite reference median is 78.8. — [MeasuringU Grading Scales for the UX-Lite](https://measuringu.com/grading-scales-for-the-ux-lite); [MeasuringU SUS](https://measuringu.com/?p=170); [Bentley UXC](https://bentley.edu/centers/user-experience-center/what-every-client-should-know-about-sus-scores)

### Inferences
- Suggested review protocol for Shelf44:
  1. Define 3–5 key field tasks.
  2. Run a cognitive walkthrough per task.
  3. Run an independent heuristic pass (Nielsen 10 + KRDS + tablet/touch checks: 44px, reach zones, no translucency).
  4. Merge findings, then rate severity 0–4 independently.
  5. Build KLM estimates for the old vs new entry flows. Touch adaptation: treat a tap as P plus a short K-like press; this is an approximation, because KLM was built for keyboard and mouse.
  6. Plan SUS or UMUX-Lite with real staff later.
- For a design critique: state the goal and user first, then give observations tied to a heuristic or guideline, then severity, then a suggested fix. This matches the "most important first" structure used in heuristic reports.

### Gaps
- No primary source was retrieved for touch-specific KLM operator values (for example Holleis et al. 2007, mobile KLM). This needs adding if touch timing estimates are reported.
- No source on design-critique structure (for example Connor & Irizarry, *Discussing Design*) was retrieved.

## Q5. Field-service app references, and archive/library inventory tools

### Takeaway
Field-service platforms converge on offline-first: data cached on the device, manual and automatic sync, and work continuing without signal. Microsoft and ServiceNow document this well. No usable public UX guidance was found for SAP FSM, Salesforce Field Service, or archive inventory tablet tools.

### Cited Findings
- Dynamics 365 Field Service mobile is offline-first by default. An admin-set offline profile pushes key data to the device, and technicians can trigger a manual sync. An online mode was added later for users who switch with connectivity (the example given: 5G in the morning, none by lunch). — [MS Learn mobile overview](https://learn.microsoft.com/dynamics365/field-service/mobile/overview); [Work offline](https://learn.microsoft.com/en-us/dynamics365/field-service/mobile-power-app-system-offline); [MS Dynamics blog](https://www.microsoft.com/en-us/dynamics-365/blog/?p=195295)
- ServiceNow FSM mobile lets technicians plan, work and finish tasks offline. Data is stored on the device and syncs when it reconnects. It runs on the ServiceNow mobile platform alongside the Agent app. — [ServiceNow docs](https://www.servicenow.com/docs/r/field-service-management/mobile-experience-fsm.html)
- Salesforce Field Service: only a marketing page claims offline connectivity. — [Salesforce](https://www.salesforce.com/form/kw/mobile-field-service/)
- ServiceTitan's field app documents its offline capabilities. — [ServiceTitan](https://help.servicetitan.com/mobile/docs/servicetitan-field-mobile-app-offline-capabilities.md)

### Inferences
- Shelf44 review criteria taken from these products: always-visible sync and offline status, clear "saved locally / not yet synced" feedback, and no data loss when the app is interrupted.

### Gaps
- No SAP Field Service Management mobile UX documentation was found.
- No archive, records or library inventory tablet tools with published UX guidance were found. Shelf-audit or RFID inventory apps would need a separate search.
