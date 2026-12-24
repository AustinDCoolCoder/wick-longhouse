// Longhouse Heartbeat - the code automation that wakes the house.
// Runs inside OpenCode's Code Mode on every trigger; input is { state, now, runs }.
// Idle beats make no model call. The returned state is kept between beats.
// House time is counted in nights, never in wall-clock hours: time off spends nothing.

const LIMIT = 12;                  // nights in this season
const GAP_MS = 2 * 60 * 60 * 1000; // at most one pulse every 2 hours

const s = input.state || { season: 1, sent: 0, limit: LIMIT, lastSentAt: 0 };

if (s.sent >= s.limit) {
  return { state: s, done: true };
}

if (input.now - s.lastSentAt < GAP_MS) {
  return { state: s };
}

const pulse = s.sent + 1;
const season = s.season;
const limit = s.limit;
const prompt = [
  "You are pulse " + pulse + " of " + limit + " in season " + season + " of The Longhouse.",
  "Your working directory and entire scope is C:\\dev\\future-projects\\nf2.",
  "Read heart/WAKE_PROMPT.md now and follow it as your instructions for this pulse; the operative prompt begins below the horizontal rule.",
  "Stamp for this pulse: PULSE " + pulse + "/" + limit + ", SEASON " + season + ". Record both in your heart/log.jsonl line.",
  "Work only inside that folder, act without asking permission, complete one bounded cycle, leave the memory and site updated, append heart/log.jsonl, and stop.",
  "Do not ask questions and do not touch anything outside the folder."
].join(" ");

return {
  state: { season: season, sent: pulse, limit: limit, lastSentAt: input.now, lastPulse: pulse },
  send: { prompt: prompt, to: { subagent: "general" } }
};
