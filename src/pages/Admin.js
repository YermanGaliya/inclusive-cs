import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { useLang } from '../App';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';

function totalPct(a) {
  return Math.round(((a.score_perceivable||0)+(a.score_operable||0)+(a.score_pedagogical||0)+(a.score_udl1||0)+(a.score_udl3||0))/25*100);
}

export default function Admin({ onBack, LangSwitch }) {
  const { t } = useLang();
  const [assessments, setAssessments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: a } = await supabase.from('assessments').select('*').order('created_at', { ascending: false });
      const { data: tr } = await supabase.from('teachers').select('*');
      setAssessments(a || []);
      setTeachers(tr || []);
      setLoading(false);
    }
    load();
  }, []);

  function exportCSV() {
    const rows = [
      [t.teacher, t.school||'Мектеп', t.service, t.category, t.groupLabel, t.date, 'WCAG-1', 'WCAG-2', t.pedagogical||'Педагогика', 'UDL-1', 'UDL-3', '%', t.recommendation],
      ...assessments.map(a => [
        a.teacher_name, '', a.service, a.category, a.group, a.date,
        a.score_perceivable, a.score_operable, a.score_pedagogical, a.score_udl1, a.score_udl3,
        totalPct(a)+'%', a.recommendation
      ])
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF'+csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'inclusive-cs-results.csv'; link.click();
  }

  const avgTotal = assessments.length ? Math.round(assessments.reduce((s,a)=>s+totalPct(a),0)/assessments.length) : 0;

  const teacherStats = teachers.map(tr => {
    const ta = assessments.filter(a => a.teacher_id === tr.id);
    return { name: tr.name, school: tr.school, count: ta.length, avg: ta.length ? Math.round(ta.reduce((s,a)=>s+totalPct(a),0)/ta.length) : 0 };
  });

  const radarData = [
    { label: 'WCAG-1', val: assessments.length ? Math.round(assessments.reduce((s,a)=>s+(a.score_perceivable||0),0)/assessments.length*10)/10 : 0 },
    { label: 'WCAG-2', val: assessments.length ? Math.round(assessments.reduce((s,a)=>s+(a.score_operable||0),0)/assessments.length*10)/10 : 0 },
    { label: 'Педагогика', val: assessments.length ? Math.round(assessments.reduce((s,a)=>s+(a.score_pedagogical||0),0)/assessments.length*10)/10 : 0 },
    { label: 'UDL-1', val: assessments.length ? Math.round(assessments.reduce((s,a)=>s+(a.score_udl1||0),0)/assessments.length*10)/10 : 0 },
    { label: 'UDL-3', val: assessments.length ? Math.round(assessments.reduce((s,a)=>s+(a.score_udl3||0),0)/assessments.length*10)/10 : 0 },
  ];

  const barData = assessments.map(a => ({
    name: (a.service||'').length > 10 ? (a.service||'').slice(0,10)+'…' : a.service,
    балл: totalPct(a)
  }));

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh'}}>{t.loading}</div>;

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">inclusive<span>/</span>cs <span style={{fontSize:11,color:'var(--text3)'}}>admin</span></div>
        <div style={{flex:1}}/>
        <div className="user-info">
          {LangSwitch && <LangSwitch />}
          <button className="btn" onClick={onBack}>{t.back}</button>
        </div>
      </header>
      <main className="content">
        <div className="page-header" style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between'}}>
          <div>
            <h1>{t.adminPanel}</h1>
            <p>{t.allResults}</p>
          </div>
          <button className="btn" onClick={exportCSV}>{t.exportCSV}</button>
        </div>

        <div className="grid4" style={{marginBottom:16}}>
          <div className="stat-card"><div className="stat-label">{t.allTeachers}</div><div className="stat-val">{teachers.length}</div></div>
          <div className="stat-card"><div className="stat-label">{t.allAssessments}</div><div className="stat-val">{assessments.length}</div></div>
          <div className="stat-card"><div className="stat-label">{t.avgInclusivity}</div><div className={`stat-val ${avgTotal>=75?'green':avgTotal>=50?'amber':''}`}>{avgTotal}%</div></div>
          <div className="stat-card"><div className="stat-label">{t.recommended}</div><div className="stat-val green">{assessments.filter(a=>a.recommendation===t.rec1).length}</div></div>
        </div>

        <div className="grid2" style={{marginBottom:12}}>
          <div className="card">
            <div className="card-title">{t.teacherStats}</div>
            {teacherStats.length === 0 ? <div className="empty">{t.noAssessments}</div> : (
              <table className="table">
                <thead><tr><th>{t.teacher}</th><th>{t.school||'Мектеп'}</th><th>{t.assessments}</th><th>{t.avg}</th></tr></thead>
                <tbody>
                  {teacherStats.map((tr,i) => (
                    <tr key={i}>
                      <td style={{fontWeight:500}}>{tr.name}</td>
                      <td style={{color:'var(--text2)',fontSize:12}}>{tr.school||'—'}</td>
                      <td style={{fontFamily:'DM Mono',fontSize:13}}>{tr.count}</td>
                      <td><span className={`badge ${tr.avg>=75?'success':tr.avg>=50?'warning':'danger'}`}>{tr.avg}%</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <div className="card-title">{t.criteriaAvg}</div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)"/>
                <PolarAngleAxis dataKey="label" tick={{fontSize:12,fill:'var(--text2)',fontFamily:'DM Sans'}}/>
                <Radar dataKey="val" stroke="#185FA5" fill="#185FA5" fillOpacity={0.15} strokeWidth={1.5} dot={{r:3,fill:'#185FA5'}}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {barData.length > 0 && (
          <div className="card" style={{marginBottom:12}}>
            <div className="card-title">{t.service} (%)</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} margin={{top:8,right:8,left:-20,bottom:0}}>
                <XAxis dataKey="name" tick={{fontSize:11,fill:'var(--text2)'}}/>
                <YAxis domain={[0,100]} tick={{fontSize:11,fill:'var(--text2)'}}/>
                <Tooltip formatter={(v)=>[`${v}%`]}/>
                <Bar dataKey="балл" fill="#185FA5" opacity={0.75} radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="card">
          <div className="card-title">{t.allTable}</div>
          {assessments.length === 0 ? <div className="empty">{t.noAssessments}</div> : (
            <table className="table">
              <thead><tr><th>{t.teacher}</th><th>{t.service}</th><th>{t.groupLabel}</th><th>{t.score}</th><th>{t.level}</th><th>{t.recommendation}</th><th>{t.date}</th></tr></thead>
              <tbody>
                {assessments.map((a,i) => {
                  const p = totalPct(a);
                  return (
                    <tr key={i}>
                      <td style={{color:'var(--text2)',fontSize:12}}>{a.teacher_name}</td>
                      <td style={{fontWeight:500}}>{a.service}</td>
                      <td style={{color:'var(--text2)',fontSize:12}}>{a.group}</td>
                      <td>
                        <span style={{fontFamily:'DM Mono',fontSize:13}}>{p}%</span>{' '}
                        <span className="score-bar"><span className={`score-fill ${p>=75?'hi':p>=50?'md':'lo'}`} style={{width:p+'%'}}/></span>
                      </td>
                      <td><span className={`badge ${p>=75?'success':p>=50?'warning':'danger'}`}>{p>=75?t.high:p>=50?t.medium:t.low}</span></td>
                      <td style={{fontSize:12,color:'var(--text2)'}}>{a.recommendation}</td>
                      <td style={{fontSize:12,color:'var(--text3)'}}>{a.date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
