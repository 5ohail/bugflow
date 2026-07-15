import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, ArrowRight, Loader2, ShieldCheck, MailWarning } from 'lucide-react';
import './Auth.css';
import API from '../../services/api';
import { useBugs } from '../../context/BugContext';
import { setStoredUser } from '../../utils/localStorage';

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useBugs();
  const [unverified, setUnverified] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    }
  });

  const handleLogin = async (values: LoginFormValues) => {
    setUnverified(false);
    setErrorMessage('');
    
    try {
      const { data } = await API.post('/users/login', values);
      
      // 1. Persist to LocalStorage
      setStoredUser(data);
      
      // 2. Update Global Context State
      if (setUser) {
        setUser(data); 
      }
      
      // 3. Navigate to Dashboard
      navigate('/');
    } catch (err: any) {
      const status = err.response?.status;
      const message = err.response?.data?.message;

      if (status === 403) {
        setUnverified(true);
      } else {
        setErrorMessage(message || "Authentication Failed. Please try again.");
      }
    }
  };

  return (
    <div className="premium-auth-wrapper">
      <div className="auth-side-form">
        <div className="auth-form-inner">
          <header className="auth-brand-header">
            <div className="brand-logo-container">
              <img src="/BU.png" alt="Logo" />
              <span className="brand-text">BUGFLOW</span>
            </div>
            <h1>Welcome back</h1>
            <p>Enter your workspace credentials to continue.</p>
          </header>

          {/* Verification Warning */}
          {unverified && (
            <div className="verify-warning-box anim-shake">
              <MailWarning size={24} className="warning-icon" />
              <div className="warning-text">
                <strong>Account Not Verified</strong>
                <p>A fresh verification link has been sent to your inbox. Please check your email to activate your account.</p>
              </div>
            </div>
          )}

          {/* Standard Error Message */}
          {errorMessage && !unverified && (
            <div className="auth-error-flat">
              <p>{errorMessage}</p>
            </div>
          )}

          <form className="auth-form-premium" onSubmit={handleSubmit(handleLogin)} noValidate>
            <div className="auth-input-field">
              <label htmlFor="email">Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} />
                <input 
                  id="email"
                  type="email" 
                  placeholder="name@company.com" 
                  {...register('email')}
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.email.message}</span>}
            </div>

            <div className="auth-input-field">
              <div className="label-row">
                <label htmlFor="password">Password</label>
                <Link to="/forgot" className="forgot-pass-link">Forgot password?</Link>
              </div>
              <div className="input-with-icon">
                <Lock size={18} />
                <input 
                  id="password"
                  type="password" 
                  placeholder="••••••••" 
                  {...register('password')}
                  autoComplete="current-password"
                />
              </div>
              {errors.password && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.password.message}</span>}
            </div>

            <button type="submit" className="btn-auth-premium" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="spin" />
              ) : (
                <>Sign In <ArrowRight size={18}/></>
              )}
            </button>
          </form>

          <footer className="auth-form-footer">
            Don't have an account? <Link to="/register">Join the team</Link>
          </footer>
        </div>
      </div>

      <div className="auth-side-visual">
        <div className="visual-overlay"></div>
        <div className="visual-content">
          <div className="trust-badge">
            <ShieldCheck size={20} />
            <span>Enterprise Grade Security</span>
          </div>
          <h2>Ship better code with real-time bug tracking.</h2>
          <p>Join over 2,000+ teams managing their technical debt more effectively and securely.</p>
        </div>
      </div>
    </div>
  );
}
