# Tablet navigation structure and information architecture (about 10 sections, 2 role modes)

Scope: a tablet productivity web app with about 10 top-level sections (start, input, ledger check, list tidy, shelf move, templates/shelves, temp labels, output, progress dashboard, shelf drawing/3D). It has two role modes: field worker mode with 3 to 4 items, and admin mode with all items. The target is landscape tablets at 840–1200dp (for example a Galaxy Tab S7+ in landscape).

Research-access note: the sandbox network blocked m3.material.io, nngroup.com, fluent2.microsoft.design, developer.samsung.com, sap.com, cs.umd.edu and cs.ubc.ca. Material guidance below comes from developer.android.com, which mirrors and links the M3 guidance. Apple guidance comes from the HIG JSON source on developer.apple.com, read in full. NN/g, Samsung, Fluent 2 and SAP findings come from search-result summaries only. They are marked as such and should be checked before anyone quotes them verbatim.

---

## 1. What Material 3, Samsung One UI, Apple iPadOS HIG and Fluent 2 recommend for about 10 destinations on 840–1200dp screens

### Takeaway
The four systems agree on a few points:
- Use a persistent, left-edge vertical navigation on landscape tablets. In Material 3 that is a navigation rail, or since M3 Expressive (2025) an *expanded* wide rail, which replaces the navigation drawer. In Apple's system it is a sidebar or a tab bar that converts to a sidebar. In Fluent 2 it is the Nav pane.
- No system endorses 10 flat, equally weighted items. Material puts the rail at 3–7 destinations and suggests the modal expanded rail above 4. Apple says "fewer tabs is easier", avoid overflow "More" tabs, and aim for 5 or fewer default tabs. Apple also says to group sidebar items with at most 2 levels and short group titles.
- So about 10 items should be split into labeled groups, or reduced per role.

### Cited Findings
**Window size classes (Android/Material)**
- Width breakpoints: Compact < 600dp; Medium 600–840dp ("93.73% of tablets in portrait"); Expanded 840–1200dp ("97.22% of tablets in landscape"); Large 1200–1600dp ("Large tablet displays"); Extra-large ≥ 1600dp (desktop). The large and extra-large classes were added beyond the original M3 three. Size classes describe the *window*, not the device, and should not drive "isTablet" logic, because split-screen and resizing change them at runtime. — [Android Developers: Use window size classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)
- Google advises optimizing first for expanded width, then deciding on medium. — [same](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)

