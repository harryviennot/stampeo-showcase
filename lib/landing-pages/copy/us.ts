import type { LandingCopy } from "./bundle";
import type { DeepPartial } from "./widen";

/**
 * What the US pages say in place of the international English: "punch card" where the world says "stamp card" or
 * "loyalty card". Laid over the English words when a page's locale is `en` and its market is `us`
 * (`landingCopy`); a list entry that is `undefined` keeps the word it has.
 */
export const US_WORDS = {
  platform: {
    PLATFORM: {
      meta: {
        title: "Digital punch cards for Apple & Google Wallet | Stampeo",
        description:
          "Create, share and stamp a digital punch card in Apple Wallet and Google Wallet, run from a dashboard and a free Scanner app. Free trial, cancel anytime.",
      },
      hero: {
        h1: "Customers come back. Sales go up.",
        accent: "Sales go up.",
        sub: "Digital punch cards in Apple Wallet and Google Wallet, with no app to download.",
      },
      pain: { tiles: [{ title: "Paper punch cards get lost." }], art: { loyaltyCard: { name: "Punch card" } } },
      faq: {
        items: [
          {
            question: "What is a digital punch card?",
            answer:
              "It's your punch card, kept in Apple Wallet or Google Wallet on your customers' phones. It counts stamps, points or levels, and updates on every visit.",
          },
          undefined,
          undefined,
          {
            question: "Do I need any equipment or a new POS?",
            answer:
              "No. Your team scans cards with the free Scanner app on any iPhone or Android phone, and the card updates on the customer's phone within seconds. Nothing plugs into your register.",
          },
          {
            question: "Can I move my customers over from a paper punch card?",
            answer:
              "Yes. A customer adds your card to their phone, then your team scans it and adds the stamps from their paper punch card in one go. They keep everything they've earned.",
          },
          undefined,
          undefined,
          {
            answer:
              "Yes, it's built for small shops. It costs from {starterPrice} a month, with unlimited customers and no fee per customer or per stamp, and you can try it free for {trialDays} days with no credit card required. Cancel anytime. Paper punch cards get lost and tell you nothing; here the card stays on the phone and you see who comes back.",
          },
        ],
      },
    },
  },
  previews: {
    cardDesign: {
      CARD_DESIGN_PREVIEW: {
        faq: {
          items: [
            undefined,
            undefined,
            {
              question: "Can I make a digital punch card or a points card?",
              answer:
                "Both. A stamp card works like a paper punch card, with a stamp for each visit. A points card rewards what they spend. Add levels to either, and switch later without your customers losing their card.",
            },
          ],
        },
      },
    },
    loyaltyPrograms: {
      LOYALTY_PROGRAMS_PREVIEW: {
        faq: {
          items: [
            undefined,
            undefined,
            undefined,
            undefined,
            {
              question: "Can I make a digital punch card?",
              answer:
                "Yes. A stamp card works like a paper punch card, with a stamp for each visit, but it lives in Apple Wallet or Google Wallet and can't be lost.",
            },
          ],
        },
      },
    },
  },
} satisfies DeepPartial<LandingCopy>;
