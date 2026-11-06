"use client";

import { useEffect, useState } from "react";
import { Case, outcomes, sampleHelp, stages } from "../lib/demo";

type Draft = { quote: string; finding: string; question: string };
export default function Dashboard() {
  const [cases, setCases] = useState<Case[]>([]);
  const [selected, setSelected] = useState<string>();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("બધી");
  const [message, setMessage] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft>();
  const [note, setNote] = useState("");
  async function load() {
    const response = await fetch("/api/cases");
    if (response.status === 401) {
      window.location.assign("/login");
      return;
    }
    if (!response.ok) throw new Error("load");
    setCases(await response.json());
  }
  useEffect(() => {
    load().catch(() => setMessage("અરજીઓ લોડ થઈ શકી નથી. પાનું ફરી ખોલો."));
  }, []);
  const current = cases.find((item) => item.id === selected);
  const pending = cases.filter((item) => item.status === "બાકી").length;
  async function save(action: string, status?: string) {
    if (!current) return;
    if (!note.trim()) {
      setMessage("આગળ વધતાં પહેલાં નોંધ લખો.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/cases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: current.id,
          version: current.version,
          note,
          action,
          status,
        }),
      });
      if (response.status === 401) {
        window.location.assign("/login");
        return;
      }
      if (!response.ok) {
        setMessage("અરજી બદલાઈ ગઈ છે. તાજી માહિતી તપાસો અને ફરી પ્રયાસ કરો.");
        await load();
        return;
      }
      const updated = await response.json();
      setCases((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
      setDraft(undefined);
      setShowHelp(false);
      setMessage("ફેરફાર સાચવ્યો.");
    } catch {
      setMessage("ફેરફાર સાચવી શકાયો નથી. ફરી પ્રયાસ કરો.");
    } finally {
      setBusy(false);
    }
  }
  async function assist() {
    if (!current) return;
    if (note !== current.note) {
      setMessage("સહાય મેળવતાં પહેલાં નોંધ સાચવો.");
      return;
    }
    setBusy(true);
    setDraft(undefined);
    try {
      const response = await fetch("/api/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: current.id, version: current.version }),
      });
      if (!response.ok) {
        setMessage("હાલ AI સહાય ઉપલબ્ધ નથી. તમે જાતે નોંધ લખી શકો છો.");
        return;
      }
      setDraft(await response.json());
      setMessage("");
    } catch {
      setMessage("જોડાણ તપાસો અને ફરી પ્રયાસ કરો.");
    } finally {
      setBusy(false);
    }
  }
  function openCase(id?: string) {
    if (busy) return;
    if (
      current &&
      note !== current.note &&
      !confirm("સાચવ્યા વગર આગળ વધવું છે?")
    )
      return;
    setSelected(id);
    setNote(cases.find((item) => item.id === id)?.note || "");
    setShowHelp(false);
    setDraft(undefined);
    setMessage("");
  }
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          આવક<span>અરજી વ્યવસ્થાપન</span>
        </div>
        <button className="nav" onClick={() => openCase()}>
          ▤ &nbsp; અરજીઓ
        </button>
        <div className="office">
          અમદાવાદ જિલ્લો
          <br />
          નમૂના કાર્યસ્થળ
        </div>
      </aside>
      <main>
        <header>
          <span>આવક પ્રમાણપત્ર સેવા</span>
          <button
            className="secondary"
            onClick={async () => {
              await fetch("/api/login", { method: "DELETE" });
              window.location.assign("/login");
            }}
          >
            બહાર નીકળો
          </button>
        </header>
        <p className="notice">
          કાલ્પનિક અરજીઓ · ફેરફાર સુરક્ષિત રીતે સાચવાય છે.
        </p>
        <p role="status">{message}</p>
        {current ? (
          <>
            <button className="back" onClick={() => openCase()}>
              ← બધી અરજીઓ
            </button>
            <div className="title-row">
              <div>
                <p className="eyebrow">
                  {current.id} · {current.village}
                </p>
                <h1>{current.name}</h1>
              </div>
              <span className="badge">{current.status}</span>
            </div>
            <ol className="steps">
              {stages.map((stage, index) => (
                <li
                  key={stage}
                  aria-current={current.stage === index ? "step" : undefined}
                  className={current.stage === index ? "active" : ""}
                >
                  <span>{index + 1}</span>
                  {stage}
                </li>
              ))}
            </ol>
            <div className="grid">
              <section>
                <h2>અરજી અને પુરાવા</h2>
                <p className="muted">પરિવારની જાહેર કરેલી વાર્ષિક આવક</p>
                <div className="amount">
                  ₹{current.income.toLocaleString("en-IN")}
                </div>
                {current.documents.map((document) => (
                  <article className="document" key={document.name}>
                    <h3>{document.name}</h3>
                    <p>{document.text}</p>
                  </article>
                ))}
              </section>
              <section>
                <h2>{stages[current.stage]}</h2>
                <div className="help">
                  <strong>માર્ગદર્શન · અગાઉથી લખેલો નમૂનો</strong>
                  <p>આ તબક્કે શું તપાસવું તે જુઓ.</p>
                  <button
                    className="secondary"
                    onClick={() => setShowHelp(!showHelp)}
                  >
                    {showHelp ? "માર્ગદર્શન છુપાવો" : "માર્ગદર્શન જુઓ"}
                  </button>
                  {showHelp && <p>{sampleHelp(current)}</p>}
                </div>
                <div className="ai">
                  <button disabled={busy} onClick={assist}>
                    {busy ? "પ્રક્રિયા ચાલુ છે…" : "AI સહાય મેળવો"}
                  </button>
                  {draft && (
                    <div aria-live="polite">
                      <h3>પુરાવામાંથી</h3>
                      <blockquote>{draft.quote}</blockquote>
                      <h3>AI દ્વારા તૈયાર નોંધ · તપાસ જરૂરી</h3>
                      <p>{draft.finding}</p>
                      <p>{draft.question}</p>
                    </div>
                  )}
                </div>
                <label htmlFor="note">
                  {current.stage === 2 ? "નિર્ણયનું કારણ" : "ચકાસણી નોંધ"}
                </label>
                <textarea
                  id="note"
                  value={note}
                  disabled={busy || current.status !== "બાકી"}
                  placeholder="તમારી નોંધ અહીં લખો…"
                  maxLength={8000}
                  onChange={(event) => {
                    setNote(event.target.value);
                    setDraft(undefined);
                  }}
                />
                {current.status === "બાકી" && (
                  <fieldset disabled={busy} className="actions">
                    {current.stage < 2 ? (
                      <button onClick={() => save("advance")}>આગળ વધો →</button>
                    ) : (
                      <button onClick={() => save("decide", "મંજૂર")}>
                        મંજૂર કરો
                      </button>
                    )}
                    {current.stage === 2 && (
                      <button
                        className="secondary"
                        onClick={() => save("decide", "નામંજૂર")}
                      >
                        નામંજૂર કરો
                      </button>
                    )}
                    <button
                      className="secondary"
                      onClick={() => save("decide", "પરત મોકલેલ")}
                    >
                      પરત મોકલો
                    </button>
                    <button className="secondary" onClick={() => save("save")}>
                      નોંધ સાચવો
                    </button>
                  </fieldset>
                )}
              </section>
            </div>
            <section className="history">
              <h2>અરજીનો ઇતિહાસ</h2>
              {current.history.map((event, index) => (
                <div className="event" key={index}>
                  <span>{event.text}</span>
                  <time>
                    {event.time.includes("T")
                      ? new Date(event.time).toLocaleString("gu-IN")
                      : event.time}
                  </time>
                </div>
              ))}
            </section>
          </>
        ) : (
          <>
            <div className="title-row">
              <div>
                <p className="eyebrow">તમારું કાર્યસ્થળ</p>
                <h1>અરજીઓની સમીક્ષા</h1>
              </div>
              <span className="muted">આવકનો દાખલો</span>
            </div>
            <div className="stats">
              <section>
                <span>બાકી અરજીઓ</span>
                <strong>{pending}</strong>
              </section>
              <section>
                <span>પૂર્ણ કરેલી અરજીઓ</span>
                <strong>{cases.length - pending}</strong>
              </section>
              <section>
                <span>કુલ અરજીઓ</span>
                <strong>{cases.length}</strong>
              </section>
            </div>
            <section className="queue">
              <div className="toolbar">
                <h2>અરજી યાદી</h2>
                <input
                  aria-label="અરજી શોધો"
                  placeholder="નામ, ગામ અથવા અરજી ક્રમાંક…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                <select
                  aria-label="સ્થિતિ"
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  {["બધી", "બાકી", ...outcomes].map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>અરજદાર</th>
                      <th>ગામ</th>
                      <th>ધ્યાન આપવું</th>
                      <th>સ્થિતિ</th>
                      <th>અરજી</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cases
                      .filter(
                        (item) =>
                          (filter === "બધી" || item.status === filter) &&
                          (item.name + item.village + item.id)
                            .toLowerCase()
                            .includes(query.trim().toLowerCase()),
                      )
                      .map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.name}</strong>
                            <small>
                              {item.id} · {item.age} દિવસ પહેલાં
                            </small>
                          </td>
                          <td>{item.village}</td>
                          <td>
                            {item.status === "બાકી"
                              ? item.attention
                              : "નિર્ણય નોંધાયો"}
                          </td>
                          <td>
                            <span className="badge">{item.status}</span>
                          </td>
                          <td>
                            <button
                              className="secondary"
                              aria-label={item.name + "ની અરજી ખોલો"}
                              onClick={() => openCase(item.id)}
                            >
                              ખોલો →
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              {!cases.some(
                (item) =>
                  (filter === "બધી" || item.status === filter) &&
                  (item.name + item.village + item.id)
                    .toLowerCase()
                    .includes(query.trim().toLowerCase()),
              ) && <p className="empty">કોઈ અરજી મળી નથી.</p>}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
