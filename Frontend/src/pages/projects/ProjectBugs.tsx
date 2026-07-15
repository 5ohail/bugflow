import React, { useState, useMemo } from 'react';
import { RotateCcw, Trash2, Plus, Filter, ChevronLeft, X, Loader2 } from 'lucide-react';
import './ProjectBugs.css';
import { useBugs } from '../../context/BugContext';
import { Project, Bug, BugStatus, BugPriority } from '../../types';

interface ProjectBugsProps {
  project: Project;
  onBack: () => void;
}

export default function ProjectBugs({ project, onBack }: ProjectBugsProps) {
  const { bugs, loading, addBug, updateBug, deleteBug } = useBugs();
  
  const [filter, setFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<{ title: string; priority: BugPriority }>({ title: '', priority: 'Medium' });
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const statuses: BugStatus[] = ['Open', 'In Progress', 'Resolved'];

  const projectSpecificBugs = useMemo(() => {
    return bugs.filter(bug => {
      const bugProjectId = typeof bug.projectId === 'object' ? bug.projectId._id : bug.projectId;
      return bugProjectId === project._id;
    });
  }, [bugs, project._id]);

  const filteredBugs = filter === 'All' 
    ? projectSpecificBugs 
    : projectSpecificBugs.filter(b => b.status === filter);

  const handleRotateStatus = async (bug: Bug) => {
    const currentIndex = statuses.indexOf(bug.status);
    const nextIndex = (currentIndex + 1) % statuses.length;
    const nextStatus = statuses[nextIndex];
    
    await updateBug(bug._id, { status: nextStatus });
  };

  const handleDelete = async (bugId: string) => {
    if (window.confirm("Are you sure you want to permanently delete this issue?")) {
      setDeletingId(bugId);
      const result = await deleteBug(bugId);
      if (!result.success) {
        alert(result.message);
      }
      setDeletingId(null);
    }
  };

  const handleAddIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const success = await addBug({
      title: formData.title,
      priority: formData.priority,
      project: project._id,
      status: 'Open'
    });

    if (success) {
      setIsModalOpen(false);
      setFormData({ title: '', priority: 'Medium' });
    }
    setIsSubmitting(false);
  };

  if (loading && bugs.length === 0) return <div className="loading-screen">Loading Project Issues...</div>;

  return (
    <div className="bugs-container fade-in">
      <header className="bugs-header-main">
        <div className="header-left-side">
          <button className="back-btn-premium" onClick={onBack}>
            <ChevronLeft size={18} />
            <span>Portfolio</span>
          </button>
          <div className="title-wrapper">
            <h1>{project?.name || 'Project'}</h1>
            <span className="issue-count">{filteredBugs.length} Issues</span>
          </div>
        </div>

        <div className="header-right-side">
          <div className="filter-dropdown">
            <Filter size={14} className="filter-icon" />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All Status</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
          <button className="new-issue-btn" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} />
            <span className="btn-text-new">New Issue</span>
          </button>
        </div>
      </header>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Report New Issue</h2>
              <button className="circle-btn" onClick={() => setIsModalOpen(false)}><X size={18}/></button>
            </div>
            
            <form onSubmit={handleAddIssue}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="issueSummary">Issue Summary</label>
                  <input 
                    id="issueSummary"
                    required 
                    autoFocus
                    placeholder="e.g., Search bar results not loading" 
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="priorityLevel">Priority Level</label>
                  <select 
                    id="priorityLevel"
                    value={formData.priority}
                    onChange={e => setFormData({...formData, priority: e.target.value as BugPriority})}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-text" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="new-issue-btn" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="spin" size={18} /> : 'Create Issue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-card-premium">
        <table className="bugs-table-final">
          <thead>
            <tr>
              <th className="col-id">ISSUE ID</th>
              <th className="col-summary">SUMMARY</th>
              <th className="col-prio">PRIORITY</th>
              <th className="col-status">STATUS</th>
              <th className="col-actions">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredBugs.map((bug) => (
              <tr key={bug._id} className={bug.status === 'Resolved' ? 'resolved-row' : ''}>
                <td className="cell-id"><code>{bug.bugId || bug._id.slice(-6).toUpperCase()}</code></td>
                <td className="cell-summary"><span className="bug-title-text">{bug.title}</span></td>
                <td className="cell-prio">
                  <span className={`prio-tag ${(bug.priority || 'low').toLowerCase()}`}>{bug.priority}</span>
                </td>
                <td className="cell-status">
                  <span className={`status-pill ${(bug.status || 'open').toLowerCase().replace(/\s/g, "")}`}>{bug.status}</span>
                </td>
                <td className="cell-actions">
                  <div className="action-group">
                    <button 
                      className="circle-btn" 
                      title="Rotate Status" 
                      onClick={() => handleRotateStatus(bug)}
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button 
                      className="circle-btn delete" 
                      title="Delete"
                      disabled={deletingId === bug._id}
                      onClick={() => handleDelete(bug._id)}
                    >
                      {deletingId === bug._id ? <Loader2 className="spin" size={16} /> : <Trash2 size={16} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredBugs.length === 0 && <div className="empty-state-table">No issues found for this project.</div>}
      </div>
    </div>
  );
}
