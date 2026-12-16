# Tablet Touch Ergonomics and Holding Postures (12.4" Galaxy Tab S7+, standing/walking, gloved)

Research note. Many primary PDFs (core.ac.uk, stacks.cdc.gov, uxmatters.com) were not reachable from this session's network, so several numbers come from abstracts, search snippets or secondary summaries. These are marked "(secondary)" and should be checked against the original paper before they are quoted as fact.

Device conversion used throughout (computed, not sourced): 2800x1752 px on 12.4" means a diagonal of about 3303 px, so about 266 ppi. With a CSS viewport of about 1120 px wide, the device pixel ratio is about 2.5. That gives **1 CSS px ≈ 0.24 mm, about 4.2 CSS px per mm**. So 7 mm ≈ 29 px, 9 mm ≈ 38 px, 10 mm ≈ 42 px, 12 mm ≈ 50 px, 15 mm ≈ 63 px, and 48 CSS px ≈ 11.4 mm. Verify on the device with a ruler (for example, draw a 100 px box and measure it).

## 1. How do people hold large tablets, and where are the comfortable thumb zones?

### Takeaway
Large tablets are mostly set down or held with two hands at the sides, and the thumbs settle in the middle to upper third of the side edges. The centre of a large tablet cannot be reached by thumbs at all. With one arm supporting the device, the supporting hand can at most reach a small band near its own edge. Primary actions therefore belong near the left/right edges at mid-height, or in the centre only when the other hand's index finger does the tapping.

