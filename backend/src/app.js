import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const authenticateUser = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Неавторизовано' });
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return res.status(401).json({ error: 'Неавторизовано' });
  req.user = user;
  next();
};

app.get('/api/v1/projects', authenticateUser, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/v1/projects', authenticateUser, async (req, res) => {
  try {
    const { title } = req.body;
    const { data, error } = await supabase.from('projects').insert([{ title, user_id: req.user.id }]).select();
    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/v1/projects/:id/tasks', authenticateUser, async (req, res) => {
  try {
    const { data, error } = await supabase.from('tasks').select('*').eq('project_id', req.params.id);
    if (error) throw error;
    res.json(data);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/v1/tasks', authenticateUser, async (req, res) => {
  try {
    const { project_id, title, priority } = req.body;
    const { data, error } = await supabase
      .from('tasks')
      .insert([{ project_id, title, status: 'todo', priority }])
      .select();
    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.patch('/api/v1/tasks/:id', authenticateUser, async (req, res) => {
  try {
    const { data, error } = await supabase.from('tasks').update({ status: req.body.status }).eq('id', req.params.id).select();
    if (error) throw error;
    res.json(data[0]);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Сервер запрацював на порту ${PORT}`));