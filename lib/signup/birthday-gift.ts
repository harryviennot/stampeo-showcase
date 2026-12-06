/**
 * The birthday gift named next to the sign-up form's birthday field. The
 * backend sends the gift's name only while the gift is active (plan allows it,
 * gift configured, birthday field not off); otherwise it sends null and the
 * page stays as it was.
 */
export function birthdayGiftToShow(
  gift: string | null | undefined,
  birthdayFieldShown: boolean
): string | null {
  if (!birthdayFieldShown) return null;
  const name = gift?.trim();
  return name ? name : null;
}
