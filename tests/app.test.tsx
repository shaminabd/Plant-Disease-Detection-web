import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App } from "../src/App";
import { token } from "../src/api";
import { texts } from "../src/i18n";

const en = texts.en;
const user = { id: "u", email: "a@example.com", language: "en", consent_at: "2027-01-01T00:00:00Z" };
const name = (s: string) => ({ kk: s, ru: s, en: s });
const prediction = (disease: string, confidence: number) =>
  ({ disease_class: disease, crop: name("Tomato"), disease: name(disease), healthy: false, confidence });
const diagnosis = {
  id: "d1", status: "ok", retake_reason: null, photo_url: "/api/v1/history/d1/photo",
  heatmap_url: "/api/v1/history/d1/heatmap", created_at: "2027-01-01T00:00:00Z",
  predictions: [prediction("Late blight", 0.91), prediction("Early blight", 0.06), prediction("Leaf mold", 0.02)],
};

const disease = (crop: string, title: string) => ({ disease_class: `${crop}___${title}`, crop_id: crop, crop: name(crop), disease: name(title) });
const guide = {
  crops: [{ id: "Tomato", name: name("Tomato") }, { id: "Potato", name: name("Potato") }],
  diseases: [disease("Tomato", "Late blight"), disease("Tomato", "Leaf mold"), disease("Potato", "Late blight")],
};

let sent: Record<string, unknown>;
let server: Record<string, unknown>;

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("osim-lang", "en");
  location.hash = "";
  sent = {};
  server = { "GET /auth/me": user, "GET /guide": guide };
  URL.createObjectURL = () => "blob:x";
  URL.revokeObjectURL = () => {};
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const call = `${init.method} ${url.replace("/api/v1", "")}`;
    sent[call] = init.body;
    const answer = server[call];
    if (answer === "offline") throw new TypeError("offline");
    if (Array.isArray(answer) && typeof answer[0] === "number")
      return new Response(JSON.stringify({ code: answer[1], message: "" }), { status: answer[0] });
    return new Response(JSON.stringify(answer ?? {}), { status: 200 });
  });
});
afterEach(cleanup);

const send = async (file: File) =>
  fireEvent.change(await screen.findByTestId("gallery"), { target: { files: [file] } });
const photo = new File(["x"], "leaf.jpg", { type: "image/jpeg" });

test("a visitor sees the login form and a clear message for a wrong password", async () => {
  server["POST /auth/login"] = [401, "wrong_credentials"];
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: en.login_button }));
  expect((await screen.findByRole("alert")).textContent).toBe(en.err_wrong_credentials);
});

test("photo to result: three options with percentages and the AI mark", async () => {
  token.set("t");
  server["POST /diagnose"] = diagnosis;
  server["GET /history/d1"] = diagnosis;
  render(<App />);
  await send(photo);
  expect(await screen.findByRole("heading", { name: "Tomato: Late blight" })).toBeTruthy();
  expect(screen.getAllByRole("listitem").map((li) => li.querySelector("em")?.textContent)).toEqual(["91%", "6%", "2%"]);
  expect(screen.getByText(en.ai_mark)).toBeTruthy();
});

test("retake: the reason is shown and no advice is offered", async () => {
  token.set("t");
  location.hash = "#/diagnosis/d2";
  server["GET /history/d2"] = { ...diagnosis, id: "d2", status: "retake", retake_reason: "blurry", predictions: [], photo_url: null, heatmap_url: null };
  render(<App />);
  expect(await screen.findByRole("heading", { name: en.retake_blurry })).toBeTruthy();
  expect(screen.queryByRole("button", { name: en.to_advice })).toBeNull();
});

test("network error keeps the photo and can be repeated", async () => {
  token.set("t");
  server["POST /diagnose"] = "offline";
  server["GET /history/d1"] = diagnosis;
  render(<App />);
  await send(photo);
  expect(await screen.findByText(en.err_network)).toBeTruthy();
  server["POST /diagnose"] = diagnosis;
  fireEvent.click(screen.getByRole("button", { name: en.retry }));
  expect(await screen.findByRole("heading", { name: "Tomato: Late blight" })).toBeTruthy();
});

test("a file over 10 MB is stopped before sending", async () => {
  token.set("t");
  render(<App />);
  const big = new File(["x"], "big.jpg");
  Object.defineProperty(big, "size", { value: 11 * 1024 * 1024 });
  await send(big);
  expect(await screen.findByText(en.err_too_large)).toBeTruthy();
});

test("advice: references link to the source, warnings are visible", async () => {
  token.set("t");
  location.hash = "#/diagnosis/d1/advice";
  server["POST /recommend"] = {
    status: "ok", mode: "baseline", disclaimer: "May be wrong", chemical_warning: "Read the label",
    items: [{ part: "treatment", type: "chemical", text: "Protect plants.", references: [1] }],
    sources: [{ number: 1, title: "Late Blight", publisher: "UC IPM", url: "https://example.org/late", passage: "..." }],
  };
  render(<App />);
  expect((await screen.findByRole("link", { name: "[1]" })).getAttribute("href")).toBe("https://example.org/late");
  expect(screen.getByText("May be wrong")).toBeTruthy();
  expect(screen.getByText("Read the label")).toBeTruthy();
});

test("no source: a clear message and no advice", async () => {
  token.set("t");
  location.hash = "#/diagnosis/d1/advice";
  server["POST /recommend"] = { status: "no_verified_advice", mode: "none", items: [], sources: [], disclaimer: "", chemical_warning: null };
  render(<App />);
  expect(await screen.findByRole("heading", { name: en.none_title })).toBeTruthy();
});

