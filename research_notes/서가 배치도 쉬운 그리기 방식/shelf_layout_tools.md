# Layout tools for repeated storage/seating elements: bulk rows, numbering, obstacles, schematic vs scale

Evidence marks used on every finding:
- **[P]** = page was opened. It was read through a fetch tool that summarises pages, so treat quotes as near-verbatim and re-check before quoting in print.
- **[S]** = seen only in a search-result summary. The page was blocked (403), missing, empty or not opened. **Treat as unverified.**

Nothing here was tested hands-on; it is all documentation. Research date: 2026-12-22.

## How do tools create rows in bulk?

### Takeaway
Five patterns recur: (1) drag out a block, then adjust rows/count/spacing in a side panel; (2) draw a closed boundary and fill it; (3) draw one row by dragging and pull sideways for more rows; (4) type counts in a wizard with a live total; (5) copy a group N times. For non-designers, the best-documented fit is pattern 1, with live-redrawing number fields.

### Cited Findings

**Pattern A: place a block, then edit counts (seat maps)**
- Wix Events: click Rows, then drag on the map to add seats and rows. A Layout tab then sets seats per row, seat spacing, number of rows, row spacing and rotation. A group of rows resizes as one unit, and individual rows stay editable. [P] — [Wix](https://support.wix.com/en/article/wix-events-creating-a-seating-map)
- Tickera: "Seating Area" (or key 1) drops a default block of 5 rows x 10 seats. Changing Rows or Seats per Row redraws as you type. Double-click or Enter goes into the block to edit single seats; Esc or "Done Editing" leaves. [P] — [Tickera](https://tickera.com/tickera-documentation/seating-charts/creating-seating-chart/seating-group-pane/)
- NuWeb: three separate entries. "Draw row" (on canvas), "Add row" (dialog, one row with a seat count), "Add block" (dialog, rows x seats). Single rows inside a block can be added or deleted as "row overrides". [P] — [NuWeb](https://help.nuwebgroup.com/en/articles/9135170)
- Seats.io: a partner guide describes a "multiple Row tool", e.g. 21 rows of 19 seats. [S] — [Palisis](https://support.palisis.com/hc/en-us/articles/49698465839121)
- Eventive: a multiple-rows tool with an aligned/staggered option; seat count, curve and spacing editable per row. [S] — [Eventive](https://help.eventive.org/en/articles/9648112-tips-tricks-building-seat-maps)

**Pattern B: draw a boundary and fill it**
- Vectorworks: draw a rectangle, oval or polygon (or convert a closed shape); seats fill it. "Distribute Rows" fills edge to edge and treats the entered spacing as a minimum. Primary fill direction is left-right, right-left or centre-out; secondary is top-bottom, bottom-top or centre-out. Two clicks set the facing direction. [P] — [Vectorworks 2026](https://app-help.vectorworks.net/2026/eng/VW2026_Guide/EventDesign1/Creating_seating_sections.htm)
- ParkCAD 5.0 (AutoCAD/MicroStation/BricsCAD add-on): generates a parking lot from a closed boundary. Moving the mouse changes the row angle, and a small dialog shows angle and stall count live. "Maximize Stall Count" calculates layout variations to compare. [S] — [ParkCAD: Generate Lot from Boundary](https://onlinehelp.transoftsolutions.com/ParkCAD/EN/5-0/Generate_Lot_from_Boundary.html)
- ParkCAD "Edit Lot" can shift interior rows or spread the excess width across the aisles. [S] — [ParkCAD: Lots, Rows and Stalls](https://onlinehelp.transoftsolutions.com/ParkCAD/EN/5-0/Lots_Rows_and_Stalls.html)

**Pattern C: pull a row out, then pull more rows**
- Configura (professional rack/shelving CAD): click a start point, drag to set the number of bays, click again and drag away to create aisles and more rows. A Quick Properties box also takes row and aisle counts as numbers. [S; the summary did not say which of the vendor's pages this came from, probably the shelving page] — [Configura shelving](https://support.configura.com/hc/en-us/articles/21323123303575-Creating-and-Editing-Shelving)
- Older Configura (9.9.8): place a Single (one row) or Double (two rows) template, stretch it, then fill it with bays by repeated clicks or with "Auto". Place one aisle between rows and drag its width; **rows added later receive the same aisle width automatically.** [P] — [Configura 9.9.8 racks](https://help.configura.com/configura/9.9.8/eng/Working_with_industrial_racks/About_Industrial_racks.htm)

**Pattern D: counts in a form, no drawing**
- Webkul WooCommerce ERP Layout Builder: a wizard. Enter zones, aisles per zone, racks per aisle, shelves per rack, bins per shelf (1-99 each; defaults 3/4/5/4/8) with a live total; enter prefixes with a live example code; review; create. Limit 25,000 locations per run. Re-running extends the structure, numbering after the existing zones, and does not replace it. [P] — [Webkul](https://wpdoc.webkul.com/erp-for-woocommerce/woocommerce-erp/layout-builder.html)
- SAP EWM: bins are generated from a template where each character is numeric (N), alphabetic (A) or constant (C), and a structure line says which characters mean aisle, stack or level. [P] — [SAP Learning](https://learning.sap.com/courses/basic-customizing-in-sap-s-4hana-ewm/creating-storage-bins)
- Dynamics AX 2012: a location wizard can be run "as often as you have to" and "View existing" shows the current setup. [P] — [Microsoft](https://learn.microsoft.com/en-us/dynamicsax-2012/locations-wizard-form)

**Pattern E: copy a group**
- StackMap (library stack maps, the closest domain match): a "range group" is double-sided by default. It is adjusted on the map or by typing Group Height, Group Width, X, Y, Rotation Angle and Range Width. **"Copy Group" makes up to 10 copies at a time.** A single-sided range can be added to a group. [P] — [StackMap dashboard how-to](https://sites.google.com/stackmap.com/how-tos/collection-mapping/dashboard)
- Tixtree: select a row and duplicate it to get parallel rows. [S] — [Tixtree](https://www.tixtree.com/help/books/events/page/how-to-create-a-simple-seating-chart)

**Pattern F: paint cells on a grid**
- NVIDIA Isaac Sim Warehouse Creator: overhead 2D grid with Draw, Line, Box (filled rectangle) and Erase, plus horizontal/vertical mirror mode. Cells can be grouped and then moved, rotated or flipped together. It draws floor and wall tiles, **not racks**, but the method transfers directly to drawing a room. [P] — [NVIDIA](https://docs.isaacsim.omniverse.nvidia.com/6.3.0/assets/asset_utilities/ext_omni_warehouse_creator.html)
- netbox-map: tile-based plan with set width, height and tile size, and 14 tile types including Rack, Aisle and Wall. [P] — [netbox-map docs](https://dendanskemine.github.io/netbox-map/features/floor-plans/)

**Pattern G: spreadsheet**
- Odoo: export one sample location as a template, paste in the location names, import, then press TEST before importing. This creates location records only, **not a drawing**. [P] — [VentorTech](https://ventor.tech/odoo/how-to-create-a-warehouse-map-and-upload-it-to-odoo)
- A third-party Odoo app ("stock_3dview") sets position and size on three axes by hand or from CSV. [S, vendor listing] — [Odoo Apps](https://apps.odoo.com/apps/modules/20.0/stock_3dview)
- SAP EWM: bin coordinates can be prepared in Excel and uploaded as CSV, after which the bins appear in the graphical layout. [S, community blog] — [SAP Community](https://groups.community.sap.com/t5/supply-chain-management-blogs-by-members/graphical-warehouse-layout-in-sap-ewm/bc-p/13563953)

**Mobile shelving**
- Montel's MoDraw Planner produces layouts and quotations, but the described workflow is run by a Montel space planner and results are emailed. It does not look like self-service. [P, promotional page] — [Montel](https://www.montel.com/design-center/modraw-planner)

### Inferences
- **Suggested primary method (synthesis, not something one tool does):** drag a rectangle inside the room; it fills at once with rows using the last-used depth, aisle and bay sizes; a small panel offers rows, bays per row, aisle width, direction (across/along) and single/double-sided; the drawing updates as numbers change. This joins Wix/Tickera (block + live fields), Vectorworks (fill directions) and ParkCAD (live count).
- **Suggested shortcut for data that already exists:** if shelf numbers are already registered, "make N rows from the registered list" (pattern D) should come before any drawing. The user then only positions blocks.
- Fill arithmetic is simple: with usable depth L, row depth D and aisle A, rows = floor((L + A) / (D + A)) when the first and last row stand against walls; if an aisle is needed at both ends, rows = floor((L - A) / (D + A)). Leftover space can be spread over the aisles, as ParkCAD does. (Own derivation.)
- Keep a block as one object with parameters plus a list of exceptions (removed bay, shortened row). NuWeb's "row overrides" and Tickera's enter/exit editing both follow this shape. If the block is broken into loose shelves, later count or spacing changes are no longer possible.
- **Offline single-file feasibility:** A, B (rectangle or right-angled polygon), C, D, E, F and pasted text/CSV all need only pointer events, SVG or canvas and simple geometry. Reading .xlsx without a library is more work than pasting cells from Excel, which arrive as tab-separated text. Automatic "best layout" is feasible only as trying a few variations (two directions, few offsets). **Not suitable:** Montel-type engineering, pricing and CAD exchange.

### Gaps
- No usable public documentation was found for Oracle WMS, NetSuite, Logiwa, Locus, Interlake, Dexion, SSI Schaefer, Bruynzeel, Spacesaver (only a general project-planning page), Bibliotheca or 3D library furniture planners. Their methods are **unknown, not absent**.
- SmartDraw's marketing page describes dragging walls and typing lengths; no automatic row fill was found. [S] — [SmartDraw](https://smartdraw.com/floor-plan/warehouse-layout-design-software.htm)
- The official Seats.io documentation could not be read (404 / empty page).
- Retail planogram tools: only sparse review pages were found, nothing on creating runs of fixtures.

## How do they auto-number, renumber after edits, and link drawn objects to existing codes?

### Takeaway
Good tools split numbering into a few small settings (format, start, step, direction, odd/even, skip list) with a preview, and they protect labels edited by hand. For linking, the clearest model is an "unplaced" list built from the data: drag each item onto the plan.

### Cited Findings

**Numbering settings**
- Tickera: row labels as letters (start letter, **skipped letters**, rule after Z), numbers (start, step) or a **custom list**. Seat labels sequential, odd only or even only, with start number and restart per row. Format covers order (A1/1A), separator and zero padding. A preview is shown before "Generate Labels". [P] — [Tickera](https://tickera.com/tickera-documentation/seating-charts/creating-seating-chart/seating-group-pane/)
- Vectorworks: seats and rows are numbered separately, each with direction, "Start at" and increment. "Restart on next row" on/off decides between per-row and continuous numbering. The row number can show at one or both row ends. [P] — [Vectorworks](https://app-help.vectorworks.net/2026/eng/VW2026_Guide/EventDesign1/Creating_seating_sections.htm)
- Seatmap Designer (tixity): scheme, start, reverse (back to front), odd/even, prefix, and left-to-right or right-to-left. [P] — [tixity](https://support-ehf.pages.dev/guides/seatmap/labels)
- Wix: label format (numbers, **alternate numbers**, letters), start, position, direction. [P] — [Wix](https://support.wix.com/en/article/wix-events-creating-a-seating-map)
- NuWeb: an "Excluded labels" list that automatic numbering skips. [P] — [NuWeb](https://help.nuwebgroup.com/en/articles/9135170)
- Eventive: the direction in which a row is **drawn** decides which way its seats are numbered; a labelling tool fixes reversed numbers, and "Skip" buttons omit rows such as I, O, Q. [S] — [Eventive](https://help.eventive.org/en/articles/9648112-tips-tricks-building-seat-maps)
- Tickera handles odd and even sides as two separate blocks, one set to odd and one to even. [P] — [Tickera FAQ](https://tickera.com/tickera-documentation/faq/create-oddeven-numbers-seating-charts-automatically/)

**Numbering conventions in warehouses**
- MHL News: number the **aisles**, not the rack rows, starting at 01 from one side of the building; odd sections on the left and even on the right; sections start from the entry end; levels count up from the floor; positions run left to right as you face the section. It allows numbering rack rows where a conveyor runs down the aisle. [P] — [MHL News](https://www.mhlnews.com/archive/location-numbering-your-warehouse)
- Sources **disagree on which side is odd**: MHL says odd left; Cleverence says many sites use even left, odd right. [S for Cleverence] — [Cleverence](https://www.cleverence.com/articles/for-business/warehouse-aisle-numbering-4827/)
- Serpentine numbering is commonly recommended so that pickers walk a continuous path. [S; search summary did not name the source, MMH page was blocked] — [MMH](https://www.mmh.com/article/other_voices_tips_for_effective_warehouse_numbering_schemes)
- Two-digit fixed-width fields avoid renaming when a tenth rack is added. [S] — [Camcode](https://camcode.com/blog/how-to-label-a-warehouse-rack/)
- SAP training gives an example with even stacks on one side of the aisle and odd on the other. [P] — [SAP Learning](https://learning.sap.com/courses/basic-customizing-in-sap-s-4hana-ewm/creating-storage-bins)

**Renumbering after edits**
- Tickera: labels edited by hand are kept unless "Overwrite manual edits" is ticked. The page does not say what happens when seats are added or removed later. [P] — [Tickera](https://tickera.com/tickera-documentation/seating-charts/creating-seating-chart/seating-group-pane/)
- NuWeb: relabelling is an explicit "Recalculate labels" action. Deleting a seat removes its label; **hiding keeps it**. Deleted seats can be shown and restored. [P] — [NuWeb](https://help.nuwebgroup.com/en/articles/9135170)
- Wix warns against changing table labels once tickets are sold. [P] — [Wix](https://support.wix.com/en/article/wix-events-creating-a-seating-map)
- Seats.io's changelog mentions applying a labelling algorithm to only a subset of seats in a row. [S; page came back empty] — [Seats.io changelog](https://docs.seats.io/changelog)

**Linking drawing to data**
- NetBox Visual Explorer: racks that exist in the data but have no position appear in an **"unplaced racks" panel** in edit mode. Drag onto the canvas, rotate, then Save; Cancel discards everything. Rack size comes from the width and depth in the record. [P] — [NetBox Labs](https://netboxlabs.com/docs/visual-explorer/floorplans.md)
- StackMap: each range has a name, start/end call number and location, editable one by one or in a **batch spreadsheet** for the floor. Certain ID columns must not be changed. A "Fix Errors" page lists missing data, start/end out of order, and overlap with the previous or next range, and "Fix It" opens the affected range. "Switch Side for Starting Call #" flips which side of a double range comes first. [P] — [StackMap](https://sites.google.com/stackmap.com/how-tos/collection-mapping/dashboard)
- Ithaca College's stackMaps: each stack face has an ID `floor.stack.side` (e.g. `3.M3.w`) carrying start/end call numbers and x, y, width, height. [P] — [stackMaps](https://rgilmour70.github.io/stackMaps)
- LibMaps: uploads call-number ranges from spreadsheets, uses SVG maps, nests floor to room, and prints range signs. [P, vendor page] — [Springshare](https://springshare.com/public-libraries/libmaps)
- netbox-map: rack tiles coloured by how full they are, green (0%) through yellow to red (90%+). [P] — [netbox-map docs](https://dendanskemine.github.io/netbox-map/features/floor-plans/)

### Inferences
- **Never let renumbering change the registered shelf code silently.** Keep the link (which registered shelf this drawn row is) apart from the displayed number. Moving a row changes neither. Offer "renumber" as a button with a before/after list, and leave hand-edited rows alone by default.
- Minimum numbering panel for an archive: start number, direction (shown as an arrow on the drawing with "1" at the start), straight or serpentine, "numbers to skip", and per-row override. Odd/even and step can sit under "more".
- Because sources disagree on odd/even sides, make it a choice shown on the drawing, not a hidden default.
- Serpentine helps continuous walking. In an archive, straight numbering (bay 1 always at the same end) is probably easier to look up; that is a judgement, no source tested it.
- **Bulk linking:** after filling, assign unplaced codes in order ("rows 1-12 = A-01 to A-12") with preview, then drag to fix exceptions. Combining NetBox's list with sequence matching avoids dragging dozens of items one by one. No tool was seen doing this combination.
- Three checks adapted from StackMap: registered but not drawn, drawn but not registered, same code drawn twice.
- **Feasibility offline:** all of this is feasible with in-memory data. Drag from list to canvas should use pointer events, because native HTML drag-and-drop is weak on touch screens (own knowledge, not sourced here).

### Gaps
- No tool documentation was found that states a serpentine on/off option inside a drawing tool.
- No status-colour documentation (e.g. unplaced/duplicate) was found beyond fill-level colour. dcTrack: nothing found.
- How Tickera, Wix and Vectorworks relabel when a row is inserted in the middle is not documented on the pages read.

## How do they deal with obstacles (columns, doors, irregular walls)?

### Takeaway
Three approaches exist: mark no-go areas that the fill avoids (ParkCAD), detect a pillar and open a gap in the row (Configura), or just delete or hide the affected units by hand (seat maps). In the seat-map tools read here, which target non-designers, the manual approach was the only one documented. No documented automatic narrow-aisle warning was found.

### Cited Findings
- ParkCAD: "exclusion boundaries" mark areas that should hold no stalls. [S] — [ParkCAD](https://onlinehelp.transoftsolutions.com/ParkCAD/EN/5-0/Generate_Lot_from_Boundary.html)
- Configura: collision detection finds a structural element such as a pillar or wall and opens a space in the racking row to clear it; the behaviour is a selectable property. [S, pages blocked] — [Configura deep racks](https://support.configura.com/hc/en-us/articles/13802270446359-Creating-and-Editing-Deep-Racks), [Configura main components](https://support.configura.com/hc/en-us/articles/4899709960599)
- Tickera: enter the block and delete single seats to make gaps for pillars or aisles. [P] — [Tickera](https://tickera.com/tickera-documentation/seating-charts/creating-seating-chart/seating-group-pane/)
- TicketSpice: build the section at the length of the longest row, then delete seats from shorter rows. [S; page now 404] — [TicketSpice](https://help.ticketspice.com/en/articles/2481181-creating-a-venue)
- NuWeb: "delete" (label removed, restorable) versus "hide" (label kept) are separate actions. [P] — [NuWeb](https://help.nuwebgroup.com/en/articles/9135170)
- Vectorworks: can draw marks where a seat could have gone but was left out by numerical limits. Rows can be shifted, aligned, offset or distributed against a slanted boundary. An aisle object laid over a section interacts with it while they overlap. The page does not mention obstacles. [P] — [Vectorworks](https://app-help.vectorworks.net/2026/eng/VW2026_Guide/EventDesign1/Creating_seating_sections.htm)
- Isaac Sim: columns are switched on or off per grid corner, then Confirm or Cancel. [P] — [NVIDIA](https://docs.isaacsim.omniverse.nvidia.com/6.3.0/assets/asset_utilities/ext_omni_warehouse_creator.html)
- Wix: plain rectangles, circles, lines, text and icons (exits etc.) mark non-seating areas, and rows can be placed on top of them, so there is no collision blocking. [P] — [Wix](https://support.wix.com/en/article/wix-events-creating-a-seating-map)
- Layout practice: put building columns in the flue space between back-to-back racks, or inside the rack; the flue option avoids losing storage positions. [S] — [Bastian Solutions](https://bastiansolutions.com/blog/how-to-calculate-the-ideal-building-column-spacing-for-warehouse-pallet-racking)
- Aisle widths for a possible warning threshold: US ADA-based guidance gives 36 in (915 mm) minimum and 42 in (1065 mm) preferred between stacks. [S; the search summary did not say exactly which page gave these figures, the link is the probable one] — [1991 ADA Standards ch. 8](https://www.corada.com/documents/1991ADAStandards/chapter_8). An Australian library guide gives 1500 mm where aisle ends must allow wheelchair turning. [S; probable page] — [State Library NSW](https://pls.sl.nsw.gov.au/node/171)

### Inferences
- Suggested behaviour: when a row crosses a column, **drop only the overlapping bays, show them as dashed outlines, and let the user click to bring one back**. Rows that cross a wall are shortened to whole bays. This joins ParkCAD's exclusion areas, Vectorworks' omitted-position marks and NuWeb's restore.
- Decide whether a skipped bay keeps its number. NuWeb's hide/delete split is the simplest wording: "leave empty (number kept)" versus "remove (numbers close up)". For an existing archive, **keeping the number is the safer default**, because shelf labels are already on the furniture.
- Warn, do not block: colour the overlap and state it in words. A real room may be recorded imprecisely.
- For a door, a no-go rectangle in front of the door handles most cases without door logic.
- The narrow-aisle threshold must be a setting. The figures above are US/Australian and were not verified; no Korean rule was checked.
- **Feasibility offline:** rectangle-vs-rectangle and point-in-polygon tests are enough for right-angled rooms and rows at 0/90 degrees. Rows at free angles against slanted walls need polygon clipping: possible without a library, but notably more code and more edge cases.

### Gaps
- No documentation confirmed automatic narrow-aisle warnings in any tool read.
- Configura and ParkCAD behaviour could not be read first-hand (403), so details such as whether numbers close up after a gap are unknown.

## Schematic maps versus to-scale drawings: when is a schematic enough?

### Takeaway
For finding things, a schematic is explicitly considered enough by at least one library map author. Scale matters when the question is whether furniture fits, what the aisle width is, or how much capacity results.

### Cited Findings
- stackMaps author: the map "need not be to scale" but should show landmarks such as stairwells and pillars. The unit chosen was the stack **face**, because staff reported that most students who struggled were in the wrong area of the stacks. Finer detail means more updating when collections move. [P] — [stackMaps](https://rgilmour70.github.io/stackMaps)
- StackMap works over a floor image; its setup page prefers a 1200x1200 px PNG. [S] — [StackMap setup](https://sites.google.com/stackmap.com/how-tos/collection-mapping/setup)
- NetBox Visual Explorer is to scale: centimetres, footprints from the records. For a background image or PDF, **the user marks one known distance** and the tool calculates the scale; the image can be moved, rotated, cropped and faded. [P] — [NetBox Labs](https://netboxlabs.com/docs/visual-explorer/floorplans.md)
- netbox-map is in between: a tile grid with a set tile size. [P] — [netbox-map docs](https://dendanskemine.github.io/netbox-map/features/floor-plans/)
- SAP EWM needs real coordinates because it calculates travel distance from them. [P] — [SAP Learning](https://learning.sap.com/courses/basic-customizing-in-sap-s-4hana-ewm/creating-storage-bins)
- MoDraw and ParkCAD aim at quantities, quotations or code compliance, so they work to scale. [P] [Montel](https://www.montel.com/design-center/modraw-planner); [S] [ParkCAD](https://onlinehelp.transoftsolutions.com/ParkCAD/EN/5-0/Generate_Lot_from_Boundary.html)

### Inferences

| Purpose | Enough |
|---|---|
| Find a shelf, colour by progress, print a guide map | Schematic: order, sides, door, columns, landmarks |
| Handover record of a room | Schematic plus typed key dimensions |
| Will it fit, aisle width, capacity, moving plan | To scale |

- Suggested: **start on a grid with sensible default sizes, and let the user type real lengths later.** One set of data serves both. Show a "not to scale" note until the room size has been typed, so that a sketch is not taken for a survey.
- **Feasibility offline:** tracing over a local photo or PNG/JPG is feasible (file input, one known distance). **PDF backgrounds are not realistic** without a library. An embedded image also makes the saved work file larger.

### Gaps
- No controlled study comparing schematic and to-scale stack maps was found (academic literature was not this task's focus).

## What complaints do users have?

### Takeaway
Direct user complaints were hard to find, so this is the weakest section. What exists points to repetition, slow drawings with many parts, damaged links between labels and data, and tools needing expert setup.

### Cited Findings
- Repetition: a SketchUp forum user in the warehouse business describes "a lot of repeatable things, like walls, workstations, and pallet racking". A regular replies that SketchUp "won't do layouts of the racking and material handling automatically". [P] — [SketchUp forum](https://forums.sketchup.com/t/software-capabilities/139804.md)
- Slowness: the same thread points to an earlier one on performance problems with 1,000+ components. [P] — [SketchUp forum](https://forums.sketchup.com/t/software-capabilities/139804.md)
- Odd/even display trouble: an SAP user reports that after a CSV upload the graphical layout showed only the even or only the odd side. No clear answer was found. [S] — [SAP Community Q&A](https://community.sap.com/t5/supply-chain-management-q-a/graphical-warehouse-layout-even-or-odd-bins/qaq-p/12397364)
- Data loss through import: a blog warns that columns left empty in the SAP bin upload clear existing data. [S] — [SAP Community](https://groups.community.sap.com/t5/supply-chain-management-blogs-by-members/graphical-warehouse-layout-in-sap-ewm/bc-p/13563953)
- No bulk repair: SAP's training page says "there are no mass maintenance transactions" for bin coordinates and aisle/stack/level fields, and that spreadsheets make coordinates harder to define. [P] — [SAP Learning](https://learning.sap.com/courses/basic-customizing-in-sap-s-4hana-ewm/creating-storage-bins)
- Leftovers after renumbering: Tessitura users report that a removed seat's number and row may still appear. [S] — [Tessitura forum](https://communitytest.tessitura.com/tessitura_software_forums/f/tessitura_technical-9/8332/changing-a-seat-to-a-non-seat-or-renumbering/26014)
- Expert setup: the stackMaps author says it is not plug-and-play and needs JavaScript experience; coordinates were read off in Photoshop by hand. [P] — [stackMaps](https://rgilmour70.github.io/stackMaps)
- Device limits: Wix seating maps cannot be built or edited on a mobile device. [P] — [Wix](https://support.wix.com/en/article/wix-events-creating-a-seating-map)
- Hard to grasp at first: G2 reviewers of Quant (retail space planning) mention its depth, while others call it easy to implement. [S] — [G2](https://www.g2.com/products/quant)

### Inferences
- Each complaint maps to a design rule: fill, do not copy; keep rows as one object, not hundreds of parts; paste/import must show a preview and never blank existing values; numbering changes need undo; no setup step before the first drawing.
- Tablet editing should not be assumed easy, since Wix excludes mobile editing. Large handles, typed values and plus/minus buttons reduce the need for precise dragging.

### Gaps
- No review evidence was found for SmartDraw, Visio, AutoCAD rack tools, StackMap or Seats.io on this specific subject. Ranking sites (Worldmetrics, GITNUX, ZipDo) appeared but were not used because their claims are unverified.
- plugin-ideas.netbox.dev (NetBox floor plan requirements) could not be reached from this environment.
