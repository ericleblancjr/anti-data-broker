/* Anti-Broker v2 shared data: tracker list, explanations, trivia.
 * Loaded by the popup (<script src>) and by tools/build-rules.mjs (Node).
 * "block: true" categories become static DNR block rules (third-party only).
 * "block: false" categories are only detected and explained, because blocking
 * them commonly breaks logins, checkouts or store locators.
 */
var AB_DATA = {
  categories: {
    broker: {
      label: "Data brokers & identity graphs",
      block: true,
      gathered: "They sync IDs with ad networks through hidden pixels and cookie matching, then join that browsing trail with offline records they buy or license: purchases, loyalty cards, public records and email lists.",
      used: "They build one profile of you that works across sites and devices, then sell or rent audience segments (for example \"new parents\" or \"likely to move\") to advertisers, marketers and other brokers.",
      risk: "One breach exposes everything they joined together. Accurate profiles make phishing and impersonation calls convincing, and people-search resellers can expose home addresses."
    },
    ads: {
      label: "Ad-tech & retargeting",
      block: true,
      gathered: "Scripts and pixels record the pages you view and send that to real-time ad auctions, where many bidders receive details about you and the page.",
      used: "Ad targeting, retargeting (the shoes that follow you around) and measuring whether an ad led to a purchase.",
      risk: "Bid requests spread your data to companies you never visited. Malicious ads (malvertising) have delivered malware through legitimate ad networks."
    },
    social: {
      label: "Social media pixels",
      block: true,
      gathered: "Invisible pixels from social platforms report your visits and actions, such as purchases, sign-ups and searches, back to the platform, even if you never click a Like button.",
      used: "Ad targeting and conversion tracking on the social platform. Your off-platform activity gets tied to your social account.",
      risk: "Pixels on sensitive pages have leaked health, tax and financial details to platforms. US regulators and courts have acted against hospitals and tax-prep sites over this."
    },
    analytics: {
      label: "Analytics",
      block: true,
      gathered: "Scripts record page views, clicks, device details and approximate location.",
      used: "Traffic reports for the site owner. Some analytics vendors also feed their own ad products.",
      risk: "Generally lower risk. Data still leaves for a third party and builds up over time."
    },
    replay: {
      label: "Session recording",
      block: true,
      gathered: "Scripts record your mouse movement, scrolling, clicks and typing so the site can replay your visit like a video.",
      used: "UX research and debugging (finding where visitors get confused).",
      risk: "Research (Princeton, 2017) found replay scripts capturing text typed into forms, sometimes including sensitive fields, when sites didn't mask them."
    },
    fingerprint: {
      label: "Device fingerprinting",
      block: false,
      gathered: "Your device's specific traits (screen, fonts, graphics card, settings) are combined into an ID that works without cookies.",
      used: "Fraud and bot prevention on logins and checkouts. The same technique can also track you after you clear cookies.",
      risk: "Clearing cookies doesn't reset it. Detected only, because blocking it often breaks logins and payments."
    },
    geo: {
      label: "Location lookup",
      block: false,
      gathered: "The site sends your IP address to a lookup service that returns your approximate city, region, ISP and sometimes whether you use a VPN.",
      used: "Local content, currency, store finders, fraud checks, and setting prices or offers by region.",
      risk: "It reveals roughly where you are without a permission prompt. Detected only, because blocking it often breaks store locators and checkout."
    },
    pricing: {
      label: "Personalization & price testing",
      block: false,
      gathered: "Testing and personalization scripts sort visitors into groups by device, location, referral source and history.",
      used: "A/B tests and personalized offers. This can include showing different prices or discounts to different visitors.",
      risk: "Seeing one of these doesn't prove you got a different price, only that the site can personalize. Detected only, because blocking it can blank out pages."
    }
  },

  // [domain, company, category]
  trackers: [
    ["rlcdn.com", "LiveRamp", "broker"],
    ["pippio.com", "LiveRamp", "broker"],
    ["tapad.com", "Tapad (Experian)", "broker"],
    ["id5-sync.com", "ID5", "broker"],
    ["crwdcntrl.net", "Lotame", "broker"],
    ["demdex.net", "Adobe Audience Manager", "broker"],
    ["agkn.com", "Neustar (TransUnion)", "broker"],
    ["exelator.com", "Nielsen eXelate", "broker"],
    ["bluekai.com", "Oracle BlueKai", "broker"],
    ["adsrvr.org", "The Trade Desk", "broker"],

    ["doubleclick.net", "Google Ads", "ads"],
    ["googlesyndication.com", "Google Ads", "ads"],
    ["googleadservices.com", "Google Ads", "ads"],
    ["amazon-adsystem.com", "Amazon Ads", "ads"],
    ["criteo.com", "Criteo", "ads"],
    ["criteo.net", "Criteo", "ads"],
    ["taboola.com", "Taboola", "ads"],
    ["outbrain.com", "Outbrain", "ads"],
    ["adnxs.com", "Microsoft Xandr", "ads"],
    ["rubiconproject.com", "Magnite", "ads"],
    ["pubmatic.com", "PubMatic", "ads"],
    ["casalemedia.com", "Index Exchange", "ads"],
    ["openx.net", "OpenX", "ads"],
    ["bidswitch.net", "BidSwitch", "ads"],

    ["connect.facebook.net", "Meta Pixel", "social"],
    ["analytics.tiktok.com", "TikTok Pixel", "social"],
    ["bat.bing.com", "Microsoft Ads (UET)", "social"],
    ["px.ads.linkedin.com", "LinkedIn Insight", "social"],
    ["snap.licdn.com", "LinkedIn Insight", "social"],
    ["ct.pinterest.com", "Pinterest Tag", "social"],
    ["sc-static.net", "Snap Pixel", "social"],

    ["google-analytics.com", "Google Analytics", "analytics"],
    ["scorecardresearch.com", "Comscore", "analytics"],
    ["quantserve.com", "Quantcast", "analytics"],

    ["hotjar.com", "Hotjar", "replay"],
    ["fullstory.com", "FullStory", "replay"],
    ["clarity.ms", "Microsoft Clarity", "replay"],
    ["mouseflow.com", "Mouseflow", "replay"],

    ["fpjs.io", "Fingerprint (FingerprintJS)", "fingerprint"],

    ["ipinfo.io", "IPinfo", "geo"],
    ["ipapi.co", "ipapi", "geo"],
    ["ip-api.com", "ip-api", "geo"],
    ["geoip-js.com", "MaxMind GeoIP", "geo"],

    ["dynamicyield.com", "Dynamic Yield", "pricing"],
    ["optimizely.com", "Optimizely", "pricing"],
    ["monetate.net", "Monetate", "pricing"],
    ["evergage.com", "Salesforce Personalization", "pricing"]
  ],

  alerts: {
    precise: {
      title: "This site asked for your exact location",
      body: "It called the browser's location API, which uses GPS or Wi-Fi to find you to within a few meters if you allow it. Chrome asks first, and you can say no. Sites use it for maps and store finders, and some use it to localize offers."
    },
    ip: {
      title: "This site looked up where you are from your IP",
      body: "This happens without asking you. It usually gives your city or region, not your street. It's used for local content, currency and fraud checks, and it can feed regional pricing."
    },
    pricing: {
      title: "Why prices can differ by place and person",
      body: "Many companies set prices by market. Lower prices in lower-income countries (often called the Global South) usually reflect purchasing power, meaning what money buys locally, plus local competition, taxes and currency. Streaming and game stores openly price by country this way. A separate practice targets individuals: in January 2025, the US FTC published early findings that pricing intermediaries can use location, browsing and personal details to set individual prices. It's often called surveillance pricing. Seeing a pricing vendor here means the site can personalize, not that it charged you more."
    }
  },

  trivia: [
    { fact: "\"Is my phone listening to me?\"",
      history: "A 2018 Northeastern University study tested over 17,000 Android apps and found no evidence of secret microphone recording. It did find some apps sending screenshots and screen recordings to third parties.",
      analogy: "The creepy ad is usually closer to your friend's footprints than to a hidden mic. You shared a location, Wi-Fi network or contact list with someone who searched for it, and brokers connected the dots." },
    { fact: "The web cookie was invented for a shopping cart.",
      history: "Lou Montulli at Netscape created the HTTP cookie in 1994 so websites could remember what was in your cart between pages.",
      analogy: "It started as a coat-check ticket. Third-party cookies turned it into a ticket every store in the mall can read." },
    { fact: "Why is it called a \"cookie\"?",
      history: "The name comes from the \"magic cookie\", an older Unix programming term for a small token passed between programs.",
      analogy: "Like a fortune cookie, it's a small packet with a message inside, except this message is about you." },
    { fact: "Privacy law began with a camera.",
      history: "In 1890, Samuel Warren and Louis Brandeis wrote \"The Right to Privacy\", alarmed by Kodak's new portable cameras and gossip newspapers.",
      analogy: "Trackers are the snapshot camera of the web: cheap, everywhere and pointed at you without asking." },
    { fact: "One broker, 3,000 data points per person.",
      history: "A 2014 FTC report on nine data brokers found that one had about 3,000 data segments on nearly every US consumer.",
      analogy: "Think of a library card catalog with a drawer for every person and thousands of index cards in each drawer." },
    { fact: "A data broker breach can expose a country.",
      history: "In 2024, the National Public Data breach exposed billions of records, including Social Security numbers. The company later filed for bankruptcy.",
      analogy: "Brokers keep everyone's spare house keys on one ring. Lose the ring and every door is open." },
    { fact: "Location data can reveal a clinic visit.",
      history: "In 2022, the FTC sued location-data broker Kochava, alleging that its data could track people to places like reproductive health clinics and places of worship.",
      analogy: "A dot on a map every few minutes adds up to a diary you never wrote." },
    { fact: "Party lines were the first shared surveillance.",
      history: "Mid-1900s rural telephone party lines shared one circuit between neighbors, so anyone could pick up and listen.",
      analogy: "Real-time ad auctions are a modern party line. Your page visit gets broadcast to many bidders at once." },
    { fact: "Californians now have one delete button.",
      history: "California's Delete Act (2023) created DROP, a single request that tells all registered data brokers to delete your data. Brokers must start processing requests in August 2026.",
      analogy: "Like the Do Not Call list, but for your data profile." },
    { fact: "Cambridge Analytica: 87 million profiles.",
      history: "In 2018, it came out that a personality-quiz app had harvested data on up to 87 million Facebook users, mostly through their friends' accounts.",
      analogy: "You didn't take the quiz, but your friend handed over your contact card when they did." }
  ]
};

if (typeof module !== "undefined") module.exports = AB_DATA;
