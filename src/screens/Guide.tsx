import { useState } from "react";
import { api } from "../api";
import { useT } from "../i18n";
import { Icon } from "../icons";
import { Steps } from "../steps";
import { ErrorBox, go, Loading, useLoad } from "../ui";

const last = { text: "", crop: "" };

export function Guide() {
  const { t, lang } = useT();
  const { data, error, retry } = useLoad(api.guide, "guide");
  const [text, setText] = useState(last.text);
  const [crop, setCrop] = useState(last.crop);
  Object.assign(last, { text, crop });
  if (error) return <ErrorBox code={error} retry={retry} />;
  if (!data) return <Loading />;

  const crops = [...new Map(data.diseases.map((d) => [d.crop_id, d.crop[lang]]))].sort((a, b) => a[1].localeCompare(b[1], lang));
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const found = data.diseases.filter((d) => {
    const names = [...Object.values(d.crop), ...Object.values(d.disease)].join(" ").toLowerCase();
    return (!crop || d.crop_id === crop) && words.every((w) => names.includes(w));
  }).sort((a, b) => a.crop[lang].localeCompare(b.crop[lang], lang) || a.disease[lang].localeCompare(b.disease[lang], lang));
  return (
    <>
      <h1 className="display">{t("guide_title")}</h1>
      <p className="muted">{t("guide_note")}</p>
      <div className="filters">
        <input type="search" aria-label={t("guide_search")} placeholder={t("guide_search")} value={text} onChange={(e) => setText(e.target.value)} />
        <select className="field" aria-label={t("crop")} value={crop} onChange={(e) => setCrop(e.target.value)}>
          <option value="">{t("all_crops")}</option>
          {crops.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
      <p className="muted" role="status">{t("guide_found")}: {found.length}</p>
      {found.length === 0 && (
        <section className="panel"><p>{t("guide_empty")}</p>
          <button className="btn small alt" onClick={() => { setText(""); setCrop(""); }}>{t("guide_reset")}</button></section>
      )}
      <ul className="cards guide">
        {found.map((d) => (
          <li key={d.disease_class}>
            <a href={`#/guide/${encodeURIComponent(d.disease_class)}`}><span className="badge"><Icon name="leaf" /></span>
              <span className="about"><small className="muted">{d.crop[lang]}</small><b>{d.disease[lang]}</b></span><Icon name="arrow" size={18} /></a>
          </li>
        ))}
      </ul>
    </>
  );
}

export function GuidePage({ disease }: { disease: string }) {
  const { t, lang } = useT();
  const { data: d, error, retry } = useLoad(() => api.guidePage(disease, lang), disease + lang);
  const back = <button className="link" onClick={() => go("/guide")}><Icon name="back" size={20} />{t("guide_title")}</button>;
  if (error) return <>{back}<ErrorBox code={error} retry={retry} /></>;
  if (!d) return <Loading />;
  return (
    <div className="reading">
      {back}
      <p className="muted">{d.crop[lang]}</p>
      <h1 className="display">{d.disease[lang]}</h1>
      {d.signs.length > 0 && (
        <section className="panel">
          <h2>{t("signs")}</h2>
          {lang !== "en" && <p className="muted">{t("signs_note")}</p>}
          {d.signs.map((s) => <p key={s} lang="en">{s}</p>)}
        </section>
      )}
      <Steps a={d} />
    </div>
  );
}
