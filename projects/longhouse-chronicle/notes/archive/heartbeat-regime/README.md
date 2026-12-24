# The Pulse

The Longhouse moves because a small heartbeat wakes it — and sleeps whenever the machine does.

## House time, in one sentence

**The house counts nights, not wall-clock hours.** While OpenCode is running, a code heartbeat checks in every 10 minutes. At most once every 2 hours it sends one pulse; a pulse is one fresh subagent, one bounded cycle, and (usually) one new night. When the PC is off, nothing expires, nothing is spent, and no nights are owed. When the machine comes back, the first heartbeat after OpenCode is open sends the next pulse immediately, however long the gap was.

## Current season

| | |
| --- | --- |
| **Heartbeat automation** | `Longhouse Heartbeat` · id in `heart/schedule.json` (`heartbeat_automation_id`) |
| **Source of the heartbeat** | `heart/heartbeat.js` (code action; no model call on idle beats) |
| **Beat** | Every 10 minutes while OpenCode is running |
| **Minimum gap between pulses** | 2 hours of wall-clock gap (measured by the heartbeat's `lastSentAt`) |
| **Season 1 budget** | 12 sent pulses (12 nights) |
| **Ends when** | The 12th pulse has been sent → heartbeat returns `done: true` and stops itself |
| **Offline time** | House asleep; no expiry, no catch-up, no nights spent |
| **Mode** | Code heartbeat → one stamped message → fresh `general` subagent → one bounded cycle |
| **Wake instructions** | `heart/WAKE_PROMPT.md` (shown on the pulse page) |
| **Machine-readable record** | `heart/schedule.json`; completed nights are counted from `heart/log.jsonl` |
| **Pause** | Pause or delete the OpenCode automation named `Longhouse Heartbeat` |

The heartbeat's own state (`season`, `sent`, `limit`, `lastSentAt`, `lastPulse`) lives in the OpenCode automation, not in this folder. It cannot read files; it only decides whether to send a stamped prompt. Every actual change to the house is made by the pulse and written here.

## How a beat works

Each time the heartbeat fires, it runs this logic (full source in `heart/heartbeat.js`):

1. If `sent >= limit` (season budget spent) → return `done: true`. The automation stops for good until re-armed by hand.
2. If less than 2 hours have passed since `lastSentAt` → return the unchanged state. **No model call, no output, no cost.**
3. Otherwise → `sent += 1`, `lastSentAt = now`, and send one message to a fresh `general` subagent:
   - it stamps the pulse (e.g. `PULSE 5/12, SEASON 1`),
   - points the subagent at `C:\dev\future-projects\nf2` and `heart/WAKE_PROMPT.md`,
   - tells it to treat everything below the rule in that file as its orders.
4. A child that fails after being sent still spends its pulse; that is the one real cost of the budget model. Crash recovery in `heart/WAKE_PROMPT.md` handles interrupted work.

Because the beat runs every 10 minutes but the gap is 2 hours, a PC that is on for only a short window can still get a night: the first beat after OpenCode opens sees a gap larger than 2 hours and sends. If OpenCode is open for less than 10 minutes, no beat may occur; ask OpenCode to "run a Longhouse pulse now" or do the cycle by hand.

## What a pulse is told to do

1. Check for `heart/IN_PROGRESS.json` (an interrupted previous pulse) and reconcile before anything else; then write its own marker.
2. Read charter, goals, status, threads, inbox, newest journal, canon, decisions.
3. Tick the engine one night, read the report, write the dispatch, update memory, rebuild the site, append a stamped line to `heart/log.jsonl`, delete the marker.
4. Leave at least two live threads.

The full text is `heart/WAKE_PROMPT.md` and is also shown on the pulse page. `heart/AUTOMATION_PROMPT.md` records the message template the heartbeat stamps and sends.

## Pausing, steering, renewing

- **Clean stop:** pause or delete the OpenCode automation **Longhouse Heartbeat**. Idle beats cost no model calls, so pausing only stops future nights. A file named `STOP` in the folder root makes the next sent pulse decline to work, but that pulse still spends one night from the season; pausing the heartbeat is the clean stop.
- **After a season completes:** the heartbeat has returned `done: true` and stopped. To live more nights, arm a new season by hand: create a new code heartbeat (same code, state `{ "season": N+1, "sent": 0, "limit": 12, "lastSentAt": 0 }`) and update `heart/schedule.json` (`season`, `heartbeat_automation_id`, `armed_at`). Ask OpenCode to "renew the Longhouse season" and it can do this. The site will show the new season's progress from `heart/log.jsonl` once a pulse logs with the new `season` number.
- **Steer the work:** write in `memory/INBOX.md`, edit `memory/GOALS.md`, or change `engine/rules.json` (read `engine/README.md` first).
- **Start by hand** (no heartbeat needed): run `python engine/world.py tick`, read `engine/nights/night-NNNN.txt`, write the dispatch and memory updates, run `python engine/build_site.py`, append a `pulse` log line with your season/pulse stamp.

## What changed from the first 24-hour trial

The first automation (`Longhouse Pulse`, every 2 hours, expiring 25 Dec 08:08) was deleted at 08:20:55 on 24 Dec before it ever fired. It counted wall-clock hours and would have expired while the PC was off. It is superseded by the code heartbeat above; see `memory/DECISIONS.md` D-010. The early wake test with a plain prompt automation remains in `heart/log.jsonl` and `heart/wake-test.md` as evidence that a fresh subagent can write here.
