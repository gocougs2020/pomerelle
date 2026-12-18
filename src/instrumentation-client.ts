import { initBotId } from "botid/client/core";

// Vercel BotID (free Basic tier) checks these form posts. The verdict labels
// a submission as possible spam; it never blocks one unless SPAM_MODE=block.
initBotId({
  protect: [
    { path: "/contact", method: "POST" },
    { path: "/jobs", method: "POST" },
  ],
});
