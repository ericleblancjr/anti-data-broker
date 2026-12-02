// Background service worker (Manifest V3)
// - Static DNR ruleset (rules/gpc.json) sets Sec-GPC: 1 without service-worker startup
// - Matches visited hostnames against known data-broker domains
// - Queues normalized broker domains in chrome.storage.local (no cookies or full URLs)

const LEGACY_DYNAMIC_GPC_RULE_ID = 1;

const BROKER_DOMAINS = new Set([
  "spokeo.com",
  "whitepages.com",
  "beenverified.com",
  "intelius.com",
  "radaris.com",
  "mylife.com",
  "peoplefinder.com",
  "acxiom.com",
  "lexisnexis.com"
]);

let queueWriteLock = Promise.resolve();

/**
 * Removes the legacy dynamic GPC rule if upgrading from an earlier build.
 */
async function removeLegacyDynamicRule() {
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [LEGACY_DYNAMIC_GPC_RULE_ID]
  });
}

/**
 * Normalizes a hostname and returns the matching broker domain, or null.
 */
function matchBrokerDomain(hostname) {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  for (const broker of BROKER_DOMAINS) {
    if (host === broker || host.endsWith(`.${broker}`)) {
      return broker;
    }
  }
  return null;
}

/**
 * Serializes writes to chrome.storage.local so concurrent visits never overwrite each other.
 * Stores only normalized broker domains (no cookies, no full URLs).
 */
function queueBrokerTakedown(brokerDomain) {
  queueWriteLock = queueWriteLock.then(async () => {
    const { takedownQueue = {} } = await chrome.storage.local.get("takedownQueue");
    if (!takedownQueue[brokerDomain]) {
      takedownQueue[brokerDomain] = {
        domain: brokerDomain,
        firstSeen: new Date().toISOString(),
        status: "pending"
      };
      await chrome.storage.local.set({ takedownQueue });
      console.log(`[Anti-Broker] Queued takedown for ${brokerDomain}.`);
    }
  });
  return queueWriteLock;
}

chrome.runtime.onInstalled.addListener(() => {
  removeLegacyDynamicRule().catch((err) =>
    console.error("[Anti-Broker] Legacy rule cleanup error:", err)
  );
});

chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !tab.url) return;

  let parsed;
  try {
    parsed = new URL(tab.url);
  } catch {
    return;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return;

  const broker = matchBrokerDomain(parsed.hostname);
  if (broker) {
    queueBrokerTakedown(broker).catch((err) =>
      console.error("[Anti-Broker] Queue error:", err)
    );
  }
});
