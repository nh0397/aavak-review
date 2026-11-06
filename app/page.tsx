'use client';

import {useEffect, useState} from 'react';
import {Case, initialCases, outcomes, sampleHelp, stages} from '../lib/demo';

const storageKey = 'aavak-demo-v1';
export default function Dashboard() {
  const [cases, setCases] = useState<Case[]>(initialCases);
  const [selected, setSelected] = useState<string>();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('બધી');
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (Array.isArray(saved) && saved.length === initialCases.length && saved.every((item, index) =>
        item.id === initialCases[index].id && typeof item.note === 'string' &&
        Number.isInteger(item.stage) && item.stage >= 0 && item.stage <= 2 &&
        ['બાકી', ...outcomes].includes(item.status) && Array.isArray(item.history))) {
        setCases(initialCases.map((item, index) => ({...item, note: saved[index].note,
          stage: saved[index].stage, status: saved[index].status,
          history: saved[index].history.filter((event: {text?: unknown; time?: unknown}) =>
            typeof event.text === 'string' && typeof event.time === 'string')})));
      }
    } catch { setMessage('સાચવેલી માહિતી વાંચી શકાઈ નથી. નમૂના અરજીઓ બતાવવામાં આવી છે.'); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify(cases)); }
    catch { setMessage('આ બ્રાઉઝરમાં ફેરફાર સાચવી શકાતા નથી.'); }
  }, [cases, ready]);
  const current = cases.find(item => item.id === selected);
  const pending = cases.filter(item => item.status === 'બાકી').length;
  function changeCase(update: Partial<Case>, event?: string) {
    setCases(previous => previous.map(item => item.id === selected ? {
      ...item, ...update, history: event ? [...item.history, {
        text: event, time: new Date().toLocaleString('gu-IN')
      }] : item.history
    } : item));
  }
  function decide(status: string) {
    if (!current?.note.trim()) {
      setMessage('નિર્ણય પહેલાં કારણ લખો.');
      return;
    }
    changeCase({status}, status + ' — ' + current.note.trim());
    setMessage('નિર્ણય સાચવ્યો.');
  }
  function openCase(id?: string) {
    setSelected(id);
    setShowHelp(false);
    setMessage('');
  }
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand">આવક<span>અરજી વ્યવસ્થાપન</span></div>
      <button className="nav" onClick={() => openCase()}>▤ &nbsp; અરજીઓ</button>
      <div className="office">અમદાવાદ જિલ્લો<br/>નમૂના કાર્યસ્થળ</div>
    </aside>
    <main>
      <header><span>આવક પ્રમાણપત્ર સેવા</span><span className="badge">ડેમો</span></header>
      <p className="notice">કાલ્પનિક અરજીઓ · ફેરફાર આ બ્રાઉઝરમાં સાચવાય છે.</p>
      {current ? <>
        <button className="back" onClick={() => openCase()}>← બધી અરજીઓ</button>
        <div className="title-row"><div><p className="eyebrow">{current.id} · {current.village}</p><h1>{current.name}</h1></div><span className="badge">{current.status}</span></div>
        <ol className="steps">{stages.map((stage, index) => <li key={stage} aria-current={current.stage === index ? 'step' : undefined} className={current.stage === index ? 'active' : ''}><span>{index + 1}</span>{stage}</li>)}</ol>
        <div className="grid">
          <section><h2>અરજી અને પુરાવા</h2><p className="muted">પરિવારની જાહેર કરેલી વાર્ષિક આવક</p><div className="amount">₹{current.income.toLocaleString('en-IN')}</div>
            {current.documents.map(document => <article className="document" key={document.name}><h3>{document.name}</h3><p>{document.text}</p></article>)}
          </section>
          <section><h2>{stages[current.stage]}</h2><div className="help"><strong>માર્ગદર્શન · અગાઉથી લખેલો નમૂનો</strong><p>આ તબક્કે શું તપાસવું તે જુઓ.</p><button className="secondary" onClick={() => setShowHelp(!showHelp)}>{showHelp ? 'માર્ગદર્શન છુપાવો' : 'માર્ગદર્શન જુઓ'}</button>{showHelp && <p>{sampleHelp(current)}</p>}</div>
            <label htmlFor="note">{current.stage === 2 ? 'નિર્ણયનું કારણ' : 'ચકાસણી નોંધ'}</label>
            <textarea id="note" value={current.note} disabled={current.status !== 'બાકી'} placeholder="તમારી નોંધ અહીં લખો…" onChange={event => changeCase({note: event.target.value})}/>
            {current.status === 'બાકી' && <div className="actions">
              {current.stage < 2 ? <button onClick={() => {changeCase({stage: current.stage + 1}, stages[current.stage] + ' પૂર્ણ'); setShowHelp(false);}}>આગળ વધો →</button> : <button onClick={() => decide('મંજૂર')}>મંજૂર કરો</button>}
              {current.stage === 2 && <button className="secondary" onClick={() => decide('નામંજૂર')}>નામંજૂર કરો</button>}
              <button className="secondary" onClick={() => decide('પરત મોકલેલ')}>પરત મોકલો</button>
            </div>}
          </section>
        </div>
        <section className="history"><h2>અરજીનો ઇતિહાસ</h2>{current.history.map((event,index) => <div className="event" key={index}><span>{event.text}</span><time>{event.time}</time></div>)}</section>
      </> : <>
        <div className="title-row"><div><p className="eyebrow">તમારું કાર્યસ્થળ</p><h1>અરજીઓની સમીક્ષા</h1></div><span className="muted">આવકનો દાખલો</span></div>
        <div className="stats"><section><span>બાકી અરજીઓ</span><strong>{pending}</strong></section><section><span>પૂર્ણ કરેલી અરજીઓ</span><strong>{cases.length - pending}</strong></section><section><span>કુલ અરજીઓ</span><strong>{cases.length}</strong></section></div>
        <section className="queue"><div className="toolbar"><h2>અરજી યાદી</h2><input aria-label="અરજી શોધો" placeholder="નામ, ગામ અથવા અરજી ક્રમાંક…" value={query} onChange={event => setQuery(event.target.value)}/><select aria-label="સ્થિતિ" value={filter} onChange={event => setFilter(event.target.value)}>{['બધી','બાકી',...outcomes].map(status => <option key={status}>{status}</option>)}</select></div>
          <div className="table-wrap"><table><thead><tr><th>અરજદાર</th><th>ગામ</th><th>ધ્યાન આપવું</th><th>સ્થિતિ</th><th>અરજી</th></tr></thead><tbody>
            {cases.filter(item => (filter === 'બધી' || item.status === filter) && (item.name + item.village + item.id).toLowerCase().includes(query.trim().toLowerCase())).map(item => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.id} · {item.age} દિવસ પહેલાં</small></td><td>{item.village}</td><td>{item.status === 'બાકી' ? item.attention : 'નિર્ણય નોંધાયો'}</td><td><span className="badge">{item.status}</span></td><td><button className="secondary" aria-label={item.name + 'ની અરજી ખોલો'} onClick={() => openCase(item.id)}>ખોલો →</button></td></tr>)}
          </tbody></table></div>
          {!cases.some(item => (filter === 'બધી' || item.status === filter) && (item.name + item.village + item.id).toLowerCase().includes(query.trim().toLowerCase())) && <p className="empty">કોઈ અરજી મળી નથી.</p>}
        </section>
        <button className="back reset" onClick={() => {if (confirm('નમૂના અરજીઓ ફરીથી શરૂ કરવી છે? સાચવેલા ફેરફાર દૂર થશે.')) setCases(initialCases);}}>નમૂના ફરીથી શરૂ કરો</button>
      </>}
      <p role="status">{message}</p>
    </main>
  </div>;
}
