import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
export default function Login({ onLogin }){
  const [username,setUsername]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const nav=useNavigate()
  const submit=async(e)=>{ e.preventDefault(); setError(''); try{ const res=await api.login(username,password); localStorage.setItem('auth',JSON.stringify(res)); onLogin(res); nav('/blog') }catch(e){ setError(e.message) } }
  return (<div><h2>Login</h2>{error && <div style={{color:'red'}}>{error}</div>}
    <form onSubmit={submit}>
      <input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} required /><br/>
      <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required /><br/>
      <button type="submit">Login</button>
    </form></div>) }