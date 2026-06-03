import React from 'react';
import { useLang } from '../App';

function totalScore(a) {
  return (a.score_perceivable||0)+(a.score_operable||0)+(a.score_pedagogical||0)+(a.score_udl1||0)+(a.score_udl3||0);
}
function pct(a) { return Math.round((totalScore(a)/25)*100); }

export default function Dashboard({ data, nav, teacher }) {
  const { t } = useLang();
  const { assessments } = data;
  const avgPct = assessments.length ? Math.round(assessments.reduce((s,a)=>s+pct(a),0)/assessments.length) : 0;
  const recent = assessments.slice(0,5);

  const level = (p) => p>=75 ? {label:t.high,cls:'success'} : p>=50 ? {label:t.medium,cls:'warning'} : {label:t.low,cls:'danger'};

  return (
    <div>
      <div className="page-header">
        <h1>{t.greeting}, {teacher?.name}</h1>
        <p>{teacher?.school || ''} · {t.platform}</p>
      </div>

      <div className="grid4" style={{marginBottom:16}}>
        <div className="stat-card">
          <div className="stat-label">{t.assessedServices}</div>
          <div className="stat-val">{assessments.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t.avgInclusive}</div>
          <div className={`stat-val ${avgPct>=75?'green':avgPct>=50?'amber':''}`}>{avgPct}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t.lastAssessment}</div>
          <div className="stat-val" style={{fontSize:16,marginTop:4}}>{recent[0]?.service||'—'}</div>
          <div className="stat-sub">{recent[0]?.date||''}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t.recommended}</div>
          <div className="stat-val green">{assessments.filter(a=>a.recommendation===t.rec1).length}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          {t.latestAssessments}
          <button className="link" onClick={()=>nav('assessment')}>{t.addNew}</button>
        </div>
        {recent.length===0 ? <div className="empty">{t.noData}</div> : (
          <table className="table">
            <thead><tr><th>{t.service}</th><th>{t.score}</th><th>{t.level}</th><th>{t.recommendation}</th><th>{t.date}</th></tr></thead>
            <tbody>
              {recent.map((a,i)=>{
                const p=pct(a); const lv=level(p);
                return (
                  <tr key={i}>
                    <td style={{fontWeight:500}}>{a.service}</td>
                    <td>
                      <span style={{fontFamily:'DM Mono',fontSize:13}}>{totalScore(a)}/25</span>{' '}
                      <span className="score-bar"><span className={`score-fill ${p>=75?'hi':p>=50?'md':'lo'}`} style={{width:p+'%'}}/></span>
                    </td>
                    <td><span className={`badge ${lv.cls}`}>{lv.label}</span></td>
                    <td style={{fontSize:12,color:'var(--text2)'}}>{a.recommendation}</td>
                    <td style={{color:'var(--text2)',fontSize:12}}>{a.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
