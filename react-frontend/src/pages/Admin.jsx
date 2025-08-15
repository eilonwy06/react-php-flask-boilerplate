import React, { useEffect, useState } from 'react'
import api from '../lib/api'
export default function Admin({ user }){
  const [users,setUsers]=useState([]); const [u,setU]=useState({username:'',password:'',is_admin:false}); const [error,setError]=useState('')
  const isAdmin=user?.is_admin; if(!isAdmin) return <div>Admin only</div>
  const load=async()=>{ try{ setUsers(await api.listUsers()) }catch(e){ setError(e.message) } }
  useEffect(()=>{ load() },[])
  const create=async(e)=>{ e.preventDefault(); try{ await api.createUser(u.username,u.password,u.is_admin); setU({username:'',password:'',is_admin:false}); await load() }catch(e){ setError(e.message) } }
  return (<div><h2>Admin Tools</h2>{error && <div style={{color:'red'}}>{error}</div>}
    <h3>Create user</h3>
    <form onSubmit={create}>
      <input placeholder="Username" value={u.username} onChange={e=>setU({...u,username:e.target.value})} required />
      <input type="password" placeholder="Password" value={u.password} onChange={e=>setU({...u,password:e.target.value})} required />
      <label><input type="checkbox" checked={u.is_admin} onChange={e=>setU({...u,is_admin:e.target.checked})}/> Admin</label>
      <button type="submit">Create</button>
    </form>
    <h3>Users</h3>
    <ul>{users.map(user=>(<li key={user.id}>{user.username} {user.is_admin && '(admin)'}</li>))}</ul>
  </div>) }