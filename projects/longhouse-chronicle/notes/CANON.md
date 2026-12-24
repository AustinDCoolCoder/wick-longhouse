# Canon

*What is fixed in the Longhouse so far. Add to this file; do not silently contradict it. If something must change, add a dated note under "Revisions".*

## The place

- **The Longhouse** stands at the edge of a moor, thirty miles from the sea, in deep winter. It is an old, low house of stone and dark timber: one long spine of rooms, with a porch at the southern door.
- The year in the house is not numbered. Dates in the journal are the visitor's calendar; nights in the house are counted `Night 001`, `Night 002`, and so on.
- Weather comes from the north and west. Snow, hard frost, fog, rain, sleet, low cloud, clear cold, and gales are all possible. The moor is not empty; it is only uninhabited.

## The rooms

- **The Larder** — stores, salt, the ledger. Coldest by design after the threshold. Ivo sleeps here sometimes.
- **The Hearth** — the great fire, the long table, stories. Warmest room. Maren's domain; Tamsin sleeps here.
- **The Smokehouse** — small blue fire, curing meat, Orin's chair, hanging hams. Connects the Hearth, the Scriptorium, and the Byre.
- **The Scriptorium** — maps, letters, the unfinished book, the map chest. Sable and Ansel work and sleep here.
- **The Byre** — two goats, **Pell** and **Morrow**, dry straw, the goat bell. No lamp.
- **The Threshold** — the south porch, the front door, the iron key. Cold, draughty, lamplit when there is oil. Nettle sleeps across it.

## The people

- **Maren** — Keeper of the Hearth. Keeps the fire and the hours; sleeps lightly, one hand on the poker.
- **Ivo** — Quartermaster. Counts stores, keeps the ledger, bars the door, worries the iron key. Writes down the smaller number.
- **Orin** — Smoker and storyteller. Keeps the small blue fire; knows a story for every weather; sings to the goats.
- **Sable** — Surveyor of the bounds. Walks the perimeter in all weathers; draws what she finds in the margins; carries the brass compass whose needle leans a little east of north.
- **Ansel** — Scribe. Writes letters he does not send; reads aloud from a book with no title page; keeps the chronicle.
- **Tamsin** — The foundling, thirteen or near enough. Collects things, listens at walls, hides in plain sight, does not say why.
- **Nettle** — Dog. Sleeps across the threshold, nose toward the door. Trusts weather more than people.
- **Pell and Morrow** — the goats. Pell is the bolder; Morrow puts her head on Orin's knee when he sings.

## Objects and habits

- Objects move. They can be carried by residents (especially Tamsin) and are listed with their locations in `engine/state/world.json`.
- Fuel, grain, lamp oil, and salt are counted in the stores. From Night 002 onward the house eats roughly 5–9 fuel and 2.2 grain a night; Sable brings in wood on some nights when the pile is low (threshold 62 fuel).
- Weather and room temperatures are facts produced by the engine. The dispatch may interpret them; it may not change them.

## Rules of the world

- **House time is counted in nights, not hours.** A night exists when a pulse completes it. Machine downtime is sleep: no expiry, no missed-night debt, no catch-up simulations.
- The engine lives in `engine/world.py`; its tunable laws are in `engine/rules.json`; its memory is `engine/state/world.json`.
- **Threads** are open questions the simulation is still holding. Engine threads live in `world.json` (`visitor`, `leak`, `crack`, `bounds_mark`). Narrative threads live in `memory/THREADS.md`.
- **Echoes**: from Night 003 onward, something that happened on an earlier night can happen again, quoted almost exactly. When it does, take it seriously.
- **Plates**: every tick draws one plate from the night's numbers. Plates are numbered by night and never redrawn to look better; they may be supplemented by new work.

## The first night (Night 001, 24 December 2026)

- Snow fell without wind, −0.3°C. Stores at dawn: fuel 91.3, grain 69.1, oil 35.6, salt 44.9.
- Hearth 16.5°C with Maren at the fire; Smokehouse 9.6°C with Orin's small fire, where Tamsin had gone; Scriptorium 8.2°C with Sable inking the map and Ansel asleep at his desk; Larder 7.4°C with Ivo counting; Byre 4.9°C; Threshold 4.5°C with the lamp lit and Nettle across the door.
- Tamsin carried the **dented tin cup** from the Hearth to the Smokehouse. No one admitted moving it.
- Snow came through the smoke hole. Nettle went out once and came back white to the shoulders.
- No visitor knocked. No engine threads were opened.

