import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import API from '../api';

/* ── Badge helpers ── */
const SB = s => { const m={Open:'b-open','In Progress':'b-progress',Resolved:'b-resolved',Closed:'b-closed'}; return <span className={`badge ${m[s]||'b-open'}`}>{s}</span>; };
const PB = p => { const m={High:'b-high',Medium:'b-medium',Low:'b-low'}; return <span className={`badge ${m[p]||'b-medium'}`}>{p}</span>; };
const CB = c => <span className={`badge b-${c}`}>{c}</span>;

/* ── Exact date+time formatter ── */
const fmtDateTime = iso => {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: true
  });
};

/* ── Mini Bar Chart ── */
function BarChart({ data, title, colorMap }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{background:'#fff',borderRadius:14,padding:'20px 18px',boxShadow:'0 2px 12px rgba(0,0,0,0.07)'}}>
      <div style={{fontWeight:700,fontSize:'0.95rem',color:'#1a365d',marginBottom:16}}>{title}</div>
      <div style={{display:'flex',flexDirection:'column',gap:10}}>
        {data.map(({ label, value }) => (
          <div key={label}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.78rem',marginBottom:4}}>
              <span style={{fontWeight:500,color:'#4a5568'}}>{label}</span>
              <span style={{fontWeight:700,color: colorMap?.[label] || '#3182ce'}}>{value}</span>
            </div>
            <div style={{background:'#edf2f7',borderRadius:20,height:10,overflow:'hidden'}}>
              <div style={{
                width: `${(value/max)*100}%`,
                height:'100%',
                background: colorMap?.[label] || '#3182ce',
                borderRadius:20,
                transition:'width 0.8s ease'
              }}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Donut Chart (SVG) ── */
function DonutChart({ data, title }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let offset = 0;
  const R = 60, cx = 80, cy = 80, stroke = 22;
  const circ = 2 * Math.PI * R;

  return (
    <div style={{background:'#fff',borderRadius:14,padding:'20px 18px',boxShadow:'0 2px 12px rgba(0,0,0,0.07)'}}>
      <div style={{fontWeight:700,fontSize:'0.95rem',color:'#1a365d',marginBottom:12}}>{title}</div>
      <div style={{display:'flex',alignItems:'center',gap:16,flexWrap:'wrap'}}>
        <svg width={160} height={160} viewBox="0 0 160 160">
          {data.map((d, i) => {
            const frac = d.value / total;
            const dash = frac * circ;
            const gap  = circ - dash;
            const seg = (
              <circle key={i} cx={cx} cy={cy} r={R}
                fill="none" stroke={d.color} strokeWidth={stroke}
                strokeDasharray={`${dash} ${gap}`}
                strokeDashoffset={-offset * circ}
                style={{transition:'stroke-dasharray 0.8s ease'}}
              />
            );
            offset += frac;
            return seg;
          })}
          <text x={cx} y={cy-8} textAnchor="middle" fontSize="22" fontWeight="700" fill="#1a365d">{total}</text>
          <text x={cx} y={cy+12} textAnchor="middle" fontSize="11" fill="#718096">Total</text>
        </svg>
        <div style={{display:'flex',flexDirection:'column',gap:7}}>
          {data.map(d => (
            <div key={d.label} style={{display:'flex',alignItems:'center',gap:8}}>
              <div style={{width:12,height:12,borderRadius:3,background:d.color,flexShrink:0}}/>
              <span style={{fontSize:'0.78rem',color:'#4a5568'}}>{d.label}</span>
              <span style={{fontSize:'0.78rem',fontWeight:700,color:d.color,marginLeft:'auto',paddingLeft:8}}>
                {d.value} <span style={{fontWeight:400,color:'#a0aec0'}}>({Math.round(d.value/total*100)}%)</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Trend Sparkline ── */
function TrendLine({ data, title, color }) {
  const max = Math.max(...data.map(d=>d.y), 1);
  const w = 260, h = 70;
  const pts = data.map((d,i) => {
    const x = (i / (data.length-1)) * w;
    const y = h - (d.y / max) * (h - 10) - 5;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div style={{background:'#fff',borderRadius:14,padding:'20px 18px',boxShadow:'0 2px 12px rgba(0,0,0,0.07)'}}>
      <div style={{fontWeight:700,fontSize:'0.95rem',color:'#1a365d',marginBottom:12}}>{title}</div>
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{height:70}}>
        <defs>
          <linearGradient id={`grad-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
            <stop offset="100%" stopColor={color} stopOpacity="0"/>
          </linearGradient>
        </defs>
        <polyline fill="none" stroke={color} strokeWidth="2.5" points={pts} strokeLinejoin="round" strokeLinecap="round"/>
        {data.map((d,i)=>{
          const x=(i/(data.length-1))*w;
          const y=h-(d.y/max)*(h-10)-5;
          return <circle key={i} cx={x} cy={y} r="3.5" fill={color}/>;
        })}
      </svg>
      <div style={{display:'flex',justifyContent:'space-between',marginTop:4}}>
        {data.map((d,i)=>(
          <span key={i} style={{fontSize:'0.68rem',color:'#a0aec0'}}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════ */
export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('');
  const [search,  setSearch]  = useState('');
  const [sel,     setSel]     = useState(null);
  const [view,    setView]    = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [msg,     setMsg]     = useState('');
  const [ef, setEf] = useState({status:'',category:'',priority:'',admin_remark:''});
  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets' | 'analytics'

  const load = () => {
    setLoading(true);
    Promise.all([
      API.get(`/api/admin/tickets${filter?`?status=${filter}`:''}`),
      API.get('/api/admin/stats')
    ]).then(([tr,sr])=>{setTickets(tr.data);setStats(sr.data);setLoading(false);})
      .catch(()=>setLoading(false));
  };

  useEffect(()=>{load();},[filter]);

  const openEdit = t => { setSel(t); setEf({status:t.status,category:t.category,priority:t.priority,admin_remark:t.admin_remark||''}); setMsg(''); };

  const save = async () => {
    setSaving(true);
    try {
      await API.put(`/api/admin/tickets/${sel.id}`,ef);
      setMsg('✅ Updated successfully!'); load();
      setTimeout(()=>setSel(null),1000);
    } catch { setMsg('❌ Update failed'); }
    setSaving(false);
  };

  const filtered = tickets.filter(t=>
    t.ticket_id.toLowerCase().includes(search.toLowerCase())||
    t.title.toLowerCase().includes(search.toLowerCase())||
    (t.user_name||'').toLowerCase().includes(search.toLowerCase())
  );

  const isImage = name => /\.(jpg|jpeg|png|gif)$/i.test(name||'');

  /* ── Build chart data from tickets ── */
  const byStatus = ['Open','In Progress','Resolved','Closed'].map(s=>({
    label:s, value: tickets.filter(t=>t.status===s).length,
    color: {Open:'#3182ce','In Progress':'#d69e2e',Resolved:'#38a169',Closed:'#718096'}[s]
  }));

  const byPriority = [
    {label:'High',   value:tickets.filter(t=>t.priority==='High').length,   color:'#e53e3e'},
    {label:'Medium', value:tickets.filter(t=>t.priority==='Medium').length, color:'#d69e2e'},
    {label:'Low',    value:tickets.filter(t=>t.priority==='Low').length,    color:'#38a169'},
  ];

  const byCategory = ['Complaint','Query','Support','Request'].map(c=>({
    label:c, value:tickets.filter(t=>t.category===c).length
  }));

  const catColorMap = {Complaint:'#e53e3e',Query:'#3182ce',Support:'#805ad5',Request:'#d69e2e'};

  /* Trend: last 7 days ticket count */
  const trendData = Array.from({length:7},(_,i)=>{
    const d = new Date(); d.setDate(d.getDate()-6+i);
    const dayStr = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-IN',{weekday:'short'});
    return {
      label,
      y: tickets.filter(t=> t.created_at && t.created_at.startsWith(dayStr)).length
    };
  });

  return (
    <div>
      {/* ── Header Card ── */}
      <div className="card" style={{background:'linear-gradient(135deg,#1a365d,#2b6cb0)',color:'#fff',marginBottom:20}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:12}}>
          <div>
            <h2 style={{fontSize:'1.6rem',fontWeight:800,marginBottom:4}}>⚙️ Admin Dashboard</h2>
            <p style={{opacity:0.8,fontSize:'0.92rem'}}>Manage and resolve all citizen grievances</p>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button onClick={()=>setActiveTab('tickets')}
              style={{padding:'8px 18px',borderRadius:8,border:'none',cursor:'pointer',fontWeight:600,fontSize:'0.85rem',
                background:activeTab==='tickets'?'rgba(255,255,255,0.25)':'rgba(255,255,255,0.1)',
                color:'#fff',transition:'.2s'}}>
              🎫 Tickets
            </button>
            <button onClick={()=>setActiveTab('analytics')}
              style={{padding:'8px 18px',borderRadius:8,border:'none',cursor:'pointer',fontWeight:600,fontSize:'0.85rem',
                background:activeTab==='analytics'?'rgba(255,255,255,0.25)':'rgba(255,255,255,0.1)',
                color:'#fff',transition:'.2s'}}>
              📊 Analytics
            </button>
          </div>
        </div>

        {/* Stats Row */}
        {stats && (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:10,marginTop:20}}>
            {[
              ['📋','Total',stats.total,'rgba(255,255,255,0.15)'],
              ['🔴','Open',stats.open,'rgba(229,62,62,0.3)'],
              ['🟡','In Progress',stats.in_progress,'rgba(214,158,46,0.3)'],
              ['🟢','Resolved',stats.resolved,'rgba(56,161,105,0.3)'],
              ['⚫','Closed',stats.closed,'rgba(255,255,255,0.1)'],
              ['🚨','High Priority',stats.high,'rgba(229,62,62,0.35)'],
            ].map(([icon,lbl,val,bg])=>(
              <div key={lbl} style={{background:bg,border:'1px solid rgba(255,255,255,0.15)',borderRadius:12,padding:'14px 10px',textAlign:'center',backdropFilter:'blur(4px)'}}>
                <div style={{fontSize:'0.9rem',marginBottom:4}}>{icon}</div>
                <div style={{fontSize:'1.8rem',fontWeight:800,lineHeight:1}}>{val}</div>
                <div style={{fontSize:'0.7rem',opacity:0.8,marginTop:4}}>{lbl}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── ANALYTICS TAB ── */}
      {activeTab === 'analytics' && (
        <div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:16,marginBottom:16}}>
            <DonutChart
              title="📊 Tickets by Status"
              data={byStatus}
            />
            <DonutChart
              title="⚡ Tickets by Priority"
              data={byPriority}
            />
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:16,marginBottom:16}}>
            <BarChart
              title="🏷️ Tickets by Category"
              data={byCategory}
              colorMap={catColorMap}
            />
            <TrendLine
              title="📈 Ticket Trend (Last 7 Days)"
              data={trendData}
              color="#3182ce"
            />
          </div>

          {/* Resolution Rate Card */}
          {stats && (
            <div style={{background:'#fff',borderRadius:14,padding:'20px 22px',boxShadow:'0 2px 12px rgba(0,0,0,0.07)',marginBottom:16}}>
              <div style={{fontWeight:700,fontSize:'0.95rem',color:'#1a365d',marginBottom:16}}>🎯 Resolution Overview</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12}}>
                {[
                  ['Resolution Rate', stats.total ? Math.round((stats.resolved+stats.closed)/stats.total*100) : 0, '%', '#38a169','#c6f6d5'],
                  ['Pending Rate',    stats.total ? Math.round((stats.open+stats.in_progress)/stats.total*100) : 0, '%', '#e53e3e','#fed7d7'],
                  ['In-Progress',     stats.in_progress||0, ' tickets', '#d69e2e','#fefcbf'],
                ].map(([label,val,unit,color,bg])=>(
                  <div key={label} style={{background:bg,borderRadius:10,padding:'16px',textAlign:'center',border:`1px solid ${color}33`}}>
                    <div style={{fontSize:'2rem',fontWeight:800,color}}>{val}{unit}</div>
                    <div style={{fontSize:'0.78rem',color:'#718096',marginTop:4}}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TICKETS TAB ── */}
      {activeTab === 'tickets' && (
        <div className="card">
          <div style={{display:'flex',gap:10,marginBottom:14,flexWrap:'wrap',alignItems:'center'}}>
            <input style={{flex:1,minWidth:200,padding:'9px 13px',border:'1.5px solid #e2e8f0',borderRadius:8,fontSize:'0.88rem',fontFamily:'inherit'}}
              placeholder="🔍 Search by Ticket ID / Title / Name..."
              value={search} onChange={e=>setSearch(e.target.value)}/>
            <button className="btn btn-sm btn-outline" onClick={load} style={{whiteSpace:'nowrap'}}>🔄 Refresh</button>
          </div>
          <div className="filter-btns" style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
            {['','Open','In Progress','Resolved','Closed'].map(s=>(
              <button key={s} className={`btn btn-sm ${filter===s?'btn-primary':'btn-outline'}`}
                onClick={()=>setFilter(s)}>{s||'All Tickets'}</button>
            ))}
          </div>
          <div style={{fontSize:'0.84rem',color:'#718096',marginBottom:12}}>
            Showing <strong style={{color:'#2d3748'}}>{filtered.length}</strong> tickets
          </div>

          {loading?<div className="loading">⏳ Loading tickets...</div>
          :filtered.length===0?<div className="empty">No tickets found.</div>
          :(
            <div className="tbl-wrap">
              <table>
                <thead><tr>
                  <th style={{minWidth:145}}>🎫 Ticket ID</th>
                  <th>📝 Title</th>
                  <th>👤 Submitter</th>
                  <th>🏷️ Category</th>
                  <th>⚡ Priority</th>
                  <th>📊 Status</th>
                  <th>📎 File</th>
                  <th style={{minWidth:170}}>📅 Submitted At</th>
                  <th style={{minWidth:170}}>🕒 Last Updated</th>
                  <th style={{minWidth:120}}>⚙️ Actions</th>
                </tr></thead>
                <tbody>
                  {filtered.map((t,i)=>(
                    <tr key={t.id} style={{background:i%2===0?'#fff':'#f7fafc'}}>
                      <td>
                        <div style={{background:'#1a365d',color:'#fff',padding:'5px 10px',borderRadius:6,fontFamily:'monospace',fontSize:'0.8rem',fontWeight:700,display:'inline-block'}}>
                          {t.ticket_id}
                        </div>
                      </td>
                      <td style={{maxWidth:180}}>
                        <div style={{fontWeight:500,fontSize:'0.87rem'}}>{t.title}</div>
                        {t.admin_remark&&<div style={{fontSize:'0.74rem',color:'#3182ce',marginTop:3}}>💬 {t.admin_remark.slice(0,40)}...</div>}
                      </td>
                      <td style={{fontSize:'0.82rem'}}>
                        {t.is_anonymous?<span style={{color:'#a0aec0'}}>🕵️ Anonymous</span>
                          :<><div style={{fontWeight:500}}>{t.user_name||'—'}</div><div style={{color:'#a0aec0',fontSize:'0.76rem'}}>{t.user_email}</div></>}
                      </td>
                      <td>{CB(t.category)}</td>
                      <td>{PB(t.priority)}</td>
                      <td>{SB(t.status)}</td>
                      <td>
                        {t.file_name?(
                          isImage(t.file_name)?(
                            <a href={`http://localhost:5000/api/uploads/${t.file_path}`} target="_blank" rel="noreferrer">
                              <img src={`http://localhost:5000/api/uploads/${t.file_path}`} alt="file"
                                style={{width:36,height:36,objectFit:'cover',borderRadius:4,border:'1px solid #e2e8f0'}}/>
                            </a>
                          ):(
                            <a href={`http://localhost:5000/api/uploads/${t.file_path}`} target="_blank" rel="noreferrer"
                              style={{color:'#2b6cb0',fontSize:'0.8rem'}}>📄 View</a>
                          )
                        ):<span style={{color:'#cbd5e0',fontSize:'0.8rem'}}>—</span>}
                      </td>
                      {/* EXACT DATE + TIME */}
                      <td style={{fontSize:'0.76rem',color:'#4a5568',whiteSpace:'nowrap'}}>
                        <div style={{fontWeight:500}}>{new Date(t.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</div>
                        <div style={{color:'#3182ce',marginTop:1}}>🕒 {new Date(t.created_at).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true})}</div>
                      </td>
                      <td style={{fontSize:'0.76rem',color:'#4a5568',whiteSpace:'nowrap'}}>
                        <div style={{fontWeight:500}}>{new Date(t.updated_at||t.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</div>
                        <div style={{color:'#38a169',marginTop:1}}>🕒 {new Date(t.updated_at||t.created_at).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true})}</div>
                      </td>
                      <td>
                        <div style={{display:'flex',gap:5}}>
                          <button className="btn btn-sm" style={{background:'#3182ce',color:'#fff',padding:'4px 10px',fontSize:'0.78rem'}} onClick={()=>setView(t)}>👁</button>
                          <button className="btn btn-sm btn-warning" style={{padding:'4px 10px',fontSize:'0.78rem'}} onClick={()=>openEdit(t)}>✏️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── VIEW MODAL ── */}
      {view&&(
        <div className="overlay" onClick={e=>e.target===e.currentTarget&&setView(null)}>
          <div className="modal" style={{maxWidth:580}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <h3 style={{margin:0}}>👁 Ticket Details</h3>
              <button onClick={()=>setView(null)} style={{background:'none',border:'none',fontSize:'1.2rem',cursor:'pointer',color:'#718096'}}>✕</button>
            </div>
            <div style={{fontFamily:'monospace',background:'#1a365d',color:'#fff',display:'inline-block',padding:'4px 12px',borderRadius:6,fontSize:'0.9rem',fontWeight:700,marginBottom:16}}>{view.ticket_id}</div>
            {[
              ['Title',view.title],
              ['Description',view.description],
              ['Category',CB(view.category)],
              ['Priority',PB(view.priority)],
              ['Status',SB(view.status)],
              ['Submitter',view.is_anonymous?'🕵️ Anonymous':(view.user_name||'—')],
              ['Submitted At', fmtDateTime(view.created_at)],
              ['Last Updated', fmtDateTime(view.updated_at)],
              ...(view.admin_remark?[['Admin Remark',view.admin_remark]]:[]),
            ].map(([lbl,val])=>(
              <div className="trow" key={lbl}>
                <span className="tlbl" style={{fontSize:'0.84rem'}}>{lbl}</span>
                <span className="tval" style={{fontSize:'0.84rem'}}>{val}</span>
              </div>
            ))}
            {view.file_name&&(
              <div className="trow">
                <span className="tlbl" style={{fontSize:'0.84rem'}}>📎 Attachment</span>
                <span className="tval">
                  {isImage(view.file_name)?(
                    <div>
                      <img src={`http://localhost:5000/api/uploads/${view.file_path}`} alt="attachment"
                        style={{maxWidth:220,maxHeight:180,borderRadius:8,border:'1px solid #e2e8f0',display:'block',marginBottom:6}}/>
                      <a href={`http://localhost:5000/api/uploads/${view.file_path}`} target="_blank" rel="noreferrer" style={{color:'#2b6cb0',fontSize:'0.84rem'}}>🔗 {view.file_name}</a>
                    </div>
                  ):(
                    <a href={`http://localhost:5000/api/uploads/${view.file_path}`} target="_blank" rel="noreferrer" style={{color:'#2b6cb0',fontSize:'0.84rem'}}>📄 {view.file_name}</a>
                  )}
                </span>
              </div>
            )}
            <div className="modal-btns">
              <button className="btn btn-outline" onClick={()=>setView(null)}>Close</button>
              <button className="btn btn-warning" onClick={()=>{setView(null);openEdit(view);}}>✏️ Edit Ticket</button>
            </div>
          </div>
        </div>
      )}

      {/* ── EDIT MODAL (Beautiful UI) ── */}
      {sel&&(
        <div className="overlay" onClick={e=>e.target===e.currentTarget&&setSel(null)}>
          <div className="modal" style={{maxWidth:520}}>
            {/* Modal Header */}
            <div style={{background:'linear-gradient(135deg,#1a365d,#2b6cb0)',margin:'-28px -28px 20px',padding:'20px 24px',borderRadius:'14px 14px 0 0',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <h3 style={{color:'#fff',margin:0,fontSize:'1.1rem'}}>✏️ Update Ticket</h3>
                <div style={{fontFamily:'monospace',color:'rgba(255,255,255,0.8)',fontSize:'0.82rem',marginTop:4}}>{sel.ticket_id}</div>
              </div>
              <button onClick={()=>setSel(null)} style={{background:'rgba(255,255,255,0.15)',border:'none',borderRadius:8,padding:'6px 10px',color:'#fff',cursor:'pointer',fontSize:'1rem'}}>✕</button>
            </div>

            {/* Ticket summary */}
            <div style={{background:'#f7fafc',borderRadius:10,padding:'12px 14px',marginBottom:18,border:'1px solid #e2e8f0'}}>
              <div style={{fontSize:'0.88rem',fontWeight:600,color:'#2d3748'}}>{sel.title}</div>
              <div style={{fontSize:'0.78rem',color:'#718096',marginTop:4}}>Submitted: {fmtDateTime(sel.created_at)}</div>
            </div>

            {msg&&<div className={`alert ${msg.startsWith('✅')?'alert-success':'alert-error'}`}>{msg}</div>}

            {/* Category */}
            <div className="fgroup">
              <label style={{marginBottom:8,display:'block',fontWeight:600,color:'#4a5568'}}>🏷️ Category</label>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {['Complaint','Query','Support','Request'].map(c=>(
                  <button key={c} type="button" onClick={()=>setEf({...ef,category:c})}
                    style={{padding:'7px 16px',fontSize:'0.82rem',border:'1.5px solid',borderRadius:20,cursor:'pointer',fontWeight:600,transition:'.15s',
                      borderColor: {Complaint:'#e53e3e',Query:'#3182ce',Support:'#805ad5',Request:'#d69e2e'}[c],
                      background: ef.category===c ? {Complaint:'#e53e3e',Query:'#3182ce',Support:'#805ad5',Request:'#d69e2e'}[c] : 'transparent',
                      color: ef.category===c ? '#fff' : {Complaint:'#e53e3e',Query:'#3182ce',Support:'#805ad5',Request:'#d69e2e'}[c]
                    }}>{c}</button>
                ))}
              </div>
            </div>

            {/* Priority */}
            <div className="fgroup">
              <label style={{marginBottom:8,display:'block',fontWeight:600,color:'#4a5568'}}>⚡ Priority</label>
              <div style={{display:'flex',gap:8}}>
                {[['High','#e53e3e','#fff5f5'],['Medium','#d69e2e','#fffff0'],['Low','#38a169','#f0fff4']].map(([p,color,bg])=>(
                  <button key={p} type="button" onClick={()=>setEf({...ef,priority:p})}
                    style={{flex:1,padding:'10px',fontSize:'0.85rem',border:`2px solid ${color}`,borderRadius:10,cursor:'pointer',fontWeight:700,transition:'.15s',
                      background: ef.priority===p ? color : bg,
                      color: ef.priority===p ? '#fff' : color,
                      boxShadow: ef.priority===p ? `0 4px 12px ${color}44` : 'none'
                    }}>{p}</button>
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="fgroup">
              <label style={{marginBottom:8,display:'block',fontWeight:600,color:'#4a5568'}}>📊 Status</label>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                {[
                  ['Open','#2b6cb0','#ebf8ff','📬'],
                  ['In Progress','#d69e2e','#fffff0','⚙️'],
                  ['Resolved','#38a169','#f0fff4','✅'],
                  ['Closed','#4a5568','#f7fafc','🔒']
                ].map(([s,color,bg,icon])=>(
                  <button key={s} type="button" onClick={()=>setEf({...ef,status:s})}
                    style={{padding:'10px 12px',fontSize:'0.82rem',border:`2px solid ${color}`,borderRadius:10,cursor:'pointer',fontWeight:600,transition:'.15s',textAlign:'left',
                      background: ef.status===s ? color : bg,
                      color: ef.status===s ? '#fff' : color,
                      boxShadow: ef.status===s ? `0 3px 10px ${color}44` : 'none'
                    }}>{icon} {s}</button>
                ))}
              </div>
            </div>

            {/* Admin Remark */}
            <div className="fgroup">
              <label style={{marginBottom:8,display:'block',fontWeight:600,color:'#4a5568'}}>💬 Admin Remark / Resolution Note</label>
              <textarea value={ef.admin_remark} rows={3}
                onChange={e=>setEf({...ef,admin_remark:e.target.value})}
                placeholder="Write your remark or resolution details here..."
                style={{borderRadius:10,border:'1.5px solid #e2e8f0',padding:'10px 12px',fontFamily:'inherit',fontSize:'0.88rem',width:'100%',resize:'vertical'}}/>
            </div>

            <div className="modal-btns">
              <button className="btn btn-outline" onClick={()=>setSel(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}
                style={{background:'linear-gradient(135deg,#38a169,#276749)',minWidth:140}}>
                {saving?'⏳ Saving...':'💾 Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
