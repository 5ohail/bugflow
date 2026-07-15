import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import './Settings.css';

const profileSchema = z.object({
  fullName: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'team'>('profile');
  
  // Local states
  const [userRole] = useState('Senior Developer');

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: 'John Doe',
      email: 'john.doe@bugflow.com',
    }
  });

  const handleSaveProfile = (values: ProfileFormValues) => {
    // Just mock saving profile details for now as per original code behavior
    alert(`Mock profile updated: ${JSON.stringify(values)}`);
  };

  return (
    <div className="settings-view">
      <div className="settings-header">
        <h1>Account Settings</h1>
        <p>Manage your account preferences and system configurations.</p>
      </div>

      <div className="settings-container">
        <div className="settings-nav-wrapper">
          <nav className="settings-nav">
            <button 
              className={activeTab === 'profile' ? 'active' : ''} 
              onClick={() => setActiveTab('profile')}
            >
              Profile
            </button>
            <button 
              className={activeTab === 'notifications' ? 'active' : ''} 
              onClick={() => setActiveTab('notifications')}
            >
              Notifications
            </button>
            <button 
              className={activeTab === 'security' ? 'active' : ''} 
              onClick={() => setActiveTab('security')}
            >
              Security
            </button>
            <button 
              className={activeTab === 'team' ? 'active' : ''} 
              onClick={() => setActiveTab('team')}
            >
              Team
            </button>
          </nav>
        </div>

        {/* Content Area */}
        <div className="settings-content">
          {activeTab === 'profile' && (
            <section className="settings-section">
              <h3>General Information</h3>
              <form onSubmit={handleSubmit(handleSaveProfile)}>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name</label>
                    <input id="fullName" type="text" {...register('fullName')} />
                    {errors.fullName && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.fullName.message}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input id="email" type="email" {...register('email')} />
                    {errors.email && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.email.message}</span>}
                  </div>
                  <div className="form-group full-width">
                    <label htmlFor="userRole">Default Role</label>
                    <input id="userRole" type="text" value={userRole} disabled />
                    <small>Roles are managed by the Administrator. <span>*</span></small>
                  </div>
                </div>
                <button type="submit" className="btn-save">Save Changes</button>
              </form>
            </section>
          )}

          {activeTab === 'team' && (
            <section className="settings-section">
              <h3>Permissions</h3>
              <div className="table-responsive">
                <table className="permissions-table">
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Report</th>
                      <th>Close</th>
                      <th>Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td>Tester</td><td>Yes</td><td>No</td><td>No</td></tr>
                    <tr><td>Admin</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
