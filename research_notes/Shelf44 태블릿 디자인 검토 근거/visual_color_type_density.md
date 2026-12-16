# Visual design evidence: color, contrast, Hangul type, density, tables, dashboards (Shelf44 tablet)

Context: Korean tablet work app with a dark teal header/rail (#0B3A36 / #0F5552), white content, 7-hue category icon tiles, yellow for physical label color, used in dim archive stacks under fluorescent light.

Method note: done 2026-12-16 with web search plus a few fetches. The network sandbox blocked direct fetches of alistapart.com, krds.go.kr, cs.ubc.ca and csc2.ncsu.edu (these hosts must be allowed in the session's network settings for full-text checks). As a result, several findings below come from search abstracts and snippets, not full texts. Each is flagged where that matters.

## 1. Color harmony, accent choice, and number of category colors

### Takeaway
The empirical harmony studies favor pairs with similar hue that differ in lightness, rather than complementary hue contrast. Accents should therefore get their pop mostly from lightness and chroma contrast against the teal and white, not from opposite hues. For categorical coding, the evidence-based ceiling is about 5-7 colors for fast, error-free search, and about 12 at the outer limit. The app's 7 category hues sit at the safe maximum, so they need redundant cues (icon shape, label) and should not be the only code.

### Cited Findings
- Schloss & Palmer (2011), *Attention, Perception & Psychophysics*, separated three measures: pair preference, harmony, and similarity. Harmony ratings fell as hue difference grew, and pair preference also rose with hue similarity. Preference depended more on liking for the component colors and on lightness contrast. Figural preference rose with figure-ground hue contrast, yet highly contrastive hue pairs were judged neither preferable nor harmonious — [Schloss & Palmer 2011, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3037488); [Springer DOI 10.3758/s13414-010-0027-0](https://link.springer.com/article/10.3758/s13414-010-0027-0)
- A later Palmer lab follow-up found no evidence for Chevreul's "harmony of contrast" in hue. Figure-ground asymmetries were weak, and observers preferred warmer, lighter figures on cooler, darker grounds — [Palmer lab PDF](https://palmerlab.berkeley.edu/Schloss&Palmer.PrefAsym.pdf); [Palmer lab triplets page](https://palmerlab.berkeley.edu/color1.html)
- Ou & Luo (2006), *Color Research & Application* 31:191-204, built a quantitative harmony model for two-color combinations. It used 1,431 color pairs rated on a 10-category harmonious-to-disharmonious scale and was validated on an independent data set. Later work by the same group names four factors: chromatic difference, lightness sum, lightness difference, and hue effect — [Ou & Luo 2006, Zendy/Wiley DOI 10.1002/col.20208](https://zendy.io/title/10.1002/col.20208); [Ou et al. 2004 PDF](https://gwern.net/doc/psychology/vision/2004-ou.pdf)
- Healey (1996, IEEE Visualization '96, pp. 263-270) set out to maximize the number of colors that still allow rapid, accurate search for any one color. Tested with 38 observers, the selection criteria were color distance, linear separation, and named color category. The paper cites an older military rule of thumb of 5-7 colors at once — [Healey 1996, UBC TR-96-10](https://www.cs.ubc.ca/tr/1996/tr-96-10); [NCSU publication page](https://healey.csc.ncsu.edu/publications/15843-choosing-effective-colours-for-data-visualization)
- Ware (*Information Visualization: Perception for Design*) is widely summarized as recommending at most about 12 hues for nominal coding. Lecture summaries list red, green, yellow, blue, black, white, pink, cyan, gray, orange, brown and purple. Heer's UW course advises "only a few colors (~6 ideal)" that are distinctive and nameable — [UBC Munzner slide notes citing Ware](https://www.cs.ubc.ca/~tmm/talks/sig03.multimodal/mgp00025.txt); [UW CSE512 Color lecture](https://courses.cs.washington.edu/courses/cse512/16sp/lectures/CSE512-Color.pdf)
- Ware (2012, p. 106) frames the main goal of nominal label colors as maximizing discriminability between groups, for example by spacing colors in CIELUV — [UBC psych essay on Ware](https://www2.psych.ubc.ca/~rensink/courses/psyc579/02.1-essay-c.pdf)
- Rosenholtz et al. found that color variability adds measurably to perceived visual clutter (Feature Congestion), so each added hue has a cost — [Rosenholtz, Li & Nakano 2007, PubMed](https://pubmed.ncbi.nlm.nih.gov/18217832); [MIT DSpace](https://dspace.mit.edu/handle/1721.1/37593)

### Inferences
- The teal header next to white content is a same-hue-family, high-lightness-difference pairing, which the Schloss & Palmer and Ou & Luo results predict will read as harmonious. Accents should come from a separated lightness or chroma step (for example, a lighter teal or the yellow), not from a complementary red-orange.
- Seven category hues is right at the 5-7 "rapid search" band and well under Ware's ~12 maximum. Adding an 8th or 9th hue would push toward confusion, so new categories should reuse a hue with a different icon. The colors should be nameable (Korean color names such as 빨강, 주황, 노랑, 초록, 파랑, 보라, 회색) so users can remember them.
- Yellow is used for the physical label color. It should stay reserved for that meaning and not also serve as a category hue or warning color, or the two codes will collide.

### Gaps
- Healey's exact count is commonly reported elsewhere as 7 isoluminant colors working well while 9 degraded. I could not open the PDF (host blocked) to confirm it, so treat that number as unverified.
- Ware's exact wording and list of 12 colors are unverified from the primary text (secondary summaries only).

## 2. Color-vision deficiency in Korea and safe palettes

### Takeaway
Korean male color-vision deficiency is about 3.5-6.6% depending on study and test (5.9% comes from a 1989 HRR-plate study). On a team of about 20 male workers, assume at least one person is red-green deficient. Category and status must never be coded by red-vs-green hue alone.

### Cited Findings
- 1989 *J Korean Med Sci* study with HRR plates: congenital CVD of 5.90% in men and 0.44% in women. The paper's stated overall figure of 31.5% is inconsistent with these rates and is likely a typo — [Synapse KoreaMed, JKMS v4(3)](https://synapse.koreamed.org/articles/1023833)
- 1979 college-applicant screening found 3.9% of males and 0.2% of females — [Search abstract, BVS](https://search.bvsalud.org/gim/resource/en/wpr-84319)
- A 2011 Gyeonggi-do study found 6.64% of males overall with any CVD, and 3.54% of males / 0.41% of females for congenital CVD — [KoreaScience JAKO201117760832239](https://koreascience.kr/article/JAKO201117760832239.page?lang=ko)
- A 1999 elementary-school study with Ishihara plates found 3.8% of boys (25 of 654) — [KoreaScience 한국안광학회지](https://koreascience.kr/article/JAKO199918254316437.page)
- Meta-analysis: European Caucasian men about 8%, Chinese and Japanese men 4-6.5% — [Birch 2012, PubMed 22472762](https://pubmed.ncbi.nlm.nih.gov/22472762/)

### Inferences
- With 7 category hues, red/green, orange/green and brown/green pairs are the likely confusions for protan and deutan users. Pair each tile hue with a unique icon glyph and text label, and check the palette with a CVD simulator. In the dark-teal rail, a "green" category may also merge with the teal for everyone.
- Status (error/success) should add an icon or text to hue, per the WCAG 1.4.1 "use of color" principle.

### Gaps
- I found no recent (post-2015) large-sample Korean adult-worker CVD survey.
- I did not fetch a specific vetted CVD-safe categorical palette (for example Okabe-Ito or Tableau 10 CVD tests) in this pass.

## 3. Contrast: WCAG 2.2 vs APCA / WCAG 3 draft; ambient light and glare; polarity

### Takeaway
Use WCAG 2.2 AA as the compliance floor: 4.5:1 for body text, 3:1 for large text and non-text UI. Treat APCA (about Lc 75 for body text, Lc 60 for other content text) as a stricter design target, not a legal standard; WCAG 3 is still a working draft (March 2026 draft, September 2026 explainer). Dark-on-light (positive polarity) is better for reading at all ages and in bright surroundings, which supports keeping white content. In dim stacks, glossy-tablet reflections of fluorescent tubes are a bigger threat than base contrast.

### Cited Findings
- APCA documentation gives Lc 75 as the minimum for body-text columns (no smaller than 18px at weight 400) and Lc 90 as preferred for body text of 14px or more. Lc 60 is the minimum for non-body content text (about 24px normal or 16px bold) — [Myndex WhyAPCA](https://www.github.com/Myndex/SAPC-APCA/blob/master/documentation/WhyAPCA.md); [ARC readability test page](https://a11yreadtech.github.io/ARC/tests/visual-readability-contrast)
- The exact cells come from the W3C method page's font-size/weight lookup table. Secondary sources disagree on the size cutoffs — [W3C WCAG3 method](https://www.w3.org/WAI/GL/WCAG3/2020/methods/font-characteristics-contrast); [Inkbot 2026 (secondary; conflicts)](https://inkbotdesign.com/?p=336607)
- WCAG 3.0 is still a Working Draft (a March 2026 draft is out for review, plus a September 2026 explainer note). W3C states the final requirements will differ — [W3C WAI news Mar 2026](https://www.w3.org/WAI/news/2026-03-03/wcag3); [WCAG 3 explainer Sep 2026](https://www.w3.org/TR/2026/DNOTE-wcag-3.0-explainer-20260910/); [WCAG 3.0 TR](https://www.w3.org/TR/WCAG30/)
- Piepenbrock et al. (2013), *Ergonomics* 56(7), ran a visual-acuity test and a proofreading task on younger and older adults. Both groups had a positive-polarity (dark on light) advantage, and the predicted reversal for older adults (lens light scatter) did not appear. The authors recommend positive polarity for all ages — [Fundación MAPFRE record](https://documentacion.fundacionmapfre.org/documentacion/publico/pt/bib/143702.do?format=xml); [Piepenbrock dissertation, Düsseldorf](https://docserv.uni-duesseldorf.de/servlets/DerivateServlet/Derivate-31413)
- In glance-reading legibility thresholds, positive polarity under dark ambient light and all conditions under bright ambient light gave lower (better) thresholds — [Dobres et al. 2017, PubMed 28166901](https://pubmed.ncbi.nlm.nih.gov/28166901/)
- Backlit LCD tablet readability dropped as ambient illuminance rose, because of reflected background glare — [Springer HCII 2013 chapter](https://link.springer.com/content/pdf/10.1007/978-3-642-39194-1_40.pdf)
- Handheld-device performance falls when moving from dark into brighter ambient light, because of high reflectivity. Reflection-coefficient differences matter at high but not low illuminance — [J Digit Imaging 2013, PMC3903962](https://pmc.ncbi.nlm.nih.gov/articles/PMC3903962)
- A 2021 *Applied Sciences* study tested tablet text/background lightness combinations at 150, 1,500 and 15,000 lx. It reports that at high ambient illuminance, display background luminance mattered more than contrast ratio for character identification — [MDPI Appl Sci 11(18):8679](https://mdpi.com/2076-3417/11/18/8679)
- Computed WCAG 2 contrast ratios for the app's colors (relative-luminance formula, run locally):
  - White on #0B3A36 = 12.55:1 and white on #0F5552 = 8.6:1, both passing AAA.
  - #0B3A36 vs #0F5552 = 1.46:1, so the two teals are not separable as a boundary by contrast alone (WCAG 1.4.11 asks 3:1 for meaningful UI boundaries).
  - Yellow #FFD400 on white = 1.43:1 and #F5C518 on white = 1.63:1, which fails even 3:1. Near-black #111 on #FFD400 = 13.2:1, and #FFD400 on #0B3A36 = 8.77:1.
  - Source: own calculation, so no external URL. The formula is from WCAG 2.

### Inferences
- A yellow swatch or chip on white must have a dark outline or a dark text label, and should never use yellow text on white. Yellow reads well on the dark teal rail.
- The active state in the rail should not rely on the #0B3A36 to #0F5552 shift alone. Add an indicator bar, a white/yellow icon, or a weight change.
- Under fluorescent overhead light at low ambient levels (roughly 100-300 lx in stacks), white backgrounds keep the polarity advantage. A matte screen protector and avoiding very light gray text (aim for at least 7:1 or APCA Lc 75-90 for body) protect against reflection washout.

### Gaps
- I did not verify sample sizes or effect sizes for Piepenbrock 2013 (full text not retrieved).
- I found no study specifically on reading in archive stacks or under fluorescent light. The illuminance level of the stacks is an assumption.

## 4. Hangul screen typography (size, line height, letter spacing, weight, fonts, older workers)

### Takeaway
Across Korean studies, font size is the most consistent driver of Hangul legibility on small screens. Letter spacing (자간) and line height (행간) effects are mixed or not significant, including among people aged 65 and over. KRDS (the Korean government design system) uses Pretendard GOV. A third-party summary gives the KRDS body default as 17px / weight 400 / line height 1.5, and I could not verify that against krds.go.kr.

### Cited Findings
- KRDS design assets require the Pretendard GOV typeface, available from the Pretendard GitHub — [KRDS resources page](https://www.krds.go.kr/html/eng/resource/resource.html)
- A third-party KRDS gallery lists body-medium as 17px / 400 / 1.5 / 0 letter spacing, Body Small as 15px, and Caption as 13px, with rem units on a 10px root — [oppadu KRDS gallery (unofficial)](https://www.oppadu.com/tools/design-systems-site/brand/krds.html)
- Jung (2016) tested 24 adults aged 65+ on smartphones and varied size, letter spacing and line spacing. Size affected legibility. Letter spacing and line spacing did not affect legibility or preference — [KoreaScience JAKO201606776007417](https://koreascience.kr/article/JAKO201606776007417.pdf)
- Kim & Ji (Yonsei) tested 3 font sizes × 3 letter-spacing levels on a 2.5×3.21cm screen, measuring reading time, comprehension and subjective legibility. Legibility fell as size shrank under screen constraints — [KoreaScience CFKO200625752347313](https://koreascience.kr/article/CFKO200625752347313.pdf)
- Shin & Park (2003) studied the effect of reading type, line length and line spacing on Hangul web documents, motivated by non-transferability of Latin-script findings. They cite prior work in which letter and line spacing did not significantly change search speed — [KoreaScience JAKO200310103403108](https://koreascience.or.kr/article/JAKO200310103403108.pdf)
- Lee et al. (2009), *J. Ergonomics Society of Korea* 28(4):1-7, examined the minimum legible size of a single Hangul syllable by age and sex — [KoreaScience JAKO200913060412186](https://koreascience.kr/article/JAKO200913060412186.pdf)
- A 2023 Korean Society of Computer and Information study analyzed inter-letter space and stroke features to design small Hangul fonts for mobile legibility — [KoreaScience JAKO202325051029868](https://koreascience.kr/article/JAKO202325051029868.pdf)
- W3C "Requirements for Hangul Text Layout and Typography" (klreq, latest draft note March 2026) covers composition rules but gives no px size rules — [W3C klreq 2026](https://www.w3.org/TR/2026/DNOTE-klreq-20260320/)

### Inferences
- For the tablet, use about 16-17px (CSS px) body text in Pretendard, a line height of about 1.5, and a minimum of about 13-14px for metadata. Don't go below 12px even in dense tables. Spend effort on size and weight, not on letter-spacing tweaks. Slight negative tracking (common in Pretendard UI settings) is a style choice without legibility evidence either way.
- Older workers benefit most from larger size. Give them a size step-up setting rather than more line spacing.

### Gaps
- The exact minimum Hangul sizes from Lee et al. (2009) were not extracted (PDF not read).
- Official KRDS numeric type scale and contrast rules are unverified because krds.go.kr was blocked.
- I found no comparative legibility study of Pretendard vs Noto Sans KR vs Spoqa Han Sans.

## 5. Information density, whitespace, grouping (common region, cards)

### Takeaway
Clutter can be measured, and it rises with color variability and edge density (Rosenholtz), which argues for fewer fills, borders and hues. Enclosing items in a common region (a card or fill) is a strong grouping cue that can override proximity (Palmer 1992). It is powerful, so overusing it (cards in cards) adds edges and clutter. Material density steps reduce height 4dp per step but never shrink the 48dp touch target.

### Cited Findings
- Rosenholtz, Li & Nakano (2007), *J Vision* 7(2):17, proposed three clutter measures: Feature Congestion, Subband Entropy, and Edge Density. Clutter works as a stand-in for "set size" in visual search. Color variability adds to clutter, captured only by Feature Congestion — [PubMed 18217832](https://pubmed.ncbi.nlm.nih.gov/18217832); [MIT Perceptual Science](https://persci.mit.edu/?p=459)
- Palmer (1992), *Cognitive Psychology*: common region strongly influences grouping, can overcome proximity and similarity, and is not reducible to other factors — [PubMed 1516361](https://pubmed.ncbi.nlm.nih.gov/1516361/)
- Caveat: the relative strength of grouping cues depends on conditions. Cooperating cues give stable grouping and conflicting cues give unstable grouping — [Cambridge, Spanish J Psychology](https://www.cambridge.org/core/journals/spanish-journal-of-psychology/article/does-the-relative-strength-of-grouping-principles-modulate-the-interactions-between-them/5EECC917DB4843AE4255EE22EB3EB075)
- Material density: 0 is the default, and each step from -1 to -3 reduces component height by 4dp. The touch target stays at least 48×48dp with 8dp spacing at every density — [Material: Applying density](https://material.io/design/layout/applying-density.html); [Material density blog 2020](https://m2.material.io/blog/material-density-web); [Android touch target size](https://support.google.com/accessibility/android/answer/7101858)
- SAP Fiori offers compact and condensed table densities but warns that they reduce readability. It recommends default density and letting users choose — [SAP design system table usage](https://www.sap.com/design-system/btp/layouts/layouts-pre-horizon-c1783/table-1/usage)

### Inferences
- Group with whitespace first and a single light fill second. Avoid both border and shadow and fill on the same group. Keep elevation for things that float (dialogs, sheets), not for static tiles.
- Dense list or table rows can drop to about -2 density visually (for example 40dp row height). Hit areas for row actions must still be 48dp.

### Gaps
- I did not find a published quantitative critique of "card overuse". The argument is an inference from clutter and grouping research.
- Tufte's data-ink ratio and the NN/g density articles were not fetched in this pass. They are well known, but no direct quote was captured.

## 6. Data tables and dashboards/KPIs

### Takeaway
Right-align quantities with consistent decimals, and left-align nominal numbers such as IDs, codes and box numbers. Freeze the header (and the first column if wide). Zebra striping helps a little at most, so it is optional. Dashboards should fit one screen for at-a-glance monitoring, and compact displays (bullet graphs, sparklines) beat gauges.

### Cited Findings
- NN/g: frozen header row and first column, light borders, and zebra striping aid scanning and place-keeping during comparison — [NN/g data tables](https://nngroup.com/articles/data-tables)
- Right-align numbers for comparison and match header alignment to the data — [EU Data Visualisation Guide](https://data.europa.eu/apps/data-visualisation-guide/table-design-scannability)
- Left-align nominal numbers (ZIP codes, phone numbers) because they are not compared arithmetically — [Adobe Spectrum table](https://spectrum.adobe.com/page/table)
- Right alignment alone fails when magnitude or precision varies, so align on the decimal point — [A List Apart, web typography tables](https://alistapart.com/article/web-typography-tables/)
- Enders (2008, A List Apart 258), "Zebra Striping: Does it Really Help?": 46% preferred striping and 33% had no preference. Striping gave at most a slight gain in speed and accuracy, and commenters dispute its statistical significance. Enders's conclusion: weigh likely gains against implementation cost. A follow-up (issue 267) added more data and recommendations — [A List Apart article](https://alistapart.com/article/zebrastripingdoesithelp/); [Slashdot summary](https://tech.slashdot.org/story/08/05/06/148206/do-zebra-stripes-actually-help); [Follow-up](https://alistapart.com/article/zebrastripingmoredataforthecase/)
- Stephen Few defines a dashboard as a "single-screen display of the most important information people need to do a job." Exceeding one screen or fragmenting it is among his 13 common errors. Bullet graphs were designed to replace space-hungry gauges for rapid monitoring — [Few, "Why Most Dashboards Fail"](https://blogs.ischool.berkeley.edu/i247s13/files/2013/02/WhyMostDashboardsFail.pdf); [Tableau: Bullet Graphs (Few)](https://www.tableau.com/videos/bullet-graphs); [UXmatters review](https://uxmatters.com/mt/archives/2007/04/book-review-information-dashboard-design.php)

### Inferences
- In Shelf44 tables, file and box numbers (철번호, 상자번호) are nominal, so left-align them in tabular figures (`font-variant-numeric: tabular-nums`). Counts and pages are quantities, so right-align them.
- On a landscape tablet, keep the identifier column sticky and hide low-priority columns behind a "more" control rather than scrolling sideways.
- A home dashboard should fit one landscape screen. Use a few KPI numbers with small trend or target indicators instead of decorative gauges or donut charts.

### Gaps
- Enders' full-text statistics (N, effect sizes) could not be verified because alistapart.com was blocked.
- I found no empirical study on row height for touch tables beyond the Material and SAP guidance.
- Tufte's data-ink primary text was not retrieved.
