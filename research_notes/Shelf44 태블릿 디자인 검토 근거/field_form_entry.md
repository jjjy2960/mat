# Form and repeated data-entry design for tablet field workers (archive shelf inventory)

Scope note: research done 2026-12-16 with web search. Several full-text hosts were blocked in this session (research.google.com, core.ac.uk, www.jmir.org, pmc.ncbi.nlm.nih.gov), so some numbers below come from search-result summaries of the primary papers, not from reading the full text. These are marked "(summary, full text not read)". Device context is marked [DESKTOP], [TOUCH] or [MIXED/UNSTATED].

## 1. Label placement and form layout

### Takeaway
Top-aligned labels (label directly above the field) are the best-supported default for speed: the eye takes in label and field in one move. The evidence is thin (small samples, desktop, short forms) and one eye-tracking study disagreed for long forms. The best evidence that a full set of form guidelines works is Seckler et al. 2014 (N=65, desktop). For a tablet used all day, put labels above the field, use one column, and never use placeholder-only (inline) labels.

### Cited Findings
- Penzo 2006 (UXmatters eye-tracking) [DESKTOP]: labels above fields cut the saccade time between label and field. Secondary sources report about 50 ms for top-aligned labels, roughly 10 times faster than left-aligned. Penzo said his "ad-hoc test setup didn't resemble real-world conditions", and the form had only 4 fields — [Effortmark summary](https://www.effortmark.co.uk/label-placement-forms-whats-best/); [ADTmag, "Fixated on Web Forms" 2006](https://adtmag.com/Articles/2006/11/03/Fixated-on-Web-Forms.aspx); [Wufoo, "label placement above is faster than side"](https://wufoo.com/blog/label-placement-above-is-faster-than-side)
- Das & McEwan (Napier, small UK sample, eye-tracking) [DESKTOP]: the results contradicted Wroblewski and favoured right-aligned labels for forms with many fields. Left-aligned labels took longer and needed more fixations to move from label to input — [Napier repository](https://napier-repository.worktribe.com/OutputFile/232504) (summary, full text not read)
- Seckler, Heinz, Bargas-Avila, Opwis & Tuch, "Designing Usable Web Forms: Empirical Evaluation of Web Form Improvement Guidelines", CHI 2014, pp. 1275–1284 [DESKTOP, eye-tracking lab]. N=65 (an earlier draft reported n=23). Real company forms were rewritten using 20 guidelines. The rewritten forms were completed faster, had more successful first-try submissions, fewer eye movements and higher satisfaction — [Google Research page](https://research.google/pubs/designing-usable-web-forms-empirical-evaluation-of-web-form-improvement-guidelines/); [Google Research blog "Simple is better"](https://research.google/blog/simple-is-better-making-your-web-forms-easy-to-use-pays-off/) (exact effect sizes not retrieved: the PDF host was blocked)
- The 20 guidelines come from Bargas-Avila et al. 2010, "Simple but crucial user interfaces in the WWW: introducing 20 guidelines for usable web form design". They cover form content, layout, input types, error handling and submission. One example is stating format requirements before submission — [Google Research blog](https://research.google/blog/simple-is-better-making-your-web-forms-easy-to-use-pays-off/); [NN/g web form design](https://nngroup.com/articles/web-form-design/)
- Baymard mobile e-commerce testing [TOUCH]: inline labels (placeholder text used as the label) "caused severe flow and typing issues". On validation errors, users often deleted their whole input just to see the label again — [Baymard, "Mobile forms: avoid inline labels"](https://baymard.com/blog/mobile-forms-avoid-inline-labels)
- A Korean practitioner guide (not KRDS) recommends single-column layouts because multi-column layouts break the top-to-bottom reading path — [DiToday UI design guide 1: input form](https://ditoday.com/ui-%eb%94%94%ec%9e%90%ec%9d%b8-%ea%b0%80%ec%9d%b4%eb%93%9c-1-input-form/)
- GOV.UK: "one thing per page" (one question per page) helps users focus, and errors are easier to find because the user does not have to scroll — [GOV.UK Design System, Question pages](https://design-system.service.gov.uk/patterns/question-pages); [GOV.UK Service Manual, form structure](https://www.gov.uk/service-manual/design/form-structure); [GDS design notes 2015](https://designnotes.blog.gov.uk/2015/07/03/one-thing-per-page/)
- UK Parliament Design System: if you put several things on one page, keep the page short so users don't miss fields — [UK Parliament Design System](https://designsystem.parliament.uk/how-tos/designing-forms/)

### Inferences
- GOV.UK's one-thing-per-page pattern is designed for first-time, infrequent public users. For an expert entering hundreds of records a day, splitting six short fields across six pages would add taps and page loads. A single short screen (one column, labels on top, all 6 fields visible without scrolling on a tablet) fits better, and it still meets the Parliament caveat of keeping the page short.
- On a tablet in landscape with the keyboard open, little vertical space is left. Labels to the left of the field save height, but they go against the Penzo and Wroblewski speed evidence. A compact top label (small type) is a reasonable compromise. This was not tested.
- Placeholder-only labels should not be used: the Baymard touch evidence is direct.

### Gaps
- No full text was obtained for Penzo 2006, Das & McEwan, or Seckler 2014, so effect sizes (seconds, % first-try success) are missing. A follow-up fetch from core.ac.uk / research.google.com is needed.
- KRDS (Korean government design system) guidance on label position was not found in search results. Check the input component pages at krds.go.kr directly.
- No study was found on label placement for expert repeated entry on tablets. All label studies were desktop, one-off forms.

## 2. Inline validation timing and error messages

### Takeaway
Validate a field when the user leaves it (or reaches the expected length), not on every keystroke. Remove the error as soon as it is fixed, and keep a summary check at submit. The Etre/Wroblewski numbers are the best-known evidence but come from one desktop study with 22 users. Bargas-Avila 2007 found that showing errors after the form is complete beat showing them immediately, so "inline vs on submit" is still debated.

### Cited Findings
- Wroblewski with Etre (London), March 2009 [DESKTOP]: 22 average users, six versions of a registration form. The best inline-validation version against the control gave: success rate +22%, errors −22%, satisfaction +31%, completion time −42%, eye fixations −47%. Note: "−42% completion time" is not the same as "42% faster". The study also found that validating "after" the field (on blur) worked better than "while" typing or "before" — [A List Apart, "Inline Validation in Web Forms"](https://alistapart.com/article/inline-validation-in-web-forms/); [Wroblewski MIX10 slides](https://static.lukew.com/MIX10_WebForms_Lukew_03152010.pdf)
- Bargas-Avila et al. 2007, "Usable error message presentation in the World Wide Web: Do not show errors right away", Interacting with Computers 19 [DESKTOP]: the best method was to show the faulty fields after the user had completed the form. Showing all errors at once beat showing them one by one, because users could fix everything and resubmit in one click — [Univ. Basel PDF](https://edoc-vmtest.ub.unibas.ch/8009/1/iwc19-0330.pdf); [Library record](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_57685014) (sample size not confirmed)
- Seckler et al. note that the 2007 finding conflicts with the common advice to show a message right after the user leaves a field — [Google Research PDF listing](https://research.google.com/pubs/archive/42513.pdf) (summary, full text not read)
- Baymard [MIXED; e-commerce benchmark, desktop and mobile]:
  - 31% of sites have no inline validation (the article body says 32%; older versions said 40%).
  - Critical details: avoid premature validation, check a field "when the user leaves the field or reaches the intended input length", remove the error as soon as the input is fixed, and use positive validation.
  - Inline validation does not replace error handling at submit, because users still submit with errors showing.
  — [Baymard research article](https://baymard.com/research-articles/inline-form-validation); [Baymard blog](https://baymard.com/blog/inline-form-validation)
- Validating while the user is still typing distracts them, makes them feel "unfairly reprimanded" and wastes time — [Baymard](https://baymard.com/blog/inline-form-validation); also see [Smashing Magazine, "A Complete Guide To Live Validation UX" 2022](https://smashingmagazine.com/2022/09/inline-validation-web-forms-ux/)
- Practitioner opinion (not a study): a UX Movement commenter argues that even validation on leaving the field is "premature" because users ignore it — [UX Movement](https://uxmovement.com/?p=10881)

### Inferences
- For shelf inventory, plausible rules:
  - Check format on blur for years (4 digits, start ≤ end) and volume number.
  - Check cross-field rules (end year before start year, retention period not in the code list) at save, all at once, next to the fields.
  - Never block typing.
- Fast experts type ahead. Error messages that pop up and shift the layout while they type will cause mis-taps. Reserve space for the message or show it inline without moving fields. This is an inference from Baymard's distraction finding.

### Gaps
- No validation-timing study on touch or with expert repeated entry was found. Etre and Bargas-Avila were desktop with novice participants.

## 3. Defaults, prefill, carry-over values and autocomplete

### Takeaway
Carrying values over from the previous record (department, shelf location, retention period) is the main speed lever for repeated entry. Clinical "copy-forward" and survey "dependent interviewing" research shows the cost: wrong values spread and get confirmed without being checked. Autocomplete and prediction speed up text entry substantially (prediction RCT: +70.5% text-generation rate) but can introduce errors when suggestions are poorly ranked.

### Cited Findings
- EHR copy-paste / copy-forward [MIXED; clinical desktop EHR]:
  - A systematic review of 51 publications (Partnership for Health IT Patient Safety / ECRI, 2017) estimated that 66–90% of clinicians routinely use copy and paste.
  - Risks it found: note bloat, internal inconsistencies, error propagation, and documentation in the wrong patient's chart. The review judged evidence of direct patient harm to be sparse.
  - In one diagnostic-error study, copy and paste accounted for 2.6% of missed diagnoses that needed extra unplanned care.
  — [PMC5373750 systematic review](https://pmc.ncbi.nlm.nih.gov/articles/PMC5373750); [ECRI HTAIS Copy Paste report](https://www.ecri.org:443/Resources/HIT/HTAIS_Copy_Paste_Report.pdf)
- CRICO/Candello closed malpractice claims 2017–2021: about 1% of cases were EHR-related, and about one-third of those involved pre-populated or copy-pasted elements. Those cases were more likely to close with payment — [Harvard RMF 2024](https://www.rmf.harvard.edu/News-and-Blog/Newsletter-Home/News/2024/SPS-May-Documentation-Copy-Paste-Errors)
- NIST and ECRI human-factors study of copy and paste in EHRs, with recommendations for safer use (for example, make copied content identifiable) — [NIST publication](https://www.nist.gov/publications/examining-copy-and-paste-function-use-electronic-health-records)
- A 2025 JMIR Med Inform qualitative study: clinicians valued copy tools for efficiency but saw inaccuracies and higher safety risk. It cites research finding that 90% or more of inpatient notes were copied or templated — [JMIR Med Inform 2025 e78502](https://medinform.jmir.org/2025/1/e78502/PDF); [PubMed 41418294](https://pubmed.ncbi.nlm.nih.gov/41418294/)
- Survey dependent interviewing (DI; prefilling the previous wave's answers in CAPI) [MIXED; interviewer laptop CAPI]:
  - DI reduces under-reporting and spurious change between waves.
  - A known risk is that "inaccurate responses from previous interviews may be confirmed by respondents as still applying", so errors are carried forward.
  - Jäckle found that DI reduces bias for some estimates but not all, and may even worsen it.
  - Proactive DI (showing the previous value) and reactive DI (asking first, then checking against the previous value) differ in effect. Sala & Lynn (ISER 2004-26) and Lynn et al. (ISER 2004-28) validated these against administrative records.
  — [ISER, The Impact of Dependent Interviewing on Measurement Error](https://www.iser.essex.ac.uk/?p=212685); [ISER WP 2004-26](https://www.iser.essex.ac.uk/wp-content/uploads/files/working-papers/iser/2004-26.pdf); [ISER WP 2004-28](https://www.iser.essex.ac.uk/wp-content/uploads/files/working-papers/iser/2004-28.pdf); [Eggs & Jäckle, Survey Research Methods](https://ojs.ub.uni-konstanz.de/srm/article/view/5860/5602); [SAGE encyclopedia entry](https://sk.sagepub.com/ency/edvol/embed/survey/chpt/dependent-interviewing)
- Text prediction RCT, Hua, Wang & Gong 2014 [DESKTOP, 52 nurses, two groups, patient-safety event reporting]: text generation rate +70.5%, completeness score +34.1%, ignored text fields −14.5% — [Applied Clinical Informatics 2014, ACI-2013-11-RA-0095](https://www.thieme-connect.com/products/all/doi/10.4338/ACI-2013-11-RA-0095) (figures via search summary)
- Contextual autocomplete in an emergency department, before/after (12 months pre, 16 months post): better structured data capture, better use of the controlled vocabulary, and better data quality — [PMC4899837](https://pmc.ncbi.nlm.nih.gov/articles/PMC4899837) (summary, full text not read)
- MedKnowts EHR prototype: rule-based ranking often failed to show the wanted term, and autocomplete triggered by word boundaries or punctuation popped up unnecessarily and distracted users — [arXiv 2109.11451](https://arxiv.org/pdf/2109.11451)
- An anesthesia documentation study (drop-down, radio, checkbox, free text with autocomplete) warns that computer-assisted entry "can produce errors" if used inappropriately — [PMC6395458](https://pmc.ncbi.nlm.nih.gov/articles/PMC6395458) (results not retrieved)
- Non-clinical text prediction reports keystroke savings of 29–56% — [arXiv 1610.06370](https://www.arxiv.org/pdf/1610.06370) (summary)

### Inferences
- For shelf inventory, record N+1 usually shares department, shelf location and often retention period with record N. Carry-over is high value. The copy-forward and DI research says:
  - (a) show clearly which fields were carried over, for example with a different visual state;
  - (b) clear fields that are unique per record (title, volume number) or auto-increment the volume number instead of copying it;
  - (c) make carried-over values easy to see at a glance before saving.
- Autocomplete for title and department should rank by frequency and recency within the current session or box, not alphabetically, given the MedKnowts ranking finding. It should only show after a deliberate trigger (for example, 1–2 characters), not on punctuation.

### Gaps
- No controlled study was found that measures "carry-over vs. blank form" speed and error rates in repeated non-clinical entry. ODK/KoBo "default to last value" features exist, but no usability evaluation of them was found.
- No primary Baymard or NN/g data on defaults for repeated records was retrieved.

## 4. Single-record form vs table/grid vs spreadsheet; tablet vs paper

### Takeaway
A structured electronic form (REDCap) was faster than a spreadsheet with similar accuracy in a 2016 JMIR crossover study. Spreadsheets carry a well-documented base error rate of about 1–5% of cells (Panko), though that is mostly about formulas rather than pure data entry. Tablet entry tools in the field (ODK) match or beat paper: error rates of 2.0% vs 2.0% in Pune, 0.60% vs 1.67% in Ethiopia. Double entry cuts residual errors far more than visual checking.

### Cited Findings
- JMIR 2016 crossover study, REDCap electronic data capture vs a standard spreadsheet [DESKTOP]:
  - Outcomes measured: time to collect data and accuracy (errors after adjudication).
  - REDCap was faster; accuracy did not differ.
  - The spreadsheet had only 2 (<0.1%) typos in continuous variables.
  — [JMIR 2016;18(6):e141](https://www.jmir.org/2016/6/e141) (summary; exact times not retrieved, host blocked)
- Panko field audits of spreadsheets:
  - Errors were found in 24% of 367 audited spreadsheets in early audits, with cell error rates of 1.1%, 2.2% and 2.5%.
  - Later audits with better methods found errors in 91% of spreadsheets; since 1995, 94% of 88 audited spreadsheets contained errors.
  - The weighted average cell error rate in one sample of 43 was 5.2%; lab development experiments averaged about 3.9%.
  - These are mostly logic and formula errors from building spreadsheets, not pure data typing.
  — [Panko, "What We Know About Spreadsheet Errors"](https://typeset.io/pdf/what-we-know-about-spreadsheet-errors-49f2vzgmsq.pdf); [Panko, arXiv 0802.3457](https://arxiv.org/pdf/0802.3457); [Panko, arXiv 1602.02601](https://arxiv.org/pdf/1602.02601)
- UNLV data-entry lab (Barchard et al.) [DESKTOP]: visual checking left 25 times more errors in the dataset than double entry. When speed is stressed, accuracy falls (one study); another found speed and accuracy were not correlated — [UNLV poster](https://img.faculty.unlv.edu/lab/wp-content/uploads/2019/11/WPA-Data-Entry-Poster-21-april-13-2009-secured.pdf); [UNLV handout 2025](https://img.faculty.unlv.edu/lab/wp-content/uploads/2025/05/Full-Speed-Ahead-Data-Checking-Methods-and-Accuracy-HANDOUT.pdf)
- Pune, India, ODK tablet vs paper [TOUCH]: 95 household interviews, checked against voice recordings. Total error rates were 2.01% (paper) and 1.99% (tablet); no team showed a significant difference — [PLOS ONE, PMC4169412](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4169412/)
- Ethiopia demographic surveillance site, randomized paper vs electronic data capture, 2019 [TOUCH]: overall error rates were 1.67% on paper and 0.60% electronic. The odds of more errors on paper grew by 1.015 for each additional question — [JMIR mHealth 2019;7(2):e10995](https://mhealth.jmir.org/2019/2/e10995)
- Analysis of erroneous entries, paper vs electronic collection (Nepal hospital survey) — [PMC6704619](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6704619/) (results not retrieved)
- Electronic data capture is generally more time-efficient than paper, mainly because data reach the database sooner — [PMC5645702](https://pmc.ncbi.nlm.nih.gov/articles/PMC5645702)

### Inferences
- A record form with constrained fields beats a free spreadsheet mainly by preventing invalid values (code lists, range checks), not necessarily by raw typing speed. Panko's rates show the cost of unconstrained cells.
- A hybrid often works best for hundreds of records per day: a one-record entry form for typing, plus a grid or list showing the last N saved records for scanning and quick editing. This is an inference; no study of this exact pattern was found.

### Gaps
- No controlled study was found comparing a one-record form with an inline-editable table/grid on a tablet for speed and errors.
- No study was found specifically on Excel entry on tablets.

## 5. Numeric entry and short option lists on touch

### Takeaway
To type a specific number on a touch handheld, a numeric keypad is fastest and among the most accurate. A stepper is slower; in one table it was slightly more accurate. For short option lists, drop-downs are no faster than radio buttons and sometimes slower, with more item non-response in web surveys. Couper found drop-downs help with short, well-known lists. There is no strong touch-specific data on chips vs drop-down.

### Cited Findings
- Randomized crossover trial of six number-entry interfaces on a handheld [TOUCH]:
  - Error rates ranged from 0.7% to 18.5%, and entry time from 2.81 s to 14.68 s.
  - The numeric keyboard was the most accurate way to enter specific values.
  - In the summary table, the keypad averaged 3.41 s at 97.5% accuracy and the stepper 6.02 s at 98.2%.
  - For pulse entry, the abstract gives the keypad at 3.08 s and 99.3%. The figures differ between table and abstract; check before quoting.
  — [JMIR Human Factors 2015;2(2):e15](https://humanfactors.jmir.org/2015/2/e15); [PMC4802909](https://pmc.ncbi.nlm.nih.gov/articles/PMC4802909)
- Medical-device number entry (Oladimeji, Thimbleby, Cairns): incremental interfaces (up/down keys) gave more accurate input than serial digit-by-digit keypads, and keypads left more errors undetected — [IFIP, "Number Entry Interfaces and Their Effects on Error Detection"](https://dl.ifip.org/IFIP-LNCS/hal-01596955v1); [Springer chapter](https://link.springer.com/doi/10.1007/978-3-642-23768-3_15); [Swansea thesis](https://cronfa.swansea.ac.uk/Record/cronfa42894/Download/0042894-02082018162530.pdf)
- Healey 2007, Social Science Computer Review 25:111–128 [DESKTOP web survey]:
  - Format did not affect completion overall, but drop-downs led to more item non-response and longer response times.
  - 76% of scroll-mouse users were prone to accidentally changing drop-down answers.
  — [SAGE abstract](https://journals.sagepub.com/doi/abs/10.1177/0894439309340751); summarized in [Survey Research Methods](https://ojs.ub.uni-konstanz.de/srm/article/view/6273/6064)
- Couper 2011 date of birth [DESKTOP]: the drop box produced more well-formed answers but took longer. Drop boxes save time for short, familiar lists (months) and add time for long ones. Results across studies are mixed: Heerwegh & Loosveldt 2002 and Healey 2007 found drop-downs slower, while Couper et al. 2004 found no difference — [SAGE encyclopedia, "dropdown menus"](https://sk.sagepub.com/ency/edvol/embed/survey/chpt/dropdown-menus); [PMC6003713](https://pmc.ncbi.nlm.nih.gov/articles/PMC6003713/)

### Inferences
- Years (4 digits) and volume number should use a numeric keypad (`inputmode="numeric"`), not a stepper. The exception is volume number with auto-increment from the previous record, where a +/− stepper is a reasonable fix-up control. That pattern fits the incremental-interface accuracy finding for small edits.
- Retention period is a short fixed code list in Korean public records (for example 1, 3, 5, 10, 30 years, permanent). One-tap chips or segmented buttons avoid the two-step open-and-pick of a drop-down. This is an inference from Healey/Couper plus touch target logic; no touch RCT was found.

### Gaps
- No touch-specific controlled comparison of chips/segmented buttons vs drop-down vs radio was found.
- No slider data was found for number entry.

## 6. Feedback after save: confirmation vs undo

### Takeaway
For frequent, reversible actions like saving or deleting one record, use clear non-blocking feedback plus undo, not "Are you sure?" dialogs. Users who see confirmations often stop reading them and click through. Keep confirmation dialogs for rare, irreversible or high-impact actions, such as deleting a whole box or batch.

### Cited Findings
- NN/g: confirmation dialogs are a second chance before dangerous actions and should not be used for routine ones. Offer undo where possible, since it lowers anxiety and lets users recover — [NN/g, Confirmation Dialogs](https://www.nngroup.com/articles/confirmation-dialog/)
- Microsoft Windows UX guidelines: if users perform the action often, consider another design, because frequent confirmations are annoying and add little value. Undo alone is not enough if users don't notice their mistake — [Microsoft UX guide, Confirmations](https://learn.microsoft.com/en-ie/Windows/Win32/uxguide/mess-confirm)
- Smashing Magazine 2024: users habitually click "confirm" without reading, so a visible undo notification is better. For infrequent, unfamiliar actions a confirmation can still be safer than an easy-to-miss undo toast — [Smashing Magazine, "How To Manage Dangerous Actions In User Interfaces"](https://www.smashingmagazine.com/2024/09/how-manage-dangerous-actions-user-interfaces); [UX Design (Medium)](https://uxdesign.cc/are-you-sure-you-want-to-do-this-microcopy-for-confirmation-dialogues-1d94a0f73ac6)
- GDS "Make sure this is right" email confirmation pattern (check-your-answers style) — [GDS design notes](https://designnotes.blog.gov.uk/page/17/)

### Inferences
- After each save, show a brief non-blocking message near the form, for example "Saved: [title] vol. 3 · Undo". Also add the record to the top of a "recently saved" list so the worker can see it without a dialog. Avoid modal confirmations on every save.
- Because undo alone fails when the error is not noticed (Microsoft), the recently-saved list matters: it gives a visible chance to catch mistakes after the fact.

### Gaps
- Raskin's "The Humane Interface" argument (undo over confirmation; habituation) was not fetched in this session. No quantitative study of undo vs confirmation for data-entry error rates was found.

## Network/access note
- Full texts could not be read from research.google.com, core.ac.uk, www.jmir.org or pmc.ncbi.nlm.nih.gov; DNS for these hosts was blocked in this session. Numbers from those sources come from search-result summaries and should be checked if quoted precisely.