### Cited Findings
- Wagner, Huot & Mackay, "BiTouch and BiPad: Designing Bimanual Interaction for Hand-held Tablets," CHI 2012, pp. 2317–2326. The paper observes that most tablet interaction uses one hand while the other only supports the device. It adds a "support" function to Guiard's kinematic chain and builds a toolkit that lets the thumb or fingers of the supporting hand interact. — [HAL record](https://hal.archives-ouvertes.fr/hal-00663972); [bib](https://bibtex.github.io/CHI-2012-WagnerHM.html)
- BiTouch: a preliminary study identified users' natural holds, with five spontaneous holds summarised for portrait. A controlled experiment tested how orientation and hand position affect bimanual taps, gestures and chords. Thumbs outperformed fingers of the supporting hand but were "more tiring and less stable" (secondary). — [HCI museum summary](https://hci-museum.lisn.upsaclay.fr/bimanual-interaction); participant count and device not confirmed (see Gaps)
- Hoober & Shank's observations (secondary summary): people put large tablets down in nearly two of three sessions, flat on a table or lap 40% of the time and in a stand 22%. 69% of small-tablet (7–8") use was handheld, and 88% of tablet use was seated, compared with 19% for phones. — [A List Apart, tablet zones figure / Hoober excerpt](https://alistapart.com/1-9-tablet-zones-jpg/)
- Hoober: when held with two hands, people grip tablets at the sides. Grip position wanders up and down, but thumbs settle at the middle to top third of the screen. Top and bottom edges of tablets are "hostile zones" because of the reach required. — [A List Apart (Hoober)](https://alistapart.com/1-9-tablet-zones-jpg/)
- Hoober: users prefer to touch the centre of the screen and do so whenever given the choice (this was observed mainly on phones). — [UXmatters 2013](https://uxmatters.com/mt/archives/2013/11/design-for-fingers-and-thumbs-instead-of-touch.php)
- Odell & Chandrasekaran, "Enabling comfortable thumb interaction in tablet computers: a Windows 8 case study," HFES 2012 (DOI 10.1177/1071181312561278). The paper measured thumb-reachable areas during two-handed holding and described a method for placing UI elements in easily reachable areas, used in Windows 8 design. A later thesis reports that they found the centre of the device impossible to reach with thumbs (secondary). — [Abstract (Bohrium)](https://www.bohrium.com/paper-details/enabling-comfortable-thumb-interaction-in-tablet-computers-a-windows-8-case-study/813271262854905856-19959); [Stuttgart thesis citing it](https://elib.uni-stuttgart.de/bitstream/11682/9757/1/TargetSelectionOnHandHeldTablets.pdf)
- Microsoft developer documentation includes a two-hand thumb heat map showing typical thumb reach on a tablet with a 1-inch bezel. Its link to Odell's study is not confirmed. — [Microsoft Device Interaction](https://msdn.microsoft.com/es-es/library/windows/hardware/dn629624)
- Trudeau et al. (Dennerlein lab), PLoS ONE 2013: during two-handed thumb tapping on tablets, orientation and keyboard layout significantly affected thumb posture, perceived comfort and motor performance. — [PLoS ONE doi 10.1371/journal.pone.0067525](https://dx.doi.org/10.1371%2Fjournal.pone.0067525)
- Trudeau et al., Applied Ergonomics 2016: a two-handed grip gave greater thumb motor performance, less variability and a more extended thumb posture than a one-handed grip (secondary snippet). Earlier phone work from the same lab linked the worst performance to excessive thumb flexion, for example on keys closest to the base of the thumb. — [Harvard DASH](https://dash.harvard.edu/bitstream/handle/1/11717522/3694062.pdf;sequence=1); [PMC7641204](https://pmc.ncbi.nlm.nih.gov/articles/PMC7641204)
- Microsoft Research "Thumb + Pen" (CHI 2017) builds on the observation that the thumb of the hand holding a tablet can act on targets near the grip while the other hand works in the centre. — [Microsoft Research PDF](https://microsoft.com/en-us/research/wp-content/uploads/2017/04/Thumb-Plus-Pen-CHI-2017.pdf)

### Inferences
- A 12.4" landscape tablet is about 28.5 cm wide (inference from the screen size). Two thumbs gripping the sides can only cover arcs of a few centimetres at each edge. With the 4.2 px/mm conversion, a strip about 200–250 CSS px wide (roughly 5–6 cm) at the left and right edges, in the vertical middle to upper part, is a reasonable "thumb zone". The exact radius should be confirmed by testing on the device.
- In the archive scenario (tablet cradled on one forearm, tapping with the other hand's index finger), the tapping finger can reach the whole screen. The real limits are arm fatigue and stability, not reach. Put frequent actions where the free hand rests naturally: lower-middle in landscape, or near the edge opposite the cradling arm. Avoid top corners, which need the most reach and are the least accurate.
- Primary "Save/Next" buttons should be duplicated or placed at the mid-height side edge (thumb-reachable when held two-handed) rather than only in a top app bar.

### Gaps
- BiTouch sample size, tablet model and weight, and the exact reachable-area measurements were not retrieved (core.ac.uk blocked).
- Odell & Chandrasekaran's sample size and measured reach radii (mm) were not retrieved.
- No study found on a 12"+ tablet held in one forearm cradle while standing. Most studies used about 10" iPads or Xooms, often seated.
- No specific Oulasvirta tablet-grasp study was found. The Oulasvirta work located concerns two-thumb typing (KALQ, section 5).

## 2. What touch target sizes and spacing does research support, and how do gloves affect accuracy?

### Takeaway
Peer-reviewed thumb studies (on phones) put the floor at about 9–10 mm. Hoober's field data say accuracy falls from about 7 mm needed at the centre to about 12 mm at corners. Platform guidelines give 48 dp with 8 dp gaps (Android, about 9 mm), 44 pt (iOS) and 7.5 mm (Windows). For gloved, standing or walking use, 12–15 mm targets (about 50–63 CSS px on the Tab S7+) with at least 2 mm (8 px) gaps are a defensible rule.

### Cited Findings
- Parhi, Karlson & Bederson, MobileHCI 2006 (phone, one-handed thumb; sample size not retrieved). They tested sizes including 3.8, 5.8, 7.7 and 9.6 mm and recommended **9.2 mm for discrete targets and 9.6 mm for serial tasks**. — [Microsoft Research page](https://www.microsoft.com/en-us/research/?p=155150); [DOI 10.1145/1152215.1152260](https://dx.doi.org/10.1145/1152215.1152260); [Replication listing tested sizes](https://issuu.com/denytodorova5/docs/target_size_study-anna_sergeeva-den)
- Park, Han, Park & Cho, "Touch key design for target selection on a mobile phone," MobileHCI 2008 (phone). They tested 4, 7 and 10 mm square keys at 25 locations. Success rate rose with size, and the "accurate region" of the screen differed by key size, so position and size interact. — [PDF (ETSI archive)](https://docbox.etsi.org/STF/Archive/STF322_HF_EC_3G_MobileUserInterface/STFworkarea/FoldersFiles/MobileHIC%202008%20Proceedings/papers/p423-park.pdf); [dblp](https://dblp1.uni-trier.de/rec/conf/mhci/ParkHPC08.html)
- Hoober, UXmatters 2017: touch accuracy varies from **7 mm at the centre of the screen to 12 mm at the corners**, and some people still miss at those sizes (phone data). — [UXmatters 2017 Part 3](https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php)
- Hoober's suggested range (secondary): 7 mm centre, 9 mm along edges, 12 mm in corners. A Hoober deck lists 8 mm minimum and 10 mm preferred for 9–10" tablets, and argues for specifying targets in physical units. — [Smashing Magazine, Fitts' law in the touch era](https://smashingmagazine.com/2022/02/fitts-law-touch-era/); [Hoober slides](https://pt.slideshare.net/shoobe01/touchhold-mo-dev9may2013s)
- Google/Material: touch targets at least **48x48 dp with at least 8 dp between targets**, about 9 mm physical. Google's accessibility help gives 7–10 mm. The visible element can be smaller if the hit area is 48 dp. — [Android Accessibility Help](https://support.google.com/accessibility/android/answer/7101858?hl=en); [Material metrics](https://m1.material.io/layout/metrics-keylines.html)
- Apple: 44x44 pt minimum. — [Android Accessibility Help (comparison)](https://support.google.com/accessibility/android/answer/7101858?hl=en)
- Microsoft: about **7.5 mm square (40x40 epx)** minimum. Frequently pressed targets should be larger. Touch-optimised UI uses 44x44 epx with at least 4 epx between targets. — [Microsoft Learn, guidelines for targeting](https://learn.microsoft.com/en-us/windows/uwp/design/input/guidelines-for-targeting); [touch interactions](https://learn.microsoft.com/nb-no/windows/apps/develop/input/touch-interactions)
- Findlater et al., CHI 2017: touch tapping had a high error rate compared with a mouse. For accessibility (including motor impairments), they recommend targets of **at least 18 mm**. — [CHI 2017 PDF](https://faculty.washington.edu/leahkf/pubs/CHI2017-TouchscreenAccess.pdf)
- Gloves: "Touch Zone Sizing for Mobile Devices in Military Applications" (n = 6). Gloves reduced first-try accuracy, but targets sized per **MIL-STD-1472** gave zero wrong-button errors with or without gloves. — [Record](https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........9465c900e5780072de7a168d106fd14d)
- Gloves (vendor guidance, not peer-reviewed): thinner gloves work better than thick ones. Using the finger pad rather than the tip improves registration with gloves. Capacitive-rated gloves are often acceptable. — [Garmin glove considerations](https://www8.garmin.com/manuals/webhelp/GUID-7317DC85-4516-4684-BBAF-FD7BE84D5E86/EN-US/GUID-83A1B06F-22B5-4E66-BAF6-7070ED539CDE.html)
- A cold-weather smartphone tapping study notes that touchscreen gloves see little use because of low conductivity, and suggests enlarging effective target size to improve performance. — [zenodo article](https://zenodo.org/record/1109625/files/article.pdf)

### Inferences
- On this device, 48 CSS px ≈ 11.4 mm, larger than the nominal 9 mm because a 12.4" tablet has lower physical density per dp. A 48 px minimum therefore already meets Parhi/Park. For gloved, standing use, use **56–64 px (13–15 mm) for primary actions** and **at least 48 px (11 mm) for everything tappable**, with at least 8 px (2 mm) gaps. Toggle chips in dense lists can stay at 44–48 px height only if they are full-width rows.
- Cotton gloves are not conductive. If they register at all, it is through capacitance at the finger pad, which enlarges and blurs the contact area (inference; no cotton-specific study found). Practical rule: test with the actual gloves, prefer touchscreen-rated thin cotton or nitrile, and size targets toward the larger end (≥ 12 mm). Avoid gestures that need precise starting points (edge swipes, small drag handles) and long-press.
- Corner targets need about 12 mm (Hoober). Do not put small icons in the top corners.

### Gaps
- No peer-reviewed study was found that quantifies error rate vs target size with **cotton** gloves on capacitive screens. Primary-source mm values for MIL-STD-1472 were not retrieved.
- The MIT Touch Lab / Dandekar fingertip width (often quoted as 8–10 mm finger pad, about 16–20 mm average finger width) was not verified in this session. Do not cite it without checking.
- No tablet-specific (10"+) target-size study with error percentages was retrieved. The Parhi and Park studies used phones.

## 3. How do target size, edges and standing/walking affect error rates and speed?

### Takeaway
Walking degrades tapping, mainly for small targets, and people slow down to keep accuracy. Holding another object (encumbrance) degrades accuracy further. Enlarging targets during motion recovers most of the loss. Use larger targets and avoid edges and corners for critical actions.

### Cited Findings
- Kane, Wobbrock & Smith, "Getting Off the Treadmill" (Walking User Interfaces), MobileHCI 2008, phone. Tapping performance dropped while walking, but only for smaller targets. A UI that enlarged buttons while walking performed about as well as its static parts, with no penalty from adapting. — [PDF](https://faculty.washington.edu/wobbrock/pubs/mobilehci-08.pdf)
- Bergstrom-Lehtovirta, Oulasvirta & Brewster, MobileHCI 2011 (phone, treadmill). The relation between walking speed and target acquisition was non-linear: performance plateaus at **40–80% of preferred walking speed**. A later review cites the paper as showing users must slow by **about 26%** to keep selection accuracy (secondary). — [Aalto research record](https://research.aalto.fi/en/publications/the-effects-of-walking-speed-on-target-acquisition-on-a-touchscre/); [dblp](https://dblp.org/rec/conf/mhci/Bergstrom-LehtovirtaOB11.html)
- Brewster is cited for a **> 30% reduction** in tapping performance while walking (secondary citation). — [Crossan, Murray-Smith, Brewster et al. 2005](https://www.dcs.gla.ac.uk/~rod/publications/CroMurBreKelMus05.pdf)
- Musić & Murray-Smith (2016) compared touch accuracy against walking at 75% of preferred speed, the speed users spontaneously adopt with a mobile device. — [PDF](https://www.dcs.gla.ac.uk/~rod/publications/MusMur16.pdf)
- Ng, Brewster et al. (encumbrance; phone). Accuracy dropped significantly when carrying objects while walking, with larger effects on the dominant hand. Holding a bag was worst. Input was more accurate with a box held under the non-dominant arm than in some other conditions. — [Ng PhD thesis, Glasgow 2016](https://theses.gla.ac.uk/7185/); [Springer INTERACT 2013 chapter](https://link.springer.com/doi/10.1007/978-3-642-40477-1_6); [arXiv 2512.16472 summary](https://arxiv.org/html/2512.16472)
- Park et al. 2008: the high-accuracy screen region depends on key size (phone). — [PDF](https://docbox.etsi.org/STF/Archive/STF322_HF_EC_3G_MobileUserInterface/STFworkarea/FoldersFiles/MobileHIC%202008%20Proceedings/papers/p423-park.pdf)
- Hoober: accuracy is lowest at corners (12 mm) and best at centre (7 mm). — [UXmatters 2017](https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php)

### Inferences
- Archive workers carrying a 12.4" tablet (plus boxes or folders) while walking are a doubly encumbered case. Design so that data entry happens while standing still: large confirm buttons, no time-critical taps, and undo instead of confirmation dialogs for small mistakes.
- Make critical, destructive or irreversible buttons physically separate (≥ 8–10 mm gap, which is ≥ 32–42 px) from frequent buttons, because walking and gloves both enlarge the touch scatter.

### Gaps
- All walking and encumbrance studies found used phones. No quantified walking study on a 12" tablet was found.
- Exact error percentages per target size in Kane et al. and Ng et al. were not retrieved.

## 4. Fatigue and arm posture with heavy tablets: landscape vs portrait, rest positions

### Takeaway
Holding a tablet loads the supporting arm's shoulder and pinch grip. Larger tablets raise forearm muscle activity, and tablet use drives high neck flexion. For long stack sessions, design for short bursts of interaction, allow resting the tablet on a shelf or cart, and keep primary controls where the hand can reach without lifting the arm.

### Cited Findings
- Young, Trudeau, Odell, Marinelli & Dennerlein, "Touch-screen tablet user configurations and case-supported tilt affect head and neck flexion angles," *Work* 41(1):81–91, 2012. 15 experienced users, iPad2 and Motorola Xoom, four configurations. Head and neck flexion was greater than in desktop or notebook use, and posture approached neutral only with the tablet high and steeply tilted (table, movie case). — [CDC Stacks record](https://stacks.cdc.gov/view/cdc/195064); [IOS Press](https://content.iospress.com/articles/work/wor01337)
- Dennerlein recommends varying posture about every 15 minutes and using a case that doubles as a stand. — [Harvard Chan feature](https://www.hsph.harvard.edu/news/features/ipad-ergonomics-dennerlein/)
- Vasavada et al. 2015 estimate neck muscle demand during seated tablet use at 3–5 times a neutral posture. — [PDF](https://webpages.uidaho.edu/mindinmovementlab/2018_AT_Congress_References/Vasavada-2015%20-%20Gravitational%20demand%20on%20neck%20muscles.pdf)
- Pereira, Rempel et al. 2013: holding a tablet raised the non-dominant arm's shoulder flexion, shoulder load, sustained pinch grip and EMG activity, with more posture variation that may partly offset this. — [PubMed 23531566](https://pubmed.ncbi.nlm.nih.gov/23531566/)
- Trudeau/Dennerlein lab, Applied Ergonomics 2018 (two-handed thumb swiping): a **larger tablet produced greater forearm muscle activity** (ECR, ECU, FCU, FCR and APL) (secondary snippet). — [search hit, CDC stacks](https://stacks.cdc.gov/view/cdc/207488/cdc_207488_DS1.pdf) (not opened)
- PLoS ONE 2013 (Trudeau et al.): tablet orientation affected thumb posture, comfort and performance during two-handed tapping. — [PLoS ONE](https://dx.doi.org/10.1371%2Fjournal.pone.0067525)

### Inferences
- A 12.4" device is heavier than the 10" devices tested, so fatigue in the cradling arm will be greater. Expected rules: keep sessions short, and support set-down (shelf or cart) use in landscape with a full-width layout.
- **Landscape** suits forearm cradling (the long edge rests along the forearm) and fits a two-column form. It also halves the vertical space left after the virtual keyboard opens (700 px viewport minus keyboard). **Portrait** gives more rows above the keyboard and is easier to hold against the body with one arm, but puts the top area out of reach. Recommend supporting both, with landscape as the primary layout, and test which orientation workers actually choose.
- No evidence was retrieved that directly compares portrait vs landscape fatigue for 12"+ tablets. These orientation rules are expert inference.

### Gaps
- The Tab S7+ weight (about 575 g per Samsung's specs, from memory, not verified here) is not covered by any study. Only 10" devices (about 600–700 g with case) appeared in the literature found.
- No standing or walking fatigue study for tablets was found.

## 5. Virtual keyboard on tablets: occlusion, split keyboards, effect on form layout

### Takeaway
On tablets the soft keyboard takes a large part of the screen (roughly 40–50% of a landscape viewport, an inference). Two-thumb split layouts can be faster when the tablet is held, but they are niche. Virtual keyboards cause static shoulder loading. Forms should minimise free-text typing, keep the focused field and the action button visible above the keyboard, and favour pickers, chips and numeric keypads.

### Cited Findings
- Oulasvirta, Reichel, Li, Zhang, Bachynskyi, Vertanen & Kristensson, "Improving Two-Thumb Text Entry on Touchscreen Devices" (KALQ), CHI 2013. This is a split keyboard optimised for two-thumb tablet grip. After training, 6 users reached **37 wpm at about 5% error**. Prior two-thumb touchscreen rates were 14–31 wpm, and split QWERTY was about 20 wpm per press coverage. — [Paper PDF](https://keithv.com/pub/twothumb/OulasvirtaEtAlCHI2013.pdf); [project page](https://keithv.com/pub/twothumb/); [MPG release](https://www.mpg.de/7104427/kalq_keyboard)
- The St Andrews press release claims thumb typing 34% faster on tablets with KALQ, which is inconsistent with 37 vs 20 wpm. Treat it with caution. — [St Andrews news](https://news.st-andrews.ac.uk/archive/thumbs-up-for-faster-texting/)
- Northern Illinois University study, Applied Ergonomics, n = 19: virtual keyboards needed less typing force but caused higher shoulder muscle activity, because fingers hover to avoid accidental key presses, causing static loading. Conventional keyboards are recommended for long typing. — [NIU news](https://newsroom.niu.edu/niu-researcher-prolonged-tablet-typing-may-lead-to-shoulder-problems/); [MSU PDF (Werth & Babski-Reeves)](https://www.cavs.msstate.edu/publications/docs/2014/11/11580werth_and_babski-reeves_applied_ergo.pdf)
- A NIOSH-indexed study found a virtual keyboard with 13 mm keys gave 15% slower typing, higher static shoulder activity, more wrist extension and the lowest preference. — [CDC Stacks](https://stacks.cdc.gov/view/cdc/200157/cdc_200157_DS1.pdf)
- PLoS ONE 2015 (18 participants, 3 postures): an angled split virtual keyboard reduced wrist ulnar deviation compared with standard or wide layouts. — [PMC4667996](https://pmc.ncbi.nlm.nih.gov/articles/PMC4667996)
- Trudeau et al. 2013: keyboard layout and orientation significantly affected thumb posture, comfort and performance. — [PLoS ONE](https://dx.doi.org/10.1371%2Fjournal.pone.0067525)

### Inferences
- In landscape on a 700 px tall CSS viewport, the Samsung keyboard can leave only about 300–400 px visible (inference; measure on device). So:
  - keep the active field plus the Save/Next button in that band (scroll the field into view and pin a compact action bar above the keyboard)
  - use `inputmode="numeric"` for shelf and box numbers
  - prefer chips, steppers or scanning over typing
  - avoid modal dialogs that open with the keyboard.
- The workers typically tap with an index finger of the free hand while the other arm cradles the device, so two-thumb split keyboards are unlikely to help. Samsung's floating or split keyboard options exist, but typing should be minimised.

### Gaps
- No measured Samsung keyboard height for the Tab S7+ in Chrome was found.
- Authorship of the 13 mm key study was not confirmed.
- No research on gloved typing on tablets was found.
