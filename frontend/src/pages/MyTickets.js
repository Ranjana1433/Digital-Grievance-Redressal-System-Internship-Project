import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import API from '../api';

const SB = s => { const m={Open:'b-open','In Progress':'b-progress',Resolved:'b-resolved',Closed:'b-closed'}; return <span className={`badge ${m[s]||'b-open'}`}>{s}</span>; };
const PB = p => { const m={High:'b-high',Medium:'b-medium',Low:'b-low'}; return <span className={`badge ${m[p]||'b-medium'}`}>{p}</span>; };
const CB = c => <span className={`badge b-${c}`}>{c}</span>;

export default function MyTickets() {
  const { auth } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/api/my-tickets')
      .then(r => { setTickets(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const isImage = name => /\.(jpg|jpeg|png|gif)$/i.test(name||'');

  return (
    <div>
      <div className="card">
        <h2 className="pg-title">📋 My Tickets</h2>
        <p className="pg-sub">All complaints submitted by you, {auth.name}.</p>
        {loading ? <div className="loading">⏳ Loading...</div>
        : tickets.length===0 ? (
          <div className="empty">
            No tickets yet. <Link to="/submit" style={{color:'#3182ce'}}>Submit one now!</Link>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead><tr>
                <th>Ticket ID</th><th>Title</th><th>Category</th>
                <th>Priority</th><th>Status</th><th>📎 File</th><th>Date</th><th>Admin Remark</th>
              </tr></thead>
              <tbody>
                {tickets.map(t=>(
                  <tr key={t.id}>
                    <td><code className="tid">{t.ticket_id}</code></td>
                    <td style={{maxWidth:180}}>{t.title}</td>
                    <td>{CB(t.category)}</td>
                    <td>{PB(t.priority)}</td>
                    <td>{SB(t.status)}</td>
                    <td>
                      {t.file_name ? (
                        isImage(t.file_name) ? (
                          <a href={`http://localhost:5000/api/uploads/${t.file_path}`}
                            target="_blank" rel="noreferrer">
                            <img src={`http://localhost:5000/api/uploads/${t.file_path}`}
                              alt="file" style={{width:40,height:40,objectFit:'cover',borderRadius:4}}/>
                          </a>
                        ) : (
                          <a href={`http://localhost:5000/api/uploads/${t.file_path}`}
                            target="_blank" rel="noreferrer"
                            style={{color:'#2b6cb0',fontSize:'0.8rem'}}>📄 View</a>
                        )
                      ) : <span style={{color:'#a0aec0',fontSize:'0.8rem'}}>—</span>}
                    </td>
                    <td style={{fontSize:'0.8rem',color:'#718096'}}>
                      {new Date(t.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td style={{fontSize:'0.84rem',color:'#2b6cb0'}}>{t.admin_remark||'—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
