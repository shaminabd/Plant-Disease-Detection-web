import type { Lang } from "./i18n";

export type Name = Record<Lang, string>;
export interface User { id: string; email: string; language: Lang; consent_at: string | null }
export interface Prediction { disease_class: string; crop: Name; disease: Name; healthy: boolean; confidence: number }
export interface Diagnosis {
  id: string;
  status: "ok" | "retake";
  retake_reason: "dark" | "blurry" | "not_a_leaf" | "low_confidence" | "other_crop" | null;
  predictions: Prediction[];
  photo_url: string | null;
  heatmap_url: string | null;
  created_at: string;
  named_crop: Name | null;
  helpful: boolean | null;
}
export interface Shown {
  items: { part: "treatment" | "prevention"; type: "cultural" | "biological" | "chemical"; text: string; references: number[] }[];
  sources: { number: number; title: string; publisher: string; url: string; passage: string }[];
  disclaimer: string;
  chemical_warning: string | null;
}
export interface Advice extends Shown {
  status: "ok" | "no_verified_advice";
  mode: "rag" | "baseline" | "none";
}
export interface GuideDisease { disease_class: string; crop_id: string; crop: Name; disease: Name }
export interface Guide { crops: { id: string; name: Name }[]; diseases: GuideDisease[] }
export interface GuideEntry extends GuideDisease, Shown { signs: string[] }

export class ApiError extends Error {
  constructor(readonly code: string, readonly status = 0) { super(code); }
}

const TOKEN = "osim-token";
export const token = {
  get: () => localStorage.getItem(TOKEN),
  set: (value: string) => localStorage.setItem(TOKEN, value),
  clear: () => localStorage.removeItem(TOKEN),
};
export const session = { onExpired: () => {} };

const BASE = import.meta.env.VITE_API_URL ?? "";

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {};
  const saved = token.get();
  if (saved) headers.Authorization = `Bearer ${saved}`;
  if (body && !(body instanceof FormData)) headers["Content-Type"] = "application/json";
  let r: Response;
  try {
    r = await fetch(BASE + path, { method, headers, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("network");
  }
  if (r.ok) return r;
  const code = await r.json().then((e) => String(e.code), () => "server");
  if (r.status === 401 && saved) { token.clear(); session.onExpired(); }
  throw new ApiError(code, r.status);
}

const json = async <T>(method: string, path: string, body?: unknown): Promise<T> => (await send(method, path, body)).json();
const V1 = "/api/v1";

export const api = {
  register: (email: string, password: string, language: Lang, consent: boolean) =>
    json<User>("POST", `${V1}/auth/register`, { email, password, language, consent }),
  login: async (email: string, password: string) =>
    token.set((await json<{ access_token: string }>("POST", `${V1}/auth/login`, { email, password })).access_token),
  me: () => json<User>("GET", `${V1}/auth/me`),
  update: (change: { language?: Lang; consent?: true }) => json<User>("PATCH", `${V1}/auth/me`, change),
  deleteAccount: () => send("DELETE", `${V1}/auth/me`),
  diagnose: (photo: File, crop = "") => {
    const form = new FormData();
    form.append("photo", photo);
    if (crop) form.append("crop", crop);
    return json<Diagnosis>("POST", `${V1}/diagnose`, form);
  },
  recommend: (diagnosis_id: string, language: Lang) => json<Advice>("POST", `${V1}/recommend`, { diagnosis_id, language }),
  history: () => json<Diagnosis[]>("GET", `${V1}/history`),
  entry: (id: string) => json<Diagnosis>("GET", `${V1}/history/${id}`),
  feedback: (id: string, helpful: boolean | null) => json<Diagnosis>("PATCH", `${V1}/history/${id}`, { helpful }),
  guide: () => json<Guide>("GET", `${V1}/guide`),
  guidePage: (disease: string, language: Lang) => json<GuideEntry>("GET", `${V1}/guide/${encodeURIComponent(disease)}?language=${language}`),
  deleteEntry: (id: string) => send("DELETE", `${V1}/history/${id}`),
  image: async (path: string) => URL.createObjectURL(await (await send("GET", path)).blob()),
};
