import { useEffect, useRef, useState, type DragEvent } from "react";
import { api, type User } from "../api";
import { useT } from "../i18n";
import { Icon, Plant } from "../icons";
import { codeOf, ErrorBox, go, useLoad } from "../ui";

const TEMPORARY = ["network", "server", "storage_unavailable", "model_unavailable", "database_unavailable"];
const TIPS = [["sun", "tip_light"], ["frame", "tip_frame"], ["hand", "tip_hold"]] as const;

let keptCrop = "";

function Analysing({ photo }: { photo: File }) {
  const { t } = useT();
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const made = URL.createObjectURL(photo);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [photo]);
  return (
    <div className="analysing" role="status">
      <div className="finder">{url && <img src={url} alt="" />}<i className="beam" /></div>
      <h1>{t("scanning")}</h1><p className="muted">{t("scanning_note")}</p>
    </div>
  );
}

export function Scan({ user, onUser }: { user: User; onUser: (u: User) => void }) {
  const { t, lang } = useT();
  const guide = useLoad(api.guide, "crops");
  const [crop, setCrop] = useState(keptCrop);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  async function scan(file: File | undefined) {
    if (!file) return;
    setPhoto(file);
    setError("");
    if (file.size > 10 * 1024 * 1024) return setError("too_large");
    setBusy(true);
    try {
      const d = await api.diagnose(file, crop);
      keptCrop = d.status === "retake" && d.retake_reason !== "other_crop" ? crop : "";
      go(`/diagnosis/${d.id}`);
    } catch (e) {
      setError(codeOf(e));
      setBusy(false);
    }
  }

  if (busy && photo) return <Analysing photo={photo} />;
  if (!user.consent_at) return (
    <div className="panel narrow">
      <span className="badge"><Icon name="shield" size={28} /></span>
      <h1>{t("privacy_title")}</h1>
      <p>{t("consent_needed")}</p><p className="muted">{t("privacy")}</p>
      <button className="btn" onClick={() => api.update({ consent: true }).then(onUser, (e) => setError(codeOf(e)))}>{t("consent_button")}</button>
      {error && <ErrorBox code={error} />}
    </div>
  );
  const drag = (inside: boolean) => (e: DragEvent) => { e.preventDefault(); setOver(inside); };
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); scan(e.dataTransfer.files[0]); };
  const again = TEMPORARY.includes(error);
  return (
    <>
      {error && <ErrorBox code={error} retry={again ? () => scan(photo) : undefined}>{again && <p>{t("photo_kept")}</p>}</ErrorBox>}
      <section className={`hero start${over ? " over" : ""}`} onDragOver={drag(true)} onDragLeave={drag(false)} onDrop={drop}>
        <div className="finder"><Plant /></div>
        <div className="start-text">
          <h1 className="display">{t("scan_title")}</h1>
          <p>{t("scan_note")}</p>
          {guide.data?.crops && (
            <label className="crop">{t("crop_question")}
              <select className="field" value={crop} onChange={(e) => setCrop(e.target.value)}>
                <option value="">{t("crop_unknown")}</option>
                {[...guide.data.crops].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang)).map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}
              </select>
            </label>
          )}
          <button className="btn" onClick={() => camera.current?.click()}><Icon name="camera" />{t("take_photo")}</button>
          <button className="btn alt" onClick={() => gallery.current?.click()}><Icon name="image" />{t("upload_photo")}</button>
          <p className="hint"><span className="drop">{t("drop_photo")} · </span>{t("file_hint")}</p>
        </div>
        <input ref={camera} hidden type="file" accept="image/jpeg,image/png" capture="environment" onChange={(e) => scan(e.target.files?.[0])} />
        <input ref={gallery} hidden data-testid="gallery" type="file" accept="image/jpeg,image/png" onChange={(e) => scan(e.target.files?.[0])} />
      </section>
      <div className="tips">
        {TIPS.map(([icon, key]) => (
          <div key={key}><span className="badge"><Icon name={icon} /></span><span><b>{t(key)}</b><small>{t(`${key}_note`)}</small></span></div>
        ))}
      </div>
    </>
  );
}
