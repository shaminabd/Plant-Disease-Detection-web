import { useState } from "react";
import { api } from "../api";
import { useT } from "../i18n";
import { Icon, Plant } from "../icons";
import { codeOf, ErrorBox, go, Loading, percent, Photo, useLoad, dateTime } from "../ui";

export function History() {
  const { t, lang } = useT();
  const { data, error, retry } = useLoad(api.history, "history");
  const [asking, setAsking] = useState<string>();
  const [failed, setFailed] = useState("");
  if (error) return <ErrorBox code={error} retry={retry} />;
  if (!data) return <Loading />;
  const remove = (id: string) => api.deleteEntry(id).then(retry, (e) => setFailed(codeOf(e)));
  return (
    <>
      <h1 className="display">{t("nav_history")}</h1>
      {failed && <ErrorBox code={failed} />}
      {data.length === 0 && (
        <section className="panel empty"><Plant /><p>{t("history_empty")}</p>
          <button className="btn" onClick={() => go("/scan")}><Icon name="scan" />{t("scan_title")}</button></section>
      )}
      <div className="cards">
        {data.map((d) => {
          const best = d.predictions[0]!;
          return (
            <article key={d.id}>
              <button className="open" onClick={() => go(`/diagnosis/${d.id}`)}>
                <span className="thumb">{d.photo_url && <Photo path={d.photo_url} alt="" />}</span>
                <span className="about"><small className="muted">{best.crop[lang]}</small><b>{best.disease[lang]}</b>
                  <small className="muted">{dateTime(d.created_at, lang)}</small></span>
                <span className={`chip ${best.healthy ? "" : "amber"}`}>{percent(best.confidence)}</span>
              </button>
              {asking === d.id ? (
                <div className="confirm"><span>{t("delete_question")}</span>
                  <button className="btn small red" onClick={() => remove(d.id)}>{t("delete")}</button>
                  <button className="btn small alt" onClick={() => setAsking(undefined)}>{t("cancel")}</button></div>
              ) : <button className="link quiet" onClick={() => setAsking(d.id)}><Icon name="trash" size={18} />{t("delete")}</button>}
            </article>
          );
        })}
      </div>
    </>
  );
}
