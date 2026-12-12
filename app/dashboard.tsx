"use client";

import { useEffect, useState } from "react";
import { Case, sampleHelp, stages } from "../lib/demo";

type Draft = { quote: string; finding: string; question: string; source?: string };
const stageEn = ["Application review", "Verification", "Decision"];
const statusEn: Record<string, string> = { pending: "Pending", approved: "Approved", rejected: "Rejected", returned: "Returned" };
const statusGu: Record<string, string> = { pending: "બાકી", approved: "મંજૂર", rejected: "નામંજૂર", returned: "પરત મોકલેલ" };
const ui = {
  gu: { apps: "અરજીઓ", office: "અમદાવાદ જિલ્લો", sample: "નમૂના કાર્યસ્થળ", service: "આવક પ્રમાણપત્ર સેવા", logout: "બહાર નીકળો",
    notice: "કાલ્પનિક અરજીઓ · ફેરફારો સુરક્ષિત રીતે સાચવાય છે. ભાષા બદલતાં કેસની માહિતી પણ તે જ ભાષામાં મળે છે.", back: "← બધી અરજીઓ", evidence: "અરજી અને પુરાવા",
    declared: "પરિવારની જાહેર કરેલી વાર્ષિક આવક", guidance: "માર્ગદર્શન · અગાઉથી લખેલો નમૂનો", guidanceQ: "આ તબક્કે શું તપાસવું તે જુઓ.",
    hide: "માર્ગદર્શન છુપાવો", show: "માર્ગદર્શન જુઓ", ai: "AI સહાય મેળવો", busy: "પ્રક્રિયા ચાલુ છે…",
    fromEvidence: "પુરાવામાંથી", aiNote: "AI દ્વારા તૈયાર નોંધ · તપાસ જરૂરી", fallbackNote: "AI ઉપલબ્ધ નથી — નિયમ-આધારિત ડ્રાફ્ટ · તપાસ જરૂરી",
    decisionReason: "નિર્ણયનું કારણ", verifyNote: "ચકાસણી નોંધ", notePh: "તમારી નોંધ અહીં લખો…",
    advance: "આગળ વધો →", approve: "મંજૂર કરો", reject: "નામંજૂર કરો", ret: "પરત મોકલો", save: "નોંધ સાચવો",
    history: "અરજીનો ઇતિહાસ", workspace: "તમારું કાર્યસ્થળ", review: "અરજીઓની સમીક્ષા", cert: "આવકનો દાખલો",
    pending: "બાકી અરજીઓ", completed: "પૂર્ણ કરેલી અરજીઓ", total: "કુલ અરજીઓ", list: "અરજી યાદી",
    search: "અરજી શોધો", searchPh: "નામ, ગામ અથવા અરજી ક્રમાંક…", status: "સ્થિતિ", all: "બધી",
    applicant: "અરજદાર", village: "ગામ", attention: "ધ્યાન આપવું", application: "અરજી", open: "ખોલો →",
    daysAgo: "દિવસ પહેલાં", urgent: "તાત્કાલિક", stage: "તબક્કો", aiTag: "AI સહાય · દરેક તબક્કે", sideTitle: "અધિકારી જ નિર્ણય લે છે", sideBody: "AI પુરાવામાંથી ડ્રાફ્ટ તૈયાર કરે છે; મંજૂરી, નામંજૂરી કે પરત મોકલવાનો અંતિમ નિર્ણય હંમેશા તમારો.", decided: "નિર્ણય નોંધાયો", none: "કોઈ અરજી મળી નથી.", brand: "આવક", brandSub: "અરજી વ્યવસ્થાપન" },
  en: { apps: "Applications", office: "Ahmedabad district", sample: "Sample workspace", service: "Income Certificate Service", logout: "Log out",
    notice: "Fictional applications · changes are saved securely. Switching language localizes the case data too.", back: "← All applications", evidence: "Application and evidence",
    declared: "Declared annual household income", guidance: "Guidance · pre-written sample", guidanceQ: "See what to check at this stage.",
    hide: "Hide guidance", show: "Show guidance", ai: "Get AI assistance", busy: "Working…",
    fromEvidence: "From the evidence", aiNote: "AI-prepared note · review required", fallbackNote: "AI unavailable — rule-based draft · review required",
    decisionReason: "Reason for decision", verifyNote: "Verification note", notePh: "Write your note here…",
    advance: "Continue →", approve: "Approve", reject: "Reject", ret: "Return", save: "Save note",
    history: "Application history", workspace: "Your workspace", review: "Review applications", cert: "Income certificate",
    pending: "Pending applications", completed: "Completed applications", total: "Total applications", list: "Application list",
    search: "Search applications", searchPh: "Name, village or application ID…", status: "Status", all: "All",
    applicant: "Applicant", village: "Village", attention: "Needs attention", application: "Application", open: "Open →",
    daysAgo: "days ago", urgent: "URGENT", stage: "Stage", aiTag: "AI assistance · every stage", sideTitle: "The officer always decides", sideBody: "AI drafts from the evidence; approve, reject or return is always your call.", decided: "Decision recorded", none: "No applications found.", brand: "Aavak", brandSub: "Application management" },
} as const;
export default function Dashboard() {
  const [cases, setCases] = useState<Case[]>([]);
  const [selected, setSelected] = useState<string>();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft>();
  const [note, setNote] = useState("");
  const [lang, setLangState] = useState<"gu" | "en">("gu");
  const L = ui[lang];
  const stageLabel = (i: number) => (lang === "gu" ? stages[i] : stageEn[i]);
  const statusLabel = (st: string) => st;
  function setLang(l: "gu" | "en") {
    setLangState(l); localStorage.setItem("aavak-lang", l); document.documentElement.lang = l;
    setDraft(undefined);
    load(l).catch(() => setMessage(l === "en" ? "Could not load applications. Reload the page." : "અરજીઓ લોડ થઈ શકી નથી. પાનું ફરી ખોલો."));
  }
  async function load(l: "gu" | "en" = lang) {
    const response = await fetch("/api/cases?lang=" + l);
    if (response.status === 401) {
      window.location.assign("/login");
      return;
    }
    if (!response.ok) throw new Error("load");
    setCases(await response.json());
  }
  useEffect(() => {
    const saved = localStorage.getItem("aavak-lang");
    const initial = saved === "en" || saved === "gu" ? saved : "gu";
    setLangState(initial);
    load(initial).catch(() => setMessage("અરજીઓ લોડ થઈ શકી નથી. પાનું ફરી ખોલો."));
  }, []);
  const current = cases.find((item) => item.id === selected);
  const pending = cases.filter((item) => item.statusCode === "pending").length;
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
          lang,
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
        body: JSON.stringify({ id: current.id, version: current.version, lang }),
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
          {L.brand}<span>{L.brandSub}</span>
        </div>
        <button className="nav" onClick={() => openCase()}>
          ▤ &nbsp; {L.apps}
        </button>
        <div className="side-note"><strong>{L.sideTitle}</strong>{L.sideBody}</div>
        <div className="office">
          {L.office}
          <br />
          {L.sample}
        </div>
      </aside>
      <main>
        <header>
          <span className="service-pill">{L.service}</span>
          <span className="header-actions"><span className="lang-toggle" role="group" aria-label="Language / ભાષા">
            <button className="secondary" aria-pressed={lang === "gu"} onClick={() => setLang("gu")}>ગુજરાતી</button>{" "}
            <button className="secondary" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
          </span>
          <button
            className="secondary"
            onClick={async () => {
              await fetch("/api/login", { method: "DELETE" });
              window.location.assign("/login");
            }}
          >
            {L.logout}
          </button>
          </span>
        </header>
        <p className="notice">
          {L.notice}
        </p>
        <p role="status">{message}</p>
        {current ? (
          <>
            <button className="back" onClick={() => openCase()}>
              {L.back}
            </button>
            <div className="title-row">
              <div>
                <p className="eyebrow">
                  {current.id} · {current.village}
                </p>
                <h1>{current.name}</h1>
              </div>
              <span className="badge" data-status={current.statusCode}>{statusLabel(current.status)}</span>
            </div>
            <ol className="steps">
              {stages.map((stage, index) => (
                <li
                  key={stage}
                  aria-current={current.stage === index ? "step" : undefined}
                  className={current.stage === index ? "active" : index < current.stage ? "done" : ""}
                >
                  <span>{index < current.stage ? "✓" : index + 1}</span>
                  {stageLabel(index)}
                </li>
              ))}
            </ol>
            <div className="grid">
              <section>
                <h2>{L.evidence}</h2>
                <p className="muted">{L.declared}</p>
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
                <h2>{stageLabel(current.stage)}</h2>
                <div className="help">
                  <strong>{L.guidance}</strong>
                  <p>{L.guidanceQ}</p>
                  <button
                    className="secondary"
                    onClick={() => setShowHelp(!showHelp)}
                  >
                    {showHelp ? L.hide : L.show}
                  </button>
                  {showHelp && <p>{sampleHelp(current, lang)}</p>}
                </div>
                <div className="ai">
                  <span className="ai-tag">{L.aiTag}</span>
                  <button disabled={busy} onClick={assist}>
                    {busy ? L.busy : L.ai}
                  </button>
                  {draft && (
                    <div aria-live="polite">
                      <h3>{L.fromEvidence}</h3>
                      <blockquote>{draft.quote}</blockquote>
                      <h3>{draft.source === "fallback" ? L.fallbackNote : L.aiNote}</h3>
                      <p>{draft.finding}</p>
                      <p>{draft.question}</p>
                    </div>
                  )}
                </div>
                <label htmlFor="note">
                  {current.stage === 2 ? L.decisionReason : L.verifyNote}
                </label>
                <textarea
                  id="note"
                  value={note}
                  disabled={busy || current.statusCode !== "pending"}
                  placeholder={L.notePh}
                  maxLength={8000}
                  onChange={(event) => {
                    setNote(event.target.value);
                    setDraft(undefined);
                  }}
                />
                {current.statusCode === "pending" && (
                  <fieldset disabled={busy} className="actions">
                    {current.stage < 2 ? (
                      <button onClick={() => save("advance")}>{L.advance}</button>
                    ) : (
                      <button className="approve" onClick={() => save("decide", "approved")}>
                        {L.approve}
                      </button>
                    )}
                    {current.stage === 2 && (
                      <button
                        className="reject"
                        onClick={() => save("decide", "rejected")}
                      >
                        {L.reject}
                      </button>
                    )}
                    <button
                      className="secondary"
                      onClick={() => save("decide", "returned")}
                    >
                      {L.ret}
                    </button>
                    <button className="secondary" onClick={() => save("save")}>
                      {L.save}
                    </button>
                  </fieldset>
                )}
              </section>
            </div>
            <section className="history">
              <h2>{L.history}</h2>
              {current.history.map((event, index) => (
                <div className="event" key={index}>
                  <span>{event.text}</span>
                  <time>
                    {event.time.includes("T")
                      ? new Date(event.time).toLocaleString(lang === "en" ? "en-IN" : "gu-IN")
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
                <p className="eyebrow">{L.workspace}</p>
                <h1>{L.review}</h1>
              </div>
              <span className="muted">{L.cert}</span>
            </div>
            <div className="stats">
              <section className="hot">
                <span>{L.pending}</span>
                <strong>{pending}</strong>
              </section>
              <section>
                <span>{L.completed}</span>
                <strong>{cases.length - pending}</strong>
              </section>
              {stages.map((stage, i) => (
                <section key={stage}>
                  <span>{stageLabel(i)}</span>
                  <strong>{cases.filter((c) => c.statusCode === "pending" && c.stage === i).length}</strong>
                </section>
              ))}
              <section>
                <span>{L.total}</span>
                <strong>{cases.length}</strong>
              </section>
            </div>
            <section className="queue">
              <div className="toolbar">
                <h2>{L.list}</h2>
                <input
                  aria-label={L.search}
                  placeholder={L.searchPh}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                <select
                  aria-label={L.status}
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  {["all", "pending", "approved", "rejected", "returned"].map((code) => (
                    <option key={code} value={code}>{code === "all" ? L.all : lang === "en" ? statusEn[code] : statusGu[code]}</option>
                  ))}
                </select>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{L.applicant}</th>
                      <th>{L.village}</th>
                      <th>{L.attention}</th>
                      <th>{L.status}</th>
                      <th>{L.application}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...cases]
                      .sort((a, b) => Number(b.statusCode === "pending") - Number(a.statusCode === "pending") || b.age - a.age)
                      .filter(
                        (item) =>
                          (filter === "all" || item.statusCode === filter) &&
                          (item.name + item.village + item.id)
                            .toLowerCase()
                            .includes(query.trim().toLowerCase()),
                      )
                      .map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="applicant">
                              <span className="avatar" aria-hidden="true">{item.name.charAt(0)}</span>
                              <span>
                                <strong>{item.name}</strong>
                                {item.statusCode === "pending" && item.age >= 7 && <span className="priority">{L.urgent}</span>}
                                <small>
                                  {item.id} · {item.age} {L.daysAgo}
                                </small>
                              </span>
                            </div>
                          </td>
                          <td>{item.village}</td>
                          <td>
                            {item.statusCode === "pending" ? (
                              <>
                                <span className="attention">{item.attention}</span>
                                <small><span className="stage-chip">{stageLabel(item.stage)}</span></small>
                              </>
                            ) : (
                              L.decided
                            )}
                          </td>
                          <td>
                            <span className="badge" data-status={item.statusCode}>{statusLabel(item.status)}</span>
                          </td>
                          <td>
                            <button
                              className="secondary open-btn"
                              aria-label={lang === "en" ? "Open application of " + item.name : item.name + "ની અરજી ખોલો"}
                              onClick={() => openCase(item.id)}
                            >
                              {L.open}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              {!cases.some(
                (item) =>
                  (filter === "all" || item.statusCode === filter) &&
                  (item.name + item.village + item.id)
                    .toLowerCase()
                    .includes(query.trim().toLowerCase()),
              ) && <p className="empty">{L.none}</p>}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