**Navigation component per size class (Material/Android)**
- "In an expanded window, such as a full screen app on a tablet, a navigation rail alongside the app is usually a better choice since the navigation controls are easier to reach while holding the left and right sides of the device." `NavigationSuiteScaffold` defaults to a navigation bar when width or height is compact, and a navigation rail for everything else. A permanent drawer can be substituted for expanded widths. — [Android Developers: Build adaptive navigation](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation)
- Use navigation rails for "Top-level destinations that need to be accessible anywhere in an app", "Three to seven main destinations", and "Tablet or desktop layouts." — [Android Developers: Navigation rail](https://developer.android.com/develop/ui/compose/components/navigation-rail)
- M3 Expressive adds `WideNavigationRail` and `ModalWideNavigationRail`, with collapsed and expanded states toggled by a menu button. The expanded rail can be standard (beside content) or modal (overlapping content). "If there are more than four destinations, consider using a modal expanded navigation rail instead." The menu button must announce its expanded or collapsed state for accessibility. — [Android Developers: Navigation rail, M3 Expressive update](https://developer.android.com/develop/ui/compose/components/navigation-rail)
- The expanded rail replaces the navigation drawer, which is being deprecated under M3 Expressive. Google wants apps to move to the expanded rail, which has "mostly the same functionality" as the drawer and adapts better across size classes. — [9to5Google, May 2025](https://9to5google.com/2025/05/14/material-3-expressive-navigation/); SAP Fiori for Android, M3 rail and drawer usage pages, seen only as search summaries: [rail](https://www.sap.com/design-system/fiori-design-android/v26-4/components/m3-standard-components/navigation-rail/usage), [drawer](https://www.sap.com/design-system/fiori-design-android/v26-4/components/m3-standard-components/navigation-drawer/usage)

**Samsung One UI (large screen)**. Search summaries only; the host was blocked.
- Compact widths use bottom navigation, medium widths use a navigation rail, and expanded widths use a rail or a standard drawer.
- "On large screens, keep the full navigation drawer visible to make navigation more intuitive."
- "By keeping the menu on the screen all the time, users are able see more and navigate quickly without switching screens."
- Use a triple-pane layout for tablets in landscape.
- Users are unhappy when an app is simply stretched.
- Support rail, dual-pane and triple-pane layouts by size and orientation.
- Source: [Samsung Developers: Layout design for large screens](https://developer.samsung.com/one-ui/largescreen-and-foldable/large_screen_layout.html); [One UI large screen intro](https://developer.samsung.com/one-ui/largescreen-and-foldable/intro.html)

**Apple iPadOS HIG (tab bars, sidebars). Change logs cover Liquid Glass (July 2025, Dec 2025) and June 2026 updates.**
- iPadOS: "The system displays a tab bar near the top of the screen… fixed, or with a button that converts it to a sidebar. Prefer a tab bar for navigation… If your app is more complex, you can provide the option to convert the tab bar to a sidebar so people can access a wider set of navigation options." — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- "Use the appropriate number of tabs… it's generally easier to navigate among fewer tabs. Where available, consider a sidebar or a tab bar that adapts to a sidebar… for an app with a complex information structure." — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- "Avoid overflow tabs… The More tab makes it harder for people to reach and notice content on tabs that are hidden." — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- "Don't disable or hide tab bar buttons, even when their content is unavailable… makes your app's interface appear unstable and unpredictable. If a section is empty, explain why." This bears directly on role modes; see section 3. — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- "Use a tab bar to support navigation, not to provide actions… use a toolbar instead." "Make sure the tab bar is visible when people navigate… If you hide the tab bar, people can forget which area of the app they're in." — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- Labels: "Include tab labels… Use single words whenever possible." Badges should be reserved for critical information. — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- Customization: "Let people customize the tab bar… If you let people select their own tabs, aim for a default list of five or fewer." — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- Sidebars:
  - "Group hierarchy with disclosure controls if your app has a lot of content."
  - "In general, show no more than two levels of hierarchy in a sidebar… deeper → use a split view with a content list."
  - "use succinct, descriptive labels to title each group."
  - "When possible, let people customize the contents of a sidebar."
  - "Avoid hiding the sidebar by default to ensure that it remains discoverable."
  - Use familiar symbols.
  - iPadOS: "Consider using a tab bar first… the tab bar's convertible sidebar-style appearance can provide access to content that people use less frequently."
  - Liquid Glass: sidebars "float above content in the Liquid Glass layer."
  - Source: [Apple HIG: Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars)

**Microsoft Fluent 2 (web Nav)**. Search summaries only; the host was blocked.
- Nav supports only one level of nesting.
- Default width is 260px, and the Nav becomes an overlay drawer at 640px.
- Icons are recommended, but can be dropped if there are too many items to pick icons for.
- No numeric item limit was found.
- The older Fluent UI v8 best-practice doc says "too many items in the Nav is indicative of an app that is poorly organized."
- Sources: [Fluent 2 Nav usage](https://fluent2.microsoft.design/components/web/react/core/nav/usage); [Fluent UI v8 Nav best practices](https://cdn.jsdelivr.net/npm/@fluentui/react-examples@8.34.4/src/react/Nav/docs/NavBestPractices.md)

### Inferences
- At 840–1200dp landscape, the platform-consistent choice for Android (Galaxy Tab) is a persistent leading-edge rail. Ten items exceed the rail's 3–7 guidance. Two Material-sanctioned options follow:
  - (a) A standard, non-modal **expanded rail** with section headers, showing all 10 labeled items in admin mode. This is the drawer replacement, and Samsung's "keep full navigation visible" fits it.
  - (b) A **collapsed rail** holding the 5–7 most-used items plus a menu button that opens the expanded (modal) rail for the rest.
- Top tabs: Apple's iPadOS tab bar sits at the top and holds about 5 items. Ten top tabs would overflow and fall into the "More"-tab problem Apple warns against.
- A bottom bar is a compact-width pattern on every system cited; it is not intended for expanded widths.
- In field-worker mode (3–4 items), a rail of 3–4 labeled items is squarely within guidance. It is also the configuration all systems treat as the easiest.
- Suggested grouping of the 10 sections into 3 or 4 labeled groups, following Apple's "succinct group titles" and the ≤2-level limit:
  - **Work:** start, input, ledger check, list tidy, shelf move
  - **Prepare/assets:** templates/shelves, temp labels, shelf drawing/3D
  - **Results:** output, progress dashboard

### Gaps
- I could not read the m3.material.io rail and drawer pages directly. Exact Expressive specs (expanded rail width, maximum items, section header guidance) are unverified.
- Samsung One UI and Fluent 2 claims come from search summaries. They should be re-checked on the source pages.
- I found no iPadOS 26-specific numeric limit for sidebar items.

---

## 2. Empirical HCI findings: breadth vs depth, hidden navigation, icon+label, frequency ordering, Hick–Hyman

### Takeaway
The research consistently favors **moderate breadth and shallow depth (about 2 levels)** over deep trees. It also finds that the "7±2" limit does **not** apply to visible menus. In Larson and Czerwinski's study, 16–32 visible top-level links beat 8. The deciding factor is label quality ("scent").

Hiding navigation behind a hamburger or drawer measurably reduces discoverability and slows people down. The effect was larger on wide (desktop) screens, which tablets in landscape resemble.

### Cited Findings
- **Larson & Czerwinski (CHI 1998):**
  - Setup: three sites with 512 documents each: 8×8×8 (3 levels of 8), 16×32, and 32×16.
  - Result: "users performed reliably slowest and were most lost when the number of links was held to 8. Users were fastest and least lost with the website with 16 top-level items, but was not reliably faster than the website with 32 top-level items."
  - On short-term memory: "When picking between web links subject's short-term memory does not appear to be an important factor. Instead, it is far more important to ensure that the labeling is good enough…"
  - Source: [Czerwinski & Larson, "Cognition and the Web" chapter (Microsoft Research PDF)](https://www.microsoft.com/en-us/research/wp-content/uploads/2002/01/HFandtheWebChapter.pdf); paper record: [MSR publication page](https://www.microsoft.com/en-us/research/publication/web-page-design-implications-memory-structure-scent-information-retrieval/)
- Secondary summaries of Larson & Czerwinski describe the outcome as "medium condition of depth and breadth outperformed the broadest shallow structure" and advise "no more than two levels of traversal." — [Human Factors International newsletter](https://www.humanfactors.com/newsletters/breadth_vs_depth_we_revisit_this_question.html)
- **Kiger (1984):** 64 end nodes in 2×6, 4×3, 8×2, 16×4 and 4×16 structures (IJMMS 20(2):201–213). It is widely summarized as finding broad, shallow structures (8×2) fastest. **Zaphiris & Mtei (1997)** replicated it on the web and found 8×2 fastest to search. This comes from search-result summaries; the original abstract was not read. — [Zaphiris 2000, Depth vs Breadth (PDF)](https://ktisis.cut.ac.cy/bitstream/20.500.14279/2872/6/Zaphiris2000-Depth_Vs_Breath.pdf); [TU Graz survey on breadth vs depth](https://courses.isds.tugraz.at/iaweb/surveys/ws2011/g4-survey-breadth-depth.pdf)
- **NN/g hidden-navigation study (2016).** Search-result summaries only; the host was blocked.
  - 179 participants, 6 sites, desktop and phone.
  - "Discoverability is cut almost in half by hiding a website's main navigation."
  - The penalty was larger on desktop than on mobile.
  - NN/g's timing chart: desktop hidden navigation took 31 s vs. 23 s (combo) and 26 s (visible); mobile took 26 s vs. 24 s (hidden vs. combo).
  - A secondary source (Smart Insights) reports "39% slower on desktop, 15% slower on mobile" and a "20% drop in discoverability", which conflicts with "cut almost in half". The metrics may differ, so check the primary source.
  - Sources: [NN/g: Hamburger Menus and Hidden Navigation Hurt UX Metrics](https://www.nngroup.com/articles/hamburger-menus/); [NN/g: Find navigation on desktop, not hamburger](https://www.nngroup.com/articles/find-navigation-desktop-not-hamburger/); [NN/g: mobile](https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/); [methodology](https://www.nngroup.com/articles/hidden-navigation-methodology/); [Smart Insights summary](https://www.smartinsights.com/digital-marketing-strategy/are-hamburger-menus-hidden-navigation-good-for-ux/)
- **Visible labels:** Apple says to include tab labels, using single words where possible. Apple toolbars prefer symbols, except where an action is poorly represented by a symbol, and Apple warns against mixing text-labeled and symbol actions side by side. — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars); [Apple HIG: Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- **Ordering:** Apple says to group toolbar items "logically by function and frequency of use" and to prioritize the "commands people are most likely to want." — [Apple HIG: Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)

### Inferences
- For about 10 sections, showing all of them as visible, labeled items in one level with group headers is supported by the breadth research. Visible breadth of 10 is well below the 16–32 range that performed best.
- Splitting the 10 sections into deep sub-menus, or hiding them behind a hamburger, is what the evidence argues against.
- Label clarity ("scent") matters more than item count. Terse domain terms ("목록 정리" for list tidy, "철 이동" for shelf move) should be tested with field workers.
- On a landscape tablet, which behaves like the desktop condition, the hidden-navigation penalty is likely closer to the desktop numbers. This is an inference; no tablet-specific condition was tested in the NN/g study.

### Gaps
- Miller (1981), Hick–Hyman applied to menus, and Laws of UX entries were not retrieved within the tool budget. A secondary snippet claims "Miller, 1981; Kiger, 1984; Tullis, 1985 fail to show an advantage… with increased depth", but I could not attribute it to a specific opened page, so it is not cited.
- General knowledge, not verified this session: Hick's law predicts logarithmic choice time only for unfamiliar or unpracticed choices. Experts with stable layouts rely on spatial memory instead.
- I found no tablet-specific empirical study on rail vs. top tabs.

---

## 3. Role-based UIs, multi-layer interfaces, progressive disclosure, training wheels, adaptive vs adaptable menus

### Takeaway
The evidence supports **user-controlled, stable layers**: a reduced field-worker layer that people can step out of on purpose. It argues against system-driven adaptive reordering.

Static and adaptable menus beat adaptive ones on speed. Users preferred adaptable menus and were disoriented by changing layouts. Training-wheels interfaces that block advanced or error-prone functions speed early learning and do not hurt later advanced performance.

### Cited Findings
- **Shneiderman, "Promoting universal usability with multi-layer interface design" (ACM CUU 2003):**
  - Novices "begin with a limited set of features at layer 1" and can stay there or "move up to higher layers when needed or when they have time to learn more."
  - Worked examples: a word processor with 8 layers and an interactive map with 3 layers.
  - Source: [UMD LCCD record](https://lccd.umiacs.umd.edu/node/17331); [PDF](https://www.cs.umd.edu/~ben/ACM-CUU2003.pdf), not opened because the host was blocked; [DRUM tech report](https://drum.lib.umd.edu/items/90921200-6f02-4f5b-904a-34b87dba9895)
- **Carroll & Carrithers (1984), "Training wheels in a user interface" (CACM):**
  - Making common error states unreachable "afforded substantially faster learning coupled with better learning achievement and better performance on a comprehension post-test."
  - The control group spent "almost a quarter of their time recovering from the error states" that the training interface blocked.
  - Nielsen's summary: time on task was 26% faster (study 1) and 21% faster (study 2). On later advanced tasks, the training-wheels group performed better.
  - Sources: [IBM Research record](https://researcher.watson.ibm.com/publications/training-wheels-in-a-user-interface); [PSU: Blocking learner error states (Human Factors 1984)](https://pure.psu.edu/en/publications/blocking-learner-error-states-in-a-training-wheels-system/); [NN/g: Training wheels UI](https://www.nngroup.com/articles/training-wheels-user-interface/) (summary only)
- **Findlater & McGrenere (CHI 2004), static vs. adaptive vs. adaptable split menus, 27 participants:**
  - "The static menu was found to be significantly faster than the adaptive menu," and under certain conditions "the adaptable menu was… significantly faster than the adaptive menu but not significantly different from the static menu."
  - Most users preferred the adaptable menu.
  - Gajos et al. (AVI 2006) summarize that users reported disorientation from changing adaptive interfaces.
  - Sources: [Findlater 2004 PDF (UBC)](https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf), via search abstract; [Gajos et al. AVI 2006](https://kgajos.seas.harvard.edu/papers/kgajos-avi06.pdf)
- **Platform guidance on customization and stability:**
  - Apple: let people customize the tab bar and sidebar.
  - Apple: don't hide or disable tab bar buttons, because it makes the UI "unstable and unpredictable."
  - Apple's toolbar customization suits apps "that include advanced functionality that not everyone needs" and long sessions.
  - Sources: [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars); [Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars); [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)

### Inferences
- A "field worker mode / admin mode" switch maps directly onto a two-layer multi-layer interface. It is also an *adaptable* design: the user or organization chooses the mode, and the system does not infer it. That matches the Findlater & McGrenere preference and speed results.
- Apple's "don't hide tabs" rule targets unpredictable, state-dependent hiding *within* one configuration. An explicit, user-visible mode is a different case, because it is a stable layer. To limit disorientation:
  - (a) Always show the current mode in a persistent place.
  - (b) Keep the field items in the **same order and position** in both modes, so admin mode adds items rather than reshuffling them.
  - (c) Offer a clear "show all / admin" switch instead of silently swapping layouts.
- Avoid auto-reordering the rail by usage frequency. Use a fixed default order, optionally customizable.

### Gaps
- I found no empirical study specifically on role-based mode toggles in field or warehouse tablet apps.
- The Findlater statistics are from the abstract only. The full paper was blocked.

---

## 4. Placement of global status (save state, location) and primary actions; context bars; breadcrumbs

### Takeaway
Location and title belong in a persistent top bar (toolbar) at the leading edge. One prominent primary action goes on the trailing edge. Navigation stays visible so users don't lose their place.

Item actions belong in a toolbar, not in the navigation. Keep toolbar groups to about 3 or fewer. Do not put critical actions at the bottom of a sidebar.

### Cited Findings
- Toolbars: "act on content in the view, facilitate navigation, and help orient people"; they contain the title, navigation controls and actions. — [Apple HIG: Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- Titles:
  - "Provide a useful title for each window. A title helps people confirm their location."
  - "Don't title windows with your app name."
  - "keep the title under 15 characters."
  - Source: [Apple HIG: Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- Primary action: "Use the .prominent style for key actions such as Done or Submit… Only specify one primary action, and put it on the trailing side of the toolbar." — [Apple HIG: Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- Groupings:
  - Leading edge holds back, sidebar toggle, title and the document menu; it is not customizable.
  - Center holds common controls; these are customizable and collapse into overflow first.
  - Trailing edge holds "important items that need to remain available," inspectors, search, the More menu and the primary action; it stays visible at all widths.
  - "Minimize the number of groups… aim for a maximum of three."
  - "Group navigation controls and critical actions like Done, Close, or Save in dedicated, familiar, and visually distinct sections."
  - Source: [Apple HIG: Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- Keep navigation visible: "If you hide the tab bar, people can forget which area of the app they're in." — [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- macOS sidebar note, by analogy: "Avoid putting critical information or actions at the bottom of a sidebar." — [Apple HIG: Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars)
- Material rail has a header slot for a menu button or FAB, so the primary creation action can sit at the top of the rail. — [Android Developers: Navigation rail](https://developer.android.com/develop/ui/compose/components/navigation-rail)

### Inferences
- A top bar pattern for this app:
  - Leading: section title / current shelf or ledger context.
  - Center: section-specific tools.
  - Trailing: save-state indicator ("저장됨 · 12:03", meaning "Saved · 12:03"), mode badge, search/command button, and one primary action.
- Breadcrumbs only make sense if a section has depth beyond 2. With a ≤2-level structure, the title plus the selected rail item is enough location cue.

### Gaps
- I found no authoritative 2025–26 source specifically on auto-save status indicators or breadcrumbs inside tablet apps. Material's top app bar guidance was blocked.

---

## 5. List-detail and supporting-pane canonical layouts

### Takeaway
Material defines three canonical layouts: list-detail, supporting pane and feed.
- **List-detail** fits sections like ledger check, list tidy and shelf move: a list of items whose details are meaningful on their own.
- **Supporting pane** fits input, label or template editing, and shelf drawing. The main area takes about 70% and a tools or preview pane takes about 30% at expanded width.
- **Feed** fits the progress dashboard and template galleries.

### Cited Findings
- List-detail:
  - At expanded width, list and detail are side by side. At medium and compact width, one pane shows at a time and Back returns to the list.
  - On resize, state is preserved: narrowing keeps the detail visible, and widening shows the list with the item selected.
  - "Ideal for… contact managers… or any app where the content can be organized as a list of items."
  - Source: [Android Developers: Canonical layouts](https://developer.android.com/guide/topics/large-screens/large-screen-canonical-layouts)
- Supporting pane:
  - "The primary display area occupies… typically about two thirds."
  - "For medium width, split… equally… For expanded width, give 70% of the space to the main content, 30% to the supporting content."
  - At compact widths, the pane moves below the content or into a bottom sheet.
  - Supporting content is "meaningful only in relation to the primary content", unlike list-detail.
  - Use cases include productivity documents with comments and "a media editing tool with palettes, effects, and other settings."
  - Source: [Android Developers: Canonical layouts](https://developer.android.com/guide/topics/large-screens/large-screen-canonical-layouts)
- Feed: a grid of equivalent cards that adapts its columns (for example `GridCells.Adaptive(minSize=180.dp)`). Grouping is shown by size and position. — [same](https://developer.android.com/guide/topics/large-screens/large-screen-canonical-layouts)
- Samsung recommends triple-pane layouts for landscape tablets, from search summaries. — [Samsung Developers](https://developer.samsung.com/one-ui/largescreen-and-foldable/large_screen_layout.html)
- Apple: if hierarchy goes deeper than 2 levels, "consider using a split view interface that includes a content list between the sidebar items and detail view." — [Apple HIG: Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars)

### Inferences
- Rail (about 80dp collapsed) plus list (about 320–360dp) plus detail works on 1200dp-wide screens. At about 840–960dp, an expanded rail (about 220–360dp) plus list-detail gets tight.
- So consider collapsing the rail automatically when a list-detail section is open. Apple's macOS guidance recommends auto-hiding the sidebar on resize, and the M3 collapsed/expanded states support this.

### Gaps
- The exact M3 Expressive expanded-rail width was not verified. The 220–360dp figure is from general knowledge, not a fetched source.

---

## 6. Secondary actions: overflow menus, toolbars, command palettes

### Takeaway
Put actions in toolbars, not navigation, and use a single "More" overflow only when needed. Command palettes (Cmd/Ctrl+K) are a strong *supplementary* path for a feature-rich app: they make commands discoverable by search and teach shortcuts.

The evidence for palettes is practitioner-level, not controlled studies. On a touch tablet they must not be the only route to a feature.

### Cited Findings
- Apple:
  - "Choose items deliberately to avoid overcrowding… define which items move to the overflow menu as the toolbar becomes narrower."
  - "Add a More menu to contain additional actions… only add this menu if you really need it."
  - iPadOS adds overflow automatically, so don't add one manually.
  - Consider letting people customize the toolbar.
  - Source: [Apple HIG: Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- Command palettes:
  - Popularized by VS Code, Superhuman and Linear.
  - Superhuman: "with a command palette, keyboard shortcuts are easy to discover and explore." — [Superhuman blog](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)
  - Retool calls it "a hybrid between pure command line interfaces and more discoverable GUIs." — [Retool blog](https://retool.com/blog/designing-the-command-palette)
  - Mobbin notes most apps bind it to Cmd+K or Cmd+P. — [Mobbin glossary](https://mobbin.com/glossary/command-palette.md)
  - Recommended practices: show recent commands when empty, and group commands by category.
  - Warning: the pattern "is not yet well-known or universal." — search summaries of [UX patterns: command palette](https://skills.sh/thedaviddias/ux-patterns-for-developers/command-palette) and [Outdraw UX patterns](https://outdraw-academy.gitbook.io/ux-patterns/command-palette)
  - Further discussion: [MacStories, "Command-K bars as a modern interface pattern"](https://www.macstories.net/linked/command-k-bars-as-a-modern-interface-pattern/); [Maggie Appleton: command bar](https://maggieappleton.com/command-bar)

### Inferences
- For admins with a hardware keyboard on the tablet, a Ctrl+K palette that searches both sections and actions gives fast access to all 10 sections plus deep actions, without adding navigation items.
- It should also be reachable from a visible search button in the top bar for touch-only use.
- Field-worker mode probably shouldn't depend on it.

### Gaps
- I found no controlled HCI study measuring command-palette efficiency or discoverability vs. menus, and no usage data from Linear or Superhuman.
