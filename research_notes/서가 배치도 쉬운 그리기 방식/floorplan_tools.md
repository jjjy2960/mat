# How floor-plan tools let non-experts draw irregular rooms (tablet and PC)

Research date: 2026-12-22. Method: web search and page fetch only.

Source grades used below:
- No mark = I opened the page (page text was read through a summarising fetch tool, except the Floorplanner manual, whose text I read directly).
- **[S]** = seen only in a search-result extract; the page refused to open (403/404) or was not opened. Treat as probable, not confirmed.
- "Not documented" = the help page does not say; it does not mean the tool lacks it.

## 1. Which room creation methods exist, and which tools use each?

### Takeaway
Six non-camera methods recur: (A) pick a shape template, (B) drag out one rectangle, (C) reshape by splitting a wall and pushing the middle piece, (D) corner by corner, (E) assemble several rooms so they snap, (F) trace an image. Most consumer tools give a rectangle or template first and use "add corner / split wall + drag" for the irregular part. No tool I read documents "add or subtract rectangles" as a beginner's main method; Chief Architect Room Planner's Merge/Intersect Rooms is the closest.

### Method × tool matrix

| Tool (source date/version) | A Template | B Rectangle drag | C Split/push wall | D Corner by corner | E Assemble rooms | F Trace image | Camera (excluded) |
|---|---|---|---|---|---|---|---|
| magicplan (help undated; app 2026.30) | square only | – | yes, "Add Corner" | yes, "Draw Room" | yes | import exists [S] | yes |
| Floorplanner (manual PDF, Nov 2022) | – | yes | yes, split icon | yes | by drawing next room | yes | – |
| Planner 5D (help, Sep 2026) | square, rectangle, multi-corner | – | yes [S] | yes, Pencil | yes, magnet | not checked | not checked |
| IKEA kitchen planner (BE guide) | yes, incl. L | – | drag wall | – | – | – | – |
| SmartDraw (undated) | layout templates [S] | not confirmed | yes, "Add Wall Segment" | yes, wall tool | – | – | – |
| Visio (current support page) | room shapes on a stencil | – | drag handles on a wall | walls glued end to end | – | – | – |
| Room Arranger (v12) | yes, "closest shape" | – | yes, control points | add walls in Wall Editor | – | yes (calibration line) | AI scan tutorial exists [S] |
| Roomle Room Designer (undated) | floor / 1 wall / corner / 4 walls / L | – | drag walls, add nodes [S] | sketch [S] | – | – | – |
| RoomSketcher (help) | – | – | exists per vendor reply [S] | yes, wall by wall [S] | – | AI convert [S] | – |
| Sweet Home 3D (7.5, May 2025) | – | – | split command | yes | – | yes | – |
| Homestyler (help index) | – | yes [S] | not confirmed | article exists | – | – | – |
| 아키스케치 Archisketch (undated) | – | yes, 방 그리기 (F) | yes, 벽 나누기 | yes, 벽 그리기 (L) | – | yes [S], also DXF, paid [S] | – |
| ArcSite (Nov 2026) | – | yes, Rectangle | drag/edit segment | yes, continuous lines | – | – | not checked |
| Chief Architect Room Planner (undated) | Square, L, T | – | move wall, drag endpoint | Room Sketch tool | Merge / Intersect Rooms | – | – |
| Live Home 3D iOS (undated) | – | yes | crossing wall splits | yes | adjoining rooms share wall [S] | – | – |

### Cited Findings: exact steps per method

