import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function Auth(){
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    try{
      const url = isLogin ? `${API_URL}/auth/login` : `${API_URL}/auth/register`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const data = await res.json()
      if(!res.ok){
        setError(data.error || 'Auth failed')
        return
      }

      if(isLogin){
        localStorage.setItem('token', data.token)
        localStorage.setItem('username', data.user.username)
      } else {
        // on successful register, auto-login
        const loginRes = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        })
        const loginData = await loginRes.json()
        if(loginRes.ok){
          localStorage.setItem('token', loginData.token)
          localStorage.setItem('username', loginData.user.username)
        }
      }

      navigate('/blogs')
    }catch(err){
      console.error(err)
      setError('Network error')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-black text-white">
      <div className="w-full max-w-md p-8 glass rounded-xl">
        <h2 className="text-2xl font-bold mb-4">{isLogin ? 'Login' : 'Create account'}</h2>
        {error && <div className="mb-3 p-2 bg-red-800/40 rounded">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-300 mb-1">Username</label>
            <input className="w-full px-4 py-2 rounded-lg text-slate-900" value={username} onChange={(e)=>setUsername(e.target.value)} placeholder="username" required />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Password</label>
            <input type="password" className="w-full px-4 py-2 rounded-lg text-slate-900" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="password" required />
          </div>

          <div className="flex gap-3">
            <button className="flex-1 px-4 py-2 bg-indigo-600 rounded-lg">{isLogin ? 'Login' : 'Sign up'}</button>
            <button type="button" onClick={()=>setIsLogin(!isLogin)} className="px-4 py-2 bg-white/6 rounded-lg">{isLogin ? 'Sign up' : 'Login'}</button>
          </div>
        </form>

        <p className="mt-4 text-sm text-slate-300">By creating an account you can create and manage your own blogs. Your UI preferences will be saved locally.</p>
      </div>
    </div>
  )
}
