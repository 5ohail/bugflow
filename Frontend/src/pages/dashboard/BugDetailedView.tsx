import React, { useState, useEffect } from 'react';
import { 
  X, MessageSquare, History, Edit3, Save, 
  ChevronRight, Share2, Check, Loader2 
} from 'lucide-react';
import { Bug, BugStatus } from '../../types';
import './BugDetailView.css';

interface BugDetailViewProps {
  bug: Bug | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: BugStatus) => Promise<void>;
  onSaveDetails: (editedData: { _id: string; title: string; description: string }) => Promise<void>;
}

export default function BugDetailView({ bug, onClose, onUpdateStatus, onSaveDetails }: BugDetailViewProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'activity'>('details');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editedBug, setEditedBug] = useState<Bug | null>(bug);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => { 
    if (bug) {
      setEditedBug({ ...bug }); 
      setIsEditing(false);
    }
  }, [bug]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleSave = async () => {
    if (!editedBug) return;
    if (typeof onSaveDetails !== 'function') {
      console.error("Prop 'onSaveDetails' was not passed to BugDetailView");
      return;
    }

    setIsSaving(true);
    try {
      await onSaveDetails({
        _id: editedBug._id,
        title: editedBug.title,
        description: editedBug.description || ''
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!bug) return;
    const newStatus = e.target.value as BugStatus;
    setIsSaving(true);
    try {
      await onUpdateStatus(bug._id, newStatus);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (bug) {
      setEditedBug({ ...bug });
    }
    setIsEditing(false);
  };

  if (!bug || !editedBug) return null;

  const projectName = typeof bug.projectId === 'object' ? bug.projectId?.name : (bug.project || "No Project");
  const displayProject = projectName.length > 10 ? `${projectName.substring(0, 8)}...` : projectName;

  return (
    <div className="bug-detail-overlay" onClick={onClose}>
      {showToast && (
        <div className="premium-toast fade-in">
          <Check size={16} /> <span>Link copied!</span>
        </div>
      )}

      <div className="bug-detail-panel" onClick={e => e.stopPropagation()}>
        <header className="premium-header">
          <div className="header-nav">
            <div className="badge-id">{bug.bugId || bug._id?.substring(0,6)}</div>
            <ChevronRight size={14} className="sep" />
            <span className="project-name">{displayProject}</span>
          </div>
          
          <div className="header-actions">
            {isSaving && <Loader2 size={18} className="spin-icon" />}
            <button className="icon-btn-secondary" onClick={handleShare}><Share2 size={18}/></button>
            <div className="v-divider"></div>
            <button className="close-btn-premium" onClick={onClose}><X size={20}/></button>
          </div>
        </header>

        <div className="premium-layout-body">
          <main className="premium-main">
            {isEditing ? (
              <input 
                className="edit-title-input"
                value={editedBug.title || ''}
                onChange={(e) => setEditedBug({...editedBug, title: e.target.value})}
                autoFocus
              />
            ) : (
              <h1 className="hero-title">{bug.title}</h1>
            )}

            <nav className="premium-tabs">
              <button className={activeTab === 'details' ? 'active' : ''} onClick={() => setActiveTab('details')}>
                <MessageSquare size={16} /> Details
              </button>
              <button className={activeTab === 'activity' ? 'active' : ''} onClick={() => setActiveTab('activity')}>
                <History size={16} /> Activity
              </button>
            </nav>

            <div className="tab-content">
              {activeTab === 'details' ? (
                <>
                  {isEditing ? (
                    <textarea 
                      className="edit-desc-area"
                      value={editedBug.description || ''}
                      onChange={(e) => setEditedBug({...editedBug, description: e.target.value})}
                    />
                  ) : (
                    <p className="body-text">{bug.description || "No description provided."}</p>
                  )}
                </>
              ) : (
                <div className="activity-timeline">
                  {bug.activity && bug.activity.length > 0 ? (
                    bug.activity.map((atv, index) => {
                      const rawDate = new Date(atv.timestamp);
                      const displayDate = isNaN(rawDate.getTime()) 
                        ? "Just now" 
                        : rawDate.toLocaleDateString(undefined, { 
                            month: 'short', 
                            day: 'numeric', 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          });

                      return (
                        <div className="activity-item" key={atv._id || index}>
                          <div className="activity-marker">
                            <div className={`marker-dot ${atv.actionType?.toLowerCase() || 'default'}`}></div>
                            {index !== bug.activity.length - 1 && <div className="marker-line"></div>}
                          </div>
                          
                          <div className="activity-content">
                            <div className="activity-header">
                              <span className="activity-action">
                                <strong>{atv.userName || "System"}</strong> {atv.action || "modified the issue"}
                              </span>
                              <span className="activity-date">{displayDate}</span>
                            </div>
                            
                            {(atv.from || atv.to) && (
                              <div className="activity-details">
                                <span className="change-old">{atv.from || 'None'}</span>
                                <ChevronRight size={12} />
                                <span className="change-new">{atv.to || 'Updated'}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="empty-activity">No recent activity.</div>
                  )}
                </div>
              )}
            </div>
          </main>

          <aside className="premium-sidebar">
            <div className="meta-group">
              <label>Status</label>
              <select 
                className={`status-select-pro ${(bug.status || 'open').toLowerCase().replace(/\s/g, "")}`}
                value={bug.status}
                disabled={isSaving}
                onChange={handleStatusChange}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <div className="meta-group">
              <label>Priority</label>
              <div className={`prio-tag-pro ${(bug.priority || 'low').toLowerCase()}`}>
                {bug.priority}
              </div>
            </div>
            <div className="meta-group">
              <label>Last Updated</label>
              <div className="date-text">{new Date(bug.updatedAt).toLocaleDateString()}</div>
            </div>
          </aside>
        </div>

        <footer className="premium-footer">
          {isEditing ? (
            <div className="edit-actions-row">
              <button className="btn-secondary-pro" onClick={handleCancel} disabled={isSaving}>
                Cancel
              </button>
              <button className="btn-save-pro" onClick={handleSave} disabled={isSaving}>
                {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          ) : (
            <button className="btn-edit-pro" onClick={() => setIsEditing(true)}>
              <Edit3 size={18} /> Edit Issue
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