test("an expired token leads back to the login form", async () => {
  token.set("old");
  server["GET /auth/me"] = [401, "not_authenticated"];
  render(<App />);
  expect(await screen.findByRole("button", { name: en.login_button })).toBeTruthy();
  expect(token.get()).toBeNull();
});

test("no scan without consent", async () => {
  token.set("t");
  server["GET /auth/me"] = { ...user, consent_at: null };
  server["PATCH /auth/me"] = user;
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: en.consent_button }));
  expect(await screen.findByRole("button", { name: en.take_photo })).toBeTruthy();
});

test("the language can be changed", async () => {
  render(<App />);
  fireEvent.change(await screen.findByRole("combobox"), { target: { value: "ru" } });
  await waitFor(() => expect(screen.getByRole("button", { name: texts.ru.login_button })).toBeTruthy());
  expect(document.documentElement.lang).toBe("ru");
});

test("the theme is white at first, can be changed and is remembered (FR-40)", async () => {
  const { unmount } = render(<App />);
  expect(document.documentElement.dataset.theme).toBe("light");
  fireEvent.click(await screen.findByRole("button", { name: en.theme_dark }));
  expect(document.documentElement.dataset.theme).toBe("dark");
  unmount();
  render(<App />);
  expect(await screen.findByRole("button", { name: en.theme_light })).toBeTruthy();
});

test("the named crop is sent with the photo (FR-39)", async () => {
  token.set("t");
  server["POST /diagnose"] = server["GET /history/d1"] = { ...diagnosis, named_crop: name("Tomato") };
  render(<App />);
  fireEvent.change(await screen.findByLabelText(en.crop_question), { target: { value: "Tomato" } });
  await send(photo);
  expect(await screen.findByRole("heading", { name: en.top_crop })).toBeTruthy();
  expect((sent["POST /diagnose"] as FormData).get("crop")).toBe("Tomato");
});

test("a photo of another plant gives a clear message and no diagnosis (FR-39)", async () => {
  token.set("t");
  location.hash = "#/diagnosis/d1";
  server["GET /history/d1"] = { ...diagnosis, status: "retake", retake_reason: "other_crop", predictions: [], named_crop: name("Potato") };
  render(<App />);
  expect(await screen.findByRole("heading", { name: en.retake_other_crop })).toBeTruthy();
  expect(screen.getByText("Potato")).toBeTruthy();
});

test("a scan is possible when the list of crops does not load", async () => {
  token.set("t");
  server["GET /guide"] = [503, "database_unavailable"];
  server["POST /diagnose"] = server["GET /history/d1"] = diagnosis;
  render(<App />);
  await send(photo);
  expect(await screen.findByRole("heading", { name: en.top3 })).toBeTruthy();
});

test("the helpful mark is saved and removed by a second press (FR-27)", async () => {
  token.set("t");
  location.hash = "#/diagnosis/d1";
  server["GET /history/d1"] = { ...diagnosis, helpful: null };
  server["PATCH /history/d1"] = { ...diagnosis, helpful: true };
  render(<App />);
  const yes = await screen.findByRole("button", { name: en.yes });
  fireEvent.click(yes);
  await waitFor(() => expect(yes.getAttribute("aria-pressed")).toBe("true"));
  expect(sent["PATCH /history/d1"]).toBe('{"helpful":true}');
  server["PATCH /history/d1"] = { ...diagnosis, helpful: null };
  fireEvent.click(yes);
  await waitFor(() => expect(yes.getAttribute("aria-pressed")).toBe("false"));
  expect(sent["PATCH /history/d1"]).toBe('{"helpful":null}');
});

test("guide: search, crop filter and a page with sources (FR-38)", async () => {
  token.set("t");
  location.hash = "#/guide";
  server["GET /guide/Potato___Late%20blight?language=en"] = {
    ...disease("Potato", "Late blight"), signs: ["Dark spots."], disclaimer: "May be wrong", chemical_warning: null,
    items: [{ part: "prevention", type: "cultural", text: "Use healthy seed.", references: [1] }],
    sources: [{ number: 1, title: "Blight", publisher: "Cornell", url: "https://example.org/b", passage: "..." }],
  };
  render(<App />);
  const search = await screen.findByLabelText(en.guide_search);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  fireEvent.change(search, { target: { value: "BLIGHT" } });
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  fireEvent.change(screen.getByLabelText(en.crop), { target: { value: "Potato" } });
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  location.hash = "#/guide/Potato___Late%20blight";
  expect(await screen.findByText("Dark spots.")).toBeTruthy();
  expect(screen.getByRole("link", { name: "[1]" }).getAttribute("href")).toBe("https://example.org/b");
  location.hash = "#/guide";
  expect((await screen.findByLabelText<HTMLInputElement>(en.guide_search)).value).toBe("BLIGHT");
  fireEvent.change(screen.getByLabelText(en.guide_search), { target: { value: "zzz" } });
  expect(screen.getByText(en.guide_empty)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: en.guide_reset }));
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
});

test("the crop stays chosen for a new photo of the same plant, but not for the next scan", async () => {
  token.set("t");
  const retake = { ...diagnosis, status: "retake", retake_reason: "dark", predictions: [], named_crop: name("Tomato") };
  server["POST /diagnose"] = server["GET /history/d1"] = retake;
  render(<App />);
  const field = () => screen.findByLabelText<HTMLSelectElement>(en.crop_question);
  fireEvent.change(await field(), { target: { value: "Tomato" } });
  await send(photo);
  fireEvent.click(await screen.findByRole("button", { name: en.retake_button }));
  expect((await field()).value).toBe("Tomato");
  server["POST /diagnose"] = server["GET /history/d1"] = { ...diagnosis, named_crop: name("Tomato") };
  await send(photo);
  await screen.findByRole("heading", { name: en.top_crop });
  location.hash = "#/scan";
  expect((await field()).value).toBe("");
});
