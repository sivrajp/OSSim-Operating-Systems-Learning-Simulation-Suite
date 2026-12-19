# OSSim redesign and documentation fixes

These notes describe a proposed change to OSSim v1.3.6 (commit `21af5de`) for Sivraj P. to review. Nothing has been pushed.

## Summary

`js/ossim_bundle.js` was not opened, decrypted or changed. Its bytes match `21af5de`. The licence does not allow changes to it, and the audit said nothing would happen to it without your agreement.

The redesign follows the "OSSim redesign proposal" canvas (Home, Workshop, Test Centre, Quest and Phone boards). It sits on top of the app as separate files: three stylesheets, five scripts and a font. `index.html` also has a new Home introduction. The bundle still runs every room, simulator, quest, test and export. No feature was removed.

What the user sees:

- A left sidebar with the rooms numbered 0 to 7, then Your progress, Save or restore progress, and Guides. These are the app's original buttons in a new position.
- A Home page that follows the Home board.
- In the Workshop, CPU scheduling follows the Workshop board: one table for the workload and its results, a timing diagram with a lane per process, and a table comparing all six algorithms. The other five topics use the same page title, tabs, buttons and fields. Page replacement and disk scheduling get the same kind of comparison table, disk scheduling gets a chart of the head's path, and Banker's shows allocated, maximum and still-needed resources in one table.
- A Test Centre that shows one question at a time with Previous and Next, a topic list, and a progress bar. "Show all questions on one page" returns to the original list.
- OS Builder Quest with plain names for the six levels and ten subsystems, the subsystem list beside the work area, and a line that says what opens the next subsystem.
- On phones and tablets, a top bar with the current room's name. All six Workshop topics can now be opened on a phone. In v1.3.6 "Switch Simulation Lab" did nothing, so only CPU scheduling could be reached there. The Quest's action buttons, such as Attach and Run Unit Tests, no longer run off the side of the screen.
- A plainer look in every room: no emoji or decorative icons, one level of boxes, no shadows or coloured pills, and plain section names (for example "Scheduler" instead of "Multi-Process Concurrency & State Queues"). Buttons lost their emoji but kept their words, because the guides refer to them. Arrows, ticks and crosses that carry meaning stay.
- Less on screen at once. The Playground shows its hardware panels one group at a time (Scheduler, CPU and storage, Memory, or Show all). In the Workshop, the long comparison reports open with "Show the full report". Both start folded and nothing was removed. The old Home section "New to OSSim? Start Here" is hidden because the same four links are at the top of Home.
- Input checks from the Phone board. Run and Compare stay disabled while a value is invalid, and a message says what to fix. This covers the CPU workload, the page-replacement frames and reference string, the disk head position and requests, and the Banker's request.

The answer-key fixes are only in `SOLUTIONS_MANUAL.md`. The app's built-in key needs the same fixes inside the bundle.

## How the Workshop and Test Centre views work

These two rooms are drawn by the bundle, so `js/ossim-rooms.js` builds the design's views from what the bundle puts on the page.

- The results table adds three columns (finish time, turnaround and waiting time) to the bundle's own input table. They are worked out from the Gantt blocks the bundle draws for each run. The averages row shows the bundle's own figures.
- The timing diagram is drawn from the same Gantt blocks and the arrival times in the table.
- The comparison table reads the bundle's comparison table after Compare. Choosing an algorithm there selects it and presses the bundle's Run button.
- The bundle's Gantt bar and metric cards are hidden but stay in the page. The script reads them, and so do the existing tests.
- The page-replacement and disk comparison tables are read from the bundle's own tables, which stay on the page below them. The disk chart is drawn from the path the bundle prints. The Banker's table joins the bundle's three tables.
- The Quest's counts (subsystems, badges, lines) come from the progress the bundle saves in the browser. The bundle's own scorecard shows 0 after a reload even though the progress is still there.
- The Quest's original level and subsystem names stay in the page for screen readers and scripts.
- In the Test Centre, each question is the bundle's own card. Checking an answer and showing the derivation still go through the bundle's buttons. The script only hides the cards that are not current.

## Files

