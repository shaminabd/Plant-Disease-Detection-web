import { useCallback, useEffect, useState, type ReactNode } from "react";
import { api, ApiError } from "./api";
import { errorKey, useT } from "./i18n";
import { Icon } from "./icons";

export const go = (path: string) => { location.hash = path; };

const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

export function useRoute(): string[] {
  const read = () => location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decode);
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const update = () => { setRoute(read()); scrollTo?.(0, 0); };
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);
  return route;
}

export const codeOf = (e: unknown) => (e instanceof ApiError ? e.code : "server");

export function useLoad<T>(load: () => Promise<T>, key: string) {
  const [state, setState] = useState<{ data?: T; error?: string }>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setState({});
    load().then((data) => current && setState({ data }), (e) => current && setState({ error: codeOf(e) }));
    return () => { current = false; };
  }, [key, attempt]);
  return { ...state, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}

export function ErrorBox({ code, retry, children }: { code: string; retry?: () => void; children?: ReactNode }) {
  const { t } = useT();
  return (
    <div className="card danger" role="alert">
      <p className="with-icon"><Icon name="alert" />{t(errorKey(code))}</p>
      {children}
      {retry && <button className="btn" onClick={retry}>{t("retry")}</button>}
    </div>
  );
}

export function Loading({ title, note }: { title?: string; note?: string }) {
  const { t } = useT();
  return <div className="loading" role="status"><div className="spin" /><b>{title ?? t("loading")}</b>{note && <p className="muted">{note}</p>}</div>;
}

export function Photo({ path, alt, className }: { path: string; alt: string; className?: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let made: string | undefined, current = true;
    api.image(path).then((u) => { made = u; current ? setUrl(u) : URL.revokeObjectURL(u); }, () => {});
    return () => { current = false; if (made) URL.revokeObjectURL(made); };
  }, [path]);
  return url ? <img className={className} src={url} alt={alt} /> : null;
}

export const percent = (x: number) => (x > 0.99 ? ">99%" : x < 0.01 ? "<1%" : `${Math.round(x * 100)}%`);

const KK_MONTHS = ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"];

export function dateTime(iso: string, lang: string) {
  const d = new Date(iso);
  if (lang !== "kk") return d.toLocaleDateString(lang, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  return `${d.getDate()} ${KK_MONTHS[d.getMonth()]}, ${d.toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" })}`;
}
