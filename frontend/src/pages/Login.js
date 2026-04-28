import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import API from '../api';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const isMobile = /^\d+$/.test(identifier.trim());
  const isMobileOnly = isMobile && identifier.trim().length === 10;

  const submit = async e => {
    e.preventDefault(); setErr(''); setLoading(true);
    try {
      const payload = {};
      if (isMobile) payload.mobile = identifier.trim();
      else          payload.email  = identifier.trim();
      if (password) payload.password = password;
      const r = await API.post('/api/login', payload);
      login(r.data.token, r.data.role, r.data.name);
      nav(r.data.role === 'admin' ? '/admin' : '/');
    } catch(e) { setErr(e.response?.data?.error || 'Login failed. Check credentials.'); }
    setLoading(false);
  };

  return (
    <div style={{maxWidth:430, margin:'0 auto'}}>
      <div className="card">
        <h2 className="pg-title">🔐 Login</h2>
        <p className="pg-sub">Login with your Email or Mobile Number.</p>

        {err && <div className="alert alert-error">❌ {err}</div>}

        <form onSubmit={submit}>
          <div className="fgroup">
            <label>
              Email or Mobile Number
              {identifier && (
                <span style={{marginLeft:8,fontSize:'0.72rem',fontWeight:500,
                  padding:'2px 8px',borderRadius:10,
                  background: isMobile?'#c6f6d5':'#bee3f8',
                  color: isMobile?'#276749':'#2b6cb0'}}>
                  {isMobile ? '📱 Mobile' : '📧 Email'}
                </span>
              )}
            </label>
            <input
              type="text"
              placeholder="Enter your email address or 10-digit mobile number"
              value={identifier}
              onChange={e=>setIdentifier(e.target.value)}
              required
            />
            <div style={{fontSize:'0.76rem',color:'#a0aec0',marginTop:5}}>
              💡 Use the same email or mobile number you registered with
            </div>
          </div>

          {(!isMobileOnly || password) && (
            <div className="fgroup">
              <label>
                🔑 Password
                {isMobileOnly && (
                  <span style={{marginLeft:8,fontSize:'0.72rem',color:'#718096',fontWeight:400}}>
                    (Registered with mobile? Leave password empty)
                  </span>
                )}
              </label>
              <input type="password"
                placeholder={isMobileOnly ? "Mobile registered users don't need a password" : "Your password"}
                value={password}
                onChange={e=>setPassword(e.target.value)}
              />
            </div>
          )}

          {isMobileOnly && !password && (
            <div className="alert alert-info" style={{marginBottom:14,fontSize:'0.84rem'}}>
              📱 <strong>Registered with mobile?</strong> Click Login directly — no password required!
            </div>
          )}

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? '⏳ Logging in...' : 'Login →'}
          </button>
        </form>

        <p style={{marginTop:16,textAlign:'center',fontSize:'0.88rem',color:'#718096'}}>
          No account? <Link to="/register" style={{color:'#3182ce'}}>Register here</Link>
        </p>


      </div>
    </div>
  );
}
