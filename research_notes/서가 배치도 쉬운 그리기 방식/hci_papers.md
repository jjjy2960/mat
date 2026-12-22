# 쉬운 배치도 그리기: HCI·공간 논문 (floor-plan authoring by non-experts and precise touch manipulation)

Reading level for every paper: **[Full]** = full PDF fetched and the study section read as extracted text (not always cover to cover). **[Abstract]** = only an abstract/project/repository page opened. **[Metadata]** = only a bibliographic record opened; findings come from a search-result excerpt and need checking before quoting. 42 papers are listed; numbers are P1–P42. "Design implication" lines are the researcher's inference, not claims of the papers.

## 1. Sketch- and template-based floor plan input: what is faster or more accurate for novices?

### Takeaway
No study was found that directly times novices on sketch vs template vs parametric floor-plan input. Closest evidence: capturing a room on a tablet while standing in it took one third of the time of measuring and redrawing on a desktop (one experienced user only); architects lost effort on manual room-to-room alignment when there was no snapping; roughly drawn plans served a location task as well as measured ones.

### Cited Findings
- **P1 [Full] Sankar & Seitz, "In Situ CAD Capture", MobileHCI 2016**, DOI 10.1145/2935334.2935337. iPad app: capture the room shape first, then add furniture by sketch + voice from a database. Six rooms, **one user experienced in both systems**. Mean total time 6m13s vs 18m41s for tape-measuring then modelling in Autodesk Homestyler; 10m17s of that 18m41s was measuring. Cost: mean furniture error 36.55 cm, defined as the *sum* over an item's corners (so roughly 9 cm per corner for four corners – our arithmetic). — [Source](https://grail.cs.washington.edu/wp-content/uploads/2016/09/sankar2016icc.pdf)
  - *Design implication:* two steps, room outline first then shelves, done on the tablet in the room; let exact sizes be typed later.
