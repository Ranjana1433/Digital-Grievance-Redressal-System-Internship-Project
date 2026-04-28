import React, { useState, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SubmitTicket from './pages/SubmitTicket';
import TrackTicket from './pages/TrackTicket';
import MyTickets from './pages/MyTickets';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

export const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

function Navbar() {
  const { auth, logout } = useAuth();
  const nav = useNavigate();
  return (
    <nav className="navbar">
      <Link to="/" className="brand">🏛️ Grievance Portal</Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/track">Track</Link>
        <Link to="/submit" className="nav-btn">+ Submit</Link>
        {auth ? (
          <>
            {auth.role === 'admin'
              ? <Link to="/admin">Admin Panel</Link>
              : <Link to="/my-tickets">My Tickets</Link>}
            <span className="nav-name">👤 {auth.name}</span>
            <button onClick={() => { logout(); nav('/'); }} className="nav-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  const [auth, setAuth] = useState(() => {
    const t = localStorage.getItem('token');
    const r = localStorage.getItem('role');
    const n = localStorage.getItem('name');
    return t ? { token: t, role: r, name: n } : null;
  });

  const login = (token, role, name) => {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('name', name);
    setAuth({ token, role, name });
  };

  const logout = () => { localStorage.clear(); setAuth(null); };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      <Router>
        <Navbar/>
        <div className="page-wrap">
          <Routes>
            <Route path="/"           element={<Home/>}/>
            <Route path="/login"      element={!auth ? <Login/> : <Navigate to="/"/>}/>
            <Route path="/register"   element={!auth ? <Register/> : <Navigate to="/"/>}/>
            <Route path="/submit"     element={<SubmitTicket/>}/>
            <Route path="/track"      element={<TrackTicket/>}/>
            <Route path="/my-tickets" element={auth?.role==='citizen' ? <MyTickets/> : <Navigate to="/login"/>}/>
            <Route path="/admin"      element={auth?.role==='admin'   ? <AdminDashboard/> : <Navigate to="/login"/>}/>
          </Routes>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}