| File | Change |
|---|---|
| `css/redesign.css` (generated) | Colours from the design palette, Atkinson Hyperlegible Next and Mono, no text smaller than 11 px, and the 1280 px header overflow fix. Each original rule is repeated with the same selector inside the same `@media` block, so the cascade order does not change. |
| `css/shell.css` | The layout: sidebar, Home, Workshop, Test Centre, Quest, Classroom and Capstone navigation, flat tables, sentence-case headings and the phone top bar. |
| `css/clean.css` | The plainer look: spacing, flat boxes, dialogs, and the layout fixes for narrow screens. Loads last. |
| `js/ossim-reskin.js` | Applies the same colour mapping to inline styles and SVG colours that the bundle writes, as they appear. |
| `js/ossim-shell.js` | Connects the Home links to the existing navigation buttons and keeps the current room's name for the phone top bar. |
| `js/ossim-rooms.js` | The Workshop, Test Centre and Quest views and the input checks, as described above. |
| `js/ossim-clean.js` | Removes emoji from text the bundle draws, replaces jargon section names, shows raw LaTeX formulas as readable text, and adds the Playground panel tabs and the report buttons. Text that a learner types is never changed. |
| `js/ossim-a11y.js` | Quest level cards can be reached with Tab and chosen with Enter or Space. Only the app title stays a level-1 heading. |
| `fonts/` | Atkinson Hyperlegible Next and Mono (woff2) with `OFL.txt`. |
| `index.html` | Links to the new files. Adds the Home introduction. The old Home hero is still in the page but hidden; its figures are in one line under the new headline. Room labels drop "The", and the header buttons are renamed Your progress, Save or restore progress, and Guides. |
| `sw.js` | The cache is now `ossim-pwa-v1.3.6-redesign.5` and includes the new files. |
| `js/pwa-register.js` | Fixes the `.scope` error: the second `.then` read `.scope` from `undefined`. Fixes the phone topic switcher: the Workshop redraws its tab bar when a tab is tapped, so the old code opened the drawer on a copy that was no longer on the page. |
| `SOLUTIONS_MANUAL.md` | Five answer corrections (see the next table). Q6, Q12 and Q17 now have titles and subtopics. |
| `LEARNER_WORKFLOW_GUIDE.md` | About 60 button names now match the app. It notes the controls that no longer exist and corrects Unit 4 to 6 questions (Q95 to Q100). |
| `USER_GUIDE.md` | Five control names updated. |
| `TEST_GUIDE.md` | Totals now match the README: 100 consistency checks and 955 checks in all. |
| `tools/reskin/` | The build script for `redesign.css` and its hand-written rules (`manual.css`). |

### Answer-key corrections

| Q | Was | Now | Reason |
|---|---|---|---|
| Q12 | B (deadlock) | C (works correctly) | Not in the audit report. With `turn = i` and `while (flag[j] && turn == i)`, the code is Peterson's algorithm with `turn` stored the other way round. A search of all reachable states (26 in each version) found no mutual-exclusion violation and no deadlock. |
| Q28 | C, 102.98 ns | B, 105.00 ns | The old key used one page-table access on a miss, but the question says two-level paging. That formula also gives 103.00, not 102.98. |
| Q64 | 8.74 ms | Option A is now 8.90 ms | The exact value is 8.896 ms. No rounding of the steps gives 8.74. |
| Q91 | 382 | Option A is now 379 | The old working used a different queue and head. For the queue in the question with the head at 53, LOOK gives 379. |
| Q93 | 4,004,352 MB | about 4,198,404 MB | 4 TB alone is 4,194,304 MB. The answer letter (A) is unchanged. |

## Still needs the bundle source

1. The built-in answer keys and option text for Q12, Q28, Q64, Q91 and Q93. The Test Centre still marks the old answers.
2. Input checks inside the bundle. The checks in `ossim-rooms.js` only work when the buttons are used. The disk simulator still treats a head position of 0 as 53; the page now says so under the chart. Banker's still has the P0 issue from the audit.
3. Quest locks and the Quest's own Previous and Next buttons.
4. The "Workshop Laboratory Protocol" panel on Synchronisation and Deadlocks shows the CPU scheduling protocol. The bundle picks the wrong one.
5. Three guide items I could not find in the app, now marked in the guides: Concept 3 "Execute Instruction", a reap button in Concept 7 (Concept 18 has a `reap` command), and an Allocate Block button in Concept 15.

## Testing

Both builds were served locally and driven in Microsoft Edge with Playwright, with Google Analytics blocked.

Readability and overflow: the 8 rooms were checked at 1440, 1280, 1024, 768 and 390 px wide, and the redesign was also checked in 45 interactive states. These covered every Workshop simulator, an answered Test Centre question with its derivation, all 18 Classroom concepts, the Playground, the three header dialogs, Quest levels 0 to 5, the Capstone and the Capstone Playground.

