import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';

export default function Home() {
  const { auth } = useAuth();
  return (
    <div>
      <div className="card hero">
        <div style={{fontSize:'3.5rem',marginBottom:'14px'}}>🏛️</div>
        <h1>Digital Grievance Redressal System</h1>
        <p>A transparent platform for citizens to submit, track and resolve complaints about public services.</p>
        <div className="hero-btns">
          <Link to="/submit" className="btn btn-primary">📝 Submit Complaint</Link>
          <Link to="/track"  className="btn btn-outline">🔍 Track Status</Link>
          {!auth && <Link to="/register" className="btn btn-success">👤 Register</Link>}
          {auth?.role==='admin'   && <Link to="/admin"      className="btn btn-warning">⚙️ Admin Panel</Link>}
          {auth?.role==='citizen' && <Link to="/my-tickets" className="btn btn-warning">📋 My Tickets</Link>}
        </div>
      </div>

      <div className="features">
        {[
          ['🎫','Unique Ticket ID','Every complaint gets a unique GRV-XXXXXXXX ID for tracking.'],
          ['🔍','Real-time Tracking','Track your complaint anytime using your Ticket ID.'],
          ['🤖','AI Classification','Auto-categorized: Complaint / Query / Support / Request.'],
          ['⚡','Priority Detection','Auto priority: High / Medium / Low based on content.'],
          ['🕵️','Anonymous Filing','Submit without revealing your identity if needed.'],
          ['📊','Admin Dashboard','Admin can manage, fix and resolve all tickets easily.'],
        ].map(([icon,title,desc]) => (
          <div className="feat" key={title}>
            <div className="feat-icon">{icon}</div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>

      <div className="card" style={{marginTop:20,background:'#ebf8ff',border:'1px solid #bee3f8'}}>
        <strong style={{color:'#1a365d'}}>🔐 Admin Login &nbsp;→&nbsp;</strong>
        <span style={{color:'#2c5282',fontSize:'0.9rem'}}>
          Email: <code>admin@grievance.com</code> &nbsp;|&nbsp; Password: <code>admin123</code>
        </span>
        <span style={{marginLeft:20,color:'#2c5282',fontSize:'0.9rem'}}>
          &nbsp;📄 Swagger Docs: <a href="http://localhost:5000/docs" target="_blank" rel="noreferrer" style={{color:'#2b6cb0'}}>localhost:5000/docs</a>
        </span>
      </div>
    </div>
  );
}
