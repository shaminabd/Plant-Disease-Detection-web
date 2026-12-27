import { api } from "../api";
import { useT } from "../i18n";
import { Icon } from "../icons";
import { Steps } from "../steps";
import { ErrorBox, go, Loading, useLoad } from "../ui";

export function Advice({ id }: { id: string }) {
  const { t, lang } = useT();
  const { data: a, error, retry } = useLoad(() => api.recommend(id, lang), id + lang);
  const back = <button className="link" onClick={() => go(`/diagnosis/${id}`)}><Icon name="back" size={20} />{t("back")}</button>;
  if (error) return <>{back}<ErrorBox code={error} retry={retry} /></>;
  if (!a) return <Loading />;
  if (a.status !== "ok") return (
    <>{back}<section className="panel narrow"><span className="badge amber"><Icon name="book" size={28} /></span>
      <h1>{t("none_title")}</h1><p>{t("none_text")}</p></section></>
  );
  return (
    <div className="reading">
      {back}
      <h1 className="display">{t("advice_title")}</h1>
      <span className="chip">{t(a.mode === "rag" ? "mode_rag" : "mode_baseline")}</span>
      <Steps a={a} />
    </div>
  );
}