- **P2 [Full] Bayer et al., "Migrating the Classical Pen-and-Paper based Conceptual Sketching of Architecture Plans Towards Computer Tools", manuscript dated 2015 (venue not shown in the PDF)**. Two prototypes (mouse/keyboard web UI; pen-gesture UI), 15 participants with architectural background, questionnaire + video. Pen gestures looked easier for drawing room shapes and linking rooms. In the web UI most participants ignored the "connect rooms" function and aligned rooms by hand. Hiding door/window buttons one menu level deeper "slowed down and annoyed the participants tremendously". Authors planned snapping of rooms/walls with automatic linking as the fix. No timing data. — [Source](https://www-live.dfki.de/fileadmin/user_upload/import/8675_bare_conf.pdf)
  - *Design implication:* snap adjacent rooms/shelves and join them automatically; show door/pillar buttons at once when a room is selected.
- **P3 [Abstract] Ahmed, Weber, Liwicki, Langenhan, Dengel, Petzold, "Automatic analysis and sketch-based retrieval of architectural floor plans" (a.SCatch), 2014**. Draw part of a plan, get similar existing plans by graph matching. The abstract claims good sketch recognition; no figure on the page. — [Source](https://av.dfki.de/publications/automatic-analysis-and-sketch-based-retrieval-of-architectural-floor-plans)
  - *Design implication:* "start from a similar room" (a template list) gives the same benefit without a recogniser.
- **P4 [Full] Bowen-Biggs et al., "Sketched Floor plans versus SLAM maps: A Comparison", arXiv 1606.04836, 2016**. Online study: 70 participants, 24 (floor plan) and 31 (robot-measured map) completed. No significant difference in locating objects seen in a video. Asked to sketch a room, people drew simple line drawings with mainly furniture. — [Source](https://arxiv.org/pdf/1606.04836)
  - *Design implication:* a simple line plan with rectangles matches what people draw; do not require survey-grade geometry.
- **P5 [Full] Badam et al., "Tracing and Sketching Performance using Blunt-tipped Styli on Direct-Touch Tablets"**. 14 participants, 7-inch tablet. Tracing on the tablet (finger and stylus) was 13% faster than pen and paper, but the finger was significantly less accurate than stylus or paper. — [Source](https://cs.au.dk/~elm/pdf/sketch-media.pdf)
  - *Design implication:* finger strokes are fast but loose; straighten and snap them, never keep raw ink.
- **P6 [Full] Hu et al., "Graph2Plan", ACM TOG 39(4), 2020, arXiv 2004.13204**. Boundary + room counts/adjacency retrieve similar plans, a network generates the plan, user edits the graph. 30 graduate students, 600 answers: ground truth more plausible 304, generated 218, cannot tell 78. Judges plausibility only, not whether people draw faster. — [Source](https://arxiv.org/pdf/2004.13204)
  - *Design implication:* the reusable idea is the order: outline → counts → candidate → edit.
- **P7 [Full] Nauata et al., "House-GAN", ECCV 2020, arXiv 2003.06988**. Bubble diagram → many house layouts, evaluated on 117,000 real plans; 12 graduate students and 10 architects each compared 75 pairs and rated it the most realistic of the generated methods. — [Source](https://arxiv.org/pdf/2003.06988)
  - *Design implication:* residential training data does not transfer to stacks rooms; rule-based row filling fits better.
- **P8 [Full] Gao et al., "Jigsaw: Indoor Floor Plan Reconstruction via Mobile Crowdsensing", MobiCom 2014**. Photos + motion traces, 3 storeys of 2 malls: 90th-percentile landmark position error about 1–2 m, orientation 5–9°, hallway connectivity 100% correct. — [Source](https://people.csail.mit.edu/mingmin/papers/jigsaw-paper.pdf)
  - *Design implication:* automatic capture gets topology right but 1–2 m error is wider than an aisle; manual entry of rows is still needed.

### Inferences
- For a room of repeated racks, an outline (template or dragged rectangle) plus "rows × racks" fill should beat free sketching, because shelves are identical and aligned. This is an inference; nobody tested it.
- P1 suggests measuring, not drawing, is the largest cost (55% of the traditional total), so the editor should work with missing dimensions.

### Gaps
- No controlled novice comparison of sketch, template and parametric input found, and none for shelving rooms.
- A master's thesis on smartphone indoor mapping (OpenIndoorMap, Saarland) was too large to fetch. Smartphone LiDAR accuracy: only vendor/review pages found.

## 2. Snapping, alignment guides, constraints and grids: measured benefits

### Takeaway
This is the best-supported area: aligning is much faster with snapping, and automatic whole-layout tidying with a preview beats one-at-a-time snapping. Most numbers come from small samples (8–11).

### Cited Findings
- **P9 [Full] Baudisch, Cutrell, Hinckley, Eversole, "Snap-and-go", CHI 2005**, DOI 10.1145/1054972.1055014. **Mouse**, three studies (n = 9, 9, 11). At the widest attractor, snap-and-go was 138% (1D) and 231% (2D) faster than no snapping; it was 3% (1D) and 14% (2D) slower than traditional snapping. Four untargeted snap positions cost under 0.5 s. Its advantage: objects can still be put right next to a snap line without switching snapping off. — [Source](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/CHI05-SnapAndGo.pdf)
  - *Design implication:* snapping on by default; give a way to place just off a line (nudge buttons or a number) instead of a hidden "snap off" mode.
- **P10 [Metadata] Fernquist, Shoemaker, Booth, "Oh Snap – Helping Users Align Digital Objects on Touch Interfaces", INTERACT 2011, pp. 338–355**, DOI 10.1007/978-3-642-23765-2_24. **Touch**. Record opened; the search excerpt of the abstract reports about 40% better performance than no snapping for 1D, 2D and rotation. Sample size not seen. — [Source](https://api.crossref.org/works/10.1007/978-3-642-23765-2_24)
  - *Design implication:* the snapping benefit also holds for fingers; snap rotation too (0/90°).
- **P11 [Full] Frisch, Langner, Dachselt, "NEAT", ITS 2011**. Pen+touch guides; objects bind to a guide and move with it; a **grid of clones is made by holding the original with two fingers and dragging copies out**. Only initial expert feedback, no measured benefit. — [Source](https://mt.inf.tu-dresden.de/cnt/uploads/2011-ITS-NEAT.pdf)
  - *Design implication:* "pull a handle to repeat the shelf" has a published precedent, but no proof of speed.
- **P12 [Full] Xu, Fu, Igarashi, Tai, "Global Beautification of Layouts with Interactive Ambiguity Resolution", UIST 2014**, DOI 10.1145/2642918.2647398. Infers alignment and equal spacing for the whole layout and shows the tidied result in a preview before applying. Study 1 (n = 8): preview cut task time from 151.7 s to 103.2 s (p < .001). Study 2 (n = 11 students used to alignment tools, 7 tasks): 110.7 s vs 260.7 s with snapping + align commands (p < .001); in the refinement tasks (element proportions locked) more than half failed to reproduce the targets with the traditional tools. Input device not stated in the text we read. — [Source](https://hongbofu.people.ust.hk/projects/LayoutBeautification_UIST14/Layout_uist_2014.pdf)
  - *Design implication:* one "줄 맞추기" (tidy) button that previews, then applies, is better supported than many align buttons.
- **P13 [Abstract] Xu, Fu, Tai, Igarashi, "GACA: Group-Aware Command-based Arrangement of Graphic Elements", CHI 2015**, DOI 10.1145/2702123.2702198. One align command splits a 2D layout into rows/columns automatically. Page states a user study found it intuitive and better than traditional commands, without numbers (full PDF returned 403). — [Source](https://hongbofu.people.ust.hk/projects/GACA_CHI15/index.html)
  - *Design implication:* treat racks as rows; an action on a selection should apply per row.

### Inferences
- For stacks, equal aisle spacing matters as much as edge alignment; P12 is the only paper here that tests both together.

### Gaps
- HyperSnapping (Masui, 2001) was only seen as a citation inside other papers, not opened; do not cite its results.
- No study isolates *grid* snapping against *object* snapping for floor plans.

## 3. Precise touch manipulation

### Takeaway
Bare-finger precision is poor below roughly 10 mm, and is recovered by an offset/magnified view, zooming, or lower gain. Freely combined move+rotate+scale introduces unwanted changes; classic resize handles prevent them but were the slowest option tested.

### Cited Findings
- **P14 [Full] Sears & Shneiderman, "High Precision Touchscreens: Design Strategies and Comparisons with a Mouse", 1989 report (journal version 1991)**. 36 participants in the first study. No difference between touch and mouse for targets of 1.7×2.2 mm to 13.8×17.9 mm using a cursor above the finger and select-on-lift. For single pixels (0.4×0.6 mm), errors per target were 5.95 without vs 0.73 with stabilisation. — [Source](https://www.cs.umd.edu/users/ben/papers/Sears1991High.pdf)
  - *Design implication:* commit on lift, smooth jitter, show the exact position away from the finger.
- **P15 [Abstract] Albinsson & Zhai, "High precision touch screen interaction", CHI 2003**, DOI 10.1145/642611.642631. Cross-Keys (tap arrow keys around a crosshair) and Precision-Handle (reduced gain) complement Zoom-Pointing and Take-Off. No numbers on the page. — [Source](https://research.ibm.com/publications/high-precision-touch-screen-interaction)
  - *Design implication:* arrow nudge buttons beside the selected shelf are an established fine-adjust method.
- **P16 [Abstract] Benko, Wilson, Baudisch, "Precise Selection Techniques for Multi-Touch Screens", CHI 2006**, DOI 10.1145/1124772.1124963. A second finger changes cursor gain; Stretch, X-Menu and Slider all had fewer errors than an Offset baseline; Stretch (temporary zoom) best and preferred. — [Source](https://www.microsoft.com/en-us/research/wp-json/wp/v2/msr-research-item/304235)
  - *Design implication:* easy pinch zoom is the first precision tool to get right.
- **P17 [Full] Vogel & Baudisch, "Shift", CHI 2007**. 12 volunteers recruited. Copies the area under the finger into a callout. For the smallest targets (2.6 mm) direct touch had up to 81% errors (fingertip); Shift and Offset had 4–14% at 2.6 and 5.2 mm. For large targets Shift was 28–32% faster than Offset Cursor. — [Source](https://projects.csail.mit.edu/hci-reading/papers/chi2007-vogel.pdf)
  - *Design implication:* show a loupe/size bubble above the finger only when dragging a corner or small item, not always.
- **P18 [Full] Parhi, Karlson, Bederson, "Target Size Study for One-Handed Thumb Use", MobileHCI 2006**, DOI 10.1145/1152215.1152260. 20 participants, small handheld, thumb. Recommends at least 9.2 mm for single taps and 9.6 mm for serial taps. — [Source](https://www.telerik.com/docs/default-source/blogs-docs/parhi-mobilehci06-pdf)
  - *Design implication:* keep handles' touch area about 10 mm even if drawn smaller. This was measured on phones with thumbs, not tablets.
- **P19 [Full] Wigdor et al., "Rock & Rails", CHI 2011**. Hand shapes lock an axis or give proxies away from the finger. 8 expert designers began, 7 rated it 5–7 of 7. **Three asked for numeric entry "just to be sure"; two missed a zoom to check precision.** No speed baseline. — [Source](https://microsoft.com/en-us/research/wp-content/uploads/2016/02/RockandRails-CHI2011.pdf)
  - *Design implication:* direct dragging needs a visible number field and zoom as companions; avoid hidden hand postures for occasional users.
- **P20 [Full] Nacenta, Baudisch, Benko, Wilson, "Separability of Spatial Manipulations in Multi-touch Interfaces", GI 2009**. 15 participants, tabletop. Handles took 3,482 ms and 1,404 ms just to start, vs about 2,620–2,780 ms and about 700 ms for unconstrained, magnitude filtering (ignore small rotation/scale) and first-touch matching. Unconstrained gestures gave 7% scale error. — [Source](https://microsoft.com/en-us/research/wp-content/uploads/2016/10/Separability-gi-2009-14c-miguel.pdf)
  - *Design implication:* one finger moves only; rotate by a 90° button; resize is a separate, deliberate act.
- **P21 [Full] Au, Tai, Fu, "Multitouch Gestures for Constrained Transformation of 3D Objects", Eurographics 2012**. 6 students on a touch notebook. Editing was faster without on-object widgets (reported p = .0056), partly because the hand hid the widgets; total time did not differ (p = .116). 3D task. — [Source](https://hongbofu.people.ust.hk/doc/multitouch_editing_full.pdf)
  - *Design implication:* do not crowd small shelves with handles that the hand covers; put actions in a fixed bar.
- **P22 [Abstract] Käser, Agrawala, Pauly, "FingerGlass", CHI 2011**, DOI 10.1145/1978942.1979175. Two-handed magnifier keeping context; users acquired and moved targets more than 50% faster than the second-best of three baselines. Sample size not seen. — [Source](https://infoscience.epfl.ch/record/299170?ln=en)
  - *Design implication:* zoomed detail plus a small overview; two-hand use must stay optional when the tablet is held.
- **P23 [Full] Ramos & Balakrishnan, "Zliding", UIST 2005**. 12 participants, pen tablet. Three ways of changing scale while sliding a value did not differ in time (p = .738). — [Source](https://www.dgp.toronto.edu/~ravin/papers/uist2005_zliding.pdf)
  - *Design implication:* having a fine-scale mode matters more than which gesture triggers it; choose the simplest.
- **P24 [Full] Colley, Mayer, Henze, "Investigating the Effect of Orientation and Visual Style on Touchscreen Slider Performance", CHI 2019**, DOI 10.1145/3290605.3300419. 20 participants, 8,080 selections on a phone: the exact value was hit in only 13.4% of trials. — [Source](https://www.medien.ifi.lmu.de/pubdb/publications/pub/colley2019investigatingthe/colley2019investigatingthe.pdf)
  - *Design implication:* never use a bare slider for rack counts or widths.
- **P25 [Full page] Fernandez & Husser, "To Click, Type, or Drag?", Survey Practice 6(2), 2013**, DOI 10.29115/SP-2013-0008. Online survey experiments. Short range (n = 800): click 6.97 s, type 7.31 s, drag 7.90 s. Long range (n = 1,243): type 7.42 s, drag 8.69 s (t = 6.62). — [Source](https://www.surveypractice.org/article/3023)
  - *Design implication:* small numbers by −/+ or tap choices, larger ones typed; drag only for rough placement.

### Inferences
- Workable combination: drag to place roughly → snap → − / + or typed number for exact size, with zoom always available.

### Gaps
- No target-size study specifically on 10–12 inch tablets was found. P14 to P17 used older hardware, so absolute error rates today may differ.

## 4. Automatic layout and suggestions: what works for users versus full automation?

### Takeaway
Suggestions that people can accept, edit or ignore improved novices' results, but did not make them faster. Full automation is supported mainly for measurable goals such as travel distance.

### Cited Findings
- **P26 [Full] Merrell, Schkufza, Li, Agrawala, Koltun, "Interactive Furniture Layout Using Interior Design Guidelines", ACM TOG (SIGGRAPH) 2011**. "Informal study": 18 participants without design training, 81 layouts, blind pairwise ranking by two professional designers (334 pairs). Suggestion layouts preferred in 4 of 5 rooms (p < .01). **Time was not shorter: 5m10s with vs 4m50s without.** Suggestions were wholly ignored 12% of the time; after accepting, users changed nothing 23% of the time and otherwise kept adjusting. — [Source](https://paulmerrell.org//furnitureLayout2.pdf)
  - *Design implication:* offer 2–3 row arrangements as a starting point and keep everything editable.
- **P27 [Full] Yu et al., "Make it Home: Automatic Optimization of Furniture Arrangement", SIGGRAPH 2011**, DOI 10.1145/1964921.1964981. 25 volunteers compared pictures; only 3 of 21 synthesised layouts differed significantly from the human designer's in perceived functionality. Viewing, not using. — [Source](https://ww3.math.ucla.edu/camreport/cam11-49.pdf)
  - *Design implication:* rules (clearance, wall side, access) can produce acceptable first drafts.
- **P28 [Full] O'Donovan, Agarwala, Hertzmann, "DesignScape", CHI 2015**, DOI 10.1145/2702123.2702149. Crowd workers (2 designs, 20 workers each). Layouts preferred over the baseline 63.4% (auto-adjusting) and 57.7% (preview then accept). Time about the same (2.41 vs 2.43–2.47 min). 34% of layouts in the preview interface used no suggestion; many users preferred the baseline for control. — [Source](https://dgp.toronto.edu/~donovan/design/designscape.pdf)
  - *Design implication:* preview-and-accept, never move shelves by itself.
- **P29 [Full] Swearngin et al., "Scout", CHI 2020**, DOI 10.1145/3313831.3376593. 18 interface designers; high-level constraints generate alternatives. Diversity rose 35% for non-professionals and fell 2% for professionals; quality not significantly different (5.37 vs 5.73, p < .13). — [Source](https://arxiv.org/pdf/2001.05424)
  - *Design implication:* alternatives help beginners think wider but do not raise quality by themselves.
- **P30 [Abstract] Gue & Meller, "Aisle configurations for unit-load warehouses", IIE Transactions 41(3), 2009**, DOI 10.1080/07408170802112726. Analytical: diagonal cross aisles can cut expected travel by more than 20% in warehouses of reasonable size. — [Source](https://ideas.repec.org/a/taf/uiiexx/v41y2009i3p171-182.html)
- **P31 [Abstract] Pohl, Meller, Gue, "Optimizing fishbone aisles for dual-command operations", Naval Research Logistics 56(5), 2009**, DOI 10.1002/nav.20355. 10–15% less travel for dual-command trips. — [Source](https://ideas.repec.org/a/wly/navres/v56y2009i5p389-403.html)
  - *Design implication (P30–31):* about pallets and new buildings; a tool that records existing stacks needs straight rows and cross aisles, not optimisation.
- **P40 [Full, damaged text] 안준석, 「개가식 도서관의 공간효율 제고 방안」, 한국농촌건축학회논문집 17(4), 2015**, DOI 10.14577/kirua.2015.17.4.67. Discusses gaining capacity by re-laying out existing stacks (aisle reduction, removing main aisles, shelf height). Percentages were unreadable in the extracted text. — [Source](https://koreascience.kr/article/JAKO201501255363465.page?lang=ko)
  - *Design implication:* aisle width and main-aisle position are the parameters worth exposing.
- **P41 [Abstract in PDF] 강봉숙, 「학교도서관 장서 배가를 위한 소요 서가 산출에 대한 논의」, 한국문헌정보학회지 56(1), 2022**, DOI 10.4275/KSLIS.2022.56.1.347. 11 school libraries: at 67% fill of a 90 cm shelf, 46.9 / 32.3 / 28.4 volumes (elementary/middle/high). — [Source](https://koreascience.kr/article/JAKO202209834503526.pdf)
  - *Design implication:* 90 cm is a sensible default bay width to test locally; book counts do not transfer to record boxes or files.
- **P42 [Abstract in PDF] 장아리·황연숙, 「대학도서관 주제자료실의 가구계획 및 배치유형 분석」, 한국실내디자인학회논문집 24(2), 2015**, DOI 10.14774/JKIID.2015.24.2.180. Field visits to 14 Seoul universities; layouts sort into collection-centred and reading-centred types. — [Source](https://koreascience.kr/article/JAKO201516351715746.pdf)
  - *Design implication:* real rooms fall into a few types, which supports a short template list.

### Inferences
- "Fill this room with N rows" as a preview is the shelving equivalent of suggestions; expect better drafts, not guaranteed time savings.

### Gaps
- No user study of automatic layout for archives or library stacks was found.

## 5. How accurate must a map be for wayfinding or finding items?

### Takeaway
Exact scale is not what helps people find things. Schematic maps were as good as or better than detailed floor plans, provided order, adjacency, turns and labels are right.

### Cited Findings
- **P32 [Abstract] Meilinger, Hölscher, Büchner, Brösamle, "How Much Information Do You Need? Schematic Maps in Wayfinding and Self Localisation", Spatial Cognition V, 2007**, DOI 10.1007/978-3-540-75666-8_22. Unfamiliar multi-level building: better wayfinding with schematic maps than with a floor plan, equal self-localisation, less time looking at the map. Sample size not seen. — [Source](https://www.springerprofessional.de/en/how-much-information-do-you-need-schematic-maps-in-wayfinding-an/2893244)
  - *Design implication:* a "not to scale" plan is legitimate if topology is correct.
- **P33 [Full] Bauer & Ludwig, "Schematic Maps and Indoor Wayfinding", COSIT 2019**, DOI 10.4230/LIPIcs.COSIT.2019.23. 118 participants (59 per map), real building, mobile eye tracking. Total time not different (p = .115); orientation slightly quicker with the schematic map (7.23 vs 7.39, p = .013); no difference in errors or workload. The authors call the map's influence marginal; landmark visibility mattered more. — [Source](https://drops.dagstuhl.de/storage/00lipics/lipics-vol142-cosit2019/LIPIcs.COSIT.2019.23/LIPIcs.COSIT.2019.23.pdf)
  - *Design implication:* include doors, pillars, windows as landmarks; decoration adds nothing.
- **P34 [Metadata + university news page] Li & Klippel, "Wayfinding in Libraries: Can Problems Be Predicted?", J. Map & Geography Libraries 8(1), 2012**, DOI 10.1080/15420353.2011.622456. Staff and first-time students looked for books in three wings; hardest was the central stacks (poor visibility, many intersections). Inconsistent signs and catalogue data sent most to the wrong shelf. After schematic maps at intersections, more signs, a renovation and catalogue floor maps, weekly direction questions fell about 30% (several changes at once). — [Record](https://api.crossref.org/works/10.1080/15420353.2011.622456), [News](https://www.psu.edu/news/research/story/lost-and-found)
  - *Design implication:* shelf numbers on the plan must match the physical labels exactly; link each item to its shelf on the plan.
- **P35 [Full] Hahn & Zitron, "How First-Year Students Navigate the Stacks", RUSQ 51(1), 2011**, DOI 10.5860/rusq.51n1.28. 16 think-aloud participants. Observed aids: shelf end caps 47 times, items on the shelf 35, signs 16, maps 2. — [Source](https://journals.ala.org/rusq/article/viewFile/3558/3849)
  - *Design implication:* put the end-panel label (range/number) on the drawing where it is in the room; the map is secondary to labels.
- **P36 [Full] 박상근·이재원, 「도서관 서고 유도 Sign System 현장 사례 연구」, 한국도서관·정보학회지 50(2), 2019**, DOI 10.16981/kliss.50.2.201906.339. 329 stack users voted: old sign 4, B 38, C 287. 10 people who had never visited searched for books with both sign systems: with the old one some gave up on a class split over two rooms; with the new one nobody gave up. Times are not reported and the test is informal. Floor guide lines were better received than ceiling signs. — [Source](https://koreascience.kr/article/JAKO201919362371896.pdf)
  - *Design implication:* mark collections split across rooms explicitly; show direction from the entrance.

### Inferences
- For locating a file: correct room, row order, side, bay and tier are essential; centimetres are only needed for capacity or furniture planning. Offer "순서만 맞게" (schematic) by default and dimensions as optional.

### Gaps
- A UK university library app study reporting 39%/33% time savings was only seen in a search excerpt (page returned 403); not counted.
- Studies cover visitors in public buildings, not staff working daily in closed records stacks. An "acceptable error in cm" was not found in any paper.

## 6. Preview, undo, and direct manipulation versus form/parametric entry for repeated objects

### Takeaway
Preview has measured benefit (P12); undo is supported mostly as a safety net and a trouble signal. The central question, dragging copies versus typing "rows × racks", has no direct experiment that we could find.

### Cited Findings
- P12 (above): the preview window alone cut task time by about a third (151.7 → 103.2 s, n = 8). — [Source](https://hongbofu.people.ust.hk/projects/LayoutBeautification_UIST14/Layout_uist_2014.pdf)
- P28 (above): preview-then-accept left users more control, while auto-adjusting gave slightly better novice layouts. — [Source](https://dgp.toronto.edu/~donovan/design/designscape.pdf)
- **P37 [Abstract] Akers, Simpson, Jeffries, Winograd, "Undo and Erase Events as Indicators of Usability Problems", CHI 2009**. SketchUp, within-subjects. Undo and erase episodes revealed most severe problems. **The two official abstract pages disagree: 35 participants and over 90% (Stanford) vs 37 participants and over 80% (Google).** — [Stanford](https://hci.stanford.edu/publications/paper.php?id=67), [Google](https://research.google/pubs/undo-and-erase-events-as-indicators-of-usability-problems/)
  - *Design implication:* in user trials, count undo/delete per step to find where the editor confuses people.
- **P38 [Full] Terry & Mynatt, "Recognizing Creative Needs in User Interface Design", C&C 2002**. Interviews/case observations: users apply, look, undo, and flip undo/redo quickly to compare versions; proposes previews. No measured comparison. — [Source](https://ecl.cc.gatech.edu/sites/default/files/publications/C.37-Terry-C%26C-2002.pdf)
  - *Design implication:* undo/redo must be instant, one tap, always visible, and cover a whole "make rows" action as one step.
- **P39 [Abstract] Lafreniere et al., "Characterizing Large-Scale Use of a Direct Manipulation Application in the Wild", Graphics Interface 2010**. Two years of GIMP logs, over 200 users: each person uses few commands, and different ones. — [Source](https://hci.cs.umanitoba.ca/Publications/details/characterizing-large-scale-use-of-a-direct-manipulation-application-in-the)
  - *Design implication:* keep a handful of tools in view and put the rest behind "more".
- P11 (above) shows clone-by-drag grids; P19 (above) shows direct-manipulation users asking for numbers. — [NEAT](https://mt.inf.tu-dresden.de/cnt/uploads/2011-ITS-NEAT.pdf), [Rock & Rails](https://microsoft.com/en-us/research/wp-content/uploads/2016/02/RockandRails-CHI2011.pdf)

### Inferences
- Use both for repeated shelves: −/+ or typed rows, racks and aisle width with a live preview, and drag to move or stretch the whole block. Supported indirectly by P9, P12, P19, P24, P25.

### Gaps
- No direct experiment on array/parametric entry versus copy-drag for identical objects by non-programmers was found.

## 7. Synthesis: what the evidence supports and where it is weak

### Takeaway
Strongest support: snapping, whole-row tidying with preview, numbers alongside dragging, and schematic accuracy. Weakest: any claim that sketch recognition or automatic layout saves novices time.

### Cited Findings
| Design choice | Strength | Basis |
|---|---|---|
| Snap on by default, plus a way to place off the line | Strong direction, small samples | P9 (mouse), P10 (touch, excerpt only), P12 |
| One "tidy rows" action with preview | Good, one research group | P12, P13 |
| Zoom + loupe/offset for small corners; about 10 mm touch areas | Good, old hardware, phones/tabletops | P14, P16–P18, P22 |
| Number field / −+ next to dragging; no bare sliders | Moderate, indirect | P19, P24, P25 |
| One finger moves only; 90° rotate button | Moderate | P20 |
| Schematic plan with correct order and labels | Good | P32, P33; labels P34–P36 |
| Suggest a layout, user accepts and edits | Good for quality, **not for speed** | P26, P28; P29 found no quality gain |
| Draw on the tablet in the room, outline first | Weak (one experienced user) | P1 |
| Free sketch recognition as main input | Weak | P2, P3, P5 |
| Rows × racks form versus drag copies | **Untested** | inference only |

Sources are the links given under each paper number above.

### Inferences
- Suggested flow to prototype: (1) pick a room shape (rectangle, L, two joined rooms) or drag an outline; (2) set rows, racks per row and aisle by −/+ with a live preview; (3) drag blocks with snapping, tap to add door/pillar; (4) tidy with preview; (5) type exact sizes only if wanted; (6) one-tap undo throughout.
- Because step 2 is untested in the literature, a small in-house trial is worthwhile: time to draw the same three rooms by (a) numbers, (b) drag-copy, and count undo/delete (P37).

### Gaps
- Samples are mostly 6–20 students or designers; older office workers are hardly represented.
- Nothing found evaluates a floor-plan editor for records stacks, in Korean or English.
- Fetch limits: ACM DL was not used directly; several repositories returned 403; cindy.informatik.uni-bremen.de could not be resolved from this session's network.
