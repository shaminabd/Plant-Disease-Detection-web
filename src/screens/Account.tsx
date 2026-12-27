import { useState } from "react";
import { api, type User } from "../api";
import { useT } from "../i18n";
import { Icon } from "../icons";
import { codeOf, ErrorBox } from "../ui";

export function Account({ user, onLogout }: { user: User; onLogout: () => void }) {
  const { t } = useT();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="narrow">
      <h1 className="display">{t("nav_account")}</h1>
      <section className="panel person"><span className="avatar" aria-hidden="true">{user.email[0]!.toUpperCase()}</span><b>{user.email}</b></section>
      <section className="panel"><h2 className="with-icon"><Icon name="shield" />{t("privacy_title")}</h2><p className="muted">{t("privacy")}</p></section>
      <button className="btn alt" onClick={onLogout}><Icon name="logout" />{t("logout")}</button>
      {error && <ErrorBox code={error} />}
      {asking ? (
        <div className="card danger"><p>{t("delete_account_question")}</p>
          <button className="btn red" onClick={() => api.deleteAccount().then(onLogout, (e) => setError(codeOf(e)))}>{t("delete")}</button>
          <button className="btn alt" onClick={() => setAsking(false)}>{t("cancel")}</button></div>
      ) : <button className="link quiet center" onClick={() => setAsking(true)}><Icon name="trash" size={18} />{t("delete_account")}</button>}
    </div>
  );
}
