import React, { useState } from 'react';
import { ChevronLeft, ShieldAlert, UserPlus, Save, Archive, Check, X, Loader2 } from 'lucide-react';
import './ProjectSettings.css';
import { useBugs } from '../../context/BugContext';
import { Project, ProjectStatus } from '../../types';

interface ProjectSettingsProps {
  project: Project;
  onBack: () => void;
}

export default function ProjectSettings({ project, onBack }: ProjectSettingsProps) {
  const { updateProject, archiveProject, users } = useBugs();
  
  const [formData, setFormData] = useState({
    name: project?.name || "",
    lead: project?.lead || "",
    status: project?.status || "Active",
    description: project?.description || ""
  });

  const [team, setTeam] = useState<string[]>(project?.team || []);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showAddInput, setShowAddInput] = useState(false);
  const [newMemberInput, setNewMemberInput] = useState('');

  const handleSave = async () => {
    setIsSaving(true);
    
    const updatedData = { ...formData, team };

    const result = await updateProject(project._id, updatedData);
    
    setIsSaving(false);
    if (result) {
      setSaveSuccess(true);
      setTimeout(() => {
        onBack();
      }, 1000);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const searchStr = newMemberInput.trim().toLowerCase();

    // 1. Validate against the database users list from Context
    const validUser = users.find(u => 
      u.email.toLowerCase() === searchStr || u.fullName.toLowerCase() === searchStr
    );

    if (!validUser) {
      alert("Error: User not found in database. They must register first.");
      return;
    }

    // 2. Check if already in team
    if (team.includes(validUser.fullName)) {
      alert("User is already a member of this project.");
      return;
    }

    // 3. Update local state and Backend
    const updatedTeam = [...team, validUser.fullName];
    setTeam(updatedTeam);
    
    setIsSaving(true);
    await updateProject(project._id, { team: updatedTeam });
    setIsSaving(false);
    
    setNewMemberInput('');
    setShowAddInput(false);
  };

  const removeMember = async (nameToRemove: string) => {
    if (nameToRemove === formData.lead) {
      alert("The Project Lead cannot be removed.");
      return;
    }
    const updatedTeam = team.filter(m => m !== nameToRemove);
    setTeam(updatedTeam);
    await updateProject(project._id, { team: updatedTeam });
  };

  return (
    <div className="settings-canvas fade-in">
      <header className="settings-header-premium">
        <div className="header-left-side">
          <nav className="breadcrumb-nav" onClick={onBack} style={{cursor: 'pointer'}}>
            <ChevronLeft size={14} />
            <span>Portfolio</span>
            <span className="separator">/</span>
            <span className="current-project">Settings</span>
          </nav>
          <h1>Project Configuration</h1>
        </div>
      </header>

      <div className="settings-grid-layout">
        <div className="settings-main-col">
          <section className="settings-card-premium">
            <div className="card-header-inner">
              <h3>General Configuration</h3>
              <p>Update project identification and status.</p>
            </div>
            
            <div className="form-stack">
              <div className="form-group-premium">
                <label htmlFor="projectName">Project Name</label>
                <input 
                  id="projectName"
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="form-row-responsive">
                <div className="form-group-premium">
                  <label htmlFor="projectLead">Project Lead</label>
                  <input id="projectLead" value={formData.lead} disabled style={{background: '#f8fafc', cursor: 'not-allowed'}} />
                </div>

                <div className="form-group-premium">
                  <label htmlFor="projectStatus">Status</label>
                  <select 
                    id="projectStatus"
                    value={formData.status} 
                    onChange={(e) => setFormData({...formData, status: e.target.value as ProjectStatus})}
                  >
                    <option value="Active">Active</option>
                    <option value="On Track">On Track</option>
                    <option value="Delayed">Delayed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="form-group-premium">
                <label htmlFor="projectDesc">Description</label>
                <textarea 
                  id="projectDesc"
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>
            </div>

            <div className="card-footer-premium">
              <button 
                className={`btn-save-premium ${saveSuccess ? 'success' : ''}`}
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? <Loader2 size={18} className="spin" /> : saveSuccess ? <Check size={18} /> : <Save size={18} />}
                <span>{saveSuccess ? 'Changes Saved' : 'Save Changes'}</span>
              </button>
            </div>
          </section>
        </div>

        <div className="settings-side-col">
          <section className="settings-card-premium">
            <div className="card-header-inner">
              <h3>Team Access</h3>
            </div>
            
            <div className="team-scroll-area">
              {team.map(member => (
                <div key={member} className="member-pill-row">
                  <div className="member-id">
                    <div className="avatar-small">{member[0].toUpperCase()}</div>
                    <span className="member-name">{member}</span>
                  </div>
                  <button className="btn-text-remove" onClick={() => removeMember(member)}>Remove</button>
                </div>
              ))}

              {showAddInput && (
                <form className="add-member-inline-form fade-in" onSubmit={handleAddMember}>
                  <input 
                    autoFocus
                    placeholder="Enter email or name..."
                    value={newMemberInput}
                    onChange={(e) => setNewMemberInput(e.target.value)}
                  />
                  <div className="inline-form-actions">
                    <button type="submit" className="btn-icon-confirm"><Check size={16}/></button>
                    <button type="button" className="btn-icon-cancel" onClick={() => setShowAddInput(false)}><X size={16}/></button>
                  </div>
                </form>
              )}
            </div>

            {!showAddInput && (
              <button className="btn-ghost-full" onClick={() => setShowAddInput(true)}>
                <UserPlus size={16} />
                <span>Add Verified Member</span>
              </button>
            )}
          </section>

          <section className="settings-card-premium danger-zone-card">
            <div className="danger-header">
              <ShieldAlert size={20} />
              <h3>Danger Zone</h3>
            </div>
            <button className="btn-danger-premium" onClick={() => archiveProject(project._id)}>
              <Archive size={18} />
              <span>Archive Project</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
