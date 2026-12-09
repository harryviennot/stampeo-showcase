"use client";

import { useTranslations } from "next-intl";
import { GiftIcon } from "./GiftIcon";

/**
 * Names the business's birthday gift under the birthday field's label: the
 * visitor's reason to fill it in. The icon takes the business's accent, like
 * the welcome gift above the form; the gift name stays the merchant's own.
 */
export function BirthdayGiftLine({ gift }: { gift: string }) {
  const t = useTranslations("acquisition.form");
  return (
    <p className="flex items-start gap-1.5 mb-2 text-[13px] leading-snug text-[var(--primary)]">
      <span className="mt-px shrink-0" style={{ color: "var(--business-accent, var(--accent))" }}>
        <GiftIcon color="currentColor" />
      </span>
      <span className="min-w-0 break-words">
        {t.rich("birthdayGift", {
          gift,
          b: (chunks) => <span className="font-semibold">{chunks}</span>,
        })}
      </span>
    </p>
  );
}
