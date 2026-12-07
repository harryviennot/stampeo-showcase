import type { EyebrowSection, Fact, FaqItem, FinalCtaCopy, PageMeta, PainTile, Tile } from "./types";

/** The platform page: a tour of the product. Every section header is an eyebrow, a centred h2 and a lead. */
export const PLATFORM = {
  meta: {
    title: "Digital loyalty cards for Apple & Google Wallet | Stampeo",
    description:
      "Create, share and stamp a digital loyalty card in Apple Wallet and Google Wallet, run from a dashboard and a free Scanner app. Free trial, cancel anytime.",
  } satisfies PageMeta,
  hero: {
    h1: "Customers come back. Revenue goes up.",
    accent: "Revenue goes up.",
    sub: "Loyalty cards in Apple Wallet and Google Wallet, with no app to download.",
  },
  /** What the hero's cards are, for a screen reader. */
  heroCards: {
    stackAlt:
      "Loyalty cards stacked like a phone's wallet: a café's stamp card in front, and the tops of a salon's points card, a pet groomer's level card and a bakery's stamp card behind it.",
  },
  /** The strip of figures under the hero: its name for a screen reader. */
  proof: {
    label: "Stampeo today",
  },
  /** The problem: four tiles, each a reason customers don't come back, with the words its drawing carries. */
  pain: {
    eyebrow: "The problem",
    title: "Why customers don't come back.",
    lead: "A happy customer doesn't always come back. Here's what gets in the way.",
    tiles: [
      {
        title: "Paper cards get lost.",
        body: "Left at home, in another coat or at the bottom of a bag: the customer pays without a stamp and the card never gets finished.",
        fix: "With Stampeo, the card lives in their phone, always on them.",
      },
      {
        title: "You can't tell who comes back.",
        body: "Without a customer list, you can't see who your regulars are, or who has stopped coming.",
        fix: "With Stampeo, every visit is recorded: you see your regulars and their last visit.",
      },
      {
        title: "You have no way to reach them.",
        body: "A new product, an offer, a day you're closed: you can only hope they see your post.",
        fix: "With Stampeo, your message lands on their lock screen.",
      },
      {
        title: "Nobody wants another app.",
        body: "One app per shop, an account, a password: many customers stop right there.",
        fix: "With Stampeo, no app and no account: the card goes straight into their Wallet.",
      },
    ],
    art: {
      loyaltyCard: {
        name: "Loyalty card",
        tagline: "Your 10th coffee is on us",
        free: "Free",
        bakery: "Bakery",
        barber: "Barber",
      },
      receipt: { heading: "Receipt", item: "2 coffees", total: "Total", customer: "Customer: ???" },
      who: {
        terminal: { status: "Payment approved", card: "Card" },
        list: { title: "Your customers", name: "Name", visits: "Visits", last: "Last visit" },
        notebook: { title: "My regulars", lines: ["The man with the dog", "Cappuccino, no sugar", "Tuesday lady\u2026 still coming?"] },
        faces: { label: "Your regulars" },
      },
      lockScreen: { empty: "No notifications" },
      store: { name: "My Bakery", subtitle: "The app", get: "Get" },
    },
  } satisfies EyebrowSection & { tiles: PainTile[]; art: object },
  marquee: {
    label: "Built for",
    types: [
      "Coffee shops",
      "Bakeries",
      "Barbershops",
      "Nail salons",
      "Restaurants",
      "Bookstores",
      "Food trucks",
      "Spas",
      "Lash studios",
      "Juice bars",
      "Car washes",
      "Pet groomers",
    ],
  },
  deliver: {
    eyebrow: "In their wallet",
    title: "Straight to Apple Wallet and Google Wallet.",
    lead: "No app to download. Their card sits right next to their payment cards.",
    analyticsLabel: "Analytics",
    notificationsLabel: "Lock-screen notifications",
    updatesLabel: "Real-time updates",
    updatesFrom: "5/8",
    updatesTo: "6/8",
  } satisfies EyebrowSection & Record<string, string>,
  /**
   * The dashboard's own words on the analytics card (web's `analytics` catalog). `alt` fills `{visits}`,
   * `{visitsChange}`, `{returnRate}` (the label above), `{returnRatePercent}` and `{returnRateChange}`.
   */
  analyticsCard: {
    visits: "Visits",
    returnRate: "30-day return rate",
    overTime: "Visits over time",
    returning: "Returning",
    first: "First visit",
    points: "pts",
    alt: "Analytics: {visits} visits, up {visitsChange}%; a {returnRate} of {returnRatePercent}%, up {returnRateChange} points; and the visits over time, week by week.",
  },
  numbers: {
    eyebrow: "By the numbers",
    title: "Where Stampeo stands today.",
    /** Measured figures, after the businesses and countries counts of the site's `variant.metrics`; `source` is the study each comes from, kept as the record and not printed. */
    figures: [
      {
        value: "95%",
        text: "card retention rate",
        source: "Stampeo data: 2,786 cards from 73 businesses, added June to August 2026",
      },
    ],
  },
  how: {
    eyebrow: "How it works",
    title: "Create it, share it, stamp it.",
    lead: "Build your card, put it on your counter, and stamp it from any phone.",
    cells: [
      { title: "Create", body: "Design a card that looks like your shop: your logo, your colors, your reward." },
      { title: "Share", body: "Customers scan your counter QR code or tap your link. No app, no account." },
      { title: "Stamp", body: "Scan their card from any phone. It updates in seconds and lands on their lock screen." },
    ] satisfies Tile[],
    link: "Try the stamp step yourself",
  },
  demo: {
    eyebrow: "Live demo",
  },
  programTypes: {
    eyebrow: "Program types",
    title: "Stamps, points or levels.",
    lead: "Reward visits, reward spending, or let your regulars climb.",
    closer: "How to choose between stamps and points",
  } satisfies EyebrowSection & { closer: string },
  platform: {
    eyebrow: "The Stampeo platform",
    title: "Run it from your computer or your phone.",
    lead: "A dashboard for you, and a free Scanner app for your team.",
    tabs: { dashboard: "Dashboard", scanner: "Scanner app" },
    dashboard: {
      title: "Everything in one place",
      facts: [
        { text: "Design your card and see it live" },
        { text: "Every customer, their progress and their rewards" },
        { text: "Broadcasts to every card" },
        { text: "Your numbers, updated with every scan" },
      ] satisfies Fact[],
      link: "See the analytics",
    },
    scanner: {
      title: "Free for your whole team",
      facts: [
        { text: "iPhone, Android or any phone's browser" },
        { text: "Staff join with a code and see only the scanner" },
      ] satisfies Fact[],
      link: "See the scanner",
    },
  },
  share: {
    eyebrow: "Share it everywhere",
    title: "Put your card where customers already are.",
    lead: "One QR code and one link: on your counter, and everywhere online.",
    channels: [
      { title: "Counter flyer", body: "Printable, with your QR code" },
      { title: "Scanner app", body: "Shows your QR code at the register" },
      { title: "Instagram", body: "Your link in your bio or stories" },
      { title: "Facebook", body: "Your link on your page" },
      { title: "Your website", body: "A button or a QR code" },
      { title: "Google Business Profile", body: "Your link where people find you" },
    ] satisfies Tile[],
  } satisfies EyebrowSection & { channels: Tile[] },
  /** The last doubts before the closing band. */
  faq: {
    title: "Frequently asked questions",
    /** The words of the price answer that link to the pricing page. */
    pricingLink: "the pricing page",
    items: [
      {
        question: "What is a digital loyalty card?",
        answer:
          "It's your loyalty card, kept in Apple Wallet or Google Wallet on your customers' phones. It counts stamps, points or levels, and updates on every visit.",
      },
      {
        question: "Do my customers need to download an app?",
        answer:
          "No. They scan your QR code or open your link, fill in a short form (name and email by default, and you choose what to ask), and the card goes straight onto their phone. No app, no account, no password.",
      },
      {
        question: "Does it work on iPhone and Android?",
        answer:
          "Yes. On iPhone the card goes into Apple Wallet, and on Android into Google Wallet. You run one program, whatever phone your customers have.",
      },
      {
        question: "Do I need any equipment or a new till?",
        answer:
          "No. Your team scans cards with the free Scanner app on any iPhone or Android phone, and the card updates on the customer's phone within seconds. Nothing plugs into your till.",
      },
      {
        question: "Can I move my customers over from a paper card?",
        answer:
          "Yes. A customer adds your card to their phone, then your team scans it and adds the stamps from their paper card in one go. They keep everything they've earned.",
      },
      {
        question: "Can customers add stamps to their own card?",
        answer:
          "No. Only your team can add stamps or points, by scanning the customer's card with the free Scanner app. The card in a customer's wallet only shows what they've earned, so nobody can stamp their own card, even on a busy day when you can't watch the counter.",
      },
      {
        question: "How do I tell my customers about a promotion without their phone number?",
        answer:
          "Send a broadcast from your dashboard. It's a short message that appears on the lock screen of every customer who has your card in their wallet. You don't need their phone number: no SMS, and no app for them to install.",
      },
      {
        question: "Is it worth it for a small bakery or café?",
        answer:
          "Yes, it's built for small shops. It costs from {starterPrice} a month, with unlimited customers and no fee per customer or per stamp, and you can try it free for {trialDays} days with no credit card required. Cancel anytime. Paper cards get lost and tell you nothing; here the card stays on the phone and you see who comes back.",
      },
      {
        question: "How much does Stampeo cost?",
        answer:
          "From {starterPrice} a month with no commitment, or {starterYearlyMonthly} a month when you pay yearly. Unlimited customers, no fee per customer. See the pricing page for the details.",
      },
      {
        question: "What happens after the free trial?",
        answer:
          "You get {trialDays} days free, with no card required and no commitment. At the end, choose a plan to keep going; if you don't, your account is paused, nothing is charged and your data is kept.",
      },
    ] satisfies FaqItem[],
  },
  band: {
    title: "Launch your loyalty card today.",
    accent: "today.",
    sub: "Design it, test it on your own phone, then choose a plan.",
  } satisfies FinalCtaCopy & { sub: string },
  blog: {
    eyebrow: "Blog",
    title: "Guides for shop owners.",
    lead: "Practical reads on running a loyalty card that brings people back.",
    viewAll: "View all",
  } satisfies EyebrowSection & { viewAll: string },
} as const;
