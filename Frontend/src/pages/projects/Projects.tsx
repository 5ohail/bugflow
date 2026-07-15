import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Plus, Users, ArrowUpRight, Settings, 
  Bug, Layout, X, Loader2 
} from 'lucide-react';
import ProjectBugs from './ProjectBugs';
import ProjectSettings from './ProjectSettings';
import { useBugs } from '../../context/BugContext'; 
import API from '../../services/api'; 
import { Project } from '../../types';
import './Projects.css';

const projectSchema = z.object({
  name: z.string().min(3, { message: "Project Name must be at least 3 characters." }),
  lead: z.string().min(2, { message: "Project Lead Name must be at least 2 characters." }),
  status: z.enum(["Active", "On Track", "Delayed", "Archived"]),
  description: z.string().optional(),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export default function Projects() {
  const { projects, bugs, loading, fetchData } = useBugs();
  
  const [view, setView] = useState<'grid' | 'bugs' | 'settings'>('grid');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      lead: '',
      status: 'Active',
      description: '',
    }
  });

  useEffect(() => {
    fetchData();
  }, []);

  const handleBack = () => {
    setView('grid');
    setActiveProject(null);
  };

  const handleCreateProject = async (values: ProjectFormValues) => {
    try {
      const payload = {
        ...values,
        projectCode: values.name.substring(0, 3).toUpperCase()
      };
      await API.post('/projects', payload);
      await fetchData();
      setIsModalOpen(false);
      reset();
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.message || "Failed to create project"}`);
    }
  };

  if (loading && projects.length === 0) {
    return (
      <div className="loading-container">
        <Loader2 className="spin" size={40} />
        <p>Syncing system intelligence...</p>
      </div>
    );
  }

  if (view === 'bugs' && activeProject) {
    return <div className="view-container fade-in"><ProjectBugs project={activeProject} onBack={handleBack} /></div>;
  }

  if (view === 'settings' && activeProject) {
    return <div className="view-container fade-in"><ProjectSettings project={activeProject} onBack={handleBack} /></div>;
  }

  return (
    <div className="projects-canvas fade-in">
      <header className="projects-header-premium">
        <div className="header-left">
          <div className="breadcrumb">Enterprise / Portfolio</div>
          <h1>System Intelligence</h1>
        </div>
        
        <div className="header-right">
          <div className="stats-pill-group hide-mobile">
            <div className="stat-pill">
              <span className="pill-label">Projects</span>
              <span className="pill-value">{projects.length}</span>
            </div>
            <div className="stat-pill border-left">
              <span className="pill-label">Active Issues</span>
              <span className="pill-value text-red">
                {bugs.filter(b => b.status !== 'Resolved').length}
              </span>
            </div>
          </div>
          <button className="btn-action-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} strokeWidth={3} />
            <span>New Project</span>
          </button>
        </div>
      </header>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Initialize Project</h2>
              <button className="icon-btn-ghost" onClick={() => setIsModalOpen(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit(handleCreateProject)} noValidate>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="name">Project Name</label>
                  <input 
                    id="name"
                    placeholder="e.g. Delta Mobile Interface"
                    {...register('name')}
                  />
                  {errors.name && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.name.message}</span>}
                </div>
                <div className="form-row">
                  <div className="form-group flex-1">
                    <label htmlFor="lead">Project Lead</label>
                    <input 
                      id="lead"
                      placeholder="Lead Name"
                      {...register('lead')}
                    />
                    {errors.lead && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.lead.message}</span>}
                  </div>
                  <div className="form-group flex-1">
                    <label htmlFor="status">Status</label>
                    <select id="status" {...register('status')}>
                      <option value="Active">Active</option>
                      <option value="On Track">On Track</option>
                      <option value="Delayed">Delayed</option>
                      <option value="Archived">Archived</option>
                    </select>
                    {errors.status && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.status.message}</span>}
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea 
                    id="description"
                    rows={3}
                    placeholder="Brief overview of project scope..."
                    {...register('description')}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-text" onClick={() => setIsModalOpen(false)}>Discard</button>
                <button type="submit" className="btn-action-primary" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="spin" size={18}/> : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="projects-grid-modern">
        {projects.map(project => {
          const projectBugs = bugs.filter(b => {
            const bProjId = typeof b.projectId === 'object' ? b.projectId._id : b.projectId;
            return bProjId === project._id;
          });
          const openCount = projectBugs.filter(b => b.status !== 'Resolved').length;
          const resolvedCount = projectBugs.filter(b => b.status === 'Resolved').length;

          return (
            <ProjectCard 
              key={project._id} 
              project={project} 
              stats={{ open: openCount, resolved: resolvedCount }}
              onViewBugs={() => { setActiveProject(project); setView('bugs'); }}
              onViewSettings={() => { setActiveProject(project); setView('settings'); }}
            />
          );
        })}
        
        <button className="add-project-card-ghost" onClick={() => setIsModalOpen(true)}>
          <div className="ghost-circle"><Plus size={32} /></div>
          <p>Initialize New Project</p>
        </button>
      </div>
    </div>
  );
}

interface ProjectCardProps {
  project: Project;
  stats: { open: number; resolved: number };
  onViewBugs: () => void;
  onViewSettings: () => void;
}

function ProjectCard({ project, stats, onViewBugs, onViewSettings }: ProjectCardProps) {
  const total = stats.open + stats.resolved;
  const progress = total === 0 ? 0 : (stats.resolved / total) * 100;

  return (
    <div className="project-card-modern">
      <div className="card-header">
        <div className={`status-badge ${project.status?.toLowerCase().replace(/\s+/g, "")}`}>
          {project.status}
        </div>
        <button className="icon-btn-ghost" onClick={onViewBugs}><ArrowUpRight size={18}/></button>
      </div>

      <div className="card-body">
        <h3>{project.name}</h3>
        <p className="card-desc">{project.description || "No description provided."}</p>
        
        <div className="project-meta">
          <div className="meta-item">
            <Users size={14} />
            <span>{project.team?.length || 1} Members</span>
          </div>
          <div className="meta-item">
            <Bug size={14} />
            <span>{stats.open} Issues</span>
          </div>
        </div>

        <div className="progress-container">
          <div className="progress-header">
            <span className="progress-percentage">{progress.toFixed(0)}% Resolved</span>
            <span className="progress-count">{stats.resolved}/{total}</span>
          </div>
          <div className="progress-track">
            <div 
              className="progress-fill" 
              style={{ 
                width: `${progress}%`,
                backgroundColor: progress === 100 ? '#10b981' : '#6366f1'
              }}
            ></div>
          </div>
        </div>
      </div>

      <div className="card-actions-modern">
        <button className="btn-secondary-modern" onClick={onViewBugs}>
          <Layout size={14} /> Board
        </button>
        <button className="btn-secondary-modern" onClick={onViewSettings}>
          <Settings size={14} /> Config
        </button>
      </div>
    </div>
  );
}