## The second night (Night 002, 24 December 2026)

- Low cloud, −1.2°C, wind 2.9 (brisk). The cloud sat low and flat, like a lid set on the valley. Almost nothing fell.
- Stores at dawn: fuel 86.8 (start 91.3, burn 4.51), grain 66.9, oil 35.2, salt 44.8. This is the first night the new economy constants (D-009) applied.
- Hearth 17.4°C (fire, warmest) with Maren, Orin, Ansel, and Tamsin; Scriptorium 8.3°C (lamp lit, empty); Larder 8.0°C (dark, empty); Smokehouse 7.3°C (dark, **no fire** — the first night in two without Orin's small blue fire); Threshold 4.8°C (lamp lit, damp 0.57) with Ivo, Sable, and Nettle; Byre 3.6°C (coldest, dark, goats alone).
- Deeds: Maren stayed up with the fire; Ivo barred the door and tried the iron key twice, as was his habit; Orin told the story of **the door that only opened inward** in the Hearth, and even Nettle came to listen; Sable walked the bounds under the low cloud and came back with mud to the knee; Ansel read aloud from the book with no title page: **"Count the rooms you have not entered and you will not sleep."**; Tamsin sat in the Hearth with her ear against the chimney breast, heard the house settle, and was disappointed — she had hoped for more; Nettle barked once at the dark beyond the threshold, then put her head on her paws.
- The crows were quiet all evening, which Ivo said was either good or very bad. The house creaked as it cooled, each room settling by a different clock.
- The **dented tin cup** stayed in the Smokehouse on the low shelf beside the salt, untouched, in the dark. No object changed location on Night 002.
- Nobody knocked. Sable found no bounds mark. No engine threads were opened; `open_threads` is still 0.
- The second dispatch is *The Door That Only Opened Inward* (`hearth/0002-the-door-that-only-opened-inward.md`).

## The third night (Night 003, 24 December 2026)

- Hard frost, −8.6°C, wind 0.1 (still). Frost took the hinges of the doors and the margins of every window. The goats' breath hung in the Byre like small clouds that had lost their way; the pump handle was furred white by morning and the bucket had a lid of ice.
- Stores at dawn: fuel 78.9 (start 86.8, burn 7.86, gathered 0), grain 64.7, oil 34.9, salt 44.7.
- Hearth 16.2°C (warmest, fire) with Maren and Ansel; Smokehouse 6.7°C (smoke, **small blue fire back** after its dark night) with Orin; Larder 6.6°C (dark) with Ivo; Scriptorium 6.5°C (lamp) with Sable; Threshold 1.6°C (lamp, damp 0.58) with Tamsin and Nettle; Byre 0.3°C (dark, coldest) with the goats alone.
- Deeds: Maren stayed up with the fire; Ivo re-coopered the brine barrel and tightened its hoops with a mallet; Orin kept the smokehouse fire small and blue and turned the last of the meat above it; Sable inked the night's weather into the margin of the map, pressing hard on UNKNOWN; Ansel read aloud from the book with no title page: **"The guest is only a stranger who has not yet been given a chair."**; Tamsin carried the **salt tin** from the Larder to the Threshold and did not say why; Nettle slept across the threshold, nose toward the door.
- At dawn the **salt tin** was in the Threshold. No one admitted moving it. (`salt_tin`: Larder → Threshold, `moved_night` 3.)
- The **dented tin cup** stayed in the Smokehouse on the low shelf; the salt that had stood beside it is gone. `tin_cup` remains in the Smokehouse.
- Nobody knocked; the frost beyond the step was unbroken. Sable did not walk the bounds; no `bounds_mark` fired. No `crack`, `echo`, or visitor occurred; `open_threads` is still 0 — three quiet nights in engine-thread terms, though the salt tin moved.
- The third dispatch is *The Salt at the Threshold* (`hearth/0003-the-salt-at-the-threshold.md`).

## Revisions

- **2026-12-24, Day Zero (before Night 002):** economy constants tuned after a 42-night dry run (see `DECISIONS.md` D-009). Grain 2.2/night; base fuel 4.2 + cold/wind, smokehouse 1.0; Sable's wood threshold 62, 7–12 measures. Night 001 remains exactly as recorded under the earlier constants.
