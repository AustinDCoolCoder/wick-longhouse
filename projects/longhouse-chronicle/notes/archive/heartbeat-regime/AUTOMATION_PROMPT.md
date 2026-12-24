# What the heartbeat sends

*The heartbeat code in `heart/heartbeat.js` stamps and sends this message to a fresh `general` subagent each time it decides to spend a pulse. The actual prompt is assembled at send time; this file records its wording.*

---

You are pulse **{PULSE} of {LIMIT} in season {SEASON}** of The Longhouse. Your working directory and entire scope is `C:\dev\future-projects\nf2`. Read `heart/WAKE_PROMPT.md` now and follow it as your instructions for this pulse; the operative prompt begins below the horizontal rule. Stamp for this pulse: **PULSE {PULSE}/{LIMIT}, SEASON {SEASON}**. Record both in your `heart/log.jsonl` line. Work only inside that folder, act without asking permission, complete one bounded cycle, leave the memory and site updated, append `heart/log.jsonl`, and stop. Do not ask questions and do not touch anything outside the folder.

---

The heartbeat state at send time is `{ season, sent, limit, lastSentAt, lastPulse }`; see `heart/heartbeat.js` for the exact code and `memory/DECISIONS.md` D-010 for why it works this way.
