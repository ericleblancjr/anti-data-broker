// Background service worker (Manifest V3)
// - Registers Global Privacy Control (Sec-GPC: 1) header rule
// - Inspects cookies/metadata against known data-broker domains
// - Queues takedown records in chrome.storage.local

const GPC_RULE_ID = 1;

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

/**
 * Registers the Sec-GPC: 1 header rule via declarativeNetRequest.
 */
async function registerGpcHeaderRule() {
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [GPC_RULE_ID],
    addRules: [
      {
        id: GPC_RULE_ID,
        priority: 1,
        action: {
          type: "modifyHeaders",
          requestHeaders: [
            { header: "Sec-GPC", operation: "set", value: "1" }
          ]
        },
        condition: {
          urlFilter: "*",
          resourceTypes: ["main_frame", "sub_frame", "xmlhttprequest", "script", "other"]
        }
      }
    ]
  });
}

/**
 * Checks if a hostname matches or is a subdomain of a known data broker.
 */
function matchBrokerDomain(hostname) {
  const host = hostname.toLowerCase();
  for (const broker of BROKER_DOMAINS) {
    if (host === broker || host.endsWith(`.${broker}`)) {
      return broker;
    }
  }
  return null;
}

/**
 * Collects cookie metadata (names/domains/flags only) and queues a takedown record.
 */
async function queueBrokerTakedown(url, brokerDomain) {
  const cookies = await chrome.cookies.getAll({ url });
  const cookieMeta = cookies.map((c) => ({
    name: c.name,
    domain: c.domain,
    httpOnly: c.httpOnly,
    secure: c.secure,
    sameSite: c.sameSite
  }));

  const { takedownQueue = {} } = await chrome.storage.local.get("takedownQueue");
  if (!takedownQueue[brokerDomain]) {
    takedownQueue[brokerDomain] = {
      domain: brokerDomain,
      firstSeen: new Date().toISOString(),
      url,
      cookieCount: cookieMeta.length,
      cookies: cookieMeta,
      status: "pending"
    };
    await chrome.storage.local.set({ takedownQueue });
    console.log(`[Anti-Broker] Queued takedown for ${brokerDomain} (${cookieMeta.length} cookies).`);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  registerGpcHeaderRule().catch((err) => console.error("[Anti-Broker] GPC rule error:", err));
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
    queueBrokerTakedown(tab.url, broker).catch((err) =>
      console.error("[Anti-Broker] Queue error:", err)
    );
  }
});
