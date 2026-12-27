import { useState } from "react";
import { api, type Prediction } from "../api";
import { useT } from "../i18n";
import { Icon } from "../icons";
import { codeOf, ErrorBox, go, Loading, percent, Photo, useLoad } from "../ui";

function Bars({ predictions }: { predictions: Prediction[] }) {
  const { lang } = useT();
  return (
    <ul className="bars">
      {predictions.map((p) => (
        <li key={p.disease_class}>
          <span>{p.crop[lang]}: {p.disease[lang]}</span><em>{percent(p.confidence)}</em>
          <div className="track"><div style={{ width: `${p.confidence * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

function Ring({ value }: { value: number }) {
  const { t } = useT();
  return (
    <div className="ring">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" /><circle className="arc" cx="40" cy="40" r="34" pathLength="100" strokeDasharray={`${value * 100} 100`} />
      </svg>
      <b>{percent(value)}</b><small>{t("confidence")}</small>
    </div>
  );
}

function Feedback({ id, saved }: { id: string; saved: boolean | null }) {
  const { t } = useT();
  const [mark, setMark] = useState(saved ?? null);
  const [error, setError] = useState("");
  const choose = (value: boolean) => {
    setError("");
    api.feedback(id, mark === value ? null : value).then((d) => setMark(d.helpful), (e) => setError(codeOf(e)));
  };
  return (
    <section className="panel feedback">
      <h2>{t("helpful_question")}</h2>
      <div>
        <button className="btn small alt" aria-pressed={mark === true} onClick={() => choose(true)}><Icon name="up" size={20} />{t("yes")}</button>
        <button className="btn small alt" aria-pressed={mark === false} onClick={() => choose(false)}><Icon name="down" size={20} />{t("no")}</button>
      </div>
      {mark !== null && <p className="muted" role="status">{t("helpful_thanks")}</p>}
      {error && <ErrorBox code={error} />}
    </section>
  );
}

export function Result({ id }: { id: string }) {
  const { t, lang } = useT();
  const [heat, setHeat] = useState(true);
  const { data: d, error, retry } = useLoad(() => api.entry(id), id);
  if (error) return <ErrorBox code={error} retry={retry} />;
  if (!d) return <Loading />;

  if (d.status === "retake" && d.retake_reason) return (
    <div className="columns">
      <section className="panel">
        <span className="badge amber"><Icon name="alert" size={28} /></span>
        <span className="chip amber">{t("retake_label")}</span>
        <h1>{t(`retake_${d.retake_reason}`)}</h1>
        {d.retake_reason === "other_crop" && <p>{t("other_crop_note")} <b>{d.named_crop?.[lang]}</b></p>}
        {d.predictions.length > 0 && <><p className="muted">{t("retake_candidates")}</p><Bars predictions={d.predictions} /></>}
      </section>
      <section className="panel">
        <h2>{t("retake_how")}</h2>
        <ol className="fixes"><li>{t("fix_1")}</li><li>{t("fix_2")}</li><li>{t("fix_3")}</li></ol>
        <button className="btn" onClick={() => go("/scan")}><Icon name="camera" />{t("retake_button")}</button>
      </section>
    </div>
  );

  const best = d.predictions[0]!;
  return (
    <div className="columns">
      <div>
        <div className="leaf">
          {d.photo_url && <Photo path={d.photo_url} alt={t("leaf_photo")} />}
          {heat && d.heatmap_url && <Photo path={d.heatmap_url} alt="" className="heat" />}
          <button className="over-photo" onClick={() => setHeat(!heat)}><Icon name="layers" size={18} />{t(heat ? "heatmap_hide" : "heatmap_show")}</button>
        </div>
        {heat && <p className="legend"><i />{t("heatmap_note")}</p>}
      </div>
      <div>
        <section className="panel">
          <div className="verdict">
            <div>
              <span className={`chip ${best.healthy ? "" : "amber"}`}>{t("ai_mark")}</span>
              <h1>{best.crop[lang]}: {best.disease[lang]}</h1>
            </div>
            <Ring value={best.confidence} />
          </div>
          {d.named_crop && <p className="muted">{t("crop_named")}: {d.named_crop[lang]}</p>}
          {best.healthy && <p>{t("healthy_note")}</p>}
          <button className="btn" onClick={() => go(`/diagnosis/${id}/advice`)}>{t(best.healthy ? "to_tips" : "to_advice")}<Icon name="arrow" /></button>
        </section>
        <section className="panel"><h2>{t(d.named_crop ? "top_crop" : "top3")}</h2><Bars predictions={d.predictions} /></section>
        <Feedback id={id} saved={d.helpful} />
      </div>
    </div>
  );
}
