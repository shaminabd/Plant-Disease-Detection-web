import type { Shown } from "./api";
import { useT } from "./i18n";
import { Icon } from "./icons";

const ICONS = { cultural: "leaf", biological: "drop", chemical: "flask" } as const;

export function Steps({ a }: { a: Shown }) {
  const { t } = useT();
  return (
    <>
      <p className="note"><Icon name="alert" /><span>{a.disclaimer}</span></p>
      {(["treatment", "prevention"] as const).map((part) => {
        const items = a.items.filter((i) => i.part === part);
        return items.length > 0 && (
          <section key={part}>
            <h2>{t(part)}</h2>
            <ol className="steps">
              {items.map((i) => (
                <li key={i.text}>
                  <span className={`badge ${i.type}`}><Icon name={ICONS[i.type]} /></span>
                  <div><small className={`kind ${i.type}`}>{t(`type_${i.type}`)}</small>
                    <p>{i.text}{" "}
                      {i.references.map((n) => <a key={n} className="ref" href={a.sources.find((s) => s.number === n)?.url} target="_blank" rel="noreferrer">[{n}]</a>)}</p></div>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      {a.chemical_warning && <p className="note red"><Icon name="flask" /><span>{a.chemical_warning}</span></p>}
      <section>
        <h2>{t("sources")}</h2>
        <p className="muted">{t("sources_note")}</p>
        {a.sources.map((s) => (
          <details key={s.number}>
            <summary><span className="number">{s.number}</span>{s.title}</summary>
            <p lang="en">{s.passage}</p>
            <a href={s.url} target="_blank" rel="noreferrer">{s.publisher}</a>
          </details>
        ))}
      </section>
    </>
  );
}
