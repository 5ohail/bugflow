import { Link, useLocation } from 'react-router-dom';
import './topbar.css'
import { Bell, User } from 'lucide-react';
import { useBugs } from '../context/BugContext';

export default function Topbar() {
  const { user, logout } = useBugs();
  const location = useLocation();

  const PAGE_NAME: Record<string, string> = {
    '/': 'Dashboard',
    '/projects': 'Projects',
    '/allbugs': 'All Bugs',
    '/reports': 'Reports',
    '/settings': 'Settings'
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h2 className="topbar-page-title">{PAGE_NAME[location.pathname] || 'BugFlow'}</h2>
      </div>

      <div className="topbar-actions">
        <div className="notification-wrapper" title="Notifications">
          <Link to='/notification' className="topbar-link">
            <Bell size={20} className="action-icon" />
            <span className="notification-dot"></span>
          </Link>
        </div>

        <div className="user-profile">
          <div className="user-info">
            <span className="user-name">{user?.fullName || "Guest"}</span>
            <span className="user-role">{user ? "Active User" : "Sign in to sync"}</span>
          </div>

          <div className="user-avatar">
            {user ? (
              <div 
                className="avatar-circle" 
                title="Logout" 
                onClick={logout} 
                style={{ cursor: 'pointer' }}
              >
                {user?.fullName?.charAt(0).toUpperCase() || 'U'}
              </div>
            ) : (
              <Link to='/login' className="login-avatar-link">
                <User size={20}/>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
