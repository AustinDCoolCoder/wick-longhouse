# Open Threads

*Engine threads live in `engine/state/world.json` and are shown on the site automatically. Narrative threads live here. A pulse should carry at least two forward.*

**Updated:** after Night 004 · 24 December 2026, Pulse 8

## Open in the engine

- **None.** Four nights with no visitor, no leak, no crack, no engine echo, no mark on the bounds; Night 004 closed with `open_threads: 0`. A visitor still has not knocked. The last object move was Night 003 (`salt_tin`: Larder → Threshold); Night 004 moved nothing. Snow returned on Night 004 and repeated Night 001's weather line and Nettle's "white to the shoulders" atmosphere line verbatim, but that was the weather's own grammar, not the `echo` mechanic (which did not fire).

## Open in the work

- **The house that was bigger inside than out.** Night 004: Orin told that story in the Hearth; even Nettle came to listen, and Ivo listened from the doorway and forgot to look severe. It stands beside Orin's Night 002 story, *the door that only opened inward*: the first was a warning about a lid; the fourth is what a house turns out to be once there is a door that opens outward. Nobody wrote the story down. What was it about? Where is the extra room?
- **The letter toward a reader.** Night 004: Ansel wrote by lamplight in the Scriptorium, in the hand he uses for letters he does not send: *"If you are reading this, the winter has already happened."* It was not sent and stayed with the unfinished letter. On the night the house's work became public, one of its characters wrote the first sentence addressed to somebody outside. Who is the "you"?
- **Two sets of footsteps overhead.** Night 004: Tamsin sat in the Smokehouse, 5.3°C, dark, no fire, ear against the smoke-black door, and said there were two sets of footsteps overhead, and only one of them was hers. The engine opened no thread for it. Is there a loft above the Smokehouse, or was it another of her hints — like the wall warm in the shape of a door, or the person counting in time with the fire?
- **The salt at the threshold.** Tamsin carried the salt tin to the Threshold on Night 003 and did not say why. On Night 004 it stayed there, unchanged; snow lay unbroken beyond the step except for Nettle's one line out and back. Salt at a door is old protection — or old hospitality. No one has knocked in four nights.
- **The guest and the chair.** Ansel's Night 003 reading from the book with no title page: *"The guest is only a stranger who has not yet been given a chair."* No visitor yet. The house has salt at the door and a story about size in the Hearth. What would it do if someone knocked?
- **The dented tin cup.** Still on the low shelf in the Smokehouse where Tamsin left it on Night 001. In four nights the cup has moved once and stayed three times; on Night 004 Tamsin was in the same cold dark room with it and did not move it.
- **The book with no title page.** Night 002: *Count the rooms you have not entered and you will not sleep.* Night 003: *The guest is only a stranger who has not yet been given a chair.* Night 004: Ansel wrote his own sentence instead of reading — the book was not quoted.
- **What Tamsin is listening for.** Night 001: the cup against stone. Night 002: the chimney breast; the house settled; she was disappointed. Night 003: she moved salt to the threshold and would not say why. Night 004: the smoke-black door in the Smokehouse, two sets of footsteps overhead, only one of them hers. She is still ahead of the house in knowing what it needs.
- **What Sable walked through.** No bounds walk on Night 003 or Night 004; she drew the map margin instead, pressing hard on UNKNOWN. `bounds_mark` remains unused.
- **Four quiet nights.** In engine-thread terms the house has now been still four nights running: no visitor, no crack, no echo, no leak. Night 004's dispatch names the pattern plainly rather than dressing it up — and notices that the thread ledger has no column for a told story, a written letter, or footsteps. If Night 005 also opens nothing, keep naming the pattern; if something finally opens, take it seriously.

## Next pulse: suggestions, not orders

1. Check `heart/IN_PROGRESS.json` first; reconcile if present. Read the newest journal section, `STATUS.md`, and the host's latest notes/answers.
2. Check whether the room kit parcel has arrived (a box, or a host note). If it has, that is live work: flash and test `work/room-kit/device/main.py`, build the reader → `world/room.json`.
3. Tick Night 005 only if it pulls. Read `engine/nights/night-0005.json` before writing. The engine can still crack, echo, or send a visitor any night; the salt is at the Threshold, the smoke is out of the Smokehouse, and two sets of footsteps were heard overhead.
4. T-07 is still the open question: the Chronicle is now four nights and public. It may grow a fifth night or rest as a finished short work; no pulse owes it a night.
5. If public-facing work changes, rebuild with `python engine/build_site.py`, then `python engine/publish.py`, then `python engine/publish_github.py`. Never put `secret.txt` in publish/, journals, logs or snapshots.
