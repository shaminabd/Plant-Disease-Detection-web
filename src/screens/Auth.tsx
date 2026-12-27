import { useState, type FormEvent } from "react";
import { api, type User } from "../api";
import { errorKey, useT } from "../i18n";
import { Icon, Plant } from "../icons";
import { codeOf } from "../ui";

export function Auth({ onLogin }: { onLogin: (user: User) => void }) {
  const { t, lang } = useT();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (creating && password.length < 8) return setError("invalid_password");
    setBusy(true);
    setError("");
    try {
      if (creating) await api.register(email, password, lang, consent);
      await api.login(email, password);
      onLogin(await api.me());
    } catch (err) {
      setError(codeOf(err));
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <section className="hero">
        <Plant />
        <h2 className="display">{t("hero_title")}</h2>
        <ul className="promises">
          {([["scan", "auth_1"], ["book", "auth_2"], ["shield", "auth_3"]] as const).map(([icon, key]) => (
            <li key={key}><Icon name={icon} /><span><b>{t(key)}</b><small>{t(`${key}_note`)}</small></span></li>
          ))}
        </ul>
      </section>
      <form className="panel" onSubmit={submit} noValidate>
      <h1>{t(creating ? "register_title" : "login_title")}</h1>
      <p className="muted">{t(creating ? "register_note" : "login_note")}</p>
      <label>{t("email")}
        <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>{t("password")}
        <input type="password" autoComplete={creating ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {creating && (
        <label className="check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> {t("consent")}
        </label>
      )}
      {error && <p className="error" role="alert">{t(errorKey(error))}</p>}
      <button className="btn" disabled={busy}>{t(creating ? "to_register" : "login_button")}</button>
      <button className="btn alt" type="button" onClick={() => { setCreating(!creating); setError(""); }}>
        {t(creating ? "to_login" : "to_register")}
      </button>
    </form>
    </div>
  );
}
