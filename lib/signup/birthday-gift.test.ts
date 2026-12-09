import { describe, expect, it } from "bun:test";
import { birthdayGiftToShow } from "./birthday-gift";

describe("birthdayGiftToShow", () => {
  it("names the gift when the business gives one and the form asks for the birthday", () => {
    expect(birthdayGiftToShow("Free dessert", true)).toBe("Free dessert");
  });

  it("shows the merchant's name without stray spaces", () => {
    expect(birthdayGiftToShow("  Un croissant offert ", true)).toBe("Un croissant offert");
  });

  it("stays hidden when the form does not ask for the birthday", () => {
    expect(birthdayGiftToShow("Free dessert", false)).toBeNull();
  });

  it.each([null, undefined, "", "   "])(
    "leaves the page unchanged when there is no active gift (%p)",
    (gift) => {
      expect(birthdayGiftToShow(gift, true)).toBeNull();
    }
  );
});
