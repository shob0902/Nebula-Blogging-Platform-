import React from 'react'
import { Link } from 'react-router-dom'

export default function Home(){
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-black text-white">
      <div className="max-w-4xl mx-auto p-10 text-center">
        <h1 className="text-5xl font-extrabold mb-4 tracking-tight">Nebula Blog</h1>
        <p className="text-lg text-slate-300 mb-8">A futuristic, document-first blogging platform powered by MongoDB.</p>

        <div className="space-y-6">
          <Link to="/auth" className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-400 to-cyan-300 text-slate-900 rounded-2xl font-semibold shadow-xl transform hover:scale-105 transition">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Start Blogging
          </Link>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
            <h3 className="text-xl font-semibold mb-2">Features</h3>
            <ul className="text-slate-300 text-left list-inside list-disc space-y-1">
              <li>Create, read, edit and delete blog posts</li>
              <li>Search by author and filter by tags</li>
              <li>Responsive, futuristic UI with glassmorphism</li>
            </ul>
          </div>
        </div>

        <p className="mt-8 text-sm text-slate-400">Made with MongoDB</p>
      </div>
    </div>
  )
}
