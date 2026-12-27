import { useEffect, useState } from "react";
import { api, session, token, type User } from "./api";
import { LangContext, LANGS, texts, type Lang } from "./i18n";
import { Icon, Logo } from "./icons";
import { Account } from "./screens/Account";
import { Advice } from "./screens/Advice";
import { Auth } from "./screens/Auth";
import { Guide, GuidePage } from "./screens/Guide";
import { History } from "./screens/History";
import { Result } from "./screens/Result";
import { Scan } from "./screens/Scan";
import { applyTheme, savedTheme, saveTheme } from "./theme";
import { codeOf, ErrorBox, go, Loading, useRoute } from "./ui";

const LANG = "osim-lang";
const savedLang = (): Lang => {
  const l = localStorage.getItem(LANG);
  return l && l in LANGS ? (l as Lang) : "kk";
};

export function App() {
  const [lang, setLang] = useState<Lang>(savedLang);
  const [user, setUser] = useState<User | null>();
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(savedTheme);
  const [page, id, sub] = useRoute();
  const t = texts[lang];

  const show = (l: Lang) => { localStorage.setItem(LANG, l); setLang(l); };
  const enter = (u: User) => { show(u.language); setUser(u); scrollTo?.(0, 0); };
  const load = () => {
    setError("");
    if (!token.get()) return setUser(null);
    api.me().then(enter, (e) => { if (token.get()) setError(codeOf(e)); });
  };
  useEffect(() => { session.onExpired = () => setUser(null); load(); }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => applyTheme(theme), [theme]);
  const switchTheme = () => { const next = theme === "dark" ? "light" : "dark"; saveTheme(next); setTheme(next); };

  const choose = (l: Lang) => {
    show(l);
    if (user) api.update({ language: l }).then(setUser, () => {});
  };
  const logout = () => { token.clear(); setUser(null); go("/scan"); };

  let screen;
  if (error) screen = <ErrorBox code={error} retry={load} />;
  else if (user === undefined) screen = <Loading />;
  else if (user === null) screen = <Auth onLogin={enter} />;
  else if (page === "diagnosis" && id) screen = sub === "advice" ? <Advice id={id} /> : <Result id={id} key={id} />;
  else if (page === "guide") screen = id ? <GuidePage disease={id} /> : <Guide />;
  else if (page === "history") screen = <History />;
  else if (page === "account") screen = <Account user={user} onLogout={logout} />;
  else screen = <Scan user={user} onUser={setUser} />;

  const tab = page === "guide" || page === "history" || page === "account" ? page : "scan";
  return (
    <LangContext value={lang}>
      <header>
        <a className="logo" href="#/scan"><Logo />ÖSIM-AI</a>
        {user && (
          <nav>
            {(["scan", "guide", "history", "account"] as const).map((p) => (
              <a key={p} href={`#/${p}`} aria-current={tab === p ? "page" : undefined}><Icon name={p === "guide" ? "book" : p} />{t[`nav_${p}`]}</a>
            ))}
          </nav>
        )}
        <button className="theme" aria-label={t[theme === "dark" ? "theme_light" : "theme_dark"]} title={t[theme === "dark" ? "theme_light" : "theme_dark"]} onClick={switchTheme}><Icon name={theme === "dark" ? "sun" : "moon"} size={20} /></button>
        <div className="lang"><Icon name="globe" size={18} />
          <select aria-label={t.language} value={lang} onChange={(e) => choose(e.target.value as Lang)}>
            {Object.entries(LANGS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
          </select>
        </div>
      </header>
      <main key={user ? `${page}/${id}/${sub}` : "login"} className={user ? "signed" : undefined}>{screen}</main>
    </LangContext>
  );
}
