import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import API from '../services/api';
import { setStoredUser } from '../utils/localStorage';

export default function VerifyEmail() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const verificationStarted = useRef(false);

  useEffect(() => {
    if (verificationStarted.current) return;
    verificationStarted.current = true;

    const verify = async () => {
      try {
        const { data } = await API.get(`/users/verify/${token}`);
        setStoredUser(data);
        setStatus('success');
        setTimeout(() => navigate('/login'), 3000);
      } catch (err) {
        console.error("Verification error:", err);
        setStatus('error');
      }
    };

    if (token) {
      verify();
    }
  }, [token, navigate]);

  return (
    <div className="premium-auth-wrapper" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="auth-form-inner" style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        {status === 'verifying' && (
          <div className="verify-container">
            <Loader2 className="spin" size={48} color="#2563eb" style={{ margin: '0 auto 20px' }} />
            <h2 style={{ color: '#1e293b' }}>Confirming Identity</h2>
            <p style={{ color: '#64748b' }}>Please wait while we verify your secure token...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="verify-container anim-fade-in">
            <CheckCircle size={64} color="#10b981" style={{ margin: '0 auto 20px' }} />
            <h1 style={{ color: '#0f172a', fontSize: '28px' }}>Email Verified!</h1>
            <p style={{ color: '#64748b' }}>Your account is now active. Redirecting to dashboard...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="verify-container anim-fade-in">
            <XCircle size={64} color="#ef4444" style={{ margin: '0 auto 20px' }} />
            <h1 style={{ color: '#0f172a', fontSize: '28px' }}>Link Expired</h1>
            <p style={{ color: '#64748b', marginBottom: '24px' }}>
              This verification link is invalid or has already been used.
            </p>
            <button className="btn-auth-premium" onClick={() => navigate('/login')}>
              Return to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
