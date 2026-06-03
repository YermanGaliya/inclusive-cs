import React, { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from './supabase';
import { langs } from './i18n';
import Dashboard from './pages/Dashboard';
import AssessmentForm from './pages/AssessmentForm';
import Analytics from './pages/Analytics';
import Admin from './pages/Admin';
import './App.css';

const ADMIN_CODE = '2024admin';
export const LangContext = createContext({ t: langs.kz, lang: 'kz', setLang: () => {} });
export const useLang = () => useContext(LangContext);

export default function App() {
  const [page, setPage] = useState('login');
  const [teacher, setTeacher] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [showAdminInput, setShowAdminInput] = useState(false);
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'kz');

  const t = langs[lang];

  function changeLang(l) { setLang(l); localStorage.setItem('lang', l); }

  useEffect(() => {
    const saved = localStorage.getItem('teacher');
    if (saved) { setTeacher(JSON.parse(saved)); setPage('dashboard'); }
  }, []);

  useEffect(() => { if (teacher) loadAssessments(); }, [teacher]);

  async function loadAssessments() {
    const { data } = await supabase.from('assessments').select('*')
      .eq('teacher_id', teacher.id).order('created_at', { ascending: false });
    if (data) setAssessments(data);
  }

  async function handleLogin(name, school) {
    setLoading(true);
    let { data } = await supabase.from('teachers').select('*').eq('name', name).eq('school', school).single();
    if (!data) {
      const res = await supabase.from('teachers').insert({ name, school }).select().single();
      data = res.data;
    }
    localStorage.setItem('teacher', JSON.stringify(data));
    setTeacher(data); setPage('dashboard'); setLoading(false);
  }

  async function handleSaveAssessment(form) {
    const { data } = await supabase.from('assessments').insert({
      teacher_id: teacher.id, teacher_name: teacher.name,
      service: form.service, category: form.category,
      group: form.group, date: form.date,
      score_perceivable: form.scores.perceivable, score_operable: form.scores.operable,
      score_pedagogical: form.scores.pedagogical, score_udl1: form.scores.udl1, score_udl3: form.scores.udl3,
      recommendation: form.recommendation, note: form.note,
    }).select().single();
    if (data) setAssessments(prev => [data, ...prev]);
  }

  function handleLogout() {
    localStorage.removeItem('teacher');
    setTeacher(null); setAssessments([]); setPage('login');
  }

  const langCtx = { t, lang, setLang: changeLang };

  const LangSwitch = () => (
    <div style={{display:'flex',gap:4}}>
      {Object.keys(langs).map(l => (
        <button key={l} onClick={() => changeLang(l)}
          style={{padding:'3px 8px',borderRadius:5,border:'0.5px solid var(--border2)',fontSize:11,cursor:'pointer',
            background: lang===l ? 'var(--text)' : 'none',
            color: lang===l ? 'var(--bg2)' : 'var(--text2)',
            fontFamily:'DM Sans'}}>
          {langs[l].name}
        </button>
      ))}
    </div>
  );

  if (page === 'admin') return (
    <LangContext.Provider value={langCtx}>
      <Admin onBack={() => setPage('dashboard')} LangSwitch={LangSwitch} />
    </LangContext.Provider>
  );

  if (page === 'login') return (
    <LangContext.Provider value={langCtx}>
      <LoginPage t={t} onLogin={handleLogin} loading={loading}
        adminCode={adminCode} setAdminCode={setAdminCode}
        showAdminInput={showAdminInput} setShowAdminInput={setShowAdminInput}
        onAdmin={() => { if (adminCode === ADMIN_CODE) setPage('admin'); else alert('Код қате! / Неверный код!'); }}
        LangSwitch={LangSwitch}
      />
    </LangContext.Provider>
  );

  return (
    <LangContext.Provider value={langCtx}>
      <div className="app">
        <header className="topbar">
          <div className="logo">inclusive<span>/</span>cs</div>
          <nav className="nav">
            {[{id:'dashboard',label:t.home},{id:'assessment',label:t.assessment},{id:'analytics',label:t.analytics}]
              .map(item => (
                <button key={item.id} className={page===item.id?'active':''} onClick={()=>setPage(item.id)}>{item.label}</button>
              ))}
          </nav>
          <div className="user-info">
            <LangSwitch />
            <span className="uname">{teacher?.name}</span>
            <div className="avatar">{teacher?.name?.slice(0,2).toUpperCase()}</div>
            <button className="btn" style={{fontSize:12,padding:'4px 10px'}} onClick={handleLogout}>{t.logout}</button>
          </div>
        </header>
        <main className="content">
          {page==='dashboard' && <Dashboard data={{assessments,students:[]}} nav={setPage} teacher={teacher}/>}
          {page==='assessment' && <AssessmentForm onSave={handleSaveAssessment} nav={setPage}/>}
          {page==='analytics' && <Analytics data={{assessments,students:[]}}/>}
        </main>
      </div>
    </LangContext.Provider>
  );
}

function LoginPage({ t, onLogin, loading, adminCode, setAdminCode, showAdminInput, setShowAdminInput, onAdmin, LangSwitch }) {
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh',background:'var(--bg)'}}>
      <div style={{background:'var(--bg2)',border:'0.5px solid var(--border)',borderRadius:12,padding:32,width:380}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
          <div style={{fontFamily:'DM Mono,monospace',fontSize:14}}>inclusive<span style={{color:'var(--text3)'}}>/</span>cs</div>
          <LangSwitch />
        </div>
        <div style={{fontSize:18,fontWeight:500,marginBottom:4}}>{t.login}</div>
        <div style={{fontSize:13,color:'var(--text2)',marginBottom:24}}>{t.enterName}</div>
        <div className="field">
          <label>{t.fullName}</label>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder={t.namePlaceholder}/>
        </div>
        <div className="field">
          <label>{t.school}</label>
          <input value={school} onChange={e=>setSchool(e.target.value)} placeholder={t.schoolPlaceholder}/>
        </div>
        <button className="btn primary" style={{width:'100%',marginTop:8}} onClick={()=>onLogin(name,school)} disabled={!name.trim()||loading}>
          {loading ? t.loading : t.enter}
        </button>
        <div style={{marginTop:12}}>
          {!showAdminInput
            ? <button className="btn" style={{fontSize:12,width:'100%'}} onClick={()=>setShowAdminInput(true)}>{t.adminLogin}</button>
            : <div style={{display:'flex',gap:8}}>
                <input value={adminCode} onChange={e=>setAdminCode(e.target.value)} placeholder={t.adminCode} type="password"
                  style={{flex:1,padding:'8px 10px',border:'0.5px solid var(--border2)',borderRadius:8,fontSize:13,fontFamily:'DM Sans',background:'var(--bg2)',color:'var(--text)'}}/>
                <button className="btn primary" onClick={onAdmin}>{t.enter}</button>
              </div>
          }
        </div>
      </div>
    </div>
  );
}
