import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import BugDetailView from './BugDetailedView';
import { 
  LockKeyholeOpen, 
  AreaChart, 
  Flame, 
  BadgeCheck,
  Search,
  Plus,
  Loader2,
  X
} from 'lucide-react';
import "./Dashboard.css";
import { useBugs } from '../../context/BugContext';
import { Bug } from '../../types';

const ICONS = {
  blue: <AreaChart size={32} />,
  orange: <LockKeyholeOpen size={32} />,
  red: <Flame size={32} />,
  green: <BadgeCheck size={32} />,
  Search : <Search size={16} />,
  Plus: <Plus size={20} />
}

const bugSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
  project: z.string().min(1, { message: "Please select a project." }),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
});

type BugFormValues = z.infer<typeof bugSchema>;

export default function Dashboard() {
  const { bugs, projects, loading, addBug, updateBug, fetchData } = useBugs();
  
  const [filter, setFilter] = useState("");
  const [selectedBug, setSelectedBug] = useState<Bug | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmittingBug, setIsSubmittingBug] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<BugFormValues>({
    resolver: zodResolver(bugSchema),
    defaultValues: {
      title: '',
      project: '',
      priority: 'Medium',
    }
  });

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleReportBug = async (values: BugFormValues) => {
    setIsSubmittingBug(true);
    try {
      const success = await addBug(values);
      if (success) {
        setIsModalOpen(false);
        reset();
      }
    } catch (err) {
      console.error(err);
      alert("Failed to report bug.");
    } finally {
      setIsSubmittingBug(false);
    }
  };

  const filteredBugs = bugs.filter(bug => {
    const title = bug.title?.toLowerCase() || "";
    const status = bug.status?.toLowerCase() || "";
    const searchTerm = filter.toLowerCase();
    return title.includes(searchTerm) || status.includes(searchTerm);
  });

  if (loading && bugs.length === 0) {
    return <div className="loading-screen">Loading your workspace...</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Dashboard</h1>
          <p className="header-sub">Manage and track vulnerabilities.</p>
        </div>
        
        <div className="header-actions">
          <div className="search-wrapper">
            <div className='search-icon-dashboard'>{ICONS.Search}</div>
            <input 
              type="text" 
              placeholder="Search issues..." 
              onChange={(e) => setFilter(e.target.value)} 
            />
          </div>
          <button className="btn-primary report-btn" onClick={() => setIsModalOpen(true)}>
            <span className="btn-icon">{ICONS.Plus}</span>
            <span className="btn-label">Report Bug</span>
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <StatCard title="Total" value={bugs.length} icon={ICONS.blue} color="blue" />
        <StatCard title="Open" value={bugs.filter(b => (b.status || '').toLowerCase() === 'open').length} icon={ICONS.orange} color="orange" />
        <StatCard title="Critical" value={bugs.filter(b => (b.priority || '').toLowerCase() === 'critical').length} icon={ICONS.red} color="red" />
        <StatCard title="Done" value={bugs.filter(b => (b.status || '').toLowerCase() === 'resolved').length} icon={ICONS.green} color="green" />
      </div>

      <div className="table-card">
        <div className="table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Bug ID</th>
                <th>Summary</th>
                <th className="hide-mobile">Project</th>
                <th>Status</th>
                <th className="hide-mobile">Priority</th>
              </tr>
            </thead>
            <tbody>
              {filteredBugs.map(bug => (
                <tr key={bug._id} onClick={() => setSelectedBug(bug)}>
                  <td className="id-cell">{bug.bugId || bug._id?.slice(-6).toUpperCase()}</td>
                  <td className="title-cell">
                    <span className="bug-title-main">{bug.title || "Untitled"}</span>
                  </td>
                  <td className="hide-mobile">
                    <span className="project-badge">
                        {typeof bug.projectId === 'object' ? bug.projectId?.name : (bug.project || "General")}
                    </span>
                  </td>
                  <td>
                    <span className={`status-pill ${(bug.status || 'open').toLowerCase().replace(/\s/g, "")}`}>
                        {bug.status || 'Open'}
                    </span>
                  </td>
                  <td className="hide-mobile">
                    <span className={`priority-tag ${(bug.priority || 'medium').toLowerCase()}`}>
                        {bug.priority || 'Medium'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredBugs.length === 0 && <p className="empty-msg">No bugs found.</p>}
        </div>
      </div>

      {/* NEW BUG MODAL */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Report New Bug</h2>
              <button className="icon-btn-ghost" onClick={() => setIsModalOpen(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit(handleReportBug)}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="title">Issue Title</label>
                  <input 
                    id="title"
                    placeholder="Title" 
                    {...register('title')}
                  />
                  {errors.title && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.title.message}</span>}
                </div>
                <div className="form-row">
                  <div className="form-group flex-1">
                     <label htmlFor="project">Project</label>
                     <select id="project" {...register('project')}>
                        <option value="">Select Project</option>
                        {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                     </select>
                     {errors.project && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.project.message}</span>}
                  </div>
                  <div className="form-group flex-1">
                     <label htmlFor="priority">Priority</label>
                     <select id="priority" {...register('priority')}>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                     </select>
                     {errors.priority && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.priority.message}</span>}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-text" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={isSubmittingBug}>
                  {isSubmittingBug ? <Loader2 className="spin" size={18} /> : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BUG DETAIL VIEW */}
      {selectedBug && (
        <BugDetailView 
          bug={selectedBug} 
          onClose={() => setSelectedBug(null)} 
          onUpdateStatus={async (id, status) => {
            const res = await updateBug(id, { status });
            if (res.success) {
              setSelectedBug(prev => prev ? ({ ...prev, status }) : null);
            }
          }}
          onSaveDetails={async (editedData) => {
            const res = await updateBug(editedData._id, {
              title: editedData.title,
              description: editedData.description
            });

            if (res.success) {
              setSelectedBug(prev => prev ? ({ 
                ...prev, 
                title: editedData.title, 
                description: editedData.description 
              }) : null);
            }
          }}
        />
      )}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <div className={`stat-card border-${color}`}>
      <div className="stat-content">
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
      <div className={`stat-icon-box ${color}`}>{icon}</div>
    </div>
  );
}
