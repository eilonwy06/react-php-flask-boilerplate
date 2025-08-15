import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Blog from './pages/Blog'
import Login from './pages/Login'
import Admin from './pages/Admin'
export default function App(){
  const [user,setUser]=useState(null); const nav=useNavigate()
  useEffect(()=>{ const raw=localStorage.getItem('auth'); if(raw){ try{ setUser(JSON.parse(raw)) }catch{}}},[])
  const logout=()=>{ localStorage.removeItem('auth'); setUser(null); nav('/') }
  return (<div>
    <nav style={{display:'flex',padding:'10px',borderBottom:'1px solid #ddd',alignItems:'center'}}>
      <div style={{flex:1}}><Link to="/">Home</Link></div>
      <div style={{display:'flex',gap:'16px',alignItems:'center'}}>
        <Link to="/blog">Blog</Link>
        {!user && <Link to="/login">Login</Link>}
        {user && <>
          <Link to="/admin">Admin</Link>
          <button onClick={logout}>Logout</button>
          <span title={user.username} style={{border:'1px solid #ccc',borderRadius:'50%',padding:'6px 10px'}}>
            {user.username[0].toUpperCase()}
          </span>
        </>}
      </div>
    </nav>
    <div style={{padding:'16px'}}>
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/blog" element={<Blog user={user}/>}/>
        <Route path="/login" element={<Login onLogin={setUser}/>}/>
        <Route path="/admin" element={<Admin user={user}/>}/>
      </Routes>
    </div>
  </div>)}