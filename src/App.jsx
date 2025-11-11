import React, { useState, useEffect } from 'react';
import { Trash2, Edit, Plus, X, Search, Tag } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getAuthHeaders() {
  const token = localStorage.getItem('token')
  if (token) return { Authorization: `Bearer ${token}` }
  return {}
}

export default function BlogApp() {
  const [blogs, setBlogs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [error, setError] = useState(null);
  const [searchAuthor, setSearchAuthor] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    author: '',
    tags: ''
  });

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async (author = '') => {
    try {
      setError(null);
      const url = author ? `${API_URL}/blogs?author=${encodeURIComponent(author)}` : `${API_URL}/blogs`;
      const response = await fetch(url, { headers: { ...getAuthHeaders() } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setBlogs(data.blogs || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      setError('Failed to fetch blogs. Make sure the backend is running.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const blogData = {
      title: formData.title,
      content: formData.content,
      author: formData.author,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
    };

    try {
      const url = editingBlog 
        ? `${API_URL}/blogs/${editingBlog.id}`
        : `${API_URL}/blogs`;
      
      const method = editingBlog ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify(blogData)
      });

      if (response.ok) {
        fetchBlogs();
        resetForm();
        alert(editingBlog ? 'Blog updated!' : 'Blog created!');
      } else {
        const err = await response.json();
        console.error('Save failed', err);
        alert(err.error || 'Failed to save blog');
      }
    } catch (error) {
      console.error('Error saving blog:', error);
      alert('Failed to save blog');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this blog?')) return;

    try {
      const response = await fetch(`${API_URL}/blogs/${id}`, {
        method: 'DELETE',
        headers: { ...getAuthHeaders() }
      });

      if (response.ok) {
        fetchBlogs();
        // minor UX: show short confirmation
        setError(null);
        console.info('Blog deleted');
      } else {
        const err = await response.json();
        setError(err.error || 'Failed to delete blog');
      }
    } catch (error) {
      console.error('Error deleting blog:', error);
      setError('Failed to delete blog');
    }
  };

  const handleEdit = (blog) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      content: blog.content,
      author: blog.author,
      tags: blog.tags ? blog.tags.join(', ') : ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ title: '', content: '', author: '', tags: '' });
    setEditingBlog(null);
    setShowForm(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBlogs(searchAuthor);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-black text-white">
      <div className="max-w-6xl mx-auto p-6">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-extrabold neon mb-2">MongoDB Blog Platform</h1>
            <div>
              {localStorage.getItem('token') ? (
                <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('username'); window.location.reload() }} className="px-4 py-2 bg-white/6 text-white rounded-lg">Logout</button>
              ) : (
                <a href="/auth" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Login</a>
              )}
            </div>
          </div>
          <p className="text-slate-300">Flexible Document-Based Blogging System</p>
        </header>

        {error && (
          <div className="mb-6 p-4 rounded-lg glass border-red-300/30 bg-red-900/30 text-red-100">
            {error}
          </div>
        )}

        <div className="mb-6 flex gap-4 items-center">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder="Search by author..."
              value={searchAuthor}
              onChange={(e) => setSearchAuthor(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
            >
              <Search size={20} />
              Search
            </button>
            {searchAuthor && (
              <button
                type="button"
                onClick={() => {
                  setSearchAuthor('');
                  fetchBlogs();
                }}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
              >
                Clear
              </button>
            )}
          </form>
          
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-2 bg-gradient-to-r from-indigo-400 to-cyan-300 text-slate-900 rounded-2xl flex items-center gap-2 font-semibold shadow-lg"
          >
            {showForm ? <X size={20} /> : <Plus size={20} />}
            {showForm ? 'Cancel' : 'New Blog'}
          </button>
        </div>

        {showForm && (
          <div className="glass rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold neon mb-4 text-white">
              {editingBlog ? 'Edit Blog' : 'Create New Blog'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter blog title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Author
                </label>
                <input
                  type="text"
                  required
                  value={formData.author}
                  onChange={(e) => setFormData({...formData, author: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Content
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  rows="6"
                  placeholder="Write your blog content here..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({...formData, tags: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="technology, programming, web"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-indigo-400 to-cyan-300 text-slate-900 rounded-2xl font-semibold"
                >
                  {editingBlog ? 'Update Blog' : 'Create Blog'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-2 bg-white/6 text-white rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-6">
          {blogs.length === 0 ? (
            <div className="glass rounded-lg p-8 text-center">
              <p className="text-slate-300 text-lg">No blogs found. Create your first blog post!</p>
            </div>
          ) : (
            blogs.map((blog) => (
              <div key={blog.id} className="glass rounded-lg p-6 hover:shadow-xl transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold neon mb-2">{blog.title}</h3>
                    <p className="text-sm text-slate-300">
                      By <span className="font-medium">{blog.author}</span> • {new Date(blog.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(blog)}
                      className="p-2 bg-white/6 text-white rounded-lg"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(blog.id)}
                      className="p-2 bg-white/6 text-white rounded-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <p className="text-slate-200 mb-4 whitespace-pre-wrap">{blog.content}</p>

                {blog.tags && blog.tags.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <Tag size={16} className="text-slate-400" />
                    {blog.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-indigo-800/40 text-indigo-200 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
