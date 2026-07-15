import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User as UserIcon, Mail, Lock, ArrowRight, Loader2, Zap, MailCheck } from 'lucide-react';
import API from '../../services/api';
import './Auth.css';

const registerSchema = z.object({
  fullName: z.string().min(2, { message: "Full Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const [isSent, setIsSent] = useState(false);
  const [registerEmail, setRegisterEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    }
  });

  const handleRegister = async (values: RegisterFormValues) => {
    setErrorMessage('');
    try {
      await API.post('/users/register', values);
      setRegisterEmail(values.email);
      setIsSent(true); 
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Registration failed. Try again.");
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

            {!isSent ? (
              <>
                <h1>Create Account</h1>
                <p>Start managing your software quality today.</p>
              </>
            ) : (
              <div className="verify-state-content">
                <div className="icon-success-circle">
                  <MailCheck size={40} color="#2563eb" />
                </div>
                <h1>Check your email</h1>
                <p>
                  We've sent a verification link to <br />
                  <strong>{registerEmail}</strong>. Please click the link to activate your account.
                </p>
                <button 
                  className="btn-auth-premium secondary" 
                  onClick={() => setIsSent(false)}
                  style={{ marginTop: '20px' }}
                >
                  Change Email
                </button>
              </div>
            )}
          </header>

          {errorMessage && !isSent && (
            <div className="auth-error-flat">
              <p>{errorMessage}</p>
            </div>
          )}

          {!isSent && (
            <form className="auth-form-premium" onSubmit={handleSubmit(handleRegister)} noValidate>
              <div className="auth-input-field">
                <label htmlFor="fullName">Full Name</label>
                <div className="input-with-icon">
                  <UserIcon size={18} />
                  <input 
                    id="fullName"
                    placeholder="John Doe" 
                    {...register('fullName')}
                  />
                </div>
                {errors.fullName && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.fullName.message}</span>}
              </div>

              <div className="auth-input-field">
                <label htmlFor="email">Email Address</label>
                <div className="input-with-icon">
                  <Mail size={18} />
                  <input 
                    id="email"
                    type="email" 
                    placeholder="name@company.com" 
                    {...register('email')}
                  />
                </div>
                {errors.email && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.email.message}</span>}
              </div>

              <div className="auth-input-field">
                <label htmlFor="password">Password</label>
                <div className="input-with-icon">
                  <Lock size={18} />
                  <input 
                    id="password"
                    type="password" 
                    placeholder="Min. 6 characters" 
                    {...register('password')}
                  />
                </div>
                {errors.password && <span className="field-error-text" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.password.message}</span>}
              </div>

              <button type="submit" className="btn-auth-premium" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="spin" /> : <>Get Started <ArrowRight size={18}/></>}
              </button>
              
              <footer className="auth-form-footer">
                Already have an account? <Link to="/login">Sign In</Link>
              </footer>
            </form>
          )}
        </div>
      </div>

      <div className="auth-side-visual register-bg">
        <div className="visual-overlay"></div>
        <div className="visual-content">
          <div className="trust-badge">
            <Zap size={16} />
            <span>Secure Registration</span>
          </div>
          <h2>{isSent ? "Confirm your identity." : "Join the elite circle of quality engineers."}</h2>
          <p>
            {isSent 
              ? "We use email verification to ensure that every workspace remains secure and exclusive to authorized team members." 
              : "The most intuitive way to track bugs, manage projects, and generate intelligence reports."}
          </p>
        </div>
      </div>
    </div>
  );
}
