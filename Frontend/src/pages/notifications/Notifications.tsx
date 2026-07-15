import { useState, useEffect } from 'react';
import { Bell, CheckCircle2, MessageSquare, AlertCircle, Trash2, Loader2, Info } from 'lucide-react';
import API from '../../services/api';
import { Notification } from '../../types';
import './Notifications.css';

const getIcon = (type: string) => {
  switch (type) {
    case 'BUG_ASSIGNED': return <AlertCircle size={18} />;
    case 'COMMENT_ADDED': return <MessageSquare size={18} />;
    case 'STATUS_CHANGED': return <CheckCircle2 size={18} />;
    default: return <Info size={18} />;
  }
};

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const fetchNotifications = async () => {
    try {
      const { data } = await API.get<Notification[]>('/notifications');
      setNotifications(data);
    } catch (err) {
      console.error("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await API.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      alert("Error marking all as read");
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await API.delete(`/notifications/${id}`);
      setNotifications(notifications.filter(n => n._id !== id));
    } catch (err) {
      alert("Error deleting notification");
    }
  };

  const markAsRead = async (id: string, isRead: boolean) => {
    if (isRead) return;
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => 
        n._id === id ? { ...n, isRead: true } : n
      ));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredData = filter === 'unread' 
    ? notifications.filter(n => !n.isRead) 
    : notifications;

  if (loading) return (
    <div className="empty-state">
      <Loader2 className="spin" size={48} />
      <p>Synchronizing alerts...</p>
    </div>
  );

  return (
    <div className="notifications-view fade-in">
      <div className="notifications-header">
        <div>
          <h1>Notifications</h1>
          <p>Real-time updates for {notifications.filter(n => !n.isRead).length} unread events.</p>
        </div>
        <button className="btn-mark-read" onClick={markAllRead}>
          Mark all as read
        </button>
      </div>

      <div className="notifications-container">
        <div className="notifications-tabs">
          <button 
            className={filter === 'all' ? 'active' : ''} 
            onClick={() => setFilter('all')}
          >
            All <span>{notifications.length}</span>
          </button>
          <button 
            className={filter === 'unread' ? 'active' : ''} 
            onClick={() => setFilter('unread')}
          >
            Unread <span>{notifications.filter(n => !n.isRead).length}</span>
          </button>
        </div>

        <div className="notifications-list">
          {filteredData.length > 0 ? (
            filteredData.map((notif) => (
              <div 
                key={notif._id} 
                className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
                onClick={() => markAsRead(notif._id, notif.isRead)}
              >
                <div className={`notif-icon-wrapper ${notif.type.toLowerCase()}`}>
                  {getIcon(notif.type)}
                </div>
                <div className="notif-content">
                  <p className="notif-text">
                    <strong>{notif.sender?.fullName || 'System'}</strong> {notif.content}
                  </p>
                  <span className="notif-time">
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {' · '}
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <button 
                  className="notif-delete" 
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(notif._id);
                  }}
                >
                  <Trash2 size={16} />
                </button>
                {!notif.isRead && <div className="unread-dot" />}
              </div>
            ))
          ) : (
            <div className="empty-state">
              <Bell size={48} />
              <p>Inbox zero! You're all caught up.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
