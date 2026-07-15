import { useNavigate } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';
import './notfound.css';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="premium-404-canvas">
      <div className="glow-accent"></div>
      <div className="not-found-card">
        <div className="brand-minimal">BUG FLOW</div>
        <div className="icon-circle">
          <Compass size={42} className="compass-icon" />
        </div>
        <h1 className="error-title">Page Lost in Space</h1>
        <p className="error-subtitle">
          The coordinates you entered don't lead to an existing module. 
          Let's get you back to familiar territory.
        </p>
        
        <div className="actions-row">
          <button className="btn-outline-premium" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} /> Back
          </button>
          <button className="btn-filled-premium" onClick={() => navigate('/')}>
            <Home size={18} /> Return Dashboard
          </button>
        </div>
      </div>
      <footer className="minimal-footer">Error Code: 404_NOT_FOUND</footer>
    </div>
  );
}
