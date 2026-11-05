'use client';
import {useState} from 'react';
import record from '../lib/case.json';

type Draft = {quote:string; finding:string; question:string};
export default function CaseReview() {
  const [draft,setDraft] = useState<Draft>();
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  async function review() {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/assist',{method:'POST'});
      const result = await response.json();
      if (response.ok) setDraft(result);
      else setMessage(result.error === 'missing_key' ? 'Gemini કી જોડ્યા પછી સહાય ઉપલબ્ધ થશે.' : 'હાલ AI સહાય ઉપલબ્ધ નથી. થોડા સમય પછી ફરી પ્રયાસ કરો.');
    } catch {
      setMessage('જોડાણ તપાસો અને ફરી પ્રયાસ કરો.');
    } finally {
      setBusy(false);
    }
  }
  return <main>
    <header>અમદાવાદ જિલ્લો <span>નમૂના અરજી</span></header>
    <h1>આવકનો દાખલો</h1>
    <p className="sub">અરજી ૦૦૧ · {record.applicant}</p>
    <div className="grid"><section><h2>અરજી અને પુરાવા</h2>
    <h3>પરિવારની આવક</h3><p>{record.declaration}</p>
    <h3>વેતન પત્રક</h3><blockquote>{record.evidence}</blockquote></section>
    <section><h2>ચકાસણી સહાય</h2><p>પુરાવામાં દર્શાવેલી આવક અને સમયગાળો તપાસો.</p>
    <button onClick={review} disabled={busy}>{busy ? 'તપાસ ચાલુ છે…' : 'પુરાવો તપાસો'}</button>
    <div aria-live="polite">{message && <p>{message}</p>}{draft && <><h3>પુરાવામાંથી અવતરણ</h3><blockquote>{draft.quote}</blockquote><h3>પ્રાથમિક નોંધ</h3><p>{draft.finding}</p><h3>પૂછવાનો પ્રશ્ન</h3><p>{draft.question}</p></>}</div></section></div>
  </main>;
}