| Check | v1.3.6 | This build |
|---|---|---|
| Text below WCAG AA contrast, 8 rooms at 1440 px | 116 | 0 |
| Text below WCAG AA contrast, 45 interactive states | 988 | 0 |
| Text below WCAG AA contrast at 1024, 768 and 390 px | 35 to 42 at each width | 0 |
| Sideways scrolling at 1280 px | 21 px in every room | none |
| Page errors | 2 (page replacement with -2 frames) | 0 |

The audit scripts were run on both builds and their output compared. For scripts that go through every question, the Test Centre was set to "Show all questions on one page" (the `OSSIM_TC_ALL=1` setting in `ossim-audit/lib.mjs`).

- Scripts 09 (environments), 13 (No-OS mode) and 15 (Capstone run) gave the same results on both builds. Only emoji and label wording differ.
- Scripts 06, 07, 08 and 14 (Quest) gave the same results. Only the wording differs: "1 of 10 linked" instead of "1 / 10 Linked". Script 06 looked for the old wording, so it now accepts both. Scripts 04, 09 and 17 also looked for capitals or emoji in labels and were updated the same way.
- Script 02 (CPU scheduling): all 24 results still match the reference solvers. Six invalid workloads (zero, negative, decimal, empty and 100,000 ms bursts) are now blocked, and the page keeps showing the last valid result.
- Script 03 (memory, page replacement, disk): the same 88 checks pass. Invalid frame counts, reference strings, head positions and requests are now blocked, so the two `RangeError` page errors at -2 frames and the "NaN%" hit rate for an empty string no longer occur. Results for valid input are unchanged, including the head-at-0 bug.
- Script 22 (new): selecting each row of the page-replacement and disk comparison tables runs that algorithm, and the result matches the table for all ten.
- Script 23 (new): at 390 and 768 px, all six Workshop topics open from the phone switcher and no control or heading is off-screen.
- Script 25 (new): about 30 screens showed 1,102 emoji and symbols before the plainer look and 124 after. The ones left are arrows, ticks, crosses and status dots.
- Script 26 (new): at 1440 and 390 px, no control or text in any room runs off-screen or is cut off.
- Script 27 (new): the Playground panel tabs, the pipeline Pause, Step and Back buttons, and the "Show the full report" button work with default settings.
- Script 04 (Test Centre): all 100 answers in the manual are graded as before, scores persist and reset works. The topic list now shows its counts in a separate column, so the script's check that the counts add up finds no "(n)" text. That check failed on v1.3.6 too.
- Script 01 (inventory) and script 05 (click test): Home has the new introduction and 14 working controls instead of 3. The Quest level cards count as controls now that they work from the keyboard. The `.scope` warning is gone.
- Script 11 (responsive): the 1280 px check now passes. On v1.3.6 the page was 1301 px wide.
- Scripts 10 and 12 stop at the same step on both builds because of a timeout in the scripts.

Keyboard: Tab reaches each Quest level card with a visible focus ring, and Enter or Space selects the level.

Offline: after one visit, a reload with the network off loads the redesigned app from the new cache (27 files) with no errors.

Speed: in v1.3.6 a 100,000 ms burst built a Gantt chart of 300,000 elements that took about 15 seconds. Bursts over 1,000 ms are now blocked, so that case no longer happens through the interface.

The scripts and screenshots are in the `ossim-audit` folder next to this project. They are not in the zip.

## Rebuilding and turning it off

- To rebuild `css/redesign.css` after changing `tools/reskin/manual.css` or the original CSS, run `cd tools/reskin && npm install && npm run build`.
- To turn the redesign off, remove from `index.html` the font preload, the links to `redesign.css`, `shell.css` and `clean.css`, the five `ossim-*.js` scripts, and the `<section class="ossim-home">` block. Then remove the same files from `sw.js` and set the cache name back. The app is then v1.3.6 plus the documentation fixes.
- To keep the layout but go back to the original wording and emoji, remove only `css/clean.css` and `js/ossim-clean.js` from `index.html` and `sw.js`.
- To undo everything, run `git checkout 21af5de -- .`, then delete `css/redesign.css`, `css/shell.css`, `css/clean.css`, the five `js/ossim-*.js` files, `fonts/`, `tools/` and this file.
