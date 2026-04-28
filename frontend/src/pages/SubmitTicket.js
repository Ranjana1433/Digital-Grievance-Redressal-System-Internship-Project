import React, { useState } from 'react';
import { useAuth } from '../App';
import API from '../api';

export default function SubmitTicket() {
  const { auth } = useAuth();
  const [f, setF] = useState({ title:'', description:'', is_anonymous:false });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;
    const allowed = ['image/jpeg','image/png','image/gif','application/pdf',
      'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(selectedFile.type)) {
      setErr('Only JPG, PNG, PDF, DOC files allowed!'); return;
    }
    if (selectedFile.size > 10*1024*1024) {
      setErr('File size must be less than 10MB!'); return;
    }
    setFile(selectedFile);
    setErr('');
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = e => setFilePreview(e.target.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setFilePreview(null);
    }
  };

  const submit = async e => {
    e.preventDefault(); setErr(''); setResult(null); setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', f.title);
      formData.append('description', f.description);
      formData.append('is_anonymous', f.is_anonymous);
      if (file) formData.append('file', file);

      const token = localStorage.getItem('token');
      const r = await fetch('http://localhost:5000/api/tickets', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Failed');
      setResult(data);
      setF({ title:'', description:'', is_anonymous:false });
      setFile(null); setFilePreview(null);
    } catch(e) { setErr(e.message || 'Submission failed. Is backend running?'); }
    setLoading(false);
  };

  const removeFile = () => { setFile(null); setFilePreview(null); };

  return (
    <div style={{maxWidth:620,margin:'0 auto'}}>
      <div className="card">
        <h2 className="pg-title">📝 Submit Complaint</h2>
        <p className="pg-sub">Your complaint will be auto-classified and prioritized by AI.</p>

        {result && (
          <div className="alert alert-success">
            <strong>✅ Ticket Submitted Successfully!</strong><br/>
            <strong style={{fontSize:'1.05rem'}}>Ticket ID: {result.ticket_id}</strong> — Save this for tracking!<br/>
            Category: <strong>{result.category}</strong> &nbsp;|&nbsp; Priority: <strong>{result.priority}</strong>
          </div>
        )}
        {err && <div className="alert alert-error">❌ {err}</div>}

        <form onSubmit={submit}>
          {/* Title */}
          <div className="fgroup">
            <label>Complaint Title *</label>
            <input type="text" placeholder="Brief title of your complaint"
              value={f.title} onChange={e=>setF({...f,title:e.target.value})} required/>
          </div>

          {/* Description */}
          <div className="fgroup">
            <label>Detailed Description *</label>
            <textarea placeholder="Describe your complaint in detail..." rows={5}
              value={f.description} onChange={e=>setF({...f,description:e.target.value})} required/>
          </div>

          {/* ── FILE UPLOAD ── */}
          <div className="fgroup">
            <label>📎 Attach Photo / Document <span style={{fontSize:'0.78rem',color:'#718096',fontWeight:400}}>(Optional — JPG, PNG, PDF, DOC — Max 10MB)</span></label>

            {/* Drag & Drop Zone */}
            {!file && (
              <div
                onDragOver={e=>{e.preventDefault();setDragOver(true)}}
                onDragLeave={()=>setDragOver(false)}
                onDrop={e=>{e.preventDefault();setDragOver(false);handleFile(e.dataTransfer.files[0])}}
                onClick={()=>document.getElementById('fileInput').click()}
                style={{
                  border:`2px dashed ${dragOver?'#3182ce':'#cbd5e0'}`,
                  borderRadius:10, padding:'28px 20px', textAlign:'center',
                  cursor:'pointer', background:dragOver?'#ebf8ff':'#f7fafc',
                  transition:'.2s'
                }}>
                <div style={{fontSize:'2.5rem',marginBottom:8}}>📁</div>
                <div style={{color:'#4a5568',fontWeight:500,fontSize:'0.9rem'}}>
                  Click to upload or Drag & Drop here
                </div>
                <div style={{color:'#a0aec0',fontSize:'0.8rem',marginTop:4}}>
                  JPG, PNG, GIF, PDF, DOC, DOCX supported
                </div>
                <input id="fileInput" type="file" style={{display:'none'}}
                  accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
                  onChange={e=>handleFile(e.target.files[0])}/>
              </div>
            )}

            {/* File Preview */}
            {file && (
              <div style={{border:'1.5px solid #c6f6d5',borderRadius:10,padding:'14px',
                background:'#f0fff4',display:'flex',alignItems:'center',gap:14,marginTop:8}}>
                {/* Image preview */}
                {filePreview ? (
                  <img src={filePreview} alt="preview"
                    style={{width:70,height:70,objectFit:'cover',borderRadius:8,border:'1px solid #9ae6b4'}}/>
                ) : (
                  <div style={{width:70,height:70,background:'#bee3f8',borderRadius:8,
                    display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem'}}>
                    {file.name.endsWith('.pdf') ? '📄' : '📝'}
                  </div>
                )}
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:'0.88rem',color:'#276749'}}>{file.name}</div>
                  <div style={{fontSize:'0.78rem',color:'#38a169',marginTop:3}}>
                    {(file.size/1024).toFixed(1)} KB — Ready to upload ✅
                  </div>
                </div>
                <button type="button" onClick={removeFile}
                  style={{background:'#fed7d7',border:'none',borderRadius:6,padding:'6px 12px',
                    cursor:'pointer',color:'#c53030',fontWeight:600,fontSize:'0.82rem'}}>
                  ✕ Remove
                </button>
              </div>
            )}
          </div>

          {/* Anonymous */}
          {auth ? (
            <div className="chk-row">
              <input type="checkbox" id="anon" checked={f.is_anonymous}
                onChange={e=>setF({...f,is_anonymous:e.target.checked})}/>
              <label htmlFor="anon">Submit anonymously (your name won't be shown)</label>
            </div>
          ) : (
            <div className="alert alert-info" style={{marginBottom:14}}>
              🕵️ Submitting as <strong>Anonymous</strong>.{' '}
              <a href="/login" style={{color:'#2b6cb0'}}>Login</a> to track by account.
            </div>
          )}

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? '⏳ Submitting...' : '🚀 Submit Complaint'}
          </button>
        </form>
      </div>

      <div className="card" style={{background:'#fffaf0',border:'1px solid #fbd38d'}}>
        <h4 style={{marginBottom:6,color:'#744210'}}>🤖 AI Auto-Features</h4>
        <p style={{fontSize:'0.85rem',color:'#975a16'}}>
          <strong>Category:</strong> Complaint / Query / Support / Request (auto-detected)<br/>
          <strong>Priority:</strong> High / Medium / Low (urgency-based)
        </p>
      </div>
    </div>
  );
}
