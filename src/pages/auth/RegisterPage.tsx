import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Mail, KeyRound, CheckCircle2, AlertCircle, ArrowRight, RefreshCw, Lock, Sparkles, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Department } from '../../types';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useApp();
  
  // Step 1: Input details, Step 2: Verify OTP, Step 3: Set Password
  const [step, setStep] = useState<1 | 2 | 3>(1);
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState<Department>('Software & AI');
  const [academicYear, setAcademicYear] = useState<number>(2);
  
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState<number>(600); // 10 minutes
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 2 && countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Step 1: Send OTP to IITM email
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsAlreadyRegistered(false);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.endsWith('smail.iitm.ac.in') && !cleanEmail.endsWith('iitm.ac.in')) {
      setError('Registration restricted: Email must belong to @smail.iitm.ac.in or @iitm.ac.in domain.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage(`A 6-digit verification code has been dispatched to ${cleanEmail}. Please check your inbox.`);
        setCountdown(600);
        setStep(2);
      } else {
        setError(data.error || 'Failed to send verification email. Please try again.');
        if (data.isAlreadyRegistered) {
          setIsAlreadyRegistered(true);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Unable to connect to the server. Please verify your internet connection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (!cleanOtp || cleanOtp.length < 4) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, otp: cleanOtp }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage('Email verified successfully! Now set your account password.');
        setStep(3);
      } else {
        setError(data.error || 'Invalid verification code. Please check the code sent to your email.');
      }
    } catch (err: any) {
      setError(err.message || 'Verification request failed. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Set Password and Complete Registration
  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setIsLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName || cleanEmail.split('@')[0],
          email: cleanEmail,
          password,
          otp: otp.trim(),
          department,
          academicYear,
          role: 'Member',
          phone: '+91 44 2257 8000',
        }),
      });

      const data = await res.json();
      if (res.ok && data.token && data.user) {
        sessionStorage.setItem('vector_token', data.token);
        sessionStorage.setItem('vector_user', JSON.stringify(data.user));
        localStorage.setItem('vector_token', data.token);
        localStorage.setItem('vector_user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        navigate('/');
      } else {
        setError(data.error || 'Registration failed. Please try again.');
        if (data.isAlreadyRegistered) {
          setIsAlreadyRegistered(true);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Unable to register account with server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl mx-auto flex items-center justify-center font-bold text-xl shadow-md">
            V
          </div>
          <h1 className="text-xl font-bold text-slate-900">Student Club Registration</h1>
          <p className="text-xs text-slate-500">Verified IIT Madras Smail Onboarding</p>
        </div>

        {/* Progress indicator */}
        <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
          <div className={`p-2 rounded-xl border ${step >= 1 ? 'bg-blue-50 border-blue-300 text-blue-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
            1. Email Info
          </div>
          <div className={`p-2 rounded-xl border ${step >= 2 ? 'bg-blue-50 border-blue-300 text-blue-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
            2. Verify OTP
          </div>
          <div className={`p-2 rounded-xl border ${step >= 3 ? 'bg-blue-50 border-blue-300 text-blue-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
            3. Set Password
          </div>
        </div>

        {/* Notifications & alerts */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span className="leading-snug">{error}</span>
            </div>
            {isAlreadyRegistered && (
              <div className="pt-1 pl-6.5">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
                >
                  Go to Sign In &rarr;
                </Link>
              </div>
            )}
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span className="leading-snug">{successMessage}</span>
          </div>
        )}

        {/* STEP 1: Details & Send OTP */}
        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="e.g. Vignesh Sundar"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">IITM Smail Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="rollnumber@smail.iitm.ac.in"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">An OTP verification code will be sent to this email</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <select
                  value={department}
                  onChange={e => setDepartment(e.target.value as Department)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  <option value="Software & AI">Software & AI</option>
                  <option value="Mechanical & Robotics">Mechanical & Robotics</option>
                  <option value="Electronics & Embedded">Electronics & Embedded</option>
                  <option value="Events & Outreach">Events & Outreach</option>
                  <option value="Design & Media">Design & Media</option>
                  <option value="Finance & Sponsorship">Finance & Sponsorship</option>
                  <option value="Core Team">Core Team</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
                <select
                  value={academicYear}
                  onChange={e => setAcademicYear(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  <option value={1}>1st Year (UG)</option>
                  <option value={2}>2nd Year (UG)</option>
                  <option value={3}>3rd Year (UG)</option>
                  <option value={4}>4th Year (UG)</option>
                  <option value={5}>Dual Degree / PG</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isLoading ? 'Dispatching Verification Code...' : 'Send OTP to Email'}</span>
            </button>
          </form>
        )}

        {/* STEP 2: Enter & Verify OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-[11px] font-semibold">Verification Code Sent To:</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800">
                  Email dispatched
                </span>
              </div>
              <p className="font-mono font-bold text-slate-900 text-sm">{email}</p>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Please check your inbox (including Spam/Junk folder) and enter the 6-digit verification code below.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Enter 6-Digit OTP</label>
              <div className="relative">
                <Shield className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-center text-lg font-mono tracking-widest font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                <span>Code expires in: <strong className="text-slate-700">{formatTime(countdown)}</strong></span>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isLoading}
                  className="text-blue-600 hover:underline font-semibold cursor-pointer"
                >
                  Resend OTP
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="py-2.5 px-4 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isLoading || otp.length < 4}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isLoading ? 'Verifying OTP...' : 'Verify Email'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Set Password */}
        {step === 3 && (
          <form onSubmit={handleCompleteRegistration} className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Email <code className="font-mono font-bold">{email}</code> verified. Set your password now:</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Create Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Minimum 4 characters</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isLoading ? 'Creating Account...' : 'Complete Registration & Sign In'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-bold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
