import React from 'react';
import { useLang } from '../App';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

function totalPct(a) {
  return Math.round(((a.score_perceivable||0)+(a.score_operable||0)+(a.score_pedagogical||0)+(a.score_udl1||0)+(a.score_udl3||0))/25*100);
}

export default function Analytics({ data }) {
  const { t } = useLang();
  const { assessments } = data;

  if (!assessments.length) return (
    <div><div className="page-header"><h1>{t.analytics}</h1></div>
      <div className="card"><div className="empty">{t.noAssessments}</div></div>
    </div>
  );

  const avg = (key) => assessments.length ? Math.round(assessments.reduce((s,a)=>s+(a[key]||0),0)/assessments.length*10)/10 : 0;
  const avgTotal = Math.round(assessments.reduce((s,a)=>s+totalPct(a),0)/assessments.length);

  const radarData = [
    {label:t.high==='Жоғары'?'Қабылдану':t.high==='High'?'Perceivable':'Восприятие', val:avg('score_perceivable')},
    {label:t.high==='Жоғары'?'Басқарылу':t.high==='High'?'Operable':'Управление', val:avg('score_operable')},
    {label:t.high==='Жоғары'?'Педагогика':t.high==='High'?'Pedagogy':'Педагогика', val:avg('score_pedagogical')},
    {label:'UDL-1', val:avg('score_udl1')},
    {label:'UDL-3', val:avg('score_udl3')},
  ];

  const barData = assessments.map(a=>({
    name: a.service?.length>12 ? a.service.slice(0,12)+'…' : a.service,
    балл: totalPct(a)
  }));

  return (
    <div>
      <div className="page-header"><h1>{t.analytics}</h1><p>{assessments.length} {t.allAssessments}</p></div>
      <div className="grid3" style={{marginBottom:12}}>
        <div className="stat-card"><div className="stat-label">{t.avgInclusivity}</div><div className={`stat-val ${avgTotal>=75?'green':avgTotal>=50?'amber':''}`}>{avgTotal}%</div></div>
        <div className="stat-card"><div className="stat-label">{t.recommended}</div><div className="stat-val green">{assessments.filter(a=>a.recommendation===t.rec1).length}</div></div>
        <div className="stat-card"><div className="stat-label">{t.allTeachers}</div><div className="stat-val">{[...new Set(assessments.map(a=>a.teacher_name))].length}</div></div>
      </div>
      <div className="grid2">
        <div className="card">
          <div className="card-title">{t.criteriaAvg}</div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)"/>
              <PolarAngleAxis dataKey="label" tick={{fontSize:12,fill:'var(--text2)',fontFamily:'DM Sans'}}/>
              <Radar dataKey="val" stroke="#185FA5" fill="#185FA5" fillOpacity={0.15} strokeWidth={1.5} dot={{r:3,fill:'#185FA5'}}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title">{t.service} (%)</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} margin={{top:8,right:8,left:-20,bottom:0}}>
              <XAxis dataKey="name" tick={{fontSize:11,fill:'var(--text2)'}}/>
              <YAxis domain={[0,100]} tick={{fontSize:11,fill:'var(--text2)'}}/>
              <Tooltip formatter={(v)=>[`${v}%`,t.avgInclusive]}/>
              <Bar dataKey="балл" fill="#185FA5" opacity={0.75} radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card" style={{marginTop:12}}>
        <div className="card-title">{t.allTable}</div>
        <table className="table">
          <thead><tr><th>{t.teacher}</th><th>{t.service}</th><th>{t.groupLabel}</th><th>{t.score}</th><th>{t.level}</th><th>{t.recommendation}</th></tr></thead>
          <tbody>
            {assessments.map((a,i)=>{
              const p=totalPct(a);
              return (
                <tr key={i}>
                  <td style={{color:'var(--text2)',fontSize:12}}>{a.teacher_name}</td>
                  <td style={{fontWeight:500}}>{a.service}</td>
                  <td style={{color:'var(--text2)',fontSize:12}}>{a.group}</td>
                  <td><span style={{fontFamily:'DM Mono',fontSize:13}}>{p}%</span>{' '}
                    <span className="score-bar"><span className={`score-fill ${p>=75?'hi':p>=50?'md':'lo'}`} style={{width:p+'%'}}/></span>
                  </td>
                  <td><span className={`badge ${p>=75?'success':p>=50?'warning':'danger'}`}>{p>=75?t.high:p>=50?t.medium:t.low}</span></td>
                  <td style={{fontSize:12,color:'var(--text2)'}}>{a.recommendation}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
