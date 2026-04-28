import React, { useState } from 'react';
import API from '../api';

const SB = s => { const m={Open:'b-open','In Progress':'b-progress',Resolved:'b-resolved',Closed:'b-closed'}; return <span className={`badge ${m[s]||'b-open'}`}>{s}</span>; };
const PB = p => { const m={High:'b-high',Medium:'b-medium',Low:'b-low'}; return <span className={`badge ${m[p]||'b-medium'}`}>{p}</span>; };
const CB = c => <span className={`badge b-${c}`}>{c}</span>;

export default function TrackTicket() {
  const [tid, setTid] = useState('');
  const [ticket, setTicket] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const track = async e => {
    e.preventDefault(); setErr(''); setTicket(null); setLoading(true);
    try {
      const r = await API.get(`/api/tickets/track?ticket_id=${tid.trim().toUpperCase()}`);
      setTicket(r.data);
    } catch(e) { setErr(e.response?.data?.error || 'Ticket not found. Check the ID.'); }
    setLoading(false);
  };

  const isImage = name => /\.(jpg|jpeg|png|gif)$/i.test(name||'');

  return (
    <div style={{maxWidth:600,margin:'0 auto'}}>
      <div className="card">
        <h2 className="pg-title">🔍 Track Your Ticket</h2>
        <p className="pg-sub">Enter your Ticket ID to check complaint status.</p>
        <form onSubmit={track} style={{display:'flex',gap:10}}>
          <input style={{flex:1,padding:'10px 13px',border:'1.5px solid #e2e8f0',
            borderRadius:8,fontSize:'0.93rem',fontFamily:'inherit'}}
            placeholder="e.g. GRV-A1B2C3D4"
            value={tid} onChange={e=>setTid(e.target.value)} required/>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading?'...':'Track'}
          </button>
        </form>
        {err && <div className="alert alert-error" style={{marginTop:14}}>❌ {err}</div>}
      </div>

      {ticket && (
        <div className="card">
          <h3 style={{marginBottom:16,color:'#1a365d'}}>📋 Ticket Details</h3>
          <div className="tdetail">
            {[
              ['Ticket ID',   <code className="tid">{ticket.ticket_id}</code>],
              ['Title',       ticket.title],
              ['Description', ticket.description],
              ['Category',    CB(ticket.category)],
              ['Priority',    PB(ticket.priority)],
              ['Status',      SB(ticket.status)],
              ['Submitted',   new Date(ticket.created_at).toLocaleString('en-IN')],
              ['Last Update', new Date(ticket.updated_at).toLocaleString('en-IN')],
              ['Submitted As',ticket.is_anonymous?'🕵️ Anonymous':'👤 Registered User'],
              ...(ticket.admin_remark?[['Admin Remark',<span style={{color:'#2b6cb0',fontWeight:500}}>{ticket.admin_remark}</span>]]:[]),
            ].map(([lbl,val])=>(
              <div className="trow" key={lbl}>
                <span className="tlbl">{lbl}</span>
                <span className="tval">{val}</span>
              </div>
            ))}

            {/* Attached File */}
            {ticket.file_name && (
              <div className="trow">
                <span className="tlbl">📎 Attachment</span>
                <span className="tval">
                  {isImage(ticket.file_name) ? (
                    <div>
                      <img src={`http://localhost:5000/api/uploads/${ticket.file_path}`}
                        alt="attachment"
                        style={{maxWidth:250,maxHeight:200,borderRadius:8,
                          border:'1px solid #e2e8f0',marginBottom:6,display:'block'}}/>
                      <a href={`http://localhost:5000/api/uploads/${ticket.file_path}`}
                        target="_blank" rel="noreferrer"
                        style={{color:'#2b6cb0',fontSize:'0.85rem'}}>
                        🔗 {ticket.file_name}
                      </a>
                    </div>
                  ) : (
                    <a href={`http://localhost:5000/api/uploads/${ticket.file_path}`}
                      target="_blank" rel="noreferrer"
                      style={{color:'#2b6cb0',fontSize:'0.88rem',fontWeight:500}}>
                      📄 {ticket.file_name}
                    </a>
                  )}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
