import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import BlogApp from './App.jsx'
import Auth from './pages/Auth.jsx'
import './styles.css'

const root = createRoot(document.getElementById('root'))
root.render(
	<BrowserRouter>
		<Routes>
			<Route path="/" element={<Home />} />
			<Route path="/auth" element={<Auth />} />
			<Route path="/blogs" element={<BlogApp />} />
		</Routes>
	</BrowserRouter>
)
