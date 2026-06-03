import React, { useState } from 'react';

export default function Students({ data, onAdd }) {
  const { students } = data;
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', group: '11-А', special: false, type: '', notes: '' });

  const handleAdd = () => {
    if (!form.name.trim()) { alert('Атын жазыңыз'); return; }
    onAdd({ ...form });
    setForm({ name: '', group: '11-А', special: false, type: '', notes: '' });
    setShowForm(false);
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1>Оқушылар тізімі</h1>
          <p>{students.length} оқушы · {students.filter(s => s.special).length} ЕБҚ</p>
        </div>
        <button className="btn primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Жабу' : '+ Оқушы қосу'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="card-title">Жаңа оқушы</div>
          <div className="grid2">
            <div className="field">
              <label>Аты-жөні *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Аты-жөні" />
            </div>
            <div className="field">
              <label>Топ</label>
              <select value={form.group} onChange={e => setForm(f => ({ ...f, group: e.target.value }))}>
                <option>11-А</option><option>11-Б</option><option>10-А</option><option>10-Б</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.special} onChange={e => setForm(f => ({ ...f, special: e.target.checked }))} />
              ЕБҚ — ерекше білім қажеттіліктері бар
            </label>
          </div>
          {form.special && (
            <div className="field">
              <label>ЕБҚ түрі</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                <option value="">Таңдаңыз</option>
                <option>Есту қиындығы</option>
                <option>Көру қиындығы</option>
                <option>Моторика қиындығы</option>
                <option>Оқу қиындығы (дислексия)</option>
                <option>Зейін бұзылысы (ADHD)</option>
                <option>Аутизм спектрі</option>
              </select>
            </div>
          )}
          <div className="field">
            <label>Ескертпе</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Қосымша ақпарат..." style={{ minHeight: 56 }} />
          </div>
          <div className="actions">
            <button className="btn" onClick={() => setShowForm(false)}>Болдырмау</button>
            <button className="btn primary" onClick={handleAdd}>Сақтау</button>
          </div>
        </div>
      )}

      <div className="card">
        {students.length === 0 ? (
          <div className="empty">Оқушы жоқ. Жоғарыдан қосыңыз.</div>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Аты-жөні</th><th>Топ</th><th>Статус</th><th>ЕБҚ түрі</th><th>Ескертпе</th></tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td style={{ color: 'var(--text2)' }}>{s.group}</td>
                  <td>
                    {s.special
                      ? <span className="badge warning">ЕБҚ</span>
                      : <span className="badge success">норма</span>}
                  </td>
                  <td style={{ color: 'var(--text2)', fontSize: 12 }}>{s.type || '—'}</td>
                  <td style={{ color: 'var(--text2)', fontSize: 12 }}>{s.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
