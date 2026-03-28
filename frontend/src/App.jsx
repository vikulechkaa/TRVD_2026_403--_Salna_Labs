import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { createClient } from '@supabase/supabase-js';

const API_BASE = 'http://localhost:5000/api/v1';
const supabase = createClient(
  'https://rykvnzepvnqkxcqcvehq.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ5a3ZuemVwdm5xa3hjcWN2ZWhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2ODE1MjMsImV4cCI6MjA5MDI1NzUyM30.Bn2fbkak_S2RIRUi9SYbF88BoDxFMVe29edzyCO6fAs'
);

const priorityTranslation = { low: 'Низька', medium: 'Середня', high: 'Висока' };

function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [priority, setPriority] = useState('medium');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      supabase.auth.getUser(token).then(({ data }) => {
        if (data.user) {
          setUser(data.user);
          fetchProjects();
        } else {
          localStorage.removeItem('token');
        }
      });
    }
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      const { data, error } = authMode === 'login' 
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
      if (error) throw error;
      localStorage.setItem('token', data.session.access_token);
      setUser(data.user);
      window.location.reload();
    } catch (err) { alert(err.message); }
  };

  const fetchProjects = async () => {
    try {
      const res = await axios.get(`${API_BASE}/projects`, getAuthHeader());
      const projectsWithStats = await Promise.all(res.data.map(async (p) => {
        const tRes = await axios.get(`${API_BASE}/projects/${p.id}/tasks`, getAuthHeader());
        const total = tRes.data.length;
        const done = tRes.data.filter(t => t.status === 'done').length;
        return { ...p, progress: total > 0 ? Math.round((done / total) * 100) : 0 };
      }));
      setProjects(projectsWithStats);
    } catch (err) { console.error(err); }
  };

  const fetchTasks = async (projectId) => {
    try {
      const res = await axios.get(`${API_BASE}/projects/${projectId}/tasks`, getAuthHeader());
      setTasks(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (newItemTitle.trim().length < 3) return;
    try {
      if (!selectedProject) {
        await axios.post(`${API_BASE}/projects`, { title: newItemTitle }, getAuthHeader());
        fetchProjects();
      } else {
        await axios.post(`${API_BASE}/tasks`, { project_id: selectedProject.id, title: newItemTitle, priority }, getAuthHeader());
        fetchTasks(selectedProject.id);
      }
      setNewItemTitle('');
      setPriority('medium');
    } catch (err) { alert(err); }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    await axios.patch(`${API_BASE}/tasks/${taskId}`, { status: newStatus }, getAuthHeader());
    fetchTasks(selectedProject.id);
    fetchProjects(); 
  };

  const filteredProjects = useMemo(() => {
    return projects.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [projects, searchTerm]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const colors = {
    bg: isDarkMode ? '#0f172a' : '#f8fafc',
    card: isDarkMode ? '#1e293b' : '#ffffff',
    text: isDarkMode ? '#f1f5f9' : '#1e293b',
    border: isDarkMode ? '#334155' : '#e2e8f0',
    input: isDarkMode ? '#334155' : '#ffffff',
    subText: isDarkMode ? '#94a3b8' : '#64748b',
    taskBg: isDarkMode ? '#334155' : '#f1f5f9',
    userChip: isDarkMode ? '#334155' : '#f1f5f9'
  };

  if (!user) {
    return (
      <div style={{...authWrapper, background: colors.bg}}>
        <div style={{...authCard, background: colors.card}}>
          <h2 style={{...authTitle, color: colors.text}}>{authMode === 'login' ? 'АВТОРИЗАЦІЯ' : 'РЕЄСТРАЦІЯ'}</h2>
          <form onSubmit={handleAuth}>
            <input type="email" placeholder="Електронна пошта" onChange={e => setEmail(e.target.value)} style={{...inputStyle, background: colors.input, color: colors.text, borderColor: colors.border}} required />
            <input type="password" placeholder="Пароль" onChange={e => setPassword(e.target.value)} style={{...inputStyle, background: colors.input, color: colors.text, borderColor: colors.border}} required />
            <button type="submit" style={mainBtn}>{authMode === 'login' ? 'УВІЙТИ' : 'СТВОРИТИ АККАУНТ'}</button>
          </form>
          <p onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} style={toggleLink}>
            {authMode === 'login' ? 'Створити новий аккаунт' : 'Вже є аккаунт? Увійти'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{...appContainer, background: colors.bg, color: colors.text}}>
      <header style={{...headerStyle, borderBottomColor: colors.border}}>
        <div style={logoArea}>
          <span style={{...logoText, color: colors.text}}>CORPFLOW</span>
          <span style={badge}>MANAGEMENT SYSTEM</span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
          <button onClick={toggleTheme} style={themeBtn}>{isDarkMode ? '☀️' : '🌙'}</button>
          <div style={{...userChip, background: colors.userChip, borderColor: colors.border}}>
            <span style={userIcon}>👤</span>
            <span style={{...userEmail, color: colors.text}}>{user.email}</span>
          </div>
          <button onClick={() => { localStorage.removeItem('token'); window.location.reload(); }} style={logoutBtn}>ВИХІД</button>
        </div>
      </header>

      <form onSubmit={handleAdd} style={topForm}>
        <input value={newItemTitle} onChange={e => setNewItemTitle(e.target.value)} placeholder={selectedProject ? "Назва завдання..." : "Назва проекту..."} style={{...inputStyle, background: colors.card, color: colors.text, borderColor: colors.border}} />
        {selectedProject && (
          <select value={priority} onChange={e => setPriority(e.target.value)} style={{...selectStyle, background: colors.card, color: colors.text, borderColor: colors.border}}>
            <option value="low">Низька</option>
            <option value="medium">Середня</option>
            <option value="high">Висока</option>
          </select>
        )}
        <button type="submit" style={mainBtn}>ДОДАТИ</button>
      </form>

      {!selectedProject ? (
        <>
          <div style={sectionHeader}>
            <h2 style={{...sectionTitle, color: colors.subText}}>АКТИВНІ ПРОЕКТИ</h2>
            <input type="text" placeholder="Пошук..." onChange={e => setSearchTerm(e.target.value)} style={{...searchStyle, background: colors.card, color: colors.text, borderColor: colors.border}} />
          </div>
          <div style={gridStyle}>
            {filteredProjects.map(p => (
              <div key={p.id} onClick={() => { setSelectedProject(p); fetchTasks(p.id); }} style={{...cardStyle, background: colors.card, borderColor: colors.border}}>
                <div style={cardHeader}>ПРОЕКТ</div>
                <h3 style={{...projectTitle, color: colors.text}}>{p.title}</h3>
                <div style={progressContainer}>
                  <div style={{...progressBg, background: isDarkMode ? '#334155' : '#f1f5f9'}}><div style={{...progressFill, width: `${p.progress}%`, background: '#3b82f6'}}></div></div>
                  <span style={{...progressText, color: colors.subText}}>{p.progress}% виконано</span>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div>
          <button onClick={() => setSelectedProject(null)} style={backBtn}>ПОВЕРНУТИСЯ</button>
          <div style={{...projectHeader, borderLeftColor: '#3b82f6'}}><h2 style={{...projectMainTitle, color: colors.text}}>{selectedProject.title}</h2></div>
          <div style={kanbanGrid}>
            {['todo', 'in-progress', 'done'].map(status => (
              <div key={status} style={{...columnStyle, background: colors.card, borderColor: colors.border}}>
                <div style={{...columnHeader, color: colors.subText}}>{status.toUpperCase()}</div>
                {tasks.filter(t => t.status === status).map(t => (
                  <div key={t.id} style={{
                    ...taskCard,
                    background: colors.taskBg,
                    borderTop: t.priority === 'high' ? '4px solid #ef4444' : t.priority === 'medium' ? '4px solid #f59e0b' : '4px solid #10b981'
                  }}>
                    <div style={taskMeta}><span style={{...taskPriorityLabel, color: colors.subText}}>{priorityTranslation[t.priority]}</span></div>
                    <div style={{...taskTitleText, color: colors.text}}>{t.title}</div>
                    <div style={{...taskActions, borderColor: colors.border}}>
                      {status !== 'todo' && <button onClick={() => updateTaskStatus(t.id, 'todo')} style={{...actionBtn, background: colors.card, color: colors.text, borderColor: colors.border}}>TO DO</button>}
                      {status !== 'in-progress' && <button onClick={() => updateTaskStatus(t.id, 'in-progress')} style={{...actionBtn, background: colors.card, color: colors.text, borderColor: colors.border}}>IN DEV</button>}
                      {status !== 'done' && <button onClick={() => updateTaskStatus(t.id, 'done')} style={{...actionBtn, background: colors.card, color: colors.text, borderRight: 'none'}}>DONE</button>}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const authWrapper = { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' };
const authCard = { padding: '40px', borderRadius: '8px', boxShadow: '0 10px 15px rgba(0,0,0,0.1)', width: '400px' };
const authTitle = { letterSpacing: '2px', fontSize: '18px', textAlign: 'center', marginBottom: '30px' };
const appContainer = { padding: '40px', maxWidth: '1400px', margin: '0 auto', fontFamily: 'sans-serif', minHeight: '100vh', transition: 'background 0.3s ease' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid', paddingBottom: '20px', marginBottom: '40px' };
const logoArea = { display: 'flex', flexDirection: 'column' };
const logoText = { fontSize: '24px', fontWeight: '900', letterSpacing: '1px' };
const badge = { fontSize: '10px', fontWeight: 'bold' };
const userChip = { display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 14px', borderRadius: '20px', border: '1px solid', transition: 'all 0.3s ease' };
const userIcon = { fontSize: '14px' };
const userEmail = { fontSize: '13px', fontWeight: '600' };
const inputStyle = { padding: '12px', borderRadius: '4px', border: '1px solid', width: '100%', fontSize: '14px' };
const selectStyle = { padding: '12px', borderRadius: '4px', border: '1px solid', fontSize: '14px' };
const mainBtn = { padding: '12px 24px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', letterSpacing: '1px', boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.3)' };
const toggleLink = { color: '#64748b', cursor: 'pointer', marginTop: '20px', fontSize: '13px', textAlign: 'center', textDecoration: 'underline' };
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' };
const cardStyle = { padding: '24px', borderRadius: '8px', border: '1px solid', cursor: 'pointer', transition: 'transform 0.2s ease' };
const cardHeader = { fontSize: '10px', fontWeight: 'bold', color: '#94a3b8', marginBottom: '8px' };
const projectTitle = { fontSize: '18px', fontWeight: '700', margin: '0 0 20px 0' };
const progressContainer = { marginTop: '10px' };
const progressBg = { height: '6px', borderRadius: '3px', overflow: 'hidden' };
const progressFill = { height: '100%', borderRadius: '3px' };
const progressText = { fontSize: '12px', fontWeight: '600' };
const kanbanGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' };
const columnStyle = { padding: '15px', borderRadius: '12px', minHeight: '600px', border: '1px solid' };
const columnHeader = { fontSize: '12px', fontWeight: '800', marginBottom: '20px', textAlign: 'center' };
const taskCard = { padding: '16px', borderRadius: '8px', marginBottom: '16px' };
const taskMeta = { display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' };
const taskPriorityLabel = { fontSize: '10px', fontWeight: 'bold' };
const taskTitleText = { fontSize: '15px', fontWeight: '500' };
const taskActions = { marginTop: '15px', display: 'flex', border: '1px solid', borderRadius: '4px', overflow: 'hidden' };
const actionBtn = { fontSize: '10px', padding: '8px 4px', cursor: 'pointer', border: 'none', borderRight: '1px solid', fontWeight: 'bold', flex: 1, letterSpacing: '0.5px', textTransform: 'uppercase' };
const logoutBtn = { background: 'transparent', color: '#ef4444', border: '1px solid #ef4444', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' };
const backBtn = { background: '#64748b', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginBottom: '20px' };
const searchStyle = { padding: '10px', width: '300px', borderRadius: '4px', border: '1px solid' };
const topForm = { display: 'flex', gap: '12px', maxWidth: '800px', margin: '0 auto 40px' };
const sectionHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const sectionTitle = { fontSize: '14px', fontWeight: '800' };
const projectHeader = { borderLeft: '4px solid', paddingLeft: '20px', marginBottom: '30px' };
const projectMainTitle = { fontSize: '28px', fontWeight: '800' };
const themeBtn = { background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer' };

export default App;