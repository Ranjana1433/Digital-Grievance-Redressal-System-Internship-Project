import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import API from '../api';

export default function Register() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState('full');
  const [f, setF] = useState({ name:'', email:'', password:'', confirm:'', mobile:'' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (m) => { setMode(m); setErr(''); setF({ name:'', email:'', password:'', confirm:'', mobile:'' }); };

  const submit = async e => {
    e.preventDefault(); setErr('');

    if (mode === 'mobile') {
      if (!f.mobile || !/^\d{10}$/.test(f.mobile)) {
        setErr('Please enter a valid 10-digit mobile number'); return;
      }
      setLoading(true);
      try {
        const r = await API.post('/api/register', { register_type:'mobile_only', mobile: f.mobile });
        login(r.data.token, r.data.role, r.data.name);
        nav('/');
      } catch(e) { setErr(e.response?.data?.error || 'Registration failed.'); }
      setLoading(false);
      return;
    }

    if (f.password !== f.confirm) { setErr('Passwords do not match'); return; }
    if (f.password.length < 6)    { setErr('Password must be at least 6 characters'); return; }
    if (f.mobile && !/^\d{10}$/.test(f.mobile)) { setErr('Mobile must be 10 digits'); return; }

    setLoading(true);
    try {
      const payload = { register_type:'full', name:f.name, email:f.email, password:f.password };
      if (f.mobile) payload.mobile = f.mobile;
      const r = await API.post('/api/register', payload);
      login(r.data.token, r.data.role, r.data.name);
      nav('/');
    } catch(e) { setErr(e.response?.data?.error || 'Registration failed.'); }
    setLoading(false);
  };

  return (
    <div style={{maxWidth:460, margin:'0 auto'}}>
      <div className="card">
        <h2 className="pg-title">👤 Register</h2>
        <p className="pg-sub">Choose your preferred registration method</p>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:24}}>
          <div onClick={()=>switchMode('full')}
            style={{
              border: mode==='full' ? '2px solid #2b6cb0' : '1.5px solid #e2e8f0',
              borderRadius:12, padding:'16px 12px', textAlign:'center',
              cursor:'pointer', transition:'.2s',
              background: mode==='full' ? '#ebf8ff' : '#fafafa'
            }}>
            <div style={{fontSize:'1.8rem',marginBottom:6}}>📋</div>
            <div style={{fontWeight:700,fontSize:'0.9rem',
              color: mode==='full'?'#1a365d':'#4a5568'}}>
              Full Registration
            </div>
            <div style={{fontSize:'0.75rem',color:'#718096',marginTop:4}}>
              Name, Email & Password
            </div>
            {mode==='full' && (
              <div style={{marginTop:8,background:'#2b6cb0',color:'#fff',
                borderRadius:6,padding:'2px 8px',fontSize:'0.72rem',fontWeight:600,
                display:'inline-block'}}>✓ Selected</div>
            )}
          </div>

          <div onClick={()=>switchMode('mobile')}
            style={{
              border: mode==='mobile' ? '2px solid #38a169' : '1.5px solid #e2e8f0',
              borderRadius:12, padding:'16px 12px', textAlign:'center',
              cursor:'pointer', transition:'.2s',
              background: mode==='mobile' ? '#f0fff4' : '#fafafa'
            }}>
            <div style={{fontSize:'1.8rem',marginBottom:6}}>📱</div>
            <div style={{fontWeight:700,fontSize:'0.9rem',
              color: mode==='mobile'?'#276749':'#4a5568'}}>
              Mobile Only
            </div>
            <div style={{fontSize:'0.75rem',color:'#718096',marginTop:4}}>
              Just your mobile number
            </div>
            {mode==='mobile' && (
              <div style={{marginTop:8,background:'#38a169',color:'#fff',
                borderRadius:6,padding:'2px 8px',fontSize:'0.72rem',fontWeight:600,
                display:'inline-block'}}>✓ Selected</div>
            )}
          </div>
        </div>

        {err && <div className="alert alert-error">❌ {err}</div>}

        <form onSubmit={submit}>
          {mode === 'mobile' && (
            <div>
              <div style={{background:'#f0fff4',border:'1.5px solid #9ae6b4',
                borderRadius:10,padding:'16px',marginBottom:16}}>
                <div style={{fontSize:'0.85rem',color:'#276749',fontWeight:500,marginBottom:12}}>
                  📱 Enter your mobile number — that's all you need!
                </div>
                <div style={{position:'relative'}}>
                  <span style={{position:'absolute',left:12,top:'50%',
                    transform:'translateY(-50%)',color:'#4a5568',fontWeight:700,fontSize:'0.95rem'}}>
                    +91
                  </span>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={f.mobile}
                    onChange={e=>{
                      const val = e.target.value.replace(/\D/g,'').slice(0,10);
                      setF({...f, mobile:val});
                    }}
                    style={{paddingLeft:'44px',fontSize:'1rem',
                      border:'1.5px solid #9ae6b4',background:'#fff'}}
                    maxLength={10}
                    autoFocus
                    required
                  />
                </div>
                {f.mobile && (
                  <div style={{fontSize:'0.8rem',marginTop:8,
                    color: /^\d{10}$/.test(f.mobile)?'#38a169':'#e53e3e'}}>
                    {/^\d{10}$/.test(f.mobile)
                      ? '✅ Perfect! Ready to register!'
                      : `⚠️ ${10-f.mobile.length} more digits needed`}
                  </div>
                )}
              </div>

              <button className="btn btn-block" type="submit" disabled={loading}
                style={{background:'#38a169',color:'#fff',fontWeight:700,fontSize:'1rem'}}>
                {loading ? '⏳ Registering...' : '📱 Register with Mobile →'}
              </button>
            </div>
          )}

          {mode === 'full' && (
            <div>
              <div className="fgroup">
                <label>Full Name <span style={{color:'#e53e3e'}}>*</span></label>
                <input type="text" placeholder="Your full name"
                  value={f.name} onChange={e=>setF({...f,name:e.target.value})} required/>
              </div>
              <div className="fgroup">
                <label>Email Address <span style={{color:'#e53e3e'}}>*</span></label>
                <input type="email" placeholder="your@email.com"
                  value={f.email} onChange={e=>setF({...f,email:e.target.value})} required/>
              </div>
              <div className="fgroup">
                <label>Password <span style={{color:'#e53e3e'}}>*</span></label>
                <input type="password" placeholder="Min 6 characters"
                  value={f.password} onChange={e=>setF({...f,password:e.target.value})} required/>
              </div>
              <div className="fgroup">
                <label>Confirm Password <span style={{color:'#e53e3e'}}>*</span></label>
                <input type="password" placeholder="Repeat your password"
                  value={f.confirm} onChange={e=>setF({...f,confirm:e.target.value})} required/>
              </div>

              <div className="fgroup">
                <label>
                  Mobile Number
                  <span style={{marginLeft:8,fontSize:'0.72rem',background:'#edf2f7',
                    color:'#718096',padding:'2px 8px',borderRadius:10,fontWeight:400}}>
                    Optional
                  </span>
                </label>
                <div style={{position:'relative'}}>
                  <span style={{position:'absolute',left:12,top:'50%',
                    transform:'translateY(-50%)',color:'#4a5568',fontWeight:700}}>+91</span>
                  <input type="tel" placeholder="10-digit (optional)"
                    value={f.mobile}
                    onChange={e=>{
                      const val = e.target.value.replace(/\D/g,'').slice(0,10);
                      setF({...f,mobile:val});
                    }}
                    style={{paddingLeft:'44px'}}
                    maxLength={10}/>
                </div>
              </div>

              <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
                {loading ? '⏳ Creating account...' : '✅ Create Account →'}
              </button>
            </div>
          )}
        </form>

        <p style={{marginTop:16,textAlign:'center',fontSize:'0.88rem',color:'#718096'}}>
          Already registered? <Link to="/login" style={{color:'#3182ce'}}>Login here</Link>
        </p>
      </div>
    </div>
  );
}
