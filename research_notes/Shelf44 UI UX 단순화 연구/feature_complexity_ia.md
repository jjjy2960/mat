# Managing feature complexity and information architecture (HCI evidence and practitioner patterns)

> Method note: these notes come from about 18 web searches. Direct page fetches failed because www.dgp.toronto.edu, www.cs.ubc.ca and www.nngroup.com are not in the session's allowed hosts. Most figures below therefore come from abstracts, search excerpts and secondary summaries, not from full papers. Where a number could not be checked against the full text, it is marked "(excerpt)". Context: Shelf44, an offline Korean tool for records-center staff with 10 tabs, a modal of about 30 admin tools, field and admin modes, and PC, tablet and phone layouts.

## 1. Feature bloat evidence: bloat studies, adaptable vs adaptive interfaces, multi-layer interfaces, training wheels, older adults

### Takeaway
Bloat is real but subjective. Many users feel overwhelmed by unused features, yet most do not want a "basic-only" product. The best-supported remedy is layering: a small, stable default layer (adaptable or multi-layer), with the full feature set still reachable. Reduced-function starting layers improve novice and older-adult performance in controlled studies. Menus that automatically reorder themselves ("adaptive" menus) are riskier than ones the user controls or than stable designs.

### Cited Findings
- **McGrenere & Moore (GI 2000), study design:** 53 users of MS Word (Office 97) drawn from the general population. The default Word interface had 265 functions. — [GI 2000 proceedings](https://graphicsinterface.org/proceedings/gi2000/gi2000-25); [PDF](https://www.dgp.toronto.edu/~joanna/papers/gi_2000_bloat.pdf)
- **Bloat findings (summary excerpt):** "a significant percentage of users are having a negative experience with the vast number of features," while "the majority of users would not choose a word processor that gave them only the basic features." The paper separates "objective" bloat (functions nobody uses) from "subjective" bloat (functions a particular user does not want). — [McGrenere PhD thesis 2002, UBC](https://www.cs.ubc.ca/~ksbooth/PUB/docs/JMcGrenere2002.pdf) (excerpt)
- **Recommendations:** remove functions nobody uses, and move rarely used functions out of top-level menus. One fixed interface cannot fit everyone, so "a suite of interfaces is necessary." — [GI 2000 PDF](https://www.dgp.toronto.edu/~joanna/papers/gi_2000_bloat.pdf) (excerpt)
- **McGrenere, Baecker & Booth (CHI 2002), "An Evaluation of a Multiple Interface Design Solution for Bloated Software":** the prototype was a front end to Word with two interfaces: a personal interface the user customizes to hold only the features they want, and the full default interface, with one-click switching. A field study compared it with Word's adaptive menus (Office 2000 personalized menus). Users preferred the personal interface and used it more than the factory version. — [thesis/paper PDF](https://www.cs.ubc.ca/~ksbooth/PUB/docs/JMcGrenere2002.pdf); summary in [Findlater & McGrenere 2004](https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf) (excerpt; exact numbers not retrieved)
- **Findlater & McGrenere (2004):** "given an easy-to-use customization facility, the majority of participants were able to customize their personal interfaces according to the functions they used." — [findlater2004.pdf](https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf) (excerpt)
- **Ephemeral adaptation (Findlater, Moffatt, McGrenere & Dawson, CHI 2009, Best Paper):**
  - Design: predicted menu items appear instantly and the rest fade in gradually, so item positions never change.
  - Results: two lab studies with 48 participants. Ephemeral menus were faster than static menus when prediction accuracy was high (about 79%) and not significantly slower when accuracy was low. They were also faster than adaptive highlighting.
  - Caveat: one CHI reviewer doubted that about 79% accuracy is realistic in practice.
  - Sources: [paper PDF](https://www.cs.ubc.ca/labs/edapt/papers/findlater2009.pdf); [DOI](https://www.doi.org/10.1145/1518701.1518956); [reviews](https://www.cs.ubc.ca/~cs544/Fall2009/Paper2Sample_CHI2009Reviews_ephemeralAdaptation.pdf)
- **Shneiderman (CUU 2003), "Promoting Universal Usability with Multi-Layer Interface Design":** first-time and novice users start with a limited feature set at layer 1 and move to richer layers as they are ready. The paper illustrates this with an 8-layer word processor and a 3-layer interactive map, and weighs the arguments for and against. — [PDF](https://www.cs.umd.edu/~ben/ACM-CUU2003.pdf); [UMD repository](https://drum.lib.umd.edu/handle/1903/6510)
- **Carroll & Carrithers (CACM 1984), "Training wheels in a user interface":**
  - Design: a word processor limited to basic functions, with 7 common error states blocked.
  - Results: 12 novice office temporaries (6 per condition). The training-wheels group was about 21% faster and had a higher overall success rate.
  - Errors: the blocked errors could not happen, but other (non-blocked) errors were about the same in both groups. Training-wheels users recovered from errors faster over time.
  - Caveat: the sample is very small.
  - Sources: [CACM](https://cacmb4.acm.org/magazines/1984/8/10472-training-wheels-in-a-user-interface); [IBM Research](https://researcher.watson.ibm.com/publications/training-wheels-in-a-user-interface); [Human Factors companion paper](https://sage.cnpereading.com/doi/10.1177/001872088402600402)
- **Leung, Findlater, McGrenere, Graf & Yang (ACM TACCESS 2010), "Multi-Layered Interfaces to Improve Older Adults' Initial Learnability of Mobile Applications":**
  - Design: a 2-layer smartphone address book, starting with a reduced-function layer.
  - Results: with the layered version, older adults finished tasks faster, made fewer errors and rated the interface as less complex. Younger adults performed about the same in both versions.
  - Motivation cited: a 2005 UK survey found only 51% of phone owners aged 65+ could store a new contact, and 29% could send a text.
  - Exact effect sizes were not retrieved.
  - Sources: [PDF](https://www.cs.ubc.ca/labs/edapt/papers/leung2010.pdf); [DOI](https://doi.org/10.1145/1838562.1838563); [UBC thesis](https://open.library.ubc.ca/collections/24/items/1.0052115)
- **Related:** older adults' mobile icon usability (Leung, McGrenere & Graf 2011). — [leung2011.pdf](https://www.cs.ubc.ca/labs/edapt/papers/leung2011.pdf)

### Inferences
- **Two layers for Shelf44:** a "basic/field" layer and a "full/admin" layer that users switch between explicitly (adaptable) is the design pattern with the most evidence behind it, especially for older staff with low IT confidence (Leung 2010). The 30-tool admin modal is a natural "layer 2."
- **Do not hide or reorder automatically by usage.** Adaptive reordering breaks spatial memory, and the safe variant (ephemeral) only helps when predictions are very accurate. A fixed layout plus a user-pinned "favorites" area matches McGrenere's adaptable approach.
- **Training wheels as a pattern:** in field mode, block dangerous actions (delete, merge, overwrite) rather than just hiding them. Carroll's evidence is that blocking error states speeds learning.
- **Do not remove features globally.** The bloat studies show users reject basic-only software, so the goal is to relocate features, not delete them.

### Gaps
- Exact percentages from McGrenere & Moore (for example, the share of functions each user ever used) and the CHI 2002 quantitative results could not be verified, because the full text was blocked.
- Leung 2010's statistics (p-values, effect sizes) were not retrieved.

## 2. Progressive and staged disclosure, defaults, Hick-Hyman law, menu breadth vs depth, card sorting and tree testing

### Takeaway
- Progressive disclosure (core features first, advanced ones on a secondary screen) is a long-standing NN/g guideline, but it rests mostly on practitioner evidence rather than controlled trials.
- Breadth-vs-depth studies consistently favour broad, shallow hierarchies (about 2 levels with roughly 8 to 16+ items each) over deep ones. Medium breadth beats extremely flat structures on the web.
- Hick's law is often misused. For novices scanning unfamiliar menus, search time is roughly linear, and Hick's law applies only to practised users.
- Card sorting (discovery) and tree testing (validation) are the standard methods for testing IA.

### Cited Findings
- **NN/g on progressive disclosure:**
  - Definition: defer advanced or rarely used features to a secondary screen, which makes applications easier to learn and less error-prone.
  - "The very fact that something appears on the initial display tells users that it's important."
  - Classic example: the print dialog.
  - Staged disclosure is a separate idea: it shows features in the order of the task sequence (wizard-like), not by importance.
  - Sources: [NN/g Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/) (excerpt); [IxDF summary](https://ixdf.org/literature/topics/progressive-disclosure)
- **Evidence strength:** one practitioner source notes that rigorous controlled studies of progressive disclosure are sparse, and that support mostly comes from case studies and practice. — [Wikipedia: Progressive disclosure](https://en.wikipedia.org/wiki/Progressive_disclosure) (secondary; treat with caution)
- **Miller (1981):** 64 end items in 64x1, 2^6, 4^3 and 8^2 structures. Response time grew as depth increased. The secondary summary says no significant results were obtained overall. — [survey PDF, TU Graz](https://courses.isds.tugraz.at/iaweb/surveys/ws2011/g4-survey-breadth-depth.pdf); [Zaphiris 2000](https://ktisis.cut.ac.cy/bitstream/20.500.14279/2872/6/Zaphiris2000-Depth_Vs_Breath.pdf)
- **Kiger (1984), IJMMS 20:201-213:** 64 end nodes in 2^6, 4^3, 8^2, 16x4 and 4x16 structures. The 8^2 (8 items x 2 levels) structure was fastest to search. Deeper structures increased time and errors. — [scilit record](https://scilit.com/publications/12d56c9b7e468c11221b4ed0f6916d8b); [Zaphiris age-differences paper](https://ktisis.cut.ac.cy/bitstream/20.500.14279/2995/5/Age%20differences%20and%20the%20depth-breadth.pdf)
- **Larson & Czerwinski (CHI 1998):**
  - Design: 512 bottom-level nodes arranged as 8x8x8, 16x32 and 32x16.
  - Results: increased depth harmed search, but medium breadth and depth (16x32) was fastest and produced the least "lostness." It beat the broadest, shallowest structure.
  - Sources: [Microsoft Research](https://www.microsoft.com/en-us/research/publication/web-page-design-implications-memory-structure-scent-information-retrieval/); [HFI newsletter](https://www.humanfactors.com/newsletters/breadth_vs_depth_we_revisit_this_question.html)
- **Age and depth:** Zaphiris and colleagues studied age differences in the depth/breadth tradeoff, which bears directly on older users. — [PDF](https://ktisis.cut.ac.cy/bitstream/20.500.14279/2995/5/Age%20differences%20and%20the%20depth-breadth.pdf) (findings not extracted)
- **Hick's law limits:**
  - For a randomly ordered or unfamiliar list, users must scan each item, which takes linear time, so Hick's law does not apply. — [Wikipedia: Hick's law](https://en.wikipedia.org/wiki/Hick%27s_law)
  - Cockburn, Gutwin & Greenberg (CHI 2007), "A predictive model of menu performance," combine three terms: Fitts' law pointing time, visual search time (novices) and Hick-Hyman decision time (experts), plus a novice-to-expert transition. Data fit the predictions closely. — [ACM DOI 10.1145/1240624.1240723](https://www.springerprofessional.de/doi/10.1145/1240624.1240723)
  - Seow and others argue Hick's law "speaks against, not for" the popular "less is better" principle, and that modelling visual search and decision making is more fruitful than citing Hick. — [How Relevant is Hick's Law for HCI? (core.ac.uk)](https://core.ac.uk/download/362232415.pdf)
- **Card sorting vs tree testing (NN/g):**
  - Card sorting is a discovery method for uncovering users' mental models.
  - Tree testing evaluates a proposed hierarchy as text only, without visual design.
  - Qualitative tree tests need few participants. Quantitative benchmarking needs more (UserTesting suggests 30 to 50).
  - Sources: [NN/g differences](https://nngroup.com/articles/card-sorting-tree-testing-differences); [NN/g tree testing](https://nngroup.com/articles/tree-testing/); [UserTesting](https://www.usertesting.com/blog/how-to-use-tree-testing-and-card-sorting)

### Inferences
- **Breadth over depth:** 10 tabs is not inherently too many. Breadth beats depth if labels are clear. The bigger risk is the sub-views and the modal nesting that add depth. Aim for at most 2 levels: tab, then a view or tool.
- **Group the admin tools, don't add levels.** Grouping the ~30 admin tools into 4 to 6 labelled sections on one screen (breadth with grouping) should beat nested submenus.
- **Stable positions for older users.** With stable positions, older staff become "practised users" and get Hick-like logarithmic gains. Reordering or hiding resets them to linear scanning.
- **Run a quick tree test** of the proposed IA in Korean, with staff, before rebuilding.

### Gaps
- No controlled-trial effect sizes for progressive disclosure were found.
- Exact Miller and Kiger timings were not retrieved.

## 3. Task-oriented vs feature-oriented navigation, hub-and-spoke vs tabs, wizards, jobs to be done, command palettes

### Takeaway
GOV.UK's "one thing per page" guidance is the best-documented public-sector pattern for low-confidence users: split a flow into single-question or single-decision steps, and merge steps only when research supports it. I found no primary studies in this session on command palettes, hub-and-spoke designs or JTBD navigation.

### Cited Findings
- **GOV.UK Design System, question pages:** asking just one question per page "helps users understand what you're asking them to do, and focus on the specific question and its answer." — [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages)
- **GOV.UK Service Manual, form structure:** "Start by splitting the form across multiple pages with each page containing just one thing" (one piece of information, one decision or one question). — [Form structure](https://www.gov.uk/service-manual/design/form-structure)
- **GDS user research (2015):** "very simple one-question-per page designs work better for our users than anything more complicated — at least as a starting point." The posts also note the counter-argument that many small pages slow users down. — [One thing per page](https://designnotes.blog.gov.uk/2015/07/03/one-thing-per-page/); [No more accordions](https://userresearch.blog.gov.uk/2015/08/13/no-more-accordions-how-to-choose-a-form-structure/)
- **NHS service manual:** user research will tell you when pages can be merged. — [NHS question pages](https://service-manual.nhs.uk/design-system/patterns/question-pages)
- **Staged disclosure** (wizard-style sequencing) is distinct from progressive disclosure. — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/) (excerpt)

### Inferences
- **Field workers get a task-first hub; managers keep the full view.** A home screen with 3 to 5 large task buttons (for example: 서가 조사 시작, 이어서 하기, 사진, 동기화/내보내기) suits standing field work. The 10-tab, feature-oriented navigation can stay for admin mode.
- **Use step-by-step only for linear, error-prone tasks.** Wizards (staged disclosure) fit survey entry and the merge/export flow. Free navigation should remain for browsing and editing records.
- **Command palette for the 30 admin tools.** A search box that filters the tools on the admin screen is a cheap expert accelerator. This is an inference only; I found no primary evidence.

### Gaps
- No primary HCI studies were retrieved on command palettes, hub-and-spoke vs tab efficacy, or Jobs-to-be-Done navigation. These need follow-up research. Searches were not run, due to the call budget.

## 4. Role-based UIs, mode errors, and two workflows without duplication

### Takeaway
Modes cause errors when the current state is not where the user is looking (Raskin). A field/admin split is therefore safe only if it is a persistent, visually unmistakable role context (ideally the role is chosen at login or startup) rather than a toggle that silently changes what buttons do. Multi-interface research (McGrenere 2002) supports a "personal" and a "full" interface with explicit, easy switching.

### Cited Findings
- **Raskin's definition:** an interface is modal with respect to a gesture when the current state is not the user's locus of attention and the same gesture produces different results in different states. Modes "can change the effects of habitual actions, causing errors." — [O'Reilly: The Humane Interface, 3-2 Modes](https://www.oreilly.com/library/view/humane-interface-the/0201379376/0201379376_ch03lev1sec2.html); [Wikipedia: Mode (UI)](https://en.wikipedia.org/wiki/Mode_(user_interface))
- **Mode indicators:** Raskin held that mode indicators help but "don't come near to solving the problem." Transient modes cause fewer errors than persistent ones. The Raskin Center's guideline: "eliminate all modes. If a mode cannot be eliminated, convert it to a quasimode." — [Raskin Center: Modes are still harmful](https://www.raskincenter.org/ideas/modes-are-harmful/); [RCHI core principles](https://www.raskincenter.org/rchi/core-principles)
- **Mode error definition:** a user unaware of the current mode performs an action that suits another mode and gets an undesired result. — [Wikipedia](https://en.wikipedia.org/wiki/Mode_(user_interface))
- **Two interfaces with explicit switching:** McGrenere's design had a personal interface and a full interface, and users switched between them explicitly. Users preferred it to adaptive menus. — [McGrenere 2002](https://www.cs.ubc.ca/~ksbooth/PUB/docs/JMcGrenere2002.pdf)

### Inferences
- **Treat field vs admin as roles, not toggles.** Mark the role persistently with a colour band and label. Never change what an identical-looking button does between modes. If a control's meaning differs, it should look different.
- **One data model, two views.** For "create list" vs "audit ledger," use one record store with two filtered views or lenses, rather than duplicate screens. The two workflows differ in task sequence (staged disclosure), not in data.
- **Admin-only destructive actions** (merge, bulk delete) should stay out of field mode entirely, in the training-wheels sense, not just be greyed out.

### Gaps
- Norman's 1981 "Categorization of Action Slips" (mode errors as a slip category) was not retrieved. Cite it from the original if needed.
- I found no empirical study comparing role-based UIs with a single UI for mixed worker/manager teams.

## 5. Mobile and tablet navigation: bottom nav limits, overflow menus, hidden-navigation discoverability

### Takeaway
- Bottom navigation should hold 3 to 5 equal-importance destinations (Material).
- Apple caps tab views at 6 and moves extra tabs into a "More" tab. Third-party systems say 5 on iPhone.
- Hiding navigation behind a hamburger menu measurably hurts discoverability and speed, especially on desktop (NN/g, 179 participants).

### Cited Findings
- **Material / Android:** use navigation bars for "three to five destinations of equal importance" at compact window sizes. Use a navigation rail or drawer for larger screens or more destinations. — [Android Compose navigation bar](https://developer.android.com/develop/ui/compose/components/navigation-bar); [Layout & nav patterns](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns)
- **Legacy Material:** don't use bottom navigation for fewer than 3 destinations. — [material.io bottom navigation](https://material.io/components/bottom-navigation)
- **Apple HIG:**
  - "Avoid providing more than six tabs in a tab view. Having more than six tabs can be overwhelming and create layout issues."
  - When horizontal space is limited, the trailing tab becomes a "More" tab.
  - Sources: [HIG Tab views](https://developer.apple.com/design/human-interface-guidelines/tab-views.md); [HIG Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars.md)
- **SAP Fiori iOS:** at most 5 tab items in compact width and 6 in regular width. Limit the "More" tab, because hidden content gets overlooked. — [SAP Fiori iOS tab bar](https://www.sap.com/design-system/fiori-design-ios/v25-4/components/navigation-and-search/tab-bar/usage)
- **NN/g hidden-navigation study (with WhatUsersDo, Dec 2015):**
  - Sample: 179 participants, 6 sites, on desktop and phone.
  - Discoverability: hiding the main navigation "cut almost in half" discoverability. A secondary source (Smart Insights) reports about a 20% drop, so the figures conflict; check the primary article.
  - Desktop time-to-navigation: about 31 s for hidden navigation vs 23 s (combo) and 26 s (visible).
  - Mobile time: 26 s hidden vs 24 s combo. The mobile effect was smaller and varied by site.
  - Sources: [NN/g desktop](https://www.nngroup.com/articles/find-navigation-desktop-not-hamburger/); [NN/g mobile](https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/); [NN/g video](https://www.nngroup.com/videos/hamburger-menus/); [Smart Insights](https://www.smartinsights.com/digital-marketing-strategy/are-hamburger-menus-hidden-navigation-good-for-ux/)
- **Hamburger icon recognition:** most users recognise the hamburger icon as a menu. That study measured recognition only, not task success. — [NN/g icon recognizability](https://www.nngroup.com/articles/hamburger-menu-icon-recognizability/)

### Inferences
- **Phone (field):** use a bottom bar of at most 4 to 5 task destinations. Put the rest under a labelled "더보기" (More), not an unlabeled icon. Low-confidence older users are the group most likely to miss hidden menus.
- **Tablet and PC:** use a navigation rail or visible top tabs; don't carry the phone hamburger over to PC (NN/g found the desktop penalty is largest).
- **Make the 10 tabs layout-dependent.** Phone shows a field subset (about 5). Tablet and PC show all tabs, or grouped tabs, visibly.

### Gaps
- The exact NN/g discoverability percentages need checking against the primary article (the fetch was blocked).
- No study specific to older adults and bottom navigation was found.

## 6. Measuring simplification: SUS, task success/time, NASA-TLX, click depth, 5-user testing, local logging

### Takeaway
Use a mixed, lightweight protocol:
- several rounds of small qualitative tests with about 5 users per user group, to find problems;
- SUS before and after the redesign (68 is the average, 50th percentile);
- NASA-TLX (raw) for workload during standing field tasks;
- task success, time and click counts per key task.

The "5 users find 85%" rule has well-known limits: it applies only to qualitative studies of comparable users, and studies show wide variance.

### Cited Findings
- **Nielsen (2000):** test with no more than 5 users and run as many small tests as you can afford. The underlying Nielsen & Landauer (1993) model with L = 31% gives about 85% of problems found with 5 users. If L = 20%, 9 users are needed. The rule applies only to qualitative studies with comparable users. — [NN/g 5 users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/); [NN/g qual vs quant](https://www.nngroup.com/articles/5-test-users-qual-quant/)
- **Critiques:** CACM 2012 argues the rule is widely misconstrued and its assumptions often don't hold. A 2015 federal statistical agency study found the worst-performing group of 5 revealed just 55% of problems. — [CACM sample size](https://cacmb4.acm.org/magazines/2012/4/147354-sample-size-in-usability-studies/fulltext); [Fox 2015 FCSM](https://www.fcsm.gov/assets/files/docs/C2_Fox_2015FCSM.pdf)
- **SUS benchmarks:** across about 500 products, the average SUS is 68 (50th percentile). A score of 75 is about the 73rd percentile, and 52 is about the 15th. In the Sauro-Lewis curved grading scale (from 241 studies), A+ starts at 84.1 (96th percentile and above). Caveat: the 68 (SD 12.5) norm may not represent mobile apps. — [MeasuringU](https://measuringu.com/?p=170); [Lewis 2018 JUS](https://uxpajournal.org/wp-content/uploads/sites/7/pdf/JUS_Lewis_May2018.pdf); [PMC9437782](https://pmc.ncbi.nlm.nih.gov/articles/PMC9437782/); [Bentley UXC](https://www.bentley.edu/centers/user-experience-center/what-every-client-should-know-about-sus-scores)
- **NASA-TLX (Hart & Staveland 1988):** six subscales: Mental, Physical and Temporal Demand, Performance, Effort and Frustration. The overall score is a weighted average. "Raw TLX" skips the pairwise weighting step. — [NASA NTRS](https://ntrs.nasa.gov/api/citations/20000021487/downloads/20000021487.pdf); [AHRQ toolkit](https://digital.ahrq.gov/health-it-tools-and-resources/evaluation-resources/workflow-assessment-health-it-toolkit/all-workflow-tools/nasa-task-load-index)
- **Tree testing** can benchmark one navigation structure against another (quantitative versions need larger samples). — [NN/g tree testing](https://nngroup.com/articles/tree-testing/)
- **Korean SUS:** no validated Korean SUS translation was retrieved in this session.

### Inferences
- **Suggested protocol for Shelf44:**
  1. Pick 5 to 7 key tasks (for example, start a stack survey, edit a record, merge data, export to Excel).
  2. Before the redesign, test 5 field staff and 2 to 3 managers. Record success, time, taps and errors.
  3. Collect SUS and raw TLX.
  4. Repeat after the redesign.
  5. Use a tree test on paper or in a prototype for the new IA.
- **Local usage logging (offline, no analytics).** Keep an opt-in, on-device counter of feature and tab opens, saved to localStorage or IndexedDB, which the manager can export alongside the Excel export. This gives McGrenere-style "objective bloat" data: which of the 30 admin tools are never used. This is an inference only; no source was retrieved for local logging practice.
- **Interpret small-sample metrics with care.** With 5 users, report time and success descriptively, and rely on SUS and TLX differences only when they are large.

### Gaps
- No sources were retrieved on privacy-preserving local logging, or on click-depth as a validated metric.
- No validated Korean SUS or K-NASA-TLX references were checked in this session.
