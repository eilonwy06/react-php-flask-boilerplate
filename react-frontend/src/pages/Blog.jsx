import React, { useEffect, useState } from 'react'
import api from '../lib/api'
export default function Blog({ user }){
  const [posts,setPosts]=useState([]); const [title,setTitle]=useState(''); const [content,setContent]=useState(''); const [error,setError]=useState('')
  const load=async()=>{ try{ setPosts(await api.listPosts()) }catch(e){ setError(e.message) } }
  useEffect(()=>{ load() },[])
  const canCreate=!!user; const isAdmin=user?.is_admin
  const create=async(e)=>{ e.preventDefault(); try{ await api.createPost(title,content); setTitle(''); setContent(''); await load() }catch(e){ setError(e.message) } }
  const del=async(id)=>{ if(!confirm('Delete post?')) return; try{ await api.deletePost(id); await load() }catch(e){ setError(e.message) } }
  return (<div>
    <h2>Blog</h2>
    {error && <div style={{color:'red'}}>{error}</div>}
    {canCreate && (<form onSubmit={create} style={{marginBottom:'16px'}}>
      <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} required /><br/>
      <textarea placeholder="Content" value={content} onChange={e=>setContent(e.target.value)} required rows={4} cols={40} /><br/>
      <button type="submit">Create</button></form>)}
    <ul>{posts.map(p=>(<li key={p.id} style={{marginBottom:'8px'}}>
      <b>{p.title}</b> — by {p.author?.username||'unknown'}
      <div>{p.content}</div>
      {isAdmin && (<button onClick={()=>del(p.id)} style={{marginTop:'6px'}}>Delete</button>)}
    </li>))}</ul>
  </div>) }