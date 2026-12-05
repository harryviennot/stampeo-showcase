/**
 * The rows of figures: "By the numbers" takes two counts from the site's catalog, then Platform's own measured
 * figure; the strip under the hero takes the catalog's three counts, then the same figure. The catalog is the
 * homepage's too, so both rows find their counts by position (the same in every language) and never edit it.
 */

import { describe, expect, test } from "bun:test";
import { numbersRow, proofRow } from "./number-figures";

const CATALOG = [
  { value: "120+", label: "active businesses" },
  { value: "20,000+", label: "stamps issued" },
  { value: "25+", label: "countries" },
];
const MEASURED = [{ value: "95%", text: "card retention rate", source: "Stampeo data: 2,786 cards from 73 businesses" }];

describe("the numbers row", () => {
  test("is the businesses and the countries of the catalog, then the measured figure, without its study line", () => {
    expect(numbersRow(CATALOG, MEASURED)).toEqual([
      { value: "120+", label: "active businesses" },
      { value: "25+", label: "countries" },
      { value: "95%", label: "card retention rate" },
    ]);
  });

  test("finds the counts by position, so a catalog in another language reads the same and the stamps count stays out", () => {
    const french = [
      { value: "+120", label: "commerces actifs" },
      { value: "+20 000", label: "tampons distribués" },
      { value: "+25", label: "pays" },
    ];

    expect(numbersRow(french, MEASURED).map((figure) => figure.label)).toEqual(["commerces actifs", "pays", "card retention rate"]);
  });

  test("fails when the catalog has lost a count, rather than printing a row with a hole", () => {
    expect(() => numbersRow(CATALOG.slice(0, 2), MEASURED)).toThrow(/countries/);
  });
});

describe("the strip's row", () => {
  test("is the businesses, the stamps and the countries of the catalog, then the measured figure, with no study line", () => {
    expect(proofRow(CATALOG, MEASURED)).toEqual([
      { value: "120+", label: "active businesses" },
      { value: "20,000+", label: "stamps issued" },
      { value: "25+", label: "countries" },
      { value: "95%", label: "card retention rate" },
    ]);
  });

  test("reads another language's catalog by position, so the labels are that language's", () => {
    const french = [
      { value: "+120", label: "commerces actifs" },
      { value: "+20 000", label: "tampons distribués" },
      { value: "+25", label: "pays" },
    ];

    expect(proofRow(french, MEASURED).map((figure) => figure.label)).toEqual(["commerces actifs", "tampons distribués", "pays", "card retention rate"]);
  });

  test("fails when the catalog has lost a count, rather than printing a strip with a hole", () => {
    expect(() => proofRow(CATALOG.slice(0, 1), MEASURED)).toThrow(/stamps/);
  });
});
