const PHP_BASE=import.meta.env.VITE_PHP_BASE||'http://127.0.0.1:8000/controllers'
function authHeader(){ const raw=localStorage.getItem('auth'); if(!raw) return {}; try{ const {token}=JSON.parse(raw); return token?{'Authorization':`Bearer ${token}`}:{}}catch{return{} }}
async function request(path,options={}){
  const res=await fetch(`${PHP_BASE}${path}`,{ headers:{'Content-Type':'application/json',...authHeader(),...(options.headers||{})}, credentials:'include', ...options })
  const text=await res.text(); let body; try{ body=JSON.parse(text) }catch{ body=text }
  if(!res.ok) throw new Error(body?.message||body?.error||res.statusText); return body
}
export default {
  login:(u,p)=>request('/login.php',{method:'POST',body:JSON.stringify({username:u,password:p})}),
  listPosts:()=>request('/posts.php'),
  createPost:(t,c)=>request('/posts.php',{method:'POST',body:JSON.stringify({title:t,content:c})}),
  updatePost:(id,t,c)=>request(`/posts.php?id=${id}`,{method:'PUT',body:JSON.stringify({title:t,content:c})}),
  deletePost:(id)=>request(`/posts.php?id=${id}`,{method:'DELETE'}),
  listUsers:()=>request('/users.php'),
  createUser:(u,p,a=false)=>request('/users.php',{method:'POST',body:JSON.stringify({username:u,password:p,is_admin:a})}),
  updateUser:(id,data)=>request(`/users.php?id=${id}`,{method:'PUT',body:JSON.stringify(data)}),
}