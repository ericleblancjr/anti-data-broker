// Generates rules/block.json from src/data.js. Rule id = index in AB_DATA.trackers + 1,
// so the popup can map getMatchedRules() ids back to company/category.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const D = require("../src/data.js");
const types = ["script", "xmlhttprequest", "image", "sub_frame", "ping", "media", "websocket", "other"];
const rules = [];
D.trackers.forEach(([domain, , cat], i) => {
  if (!D.categories[cat]) throw new Error(`unknown category ${cat} for ${domain}`);
  if (!D.categories[cat].block) return;
  rules.push({ id: i + 1, priority: 1, action: { type: "block" },
    condition: { urlFilter: `||${domain}^`, domainType: "thirdParty", resourceTypes: types } });
});
writeFileSync(new URL("../rules/block.json", import.meta.url), JSON.stringify(rules, null, 2) + "\n");
console.log(`block rules: ${rules.length} of ${D.trackers.length} trackers`);
