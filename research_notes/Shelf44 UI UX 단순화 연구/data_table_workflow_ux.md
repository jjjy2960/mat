# Data-heavy list/table and data workflow UX for business tools (Shelf44 context)

> Method note: In this session, direct page fetches to nngroup.com and carbondesignsystem.com were blocked by the network allowlist. NN/g and Carbon claims below therefore come from search-result excerpts of those pages, not from full-text reads. Claims are attributed to the URL the excerpt came from. Wherever a source is a vendor blog rather than research, the finding says so.

## 1. Data table design (tasks, density, sticky headers, columns, inline edit vs panel, zebra, mobile, pagination/virtual/infinite scroll)

### Takeaway
Design the table around four tasks: find records, compare, view or edit one row, and act on records. Offer two or three row densities. Lock headers. Edit in a non-modal side panel, and keep inline edit for quick single fields. Zebra striping is optional: it does no harm, and users mildly prefer it. For goal-directed work, use pagination or virtualized scrolling with a visible total, not feed-style infinite scroll.

### Cited Findings
- NN/g says a table design should support four common user tasks: finding records that fit specific criteria, comparing data, viewing/editing/adding a single row's data, and taking actions on records. — [NN/g Tables topic](https://www.nngroup.com/topic/tables/); [NN/g Data Tables](https://nngroup.com/articles/data-tables)
- NN/g: in a table, adjacent data points are easy to compare. In a card UI, users have to move their eyes more or hold values in working memory. — [NN/g Data Tables](https://nngroup.com/articles/data-tables)
- NN/g recommends a non-modal panel on the right side, so users can edit a row while still reviewing the underlying table data. — [NN/g Data Tables](https://nngroup.com/articles/data-tables)
- Carbon (v11) row heights: xs 24px, sm 32px, md 40px, lg 48px. Extra-large rows are only for cells expected to hold two lines of content. The header uses the same row height as the body. The batch action bar and pagination match the row height. — [Carbon data table style](https://carbondesignsystem.com/components/data-table/style)
- Carbon v10 listed default 48px, short 32px, and compact 24px rows. — [Carbon v10 style](https://v10.carbondesignsystem.com/components/data-table/style)
- Material Design data tables: 52dp baseline row and 56dp header row. Material has three density levels (default, comfortable, compact): dimensions change while padding stays consistent. The Material density package uses a 4px density interval. — [Material Data tables](https://material.io/components/data-tables); [Material Applying density](https://material.io/design/layout/applying-density.html); [Material density on web (blog)](https://m2.material.io/blog/material-density-web)
- MUI Data Grid's default row height is 52px, and its density setting derives from rowHeight/columnHeaderHeight. — [MUI row height](https://mui.com/x/react-data-grid/row-height/)
- Zebra striping evidence (Enders, A List Apart 2008):
  - First study: striping gave no consistent accuracy or speed gain. 46% preferred striping and 33% had no preference.
  - Follow-up study with a larger sample: striping improved accuracy on 3 of 8 questions and hurt none.
  - Conclusion: striping is harmless and often preferred.
  — [ALA: Zebra Striping: Does it Really Help?](https://alistapart.com/article/zebrastripingdoesithelp/); [ALA: More Data for the Case](https://alistapart.com/article/zebrastripingmoredataforthecase/)
- Adobe Research on mobile tables: zebra striping and row borders did not speed up tasks, but participants subjectively preferred them. — [Adobe Research: Web table formatting affects readability on mobile](https://research.adobe.com/publication/web-table-formatting-affects-readability-on-mobile-devices)
- NN/g mobile tables:
  - Only about two wordy columns fit legibly on a narrow phone. Numeric tables can fit more.
  - Horizontal scrolling is "somewhat acceptable" for large tables on mobile, but only when it is apparent that more data lies off-screen.
  - Locking headers and letting users pick a subset of columns make large tables usable on mobile.
  — [NN/g Mobile Tables](https://www.nngroup.com/articles/mobile-tables/); [NN/g Tables topic](https://www.nngroup.com/topic/tables/)
- Polaris guidance: hide bulk actions only on small screens (below 490px), and only when they are not essential. Hiding them removes multi-select. — [Shopify: Migrate Index Table](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/index-table)
- NN/g:
  - Infinite scroll suits flat, homogeneous streams (feeds). It is less suited to specific tasks such as finding a particular item, where pagination or a "Load more" button is better.
  - Infinite scroll can make the footer unreachable, and the scrollbar misrepresents page length.
  — [NN/g Infinite Scrolling: when to use](https://www.nngroup.com/videos/infinite-scrolling-when/); [NN/g Infinite scrolling](https://www.nngroup.com/articles/infinite-scrolling/); [NN/g infinite scrolling tips](https://nngroup.com/articles/infinite-scrolling-tips)
- AG Grid:
  - The client-side model renders only the visible rows (DOM virtualisation). The row limit then depends on browser memory and transfer time.
  - Browsers cap the height of a DOM div.
  - For larger datasets, the server-side row model lazy-loads blocks and expanded groups. Sorting and filtering must then run on the server.
  — [AG Grid DOM virtualisation](https://www.ag-grid.com/vue-data-grid/dom-virtualisation/); [AG Grid Server-Side Row Model](https://www.ag-grid.com/angular-grid/server-side-model/); [AG Grid massive row count](https://ag-grid.com/vue-grid/massive-row-count/)

### Inferences
- Shelf44 (hundreds to tens of thousands of records): use a virtualized grid with a sticky header and a row count shown at all times ("12,431 items, 37 flagged"). Avoid feed-style infinite scroll. Paginate only if server-side loading is needed, and if so, keep "select all matching" working (see Section 3).
- Default to a compact-to-medium density (about 32–40px) for desktop review work, with a user toggle. Keep 48px+ for touch and tablet use.
- Row detail in a right-side non-modal panel lets reviewers step through records while the list stays in view. Reserve inline cell edit for single, low-risk fields such as a status or a location code.
- On phone, show a list (key fields plus a flag badge) that opens a detail view, rather than a squeezed table. Let users choose which 1–2 secondary fields appear.

### Gaps
- No full-text read of NN/g's data-tables article was possible, so specific NN/g advice on column alignment, frozen first column, and row-action placement was not verified.
- No controlled study was found comparing inline editing with side-panel editing for speed or error rate.
- Exact Material comfortable/compact table row heights were not confirmed.

## 2. Filtering, sorting, grouping, saved views, smart defaults

### Takeaway
Show active filters as removable chips with a "Clear all" control and a live result count. Persist filter, sort, and grouping as named saved views (tabs), with state stored in the URL. Filters should apply instantly when queries are fast, and on an explicit Apply when each change triggers an expensive query.

### Cited Findings
- Oracle APEX filter chips show the facet label and the applied value, with an "x" to remove each one and a "Clear All" link. They are paired with a total row count. — [Oracle APEX: Showing filter chips and total row count](https://docs.oracle.com/en/database/oracle/apex/26.1/apxdc/showing-filter-chips-and-total-row-count.html)
- Baymard: users who cannot easily see or deselect active filters spend extra time narrowing results. An applied-filters overview removes the need to scan the sidebar. — [Baymard: How to design applied filters](https://baymard.com/blog/how-to-design-applied-filters); [Baymard guideline 488](https://baymard.com/guidelines/488-applied-filters-on-desktop)
- PatternFly: a basic search input filters as the user types. A search input with a button filters on Enter or click. — [PatternFly filters guidelines](https://patternfly.org/2022.11/guidelines/filters)
- Visa's pattern: dropdown filters suit light-to-medium filtering. They are not recommended for data-heavy apps where each filter triggers an API call. — [Visa Design: Filters](https://design.visa.com/patterns/filters)
- Aon: collapse filters into a "More" chip when more than 3 are applied. eBay: keep chips to one row, and use filter chips only for filtering, not for input. — [Aon filter chips](https://designsystem.aon.com/components-3/core-components/filter-chips); [eBay filtering patterns](https://playbook.ebay.com/design-system/patterns/filtering-patterns)
- OpenRefine text facets list every unique value in a column with its frequency, in a left panel. This lets users see how consistent the data is and select rows for bulk changes. — [OpenRefine manual: Facets](https://openrefine.org/docs/manual/facets); [DCU OpenRefine workshop](https://dculibrary.github.io/open-refine-workshop/4-facets-and-clusters.html)
- Polaris (legacy IndexFilters): saved views were tabs. Each tab stored a sorted, filtered, or queried subset under a unique name, and edited filters could be saved as a new view. The current Polaris web components expect the app to keep filters, sort, cursor, and selected IDs in URL or route state as one source of truth. — [Polaris Index filters](https://polaris-react.shopify.com/components/selection-and-input/index-filters); [Shopify: Migrate Index Filters](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/index-filters)
- Wix: saved filters need a unique name. The saved-filter dropdown appears only once at least one saved filter exists. Deleting a saved filter asks for confirmation. — [Wix table guidelines](https://dev.wix.com/docs/wix-design-system/guidelines/guidelines/table-guidelines)

### Inferences
- Use value-count facets in the OpenRefine style, for example "Status: OK 9,812 / Missing 214 / Misplaced 61". They work as both a filter and a data-quality overview, so there is no separate report to learn.
- Ship 3–5 preset views as smart defaults, such as "Needs review", "Flagged errors", "Not yet counted", and "All". Users can then work without building filters themselves.
- Put the sort indicator on the column header and keep the active sort and grouping visible in the chip bar, so the view state is always readable.

### Gaps
- No NN/g article on filter chips or batch versus interactive filtering was retrieved.
- No empirical data was found on how discoverable group-by is in business tables.

## 3. Bulk actions, selection, undo vs confirm, destructive actions

### Takeaway
Use checkbox selection with a contextual bulk-action bar that appears only once rows are selected and shows the selected count. Use a two-step scope ("this page" → "all N matching") and keep the scope explicit. Prefer undo for reversible actions, and reserve specific confirmations (with typed confirmation if needed) for irreversible ones.

### Cited Findings
- Polaris: bulk action buttons appear only when rows are selected. Bulk action labels follow a verb + noun pattern. — [Shopify app-home index table](https://shopify.dev/docs/api/app-home/v2.1-rc/patterns/compositions/index-table); [Polaris IndexTable README](https://app.unpkg.com/@shopify/polaris@8.2.1/files/build/docs/components/IndexTable/README.md)
- PatternFly separates "Select page" from "Select all" (all pages). The count shows the total selected across pages. — [PatternFly bulk selection](https://www.patternfly.org/patterns/bulk-selection/)
- Gmail selects the visible page first, then offers a link: "All 50 conversations on this page are selected. Select all 2,000…". — [Clean.email Gmail guide](https://clean.email/blog/email-providers/how-to-select-all-in-gmail); [Superhuman blog](https://blog.superhuman.com/how-to-mass-delete-emails-gmail)
- Elastic EUI shows a clear-selection option once everything is selected. — [EUI table selection](https://eui.elastic.co/docs/patterns/tables/table-selection/)
- Persistence differs by design system:
  - Emplifi keeps selections across filters and pages until the user clears them.
  - Polaris guidance says a non-persistent selection should clear on pagination and be labeled as the current page.
  — [Emplifi selection](https://soul.emplifi.io/latest/patterns/patterns/selection-G3EThl0p); [Shopify select-all actions](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/select-all-actions)
- SaaS guide (secondary source): the bulk action must state whether it runs on the visible page or on the entire matching set, with the count. — [saasui.design bulk actions](https://www.saasui.design/blog/saas-bulk-actions-ux-patterns)
- Carbon: the batch action bar height matches the table row height. — [Carbon data table style](https://carbondesignsystem.com/components/data-table/style)
- NN/g: confirmation dialogs are for serious, hard-to-reverse actions. Overusing them is a problem, and offering undo is "an even better design". — [NN/g Confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/)
- Mozilla's "Undo, not confirmation" pattern: do the action and offer easy undo, ideally multi-level. Undo is hard for actions that leave the system, such as sending to others. — [Mozilla wiki](https://wiki.mozilla.org/UsabilityDesignPatterns/UndoNotConfirmation)
- Smashing Magazine (2024): routine confirms get habitually clicked through. For high-risk actions, use stronger friction such as typing the object's name. — [Smashing: How to manage dangerous actions](https://www.smashingmagazine.com/2024/09/how-manage-dangerous-actions-user-interfaces); [UX Psychology](https://uxpsychology.substack.com/p/how-to-design-better-destructive)
- eBay publishes a dedicated bulk-edit pattern. — [eBay bulk editing](https://playbook.ebay.com/design-system/patterns/bulk-editing)

### Inferences
- For Shelf44 bulk status changes, such as "mark 230 items as checked", apply immediately and show a toast with Undo plus an audit-log entry. Use a confirmation dialog only for bulk delete or record merge, and have it state the count and scope ("Delete 230 records matching 'Missing, Floor 3'").

### Gaps
- No quantitative study comparing error rates for undo versus confirm in bulk data editing was found.

## 4. Validation and flag presentation for data quality (inline flags, issue lists, fix-next, severity; OpenRefine, ODK)

### Takeaway
Combine three layers:
1. Per-cell or per-row flags in the grid.
2. A filterable issue facet or list with counts by type and severity.
3. Bulk-fix tools, either cluster-and-merge for similar values or replace-all-in-column.

Separate blocking errors (the row or value can't be saved) from warnings (it is saved but needs review). Give each record a review state, for example received → has issues → approved/rejected, as ODK Central does.

### Cited Findings
- OpenRefine "Cluster and edit" uses keying algorithms to group near-duplicate values (variant spellings) and proposes merges. Users review and accept them in bulk. Different algorithms produce different clusters. — [Illinois OpenRefine guide: clustering](https://guides.library.illinois.edu/openrefine/clustering); [OpenRefine Clustering In Depth](https://github.com/OpenRefine/OpenRefine/wiki/Clustering-In-Depth); [Data Carpentry OpenRefine](https://datacarpentry.org/openrefine-socialsci/02-working-with-openrefine.html)
- OpenRefine facets expose each unique value with its count, which surfaces inconsistent entries. — [OpenRefine manual: Facets](https://openrefine.org/docs/manual/facets)
- ODK Central submission review states include approved, hasIssues, and rejected, in addition to the default received/unreviewed. — [ruODK submission_review](https://docs.ropensci.org/ruODK/reference/submission_review.html); [ODK Central submissions docs](https://docs.getodk.org/central-submissions/)
- An ODK maintainer said "has issues" is typically used to mark submissions that need discussion with the data collector. That discussion happened outside ODK at the time (older forum thread). — [ODK forum: Reject mechanism](https://forum.getodk.org/t/reject-mechanism-on-central-next-steps/40825/2)
- ODK Central supports submission editing. Edits appear in the submission activity feed with an "Edited" state (described in an ODK proposal/announcement; current behavior not verified). — [ODK forum: form finalization and edits](https://forum.getodk.org/t/talk-to-the-odk-team-about-form-finalization-and-edits-in-odk-collect/39665/11)
- HubSpot import errors (a de facto severity split): a row that isn't imported failed entirely, while a value that isn't imported means only that property was skipped. The error report counts how many rows or values each error affected. — [HubSpot: Troubleshoot import errors](https://knowledge.hubspot.com/import-and-export/troubleshoot-import-errors?product=crm)

### Inferences
- In Shelf44, flag column plus issue facet: show an icon with a color and a text label (not color alone), and add a facet "Issues: Duplicate barcode 42 / Location mismatch 118 / Missing field 9".
- "Fix next" flow: with the "Has issues" view active, the side panel steps through flagged records (Next/Prev, keyboard J/K). The count drops as each one is resolved.
- Use OpenRefine-style clustering for free-text fields with variant spellings, such as location names or vendor names.

### Gaps
- No academic usability study on severity-tier presentation in data-cleaning UIs was retrieved.
- The current ODK Central review-state UI details (for example, whether an edit resets the review state) were not confirmed.

## 5. Import mapping UX (column mapping, preview, error reports) and Excel export expectations

### Takeaway
Import should go upload → auto-map with confidence and sample values → validate and preview with in-tool fixes → import → downloadable error file. Saved mapping templates are essential for repeat imports. Export should produce what the user sees: the filtered rows and visible columns in on-screen order, optionally with the filter context.

### Cited Findings
- Auto-match columns aggressively and transparently. Show each proposed mapping with a sample value. Bad patterns: a bare mapping table with no auto-match, and unmatched columns that silently drop (design blog, secondary). — [saasui.design import mapping patterns](https://www.saasui.design/blog/saas-data-import-mapping-ux-patterns)
- Salesforce Data Import labels match confidence. High matches are accepted. Medium matches mean "review it", and low matches mean the mapping is likely incorrect. Users can save the mapping as new, overwrite an existing one, or not save. — [Salesforce Trailhead: configure, map and submit import](https://trailhead.salesforce.com/it/content/learn/modules/data-import/configure-map-and-submit-your-import)
- Dromo (vendor): don't assume headers match the database fields. Alert users immediately at upload when a required column is missing. One-to-one-only mapping forces external preprocessing. The vendor claims each extra minute in mapping raises abandonment (vendor data, unverified). — [Dromo: data mapping best practices](https://dromo.io/blog/data-mapping-best-practices-csv-imports); [Dromo: 5 best practices](https://dromo.io/blog/5-best-practices-to-streamline-your-csv-import-process)
- Flatfile's approach (ML-assisted column matching, embedded import) is described in Smashing Magazine (2019). — [Smashing: Flatfile seamless spreadsheet import](https://smashingmagazine.com/2019/11/flatfile-seamless-spreadsheet-import-experience)
- HubSpot import:
  - Users can download "rows with errors" as a file (CSV in a zip).
  - Users can fix values inside the import tool, and a replacement applies to every matching value in the column.
  - Users can skip a value.
  - The fix UI lists values from the first 1,000 rows only, but replacements apply to all rows.
  — [HubSpot: Troubleshoot import errors](https://knowledge.hubspot.com/import-and-export/troubleshoot-import-errors?product=crm)
- SAP Fiori export to spreadsheet:
  - Export what is displayed: visible columns in the same order, with combined fields combined.
  - An option puts the current filter settings on a second sheet.
  - Size limit: about 1M cells on desktop and 100k on mobile.
  — [SAP Fiori: Export to spreadsheet](https://www.sap.com/design-system/fiori-design-web/v1-120/ui-elements/export-to-spreadsheet/usage)
- Deltek Maconomy exports filtered rows as they are, with only visible columns in app order. — [Deltek: Exporting tables](https://help.deltek.com/PRODUCT/MaconomyWebClient/3.0/Exporting_Tables_to_Spreadsheets.html)
- Microsoft Dataverse lets users add or remove columns at export time without changing the view. — [Microsoft Learn: Export to Excel](https://learn.microsoft.com/en-us/training/modules/export-dataverse-excel/export-data)
- Users complain when exports ignore the screen:
  - Microsoft Lists exported all records despite a filtered view.
  - Jira exported default columns instead of the displayed ones.
  — [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5169703/microsoft-lists-export-selection-to-excel); [Atlassian community](https://community.atlassian.com/t5/Jira-questions/Excel-export-using-default-cols-instead-of-filter-fileds/qaq-p/1898350)

### Inferences
- Shelf44 Excel export:
  - Default to "current view (N rows, M columns)", with an "all records / all columns" option.
  - Add a "Filters" sheet with the export timestamp.
  - Include the flag/issue columns, so that a round-trip (export → fix in Excel → re-import) is possible. The re-import should key on a stable ID.
- Shelf44 import:
  - Remember the mapping for each source template (for example, each device's export format).
  - Show the import as a diff before commit: "1,204 new / 320 updated / 15 conflicts / 8 errors".

### Gaps
- OneSchema-specific UX docs were not found. Flatfile's current product UX was not verified beyond the 2019 article.

## 6. Merging data from several devices (sync/merge conflicts) and inventory/cycle-count UX (WMS, library)

### Takeaway
Counting UIs revolve around expected versus found:
- Scan items against an expected list.
- Auto-flag variances and route them to a recount or adjustment review screen.
- Decide deliberately whether counters see the expected quantity (blind counts reduce bias).

Library shelf-reading tools compare scans against call-number order and classify each item as in place, misshelved, or missing, with an exportable report. For multi-device merges, set a policy per field, merge field by field, and send real conflicts to a per-item "Needs review" queue with a side-by-side view.

### Cited Findings
- Microsoft Dynamics 365: the system never shows the expected quantity to the counter, which prevents intentional miscounts. A "Number of attempts" setting allows recounts when the count differs from the expected quantity. — [MS Learn: Cycle counting](https://learn.microsoft.com/en-us/dynamics365//supply-chain/warehousing/cycle-counting)
- Oracle WMS:
  - A discrepant mobile count can prompt an immediate recount, configurable with allow_recount.
  - In deferred mode, discrepancies go to a Cycle Count Adjustments UI for verification or rejection.
  — [Oracle WMS 26A: Control recount prompt](https://docs.oracle.com/en/cloud/saas/readiness/logistics/26a/wms26a/26A-wms-wn-f42819.htm)
- ShipHero:
  - A second user does the recount.
  - Recounts compare the variance, so picks during the recount don't break the comparison.
  - If the recount still doesn't match, on-hand is set to the counted quantity at close.
  — [ShipHero: Cycle count recounts](https://software-help.shiphero.com/hc/en-us/articles/44404315552013-Cycle-Count-Recounts)
- Infor FactoryTrack's mobile screen shows the expected quantity next to the counted quantity. — [Infor: Verifying inventory counts](https://docs.infor.com/factorytrack/5.0/en-us/ftslolh/mergedProjects/wh_mobility/other/process/verifying_inventory_counts.htm)
- Common practice: if the variance is above a threshold, a second person does a blind recount, and only then is the expected quantity revealed (vendor blog). — [Cleverence: How to cycle count](https://www.cleverence.com/articles/business-blogs/how-to-cycle-count-4827/)
- OCLC Digby shelf reading:
  - Scanning an item loads the next 50 items in call-number order. Staff mark each as present or missing, and out-of-order items are scanned to get their status and the action needed.
  - A "Missing" tag is for reporting only and doesn't change item status. A read-only mode doesn't update inventory dates. A report is exported at the end of the session.
  - Only Dewey and LC classification are supported.
  — [OCLC Digby: Read shelf](https://help.oclc.org/Library_Management/WorldShare_Circulation/Digby/Digby_workflows/Read_shelf); [OCLC Digby: Inventory items](https://help.oclc.org/Library_Management/WorldShare_Circulation/Digby/Digby_workflows/Inventory_items); [Digby FAQ](https://help.oclc.org/Library_Management/WorldShare_Circulation/Digby/Get_started/Digby%C2%AE_app_FAQ)
- App Store reviews of Digby report slowness and crashes after updates, so performance matters for scan-heavy apps. — [Digby App Store](https://apps.apple.com/us/app/digby-by-oclc/id1248373800)
- The Alma Shelf Report takes a file of scanned barcodes and reports items as in place, misshelved, or missing. — [CARLI](https://carli.illinois.edu/node/7165)
- Northeastern's item-by-item scan revealed misshelved items and records that didn't match the physical item. — [Northeastern library news](https://librarynews.northeastern.edu/?p=275451)
- Multi-device merge guidance (developer blogs, opinion):
  - Set a conflict policy per field: merge, reject, overwrite, or send to review.
  - Merge field by field, and keep the base version so the UI can show a three-way context.
  - Show the local and the server value, with a one-tap choice.
  - Use an item-level "Needs review" state with a diff rather than a global spinner.
  - Avoid silent data loss.
  — [AppMaster: offline-first conflict resolution](https://appmaster.io/blog/offline-first-form-conflict-resolution); [DZone: offline-first sync conflict resolution](https://dzone.com/articles/offline-first-sync-conflict-resolution); [DEV: merge without lying to the user](https://dev.to/crisiscoresystems/sync-conflict-handling-in-offline-first-pwas-how-to-merge-without-lying-to-the-user-59i3)
- Notesnook's conflict screen shows this device's version side by side with the incoming one. — [Notesnook: merge conflicts](https://notesnook.com/help/faqs/what-are-merge-conflicts)
- Creatio's mobile sync automatically resolves conflicts for records that were merged as duplicates. — [Creatio: Resolving sync conflicts automatically](https://academy.creatio.com/documents/technic-sdkmob/7-16/resolving-synchronization-conflicts-automatically)

### Inferences
- Shelf44 inventory-check screen:
  - A big running progress figure ("Found 8,420 / Expected 9,100") and three buckets: Found / Missing / Unexpected (not on list or misplaced). Each bucket links to a filtered list.
  - A per-scan feedback line with sound and haptics.
  - A discrepancy-resolution list with actions per row: Recount, Mark missing, Move to correct location, Accept.
- Device merge:
  - Auto-merge non-conflicting records.
  - Show a merge summary ("3 devices, 12,300 scans → 11,980 unique, 320 duplicates merged, 14 conflicts").
  - Route only the true conflicts (same item, different values) to a side-by-side review queue that shows the device and timestamp.

### Gaps
- No peer-reviewed study on expected-quantity visibility (blind versus non-blind counting) accuracy was found. The claim rests on vendor documentation.
- No design-system-level standard for sync-conflict UI was found. The sources are developer blogs.

## 7. Manager dashboards and status hubs (Few; avoiding metric overload; progress)

### Takeaway
Few defines a dashboard as a single-screen display for monitoring at a glance. Scrolling or screen-switching is the first of his 13 common mistakes, and clutter and excess color are related failures. A manager hub should show a few status and progress indicators with exceptions highlighted, and each one should drill into the filtered list.

### Cited Findings
- Few's "Thirteen Common Mistakes in Dashboard Design" starts with exceeding a single screen. He ties the single-screen rule to the limits of short-term memory and "at a glance" monitoring. — [Data School summary Part 1](https://www.thedataschool.co.uk/anh-vu/are-you-making-these-13-dashboard-design-mistakes/); [Part 2](https://www.thedataschool.co.uk/anh-vu/are-you-making-these-13-dashboard-design-mistakes-part-2); [Few, "Common Pitfalls in Dashboard Design" (PDF)](https://support.itrsgroup.com/hc/en-us/article_attachments/115004392393)
- Few, "Why Most Dashboards Fail": dashboards fail when they don't communicate clearly at a glance. — [Few, Why Most Dashboards Fail (PDF)](https://blogs.ischool.berkeley.edu/i247s13/files/2013/02/WhyMostDashboardsFail.pdf)
- A UXmatters review of Few's *Information Dashboard Design* summarizes the book's guidance. — [UXmatters book review](https://www.uxmatters.com/mt/archives/2007/04/book-review-information-dashboard-design.php)
- Secondary sources: overuse of color is common, and red/green alone fails for color-blind users. — [Domo: top 10 dashboard mistakes](https://www.domo.com/fr/learn/article/top-10-dashboard-design-mistakes-and-what-to-do-about-them)

### Inferences
- Shelf44 manager hub (one screen):
  - Per-location or per-project progress bars (counted/expected %).
  - Open issues by severity.
  - Pending conflicts from device merge.
  - Last sync per device.
  - Every number is a link to the matching saved view.
- Avoid gauges and decorative charts. Use text labels and icons alongside color.

### Gaps
- The full list of Few's 13 mistakes was not verified from the primary text in this session. Bullet graphs and sparklines are Few's known recommendations but were not re-sourced here.

## 8. Keyboard shortcuts and power-user features (command palette) without cluttering for novices

### Takeaway
Add a Cmd/Ctrl+K command palette and list-navigation keys (J/K, X to select, E to edit). Teach them in place by showing the shortcut next to each menu item, tooltip, and palette entry. The primary UI remains fully usable by mouse and touch, so novices see no extra clutter.

### Cited Findings
- Showing each action's shortcut beside it in menus and the palette teaches shortcuts over time. A good palette shows recent and common actions before the user types and groups results by type (secondary or vendor sources). — [saasui.design command palette patterns](https://www.saasui.design/blog/saas-search-command-palette-ux-patterns); [Superhuman: How to build a remarkable command palette](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)
- Knock: surface shortcuts where users will find them (users shouldn't have to search for shortcuts), and make shortcuts OS-aware. — [Knock: How to design great keyboard shortcuts](https://knock.app/blog/how-to-design-great-keyboard-shortcuts)
- A searchable command list helps users discover features they didn't know existed. — [Retool: Designing the command palette](https://retool.com/blog/designing-the-command-palette); [CommandBar: command palette past, present, future](https://helphub.commandbar.com/blog/command-palette-past-present-and-future)
- SAP's design system documents a command palette component. — [SAP BTP command palette usage](https://www.sap.com/design-system/btp/components/components/command-palette/usage)
- Chameleon describes Cmd+K search as an established SaaS pattern. — [Chameleon: CMD+K search](https://chameleon.io/patterns/cmd-k-search)

### Inferences
- In Shelf44 review screens, J/K to move between rows (and between flagged items in "fix next" mode), Enter to open the panel, and keys for common status changes would speed up high-volume review. Show a "?" shortcut sheet and the hints in tooltips.

### Gaps
- No controlled study quantifying how command palettes affect speed or discoverability was found. The sources are vendor or design blogs.