**A. Start from a shape template**
- IKEA (Belgian quick guide): click "L shape" → "Define your space" → drag the left wall, which shows the size changing (4000 mm) → click the top wall → type a new length (5500) → Apply. Then Openings → Windows → choose → drag to the wall. — [IKEA BE quick guide](https://www.ikea.com/be/en/planners/ikea-kitchen-planner-quick-guide-pub515d8bc0)
- IKEA (Canada) tells users to pick "a room shape that resembles your kitchen", then enter dimensions. A setup question asks about "Any pillars or obstacles in the kitchen"; how to place them is not explained. — [IKEA CA help](https://www.ikea.com/ca/en/customer-service/knowledge/articles/2d6c5bc1-bb13-4bb0-g861-efc06826ecgd.html)
- IKEA also offers rectangular, open room, indented corner and diagonal shapes, in several orientations. **[S]** — [IKEA planner help, via search](https://www.ikea.com/be/en/planners/ikea-kitchen-planner-quick-guide-pub515d8bc0)
- IKEA's US planners page says the kitchen planner is not compatible with mobile devices. **[S]** — [IKEA US planners](https://ikea.com/us/en/planners/)
- Roomle's start screen has six options: from scratch, a floor, 1 wall, corner, 4 walls, L-shape. — [Roomle](https://www.roomle.com/en/rubens/room-designer-get-started)
- Room Arranger: "Select one of the predefined shapes of the room." If none matches, choose the closest and correct it in the wall editor. — [Room Arranger v12 help](https://www.roomarranger.com/en/help)
- Chief Architect Room Planner (tablet app): Rooms button → "tap and drag into the drawing" a Square, L-shaped or T-shaped room. — [Creating rooms](https://www.chiefarchitect.com/products/room-planner/help/creating-rooms.html)
- Planner 5D iOS/Android: choose shape (square, rectangle, multiple corners) → tap to add → resize, or type wall length in cm/in → place against another room's wall → add doors/windows. — [Planner 5D, 2026-09-10](https://support.planner5d.com/en/articles/16902413-how-to-add-a-room)
- Visio: drag a room shape from the "Walls, Shell and Structure" stencil, then resize with "the control and selection handles on individual walls". — [Microsoft](https://support.microsoft.com/en-us/visio/create-a-floor-plan)

**B. Drag out a rectangle**
- Floorplanner: Draw room icon (R) → drag → release → interior and exterior dimensions appear automatically → click an inner dimension, type the exact size, "Click the arrows to indicate which wall should move." The manual says room by room is quicker than wall by wall. — [Floorplanner manual, PDF dated Nov 2022, p.20](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- 아키스케치 방 그리기 (F): click start and end point, size follows the grid; or, before the second click, type width → Enter/Tab → depth → Enter (keystroke detail **[S]**; typing width and depth confirmed). Its help recommends this tool to people who find drawing from scratch hard **[S]**. — [아키스케치 도면 그리기](https://docs.channel.io/archisketch/ko/articles/%EB%8F%84%EB%A9%B4-%EA%B7%B8%EB%A6%AC%EA%B8%B0-0c231814)
- ArcSite "Rectangle" mode drags corner to opposite corner. — [ArcSite walls, dated 2026-11-04](https://support.arcsite.com/en/articles/7258181-drawing-walls)
- Live Home 3D iOS: Room tool (one tap = one room, double tap = keep drawing rooms) → finger down = first corner → lift = opposite corner → Complete. — [Live Home 3D iOS](https://www.livehome3d.com/support/guide/ios/en/drawing-rectangular-room)
- magicplan does not even ask for a drag: "Add a square room" puts a finished square on the plan, which is then edited (dimensions, corners, move). — [magicplan square room](https://help.magicplan.app/create-a-room-with-the-square-room-feature)

**C. Split a wall, then push the piece (main route to L, U, T, recess)**
- Floorplanner "Create an alcove": click wall → split icon → click further along → split again → drag the middle segment. A blue arrow shows the distance to the opposite wall, and "While you are dragging, you can type in the size this distance should have, and confirm by ENTER." — [Floorplanner manual p.22](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- magicplan: tap wall → position an inverted-triangle marker along the wall → "Add Corner" → drag a wall section. — [Add corners](https://help.magicplan.app/add-corners)
- SmartDraw does it in **one** command: right-click the spot on the wall → "Add Wall Segment" → two walls at right angles appear, kicked out by one major unit (4 ft at standard scale) → drag arrows to size. Dragging the indentation back to the original line merges it into one wall again. — [SmartDraw corners and alcoves](https://www.smartdraw.com/exploresd/add-corners-alcoves.htm)
- Room Arranger: right-click a wall to add a control point (split); right-click a control point to remove it or set its position numerically. — [Room Arranger help](https://www.roomarranger.com/en/help)
- Planner 5D iOS: split the wall into three pieces, then drag the corner out. **[S]** — [Planner 5D adding corners](https://support.planner5d.com/en/articles/5897717-adding-corners-ios)

**D. Corner by corner / wall by wall**
- Floorplanner (W): drag and release where the wall ends, **or type the length and press Enter**; repeat; guidelines help find alignment; close by returning to the start point, and the floor surface appears. Described as "less quick but lets you draw any shape". — [Floorplanner manual p.21](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- magicplan "Draw Room" uses rough-first, exact-later: tap corner locations on a background grid (1 tile = 1 m² metric), and correct the measurements after all corners exist. — [magicplan Draw Room](https://help.magicplan.app/create-a-room-with-the-define-corners-feature)
- Planner 5D web: tap each corner, close by tapping the first corner. — [Planner 5D, 2026-07-03](https://support.planner5d.com/en/articles/5876887-using-a-partition-wall-function-web)
- Sweet Home 3D: click start, click each end; double-click or Esc to stop; Enter opens typed length and angle, **not available in the Online or Mobile versions**. A room is a separate step: double-click inside closed walls. — [Sweet Home 3D 7.5 guide](https://www.sweethome3d.com/userGuide.jsp)
- SmartDraw: click to start, click to finish, Esc to leave; a circle appears at a wall's end "to help you connect it to close the outline". — [SmartDraw how-to](https://smartdraw.com/floor-plan/how-to-draw-a-floor-plan.htm)
- RoomSketcher on a tablet: tap once at the start, put a finger down and drag **to move the cursor**, tap again at the end. One-finger drag also pans; tap-and-hold selects or moves items. **[S]** — [RoomSketcher tablet help](https://help.roomsketcher.com/hc/en-us/articles/115000026785-Drawing-on-a-Tablet)
- ArcSite "Continuous Lines" draws connected straight segments without lifting the finger; "Line / Arc" draws one at a time. — [ArcSite walls](https://support.arcsite.com/en/articles/7258181-drawing-walls)
- 아키스케치 벽 그리기 (L): options for reference line (centre / inner / outer), thickness (default 200), snap mode, right-angle mode (90° only). The floor is created only if wall ends meet; **unconnected points are shown in yellow**. — [아키스케치](https://docs.channel.io/archisketch/ko/articles/%EB%8F%84%EB%A9%B4-%EA%B7%B8%EB%A6%AC%EA%B8%B0-0c231814)

**E. Several connected rooms**
- magicplan: hold and drag a room to its neighbour; green indicators help it snap; blue curved arrow rotates. Rooms must not overlap; overlapping walls turn into dotted lines. — [Assemble rooms](https://help.magicplan.app/assemble-your-rooms-to-a-floor-plan)
- magicplan split: tap the wall, set the position with the triangle, tap "Split Room". — [Split rooms](https://help.magicplan.app/split-rooms)
- magicplan room-in-room (closet): cannot drop a room inside another. The user adds corners to carve space, then "Filler Room" fills the gap automatically. — [Closet](https://help.magicplan.app/how-to-add-a-closet-to-a-room-room-within-a-room)
- magicplan open plan: make closed rooms, then delete the shared wall; room labels stay. — [Editor FAQ](https://help.magicplan.app/magicplan-floor-plan-editor-faq)
- Planner 5D: when edges get near, walls "pull towards each other like a magnet"; if they overlap or snap oddly, users are told to zoom in, undo, or adjust single corners. — [Planner 5D, 2025-12-11](https://support.planner5d.com/en/articles/12906223-how-to-move-and-align-rooms-web)
- Planner 5D advises building each room as a separate piece, not one large space with smaller rooms inside. — [Planner 5D add a room](https://support.planner5d.com/en/articles/16902413-how-to-add-a-room)
- Floorplanner: deleting a shared wall merges the two floors into one; a wall of thickness 0 divides one space into two labelled areas. — [Floorplanner manual p.23, 27](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- Chief Architect Room Planner has Merge Rooms, and Intersect Rooms, which creates a room from the overlap. — [Creating rooms](https://www.chiefarchitect.com/products/room-planner/help/creating-rooms.html)

**F. Trace an image (excluded for adoption if photo-based)**
- Floorplanner: upload PNG/JPG/PDF → rotate → "Set scale" by drawing a line over a known distance and typing it → trace room by room; B hides/shows the image. — [Floorplanner manual p.37-38](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- Sweet Home 3D uses the same known-length calibration. — [Guide](https://www.sweethome3d.com/userGuide.jsp)

**Camera/LiDAR, for completeness only (excluded by the user)**
- Apple RoomPlan: recommended area about 9 × 9 m, single-room scanning. **[S]** — [Apple forum](https://developer.apple.com/forums/thread/707355)
- CubiCasa: about 5-minute phone scan, plan returned in under 24 hours, so it depends on a server. **[S]** — [CubiCasa](https://www.cubi.casa/)

**Korean tools**
- 오늘의집 3D 인테리어: documented flow is to search the apartment by building name or address and load an existing plan; if missing, request one (the source must show dimensions). No hand-drawing instructions found. **[S]** — [오늘의집 advice](https://ohou.se/advices/10494)
- 어반베이스: only general service descriptions found, no drawing instructions. **[S]** — [VentureSquare](https://www.venturesquare.net/782948/)

### Inferences
- Beginner tools avoid an empty canvas: they give a closed shape first and let the user correct it. A closed shape also removes the "walls do not meet" failure (section 3).
- SmartDraw's one-command notch needs fewer steps than the two-split approach of Floorplanner (split, split, drag) and can start as a valid shape at once. It looks like the best base for recesses and L-shapes.
- Apartment-plan lookup, the Korean consumer pattern, does not help for storage rooms or offices, which are not in such databases.

### Gaps
- RoomSketcher help, Capterra, G2 and ohou.se returned 403. RoomSketcher details need checking in the app.
- Homestyler's help index lists the right articles (rooms, columns, locking walls) but the steps were not readable.
- No Roomle page with wall-editing or typed-dimension steps could be opened.
- No tool's step count or task time was found measured in a study here; "quicker" is the vendor's word.

## 2. How do they snap, show live dimensions, and place doors, windows and columns?

### Takeaway
The strongest dimension pattern is "tap the number on the drawing, type the new number, and see or choose which side moves". Doors and windows are dragged onto a wall, which sets rotation and thickness. Columns are handled as ordinary placed objects, not as part of the room outline.

### Cited Findings

**Typing dimensions, and which wall moves**

| Tool | How a length is entered | Which side moves |
|---|---|---|
| Floorplanner | click dimension, type | user clicks an arrow button — [manual p.20, 43](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf) |
| ArcSite | tap dimension or angle → number pad → green check | small orange arrow shows the side; "Change Direction" flips it — [number pad, 2023-04-11](https://support.arcsite.com/en/articles/7258187-edit-lengths-angles-manually) |
| SmartDraw | click dimension, type | opposite wall resizes to match — [how-to](https://smartdraw.com/floor-plan/how-to-draw-a-floor-plan.htm) |
| Chief Architect Room Planner | tap wall, tap **distance to a parallel wall**, keypad | wall moves perpendicular to its length — [modifying walls](https://www.chiefarchitect.com/products/room-planner/help/modifying-walls.html) |
| magicplan | tap blue measurement, scroll value in pop-up, Apply | not documented — [dimensions](https://help.magicplan.app/change-dimensions-of-your-floor-plan) |
| Planner 5D | select wall, type Length (or drag corner) | not documented — [2026-09-15](https://support.planner5d.com/en/articles/16963387-how-to-change-dimensions-and-measurement-units) |
| 아키스케치 | click the perpendicular wall, type | not documented — [도면 그리기](https://docs.channel.io/archisketch/ko/articles/%EB%8F%84%EB%A9%B4-%EA%B7%B8%EB%A6%AC%EA%B8%B0-0c231814) |
| RoomSketcher | select a wall **end**, type in a side box; inside or outside edge | the selected end **[S]** — [exact lengths](https://help.roomsketcher.com/hc/en-us/articles/360000202509-Draw-Exact-Wall-Lengths) |

- RoomSketcher cannot change the length of walls joined at a non-90° angle ("Unable to change length"), and changing one wall can shift connected ones. Minimum wall 100 mm. **[S]** — [RoomSketcher](https://help.roomsketcher.com/hc/en-us/articles/360000202509-Draw-Exact-Wall-Lengths)
- **Measured = locked.** In magicplan a typed dimension locks itself, shows a lock icon, and stays fixed when other parts change. Dragging a locked wall raises a confirmation first. — [magicplan dimensions](https://help.magicplan.app/change-dimensions-of-your-floor-plan)
- ArcSite also shows a lock symbol beside a typed length. — [ArcSite walls](https://support.arcsite.com/en/articles/7258181-drawing-walls)
- Wall thickness confuses lengths: in ArcSite a 50 ft wall drawn with 6-inch walls shows 50′ 6″ once connected. — [ArcSite walls](https://support.arcsite.com/en/articles/7258181-drawing-walls) Floorplanner warns of the same at corners. — [manual p.21](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)

**Snapping**
- Floorplanner: guidelines to room ends and horizontal/vertical; hold S to disable. — [manual p.10, 21](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- Sweet Home 3D: 15° steps by default; Alt/Cmd (or a preference) turns it off. — [guide](https://www.sweethome3d.com/userGuide.jsp)
- magicplan's rotation arrow turns green at right angles, which the reviewer praised for precision. — [TechRadar, 2021-11-01](https://www.techradar.com/reviews/magicplan)
- Chief Architect Room Planner: rotation snaps in 7.5° or 15° steps. — [creating rooms](https://www.chiefarchitect.com/products/room-planner/help/creating-rooms.html)
- Visio cleans up wall intersections automatically once ends are glued. — [Microsoft](https://support.microsoft.com/en-us/visio/create-a-floor-plan)

Snap overrides found are keyboard keys, except settings menus. I found no documented touch equivalent.

**Doors and windows**
- Floorplanner: drag from list onto wall; then click to change wall side and hinge side; set width, height and raise in the sidebar. — [manual p.34](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- SmartDraw: the cursor changes from a stamp to an anchor when the door will attach; distance guides help position it along the wall. — [how-to](https://smartdraw.com/floor-plan/how-to-draw-a-floor-plan.htm)
- Visio: doors and windows rotate to align with and glue to the wall. — [Microsoft](https://support.microsoft.com/en-us/visio/create-a-floor-plan) They also move with it. **[S]** — [home plan](https://support.microsoft.com/en-us/visio/create-a-home-plan)
- Sweet Home 3D: a door dropped on a wall takes the wall's direction and thickness; users should not leave gaps for doors, because the opening is cut automatically. — [guide](https://www.sweethome3d.com/userGuide.jsp)
- Chief Architect Room Planner: doors/windows snap into the nearest wall; making a wall invisible **deletes** its doors and windows. — [modifying walls](https://www.chiefarchitect.com/products/room-planner/help/modifying-walls.html)

**Columns / pillars**
- Floorplanner has a "Structures" library: drag into the plan, then set dimensions, rotate or mirror. The manual's examples (stairs, beam, stove) do not name columns. — [manual p.35-36](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- Coohom: choose square or round column → drag into plan → drag adjustment points, or type length and width in a panel. — [Coohom](https://www.coohom.com/helpcenter/3FO4K4WALLMS)
- pCon.planner: Pillar, round or square, click a start point and set length and width. **[S]** — [pCon](https://help.pcon-planner.com/en/help/pillar.htm)
- magicplan's editor FAQ, Room Arranger's help and 아키스케치's drawing page do not mention columns in room drawing. — [magicplan FAQ](https://help.magicplan.app/magicplan-floor-plan-editor-faq), [Room Arranger](https://www.roomarranger.com/en/help)

### Inferences
- "Which side moves" should be visible before confirming. Floorplanner (choose) and ArcSite (arrow + flip) solve it; in tools that do not document it, users must find out by trying.
- For a storage room, showing only **inner** dimensions and drawing walls as a line outside them avoids the thickness confusion. This is my suggestion, not a pattern quoted from a source.
- A pillar touching a wall can be either a placed box or a notch; treating it as a box keeps the room outline simple and lets it be moved later.

### Gaps
- Exact snap distances (px or cm) were not published by any tool read.
- No official source found on finger-offset cursors or magnifiers. RoomSketcher's indirect cursor is the closest and is **[S]**.

## 3. What do users and reviewers complain about?

### Takeaway
Best-supported complaints: walls that look joined but are not, drawing by accident while panning or zooming, and no obvious way to type a wall length. Evidence is a handful of individual posts, not counts.

### Cited Findings
- **Accidental walls:** "if you try to pan or zoom while on wall drawing mode, well now you have a new wall across your plan"; "pretty bad at detecting two-finger gestures" — the-frog, 2024-05-09 (page shows 09/05/2024), a reviewer of House Designer, a similar app outside the requested list. — [App Store AU](https://apps.apple.com/au/app/house-designer/id779363176)
- **Walls not meeting:** "With odd shapes I often find that there are gaps in the walls that must be connected before the room can be created"; double-clicking inside then does "nothing at all" (jlw0003, 2023-07-08). Helpers advise zooming in, typing X,Y coordinates, overlapping walls, or building a test box to find the gap. — [Sweet Home 3D forum](https://www.sweethome3d.com/support/forum/printthread_thread,12575)
- **No typed length:** "I need the ability to type in the length of the wall easily, but I did not see such an option" (2024-03-04), 4Plan, also outside the list. — [App Store US](https://apps.apple.com/us/app/4plan-designer/id1570446253)
- **RoomSketcher:** a reviewer wanted to type directly in the measurement instead of clicking a corner; another said walls are hard to place and do not always behave as intended. **[S]** — [Capterra](https://www.capterra.com/p/164021/RoomSketcher/reviews/?page=4)
- **RoomSketcher discoverability:** a reviewer believed walls could not be split; the vendor replied that the feature exists but can be hard to find at first. **[S]** — [App Store](https://apps.apple.com/au/app/roomsketcher/id1082324789)
- **Side effects of one edit:** magicplan reviewers said changing one wall altered connected walls and windows; the vendor's answer was to lock measurements. **[S]; the two App Store pages I opened did not show these reviews.** — [App Store listing](https://apps.apple.com/us/app/magicplan/id427424432)
- **ArcSite:** lines that should have snapped to the grid sat beside it; changing one side of a closed shape altered others, so every line had to be rechecked. **[S]** — [Capterra ArcSite](https://capterra.com/p/156735/ArcSite/reviews/)
- **magicplan:** no redo option at the time of review. — [TechRadar, 2021-11-01](https://www.techradar.com/reviews/magicplan) Wall thickness could not be set when adding a wall (2022-12-17). — [App Store US](https://apps.apple.com/us/app/magicplan/id427424432)
- **Planner 5D:** a search extract quoted a Trustpilot review calling it "nearly impossible" to move walls and change dimensions. **Not found when I opened the page; do not quote.** Visible instead: "Measure tool hopeless" (2026-10-09). — [Trustpilot](https://ca.trustpilot.com/review/planner5d.com)

Vendor features that respond to such mistakes:
- Floorplanner can lock structure, information or furniture separately. — [manual p.10](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)
- Homestyler has a help article titled "How to lock the walls to avoid misoperation?" — [Homestyler](https://www.homestyler.com/learn/floor-plan)

### Inferences
- If the room is stored as one closed outline rather than loose walls, "walls do not meet" cannot occur.
- Two-finger input should always be pan/zoom and should cancel any drawing in progress.
- Lock the finished room while furniture or shelves are being placed.

### Gaps
- No Samsung-tablet-specific complaints found. Touch evidence comes mostly from iPad/iPhone listings.
- I found no first-hand review saying "my finger is too imprecise"; that is a reasonable assumption, not a finding here.

## 4. Which can be built without camera, server or external libraries?

### Takeaway
All of A to E need only 2D geometry, pointer events and SVG or canvas, so they can work offline. My recommended combination: template or rectangle first, one-tap notch, tap-a-number editing with a visible moving side, and rooms that snap together. **This whole section is my engineering judgement; no source tested it.**

### Cited Findings
- Tools confirm that the needed inputs are only taps, drags and numbers: Floorplanner's dimension + arrow edit ([manual p.20](https://cdn.floorplanner.com/static/brochures/FloorplannerManualEN.pdf)), SmartDraw's notch command ([page](https://www.smartdraw.com/exploresd/add-corners-alcoves.htm)), magicplan's snap-together rooms ([page](https://help.magicplan.app/assemble-your-rooms-to-a-floor-plan)).

### Inferences

| Pattern | Offline, no library? | Effort | Finger | Mouse | Verdict |
|---|---|---|---|---|---|
| Template picker (rectangle, L, T, U, notched) + typed sides | yes | low | very good, no precision needed | very good | **Adopt first** |
| Drag a rectangle, then type width/depth | yes | low | good | very good | **Adopt** |
| Notch command (tap wall → recess or bump → type width, depth, distance from corner) | yes | low-medium | good | good | **Adopt** as the answer to irregular rooms |
| Push/pull a wall with live number | yes | medium | needs large handles | very good | **Adopt** |
| Tap a dimension, type, choose moving side | yes | medium | very good | very good | **Adopt**, the precision route for touch |
| Auto-lock typed dimensions | yes | medium; needs conflict rules | good | good | Simplified: warn before changing a typed value |
| Connected rooms by edge snapping | yes | medium | good | good | **Adopt** if several rooms are needed |
| Union/subtract rectangles | yes if all angles are 90° (grid of edges); general polygons are much harder | medium-high | good | good | Optional; notch covers most cases |
| Corner by corner + typed length | yes | medium | fair | very good | Secondary, for odd shapes; tap direction + type length suits touch |
| Loose walls that must be joined | yes | medium | poor | fair | **Avoid** (gap complaints) |
| Doors/windows sliding on a wall | yes | medium | good | good | **Adopt**; store as wall + distance |
| Columns as movable boxes | yes | low | good | good | **Adopt** |
| Trace an image | technically yes, local file | medium | fair | good | Excluded if it needs a photo |
| Camera / LiDAR / scan service | no | – | – | – | Excluded |

Suggested flow for an L-shaped room with a pillar and door:
1. Tap the L template. It appears closed, with every side numbered.
2. Tap each number and type the measured length. An arrow shows the side that will move.
3. Tap a wall → "recess/bump" for any alcove; type width and depth.
4. Drag a door onto a wall; type the distance from the corner if needed.
5. Drop a pillar box; type its size.
6. Lock the room, then place shelves.

Typed sides must agree: in an L-shape the two short horizontal sides add up to the long one. The app should calculate the last side itself instead of asking for all six.

### Gaps
- Effort ratings are estimates without a prototype.
- Whether non-designers prefer templates to rectangle + notch is untested; a short trial with a few real users on the target tablet would settle it.
