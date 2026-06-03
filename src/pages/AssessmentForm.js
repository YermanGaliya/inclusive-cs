import React, { useState } from 'react';
import { useLang } from '../App';

const CRITERIA = [
  { key: 'perceivable', nameKz: 'Қабылдану мүмкіндігі', nameRu: 'Воспринимаемость', nameEn: 'Perceivable', desc: 'WCAG 2.1 · 1.x', badgeCls: 'info' },
  { key: 'operable', nameKz: 'Басқарылуы', nameRu: 'Управляемость', nameEn: 'Operable', desc: 'WCAG 2.1 · 2.x', badgeCls: 'info' },
  { key: 'pedagogical', nameKz: 'Педагогикалық тиімділік', nameRu: 'Педагогическая эффективность', nameEn: 'Pedagogical effectiveness', desc: 'Педагогика', badgeCls: 'warning' },
  { key: 'udl1', nameKz: 'UDL — Ұсыну тәсілдері', nameRu: 'UDL — Способы представления', nameEn: 'UDL — Representation', desc: 'UDL · 1', badgeCls: 'success' },
  { key: 'udl3', nameKz: 'UDL — Белсенді қатысу', nameRu: 'UDL — Вовлечённость', nameEn: 'UDL — Engagement', desc: 'UDL · 3', badgeCls: 'success' },
];

export default function AssessmentForm({ onSave, nav }) {
  const { t, lang } = useLang();
  const [form, setForm] = useState({
    service: '', category: '', group: '',
    date: new Date().toISOString().split('T')[0],
    scores: { perceivable: 0, operable: 0, pedagogical: 0, udl1: 0, udl3: 0 },
    notes: {}, recommendation: t.rec1, note: ''
  });
  const [saved, setSaved] = useState(false);

  const setScore = (key, val) => setForm(f => ({ ...f, scores: { ...f.scores, [key]: val } }));
  const setNote = (key, val) => setForm(f => ({ ...f, notes: { ...f.notes, [key]: val } }));
  const totalScore = Object.values(form.scores).reduce((a, b) => a + b, 0);
  const pct = Math.round((totalScore / 25) * 100);
  const level = pct >= 75 ? { label: t.high + ' (≥75%)', cls: 'success' } : pct >= 50 ? { label: t.medium + ' (50–74%)', cls: 'warning' } : { label: t.low + ' (<50%)', cls: 'danger' };

  const critName = (c) => lang === 'ru' ? c.nameRu : lang === 'en' ? c.nameEn : c.nameKz;

  const handleSave = () => {
    if (!form.service.trim()) { alert(t.serviceName); return; }
    onSave({ ...form });
    setSaved(true);
    setTimeout(() => { setSaved(false); nav('dashboard'); }, 1500);
  };

  const categories = lang === 'ru'
    ? ['Среда программирования','Учебная платформа','Система тестирования','IDE','Инструмент совместной работы']
    : lang === 'en'
    ? ['Programming environment','Learning platform','Testing system','IDE','Collaboration tool']
    : ['Бағдарламалау ортасы','Оқыту платформасы','Тест жүйесі','IDE','Коллаборация құралы'];

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div className="page-header">
        <h1>{t.assessTitle}</h1>
        <p>{t.assessSub}</p>
      </div>

      <div className="card">
        <div className="card-title">{t.serviceInfo}</div>
        <div className="grid2">
          <div className="field">
            <label>{t.serviceName}</label>
            <input value={form.service} onChange={e => setForm(f => ({ ...f, service: e.target.value }))} placeholder="Scratch 3.0, Khan Academy..." />
          </div>
          <div className="field">
            <label>{t.category}</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">—</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label>{t.group}</label>
            <input value={form.group} onChange={e => setForm(f => ({ ...f, group: e.target.value }))} placeholder="9-В, 11-А, 7-Б..." />
          </div>
          <div className="field">
            <label>{t.date}</label>
            <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">{t.criteria}</div>
        {CRITERIA.map(c => {
          const val = form.scores[c.key];
          return (
            <div key={c.key} style={{ padding: '14px 0', borderBottom: '0.5px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10, gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{critName(c)}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{c.desc}</div>
                </div>
                <span className={`badge ${c.badgeCls}`} style={{ flexShrink: 0 }}>{c.desc}</span>
              </div>
              <div className="stars-row">
                {[1,2,3,4,5].map(n => (
                  <button key={n}
                    className={`star-btn ${n <= val ? 'sel' : ''} ${n <= val && val >= 4 ? 'hi' : ''} ${n <= val && val <= 2 ? 'lo' : ''}`}
                    onClick={() => setScore(c.key, n)}>{n}</button>
                ))}
                <span style={{ fontSize: 12, color: 'var(--text2)', marginLeft: 10, alignSelf: 'center' }}>
                  {val > 0 ? `${val}/5` : '—'}
                </span>
              </div>
              <input style={{ marginTop: 8, width: '100%', padding: '6px 10px', border: '0.5px solid var(--border)', borderRadius: 6, fontSize: 12, fontFamily: 'DM Sans', background: 'var(--bg)', color: 'var(--text)' }}
                placeholder={lang === 'ru' ? 'Комментарий...' : lang === 'en' ? 'Comment...' : 'Пікір...'}
                value={form.notes[c.key] || ''} onChange={e => setNote(c.key, e.target.value)} />
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-title">{t.totalScore}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'var(--bg3)', borderRadius: 8, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>{t.totalBall}</div>
            <div style={{ fontSize: 28, fontWeight: 500, fontFamily: 'DM Mono', marginTop: 2 }}>
              {totalScore} <span style={{ fontSize: 14, color: 'var(--text3)', fontWeight: 400 }}>/ 25</span>
            </div>
          </div>
          {totalScore > 0 && <span className={`badge ${level.cls}`} style={{ fontSize: 13, padding: '5px 14px' }}>{level.label}</span>}
        </div>
        <div className="field">
          <label>{t.conclusion}</label>
          <textarea placeholder={t.conclusionPlaceholder} value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
        </div>
        <div className="field">
          <label>{t.recLabel}</label>
          <select value={form.recommendation} onChange={e => setForm(f => ({ ...f, recommendation: e.target.value }))}>
            <option>{t.rec1}</option>
            <option>{t.rec2}</option>
            <option>{t.rec3}</option>
          </select>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => nav('dashboard')}>{t.cancel}</button>
          <button className="btn primary" onClick={handleSave}>{saved ? t.saved : t.save}</button>
        </div>
      </div>
    </div>
  );
}
