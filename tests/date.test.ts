import { expect, test } from "vitest";
import { dateTime } from "../src/ui";

test("Kazakh dates use month names", () => {
  expect(dateTime("2026-12-26T12:20:00", "kk")).toBe("26 желтоқсан, 12:20");
});
