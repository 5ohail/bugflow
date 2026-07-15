import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Plus, Search, X, ChevronRight, CheckCircle2, 
  Clock, Trash2, Loader2
} from 'lucide-react';
import { useBugs } from '../../context/BugContext'; 
import API from '../../services/api'; 
import { Bug } from '../../types';
import './AllBugs.css';

const issueSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
  project: z.string().min(1, { message: "Please select a project." }),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
  assignee: z.string().optional(),
  description: z.string().optional(),
});

type IssueFormValues = z.infer<typeof issueSchema>;

export default function AllBugs() {
  const { bugs, loading, fetchData, setBugId, projects } = useBugs();
  
  const [selectedBug, setSelectedBug] = useState<Bug | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<IssueFormValues>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      title: '',
      project: '',
      priority: 'Medium',
      assignee: '',
      description: '',
    }
  });

  useEffect(() => {
    fetchData();
  }, []);

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const projectName = e.target.value;
    const selectedProj = projects.find(p => p.name === projectName);
    setValue('project', projectName);
    setValue('assignee', selectedProj ? selectedProj.lead : "");
  };

  const filteredBugs = bugs.filter(b => {
    const matchesFilter = filter === "All" || b.status === filter;
    const searchLower = search.toLowerCase();
    return matchesFilter && (
      b.title.toLowerCase().includes(searchLower) || 
      (b.bugId && b.bugId.toLowerCase().includes(searchLower)) ||
      b._id.toLowerCase().includes(searchLower)
    );
  });

  const handleCreateIssue = async (values: IssueFormValues) => {
    if (!values.project) return alert("Please select a project first.");
    
    setIsSubmitting(true);
    try {
      await API.post('/bugs', values);
      await fetchData(); 
      setIsModalOpen(false);
      reset();
    } catch (err: any) {
      alert("Error: " + (err.response?.data?.message || err.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Permanently delete this issue?")) {
      setBugId(id);
      if (selectedBug?._id === id) setSelectedBug(null);
    }
  };

  if (loading && bugs.length === 0) {
    return (
      <div className="loading-container">
        <Loader2 className="spin" size={40} />
        <p>Syncing bug database...</p>
      </div>
    );
  }

  return (
    <div className="all-bugs-canvas fade-in">
      <main className="main-content-area">
        <header className="page-header-v4">
          <h1 className="page-title">All Bugs</h1>
          <button className="btn-primary-main" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} /> <span>New Issue</span>
          </button>
        </header>

        {/* Stats Section */}
        <section className="quick-stats-grid">
          <div className="q-stat-card">
            <label>Open Issues</label>
            <div className="q-val-row">
              <span className="q-value">{bugs.filter(b => b.status !== 'Resolved').length}</span>
              <span className="q-badge-label warn">Active</span>
            </div>
          </div>
          <div className="q-stat-card">
            <label>Critical Blockers</label>
            <div className="q-val-row">
              <span className="q-value">{bugs.filter(b => b.priority === 'Critical').length}</span>
              <span className="q-badge-label danger">High Risk</span>
            </div>
          </div>
        </section>

        {/* Toolbar */}
        <div className="toolbar-v4">
          <div className="search-box-container">
            <Search size={18} className="search-icon-v4" />
            <input 
              type="text" 
              className="search-input-v4"
              placeholder="Search ID or Title..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-wrapper-v4">
            <div className="filter-tabs-v4">
              {['All', 'Open', 'In Progress', 'Resolved'].map(s => (
                <button 
                  key={s} 
                  className={`tab-item-v4 ${filter === s ? 'active' : ''}`}
                  onClick={() => setFilter(s)}
                >{s}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Bug Table */}
        <div className="table-container-v4">
          <table className="table-v4">
            <thead>
              <tr>
                <th className="col-check"><input type="checkbox" className="custom-check-v4" /></th>
                <th>Issue</th>
                <th className="hide-tablet">Lead Assignee</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBugs.map(bug => (
                <tr key={bug._id} onClick={() => setSelectedBug(bug)}>
                  <td className="col-check" onClick={e => e.stopPropagation()}>
                    <input type="checkbox" className="custom-check-v4" />
                  </td>
                  <td>
                    <div className="issue-info-v4">
                      <span className="issue-id-tag">{bug.bugId || bug._id.slice(-5).toUpperCase()}</span>
                      <span className="issue-title-text">{bug.title}</span>
                    </div>
                  </td>
                  <td className="hide-tablet">
                    <div className="assignee-row-v4">
                      <div className="avatar-circle-v4">{bug.assignee?.[0] || 'L'}</div>
                      <span>{bug.assignee}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-pill-v4 ${bug.status.toLowerCase().replace(" ", "")}`}>
                      {bug.status === 'Resolved' ? <CheckCircle2 size={12}/> : <Clock size={12}/>}
                      {bug.status}
                    </span>
                  </td>
                  <td className="text-right" onClick={e => e.stopPropagation()}>
                    <button className="btn-action-v4 delete" onClick={() => handleDelete(bug._id)}>
                      <Trash2 size={16}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* NEW ISSUE MODAL */}
      {isModalOpen && (
        <div className="modal-overlay-v4" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card-v4" onClick={e => e.stopPropagation()}>
            <div className="modal-header-v4">
              <h2>Report New Issue</h2>
              <button className="btn-close-v4" onClick={() => setIsModalOpen(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit(handleCreateIssue)} noValidate>
              <div className="modal-body-v4">
                <div className="form-group-v4">
                  <label htmlFor="issueTitle">Issue Title</label>
                  <input id="issueTitle" {...register('title')} />
                  {errors.title && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.title.message}</span>}
                </div>
                
                <div className="form-row-v4">
                  <div className="form-group-v4">
                    <label htmlFor="issueProject">Project</label>
                    <select id="issueProject" {...register('project')} onChange={handleProjectChange}>
                      <option value="">Select Project</option>
                      {projects.map(p => <option key={p._id} value={p.name}>{p.name}</option>)}
                    </select>
                    {errors.project && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.project.message}</span>}
                  </div>
                  <div className="form-group-v4">
                    <label htmlFor="issuePriority">Priority</label>
                    <select id="issuePriority" {...register('priority')}>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                    {errors.priority && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.priority.message}</span>}
                  </div>
                </div>

                <div className="form-group-v4">
                  <label htmlFor="issueAssignee">Assignee (Project Tech Lead)</label>
                  <input 
                    id="issueAssignee"
                    readOnly 
                    className="readonly-field" 
                    {...register('assignee')}
                    placeholder="Assignee will be set by project selection" 
                  />
                </div>

                <div className="form-group-v4">
                  <label htmlFor="issueDesc">Description</label>
                  <textarea id="issueDesc" rows={3} {...register('description')} />
                </div>
              </div>
              <div className="modal-footer-v4">
                <button type="button" className="btn-text-v4" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary-main" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 size={18} className="spin"/> : 'Create Issue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILS SIDEBAR */}
      {selectedBug && (
        <div className="sidebar-overlay-v4" onClick={() => setSelectedBug(null)}>
          <aside className="sidebar-panel-v4" onClick={e => e.stopPropagation()}>
            <div className="sidebar-header-v4">
              <button className="btn-close-v4" onClick={() => setSelectedBug(null)}><X size={20}/></button>
              <div className="sidebar-breadcrumb"><span>{selectedBug.bugId || "ISSUE"}</span> <ChevronRight size={14} /> <span>Details</span></div>
            </div>
            <div className="sidebar-body-v4">
              <span className={`priority-tag-v4 ${(selectedBug.priority || 'low').toLowerCase()}`}>{selectedBug.priority}</span>
              <h2>{selectedBug.title}</h2>
              <div className="sidebar-meta-v4">
                <div className="meta-item-v4"><label>Lead Assignee:</label> <span>{selectedBug.assignee || 'Unassigned'}</span></div>
                <div className="meta-item-v4"><label>Project:</label> <span>{typeof selectedBug.projectId === 'object' ? selectedBug.projectId?.name : (selectedBug.project || 'General')}</span></div>
              </div>
              <p className="sidebar-desc-v4">{selectedBug.description}</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
