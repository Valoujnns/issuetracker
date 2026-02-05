import { useReducer, useEffect, useState } from 'react'
import { issueReducer, initialState} from './issueReducer'
import './App.css'

interface Issue {
  id: number;
  title: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
}

const API_URL = 'http://localhost:3001';

function App() {
  const [state, dispatch] = useReducer(issueReducer, initialState);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'DONE'>('ALL');

  const fetchIssues = async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const response = await fetch(`${API_URL}/issues`);
      if (!response.ok) throw new Error('Erreur de chargement');
      const data = await response.json();
      dispatch({ type: 'FETCH_SUCCESS', payload: data });
    } catch (error) {
      dispatch({ type: 'FETCH_ERROR', payload: 'Impossible de charger les issues' });
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !description.trim()) return;

    try {
      const response = await fetch(`${API_URL}/issues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, priority })
      });

      if (!response.ok) throw new Error('Erreur de création');
      
      const newIssue = await response.json();
      dispatch({ type: 'ADD_ISSUE', payload: newIssue });
      
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
    } catch (error) {
      alert('Erreur lors de la création');
    }
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const response = await fetch(`${API_URL}/issues/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error('Erreur de mise à jour');
      
      dispatch({ type: 'UPDATE_STATUS', payload: { id, status: newStatus } });
    } catch (error) {
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Voulez-vous vraiment supprimer cette issue ?')) return;

    try {
      const response = await fetch(`${API_URL}/issues/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Erreur de suppression');
      
      dispatch({ type: 'DELETE_ISSUE', payload: id });
    } catch (error) {
      alert('Erreur lors de la suppression');
    }
  };

  const filteredIssues = filter === 'ALL' 
    ? state.issues 
    : state.issues.filter(issue => issue.status === filter);

  return (
    <div className="container">
      <h1>Issue Tracker</h1>

      <div className="card">
        <h2>Créer une issue</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Titre</label>
            <input
              type="text"
              placeholder="Entrer votre problème"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              placeholder="Décris le problème..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
            />
          </div>

          <div className="form-group">
            <label>Priorité</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as any)}>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>

          <button type="submit" className="btn-primary">Créer</button>
        </form>
      </div>

      <div className="card">
        <div className="issues-header">
          <div>
            <h2>Issues</h2>
            <span className="count">{filteredIssues.length} affichée(s)</span>
          </div>
          <div className="issues-actions">
            <select value={filter} onChange={(e) => setFilter(e.target.value as any)}>
              <option value="ALL">Tous</option>
              <option value="OPEN">OPEN</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="DONE">DONE</option>
            </select>
            <button onClick={fetchIssues} className="btn-refresh">Refresh</button>
          </div>
        </div>

        {state.loading && <p className="loading">Chargement...</p>}
        {state.error && <p className="error">{state.error}</p>}

        <div className="issues-list">
          {filteredIssues.map(issue => (
            <div key={issue.id} className="issue-card">
              <div className="issue-content">
                <h3>{issue.title}</h3>
                <p>{issue.description}</p>
                <div className="issue-badges">
                  <span className={`badge badge-${issue.status.toLowerCase()}`}>
                    {issue.status}
                  </span>
                  <span className={`badge badge-${issue.priority.toLowerCase()}`}>
                    {issue.priority}
                  </span>
                </div>
              </div>
              <div className="issue-actions">
                <select 
                  value={issue.status} 
                  onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="DONE">DONE</option>
                </select>
                <button 
                  onClick={() => handleDelete(issue.id)}
                  className="btn-delete"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredIssues.length === 0 && !state.loading && (
          <p className="empty">Aucune issue pour le moment</p>
        )}
      </div>
    </div>
  );
}

export default App;