import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { errorKey, texts } from "../src/i18n";

test("all three languages have the same keys and no empty texts (NFR-11)", () => {
  const keys = Object.keys(texts.en).sort();
  for (const lang of ["kk", "ru"] as const) expect(Object.keys(texts[lang]).sort()).toEqual(keys);
  for (const t of Object.values(texts)) expect(Object.values(t).every((s) => s.trim())).toBe(true);
});

test("screens have no hard-coded text (NFR-11)", () => {
  for (const file of readdirSync("src/screens")) {
    const code = readFileSync(`src/screens/${file}`, "utf8");
    expect(code.match(/<\/?\w+[^<>=]*>\s*\p{L}{3,}[^<>{}()=;]*<\//gu) ?? [], file).toEqual([]);
  }
});

test("unknown error codes get a general message", () => {
  expect(errorKey("email_taken")).toBe("err_email_taken");
  expect(errorKey("something_new")).toBe("err_server");
});
