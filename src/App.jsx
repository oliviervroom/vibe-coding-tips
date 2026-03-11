import React, { useState, useEffect } from 'react';
import {
  ChevronUp,
  PlusCircle,
  X,
  Sparkles,
  Terminal,
  Cpu,
  Network,
  FileCode2,
  Zap,
  Workflow,
  Trash2,
  LogIn,
  LogOut
} from 'lucide-react';
import { supabase } from './supabaseClient';
import './index.css';

const CATEGORIES = [
  { id: 'prompting', label: 'Prompting', icon: <Terminal size={14} /> },
  { id: 'model-selection', label: 'Model Selection', icon: <Cpu size={14} /> },
  { id: 'parallel-agents', label: 'Parallel Agent Teams', icon: <Network size={14} /> },
  { id: 'agents-md', label: 'agents.md', icon: <FileCode2 size={14} /> },
  { id: 'skills', label: 'Skills', icon: <Zap size={14} /> },
  { id: 'workflow', label: 'Workflow', icon: <Workflow size={14} /> }
];

function App() {
  const [tips, setTips] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Auth State
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState(CATEGORIES[0].id);

  // Track votes locally
  const [votedTips, setVotedTips] = useState(() => {
    const saved = localStorage.getItem('votedTips');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    fetchTips();

    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('votedTips', JSON.stringify(votedTips));
  }, [votedTips]);

  const fetchTips = async () => {
    try {
      const { data, error } = await supabase
        .from('tips')
        .select('*')
        .order('upvotes', { ascending: false });

      if (error) throw error;
      setTips(data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tips:', error);
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      setIsAuthModalOpen(false);
      setEmail('');
      setPassword('');
    } catch (error) {
      alert(error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this practice?")) return;
    try {
      const { error } = await supabase
        .from('tips')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setTips(currentTips => currentTips.filter(t => t.id !== id));
    } catch (error) {
      console.error("Error deleting tip:", error);
      alert("Error deleting tip. Make sure RLS is configured to allow authenticated deletes.");
    }
  };

  const handleUpvote = async (tip) => {
    const hasVoted = votedTips[tip.id];
    const newUpvotes = hasVoted ? tip.upvotes - 1 : tip.upvotes + 1;

    // Optimistic UI update
    setTips(currentTips =>
      currentTips.map(t => t.id === tip.id ? { ...t, upvotes: newUpvotes } : t)
    );

    // Update local storage voted state
    setVotedTips(prev => {
      const newVoted = { ...prev };
      if (hasVoted) {
        delete newVoted[tip.id];
      } else {
        newVoted[tip.id] = true;
      }
      return newVoted;
    });

    // Server update
    try {
      const { error } = await supabase
        .from('tips')
        .update({ upvotes: newUpvotes })
        .eq('id', tip.id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating upvote:', error);
      // Revert on error
      fetchTips();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    const newTip = {
      title: newTitle,
      description: newDesc,
      category: newCat,
      upvotes: 1
    };

    try {
      const { data, error } = await supabase
        .from('tips')
        .insert([newTip])
        .select();

      if (error) throw error;

      const savedTip = data[0];

      // Auto-mark as voted by creator
      setVotedTips(prev => ({ ...prev, [savedTip.id]: true }));
      setTips(prevTips => [...prevTips, savedTip]);

      setIsModalOpen(false);
      setNewTitle('');
      setNewDesc('');
    } catch (error) {
      console.error('Error submitting tip:', error);
      alert('Error saving to database. Did you run the SQL script?');
    }
  };

  const sortedAndFilteredTips = tips
    .filter(t => activeFilter === 'all' || t.category === activeFilter)
    .sort((a, b) => b.upvotes - a.upvotes);

  return (
    <>
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>

      {/* Top utility bar */}
      <div style={{ position: 'absolute', top: '1rem', right: '2rem', zIndex: 100 }}>
        {session ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Admin View</span>
            <button className="auth-btn" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        ) : (
          <button className="auth-btn" onClick={() => setIsAuthModalOpen(true)}>
            <LogIn size={16} /> Admin Login
          </button>
        )}
      </div>

      <div className="dashboard-container">
        <div className="header-section">
          <div className="header-text">
            <h1>Codex Best Practices</h1>
            <p>
              The community-driven board for agentic programming. Upvote the best paradigms
              for workflows, agent steering, and prompt engineering.
            </p>
          </div>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            <PlusCircle size={20} />
            Submit Practice
          </button>
        </div>

        <div className="glass-panel">
          <div className="tabs-scroll">
            <button
              className={`filter-tab ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All Categories
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`filter-tab ${activeFilter === cat.id ? 'active' : ''}`}
                onClick={() => setActiveFilter(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              Loading practices from Supabase...
            </div>
          ) : (
            <div className="tips-list">
              {sortedAndFilteredTips.map((tip) => {
                const catInfo = CATEGORIES.find(c => c.id === tip.category);
                const hasVoted = !!votedTips[tip.id];

                return (
                  <div className="tip-card" key={tip.id} style={{ position: 'relative' }}>
                    <div className="upvote-section">
                      <button
                        className={`upvote-btn ${hasVoted ? 'voted' : ''}`}
                        onClick={() => handleUpvote(tip)}
                      >
                        <ChevronUp strokeWidth={3} size={28} />
                      </button>
                      <span className="upvote-count">{tip.upvotes}</span>
                    </div>

                    <div className="tip-content">
                      <div className="tip-header">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <h2>{tip.title}</h2>
                          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                            <span className={`badge ${tip.category}`}>
                              <span style={{ marginRight: '4px', display: 'inline-flex' }}>{catInfo?.icon}</span>
                              {catInfo?.label}
                            </span>
                          </div>
                        </div>
                        {session && (
                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(tip.id)}
                            title="Delete practice"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                      <p className="tip-description" style={{ marginTop: '0.5rem' }}>{tip.description}</p>
                    </div>
                  </div>
                )
              })}

              {sortedAndFilteredTips.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  <Sparkles size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                  <p>No best practices submitted for this category yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Auth Modal */}
      {isAuthModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <button className="modal-close" onClick={() => setIsAuthModalOpen(false)}>
              <X size={24} />
            </button>

            <h2 style={{ marginBottom: '1.5rem' }}>Admin Login</h2>

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn-primary">Login</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submission Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <button className="modal-close" onClick={() => setIsModalOpen(false)}>
              <X size={24} />
            </button>

            <h2 style={{ marginBottom: '1.5rem' }}>Submit Best Practice</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Anchor Prompts with File Paths"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  className="form-select"
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id} style={{ color: '#000' }}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Description (Markdown supported in spirit!)</label>
                <textarea
                  className="form-textarea"
                  placeholder="Describe the best practice and why it improves agentic workflow..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Submit Practice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
