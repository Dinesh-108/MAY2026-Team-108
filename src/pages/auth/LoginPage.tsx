import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, KeyRound, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

type GoogleCredentialResponse = { credential: string };
type GoogleIdentityApi = {
  accounts: {
    id: {
      initialize: (config: { client_id: string; callback: (response: GoogleCredentialResponse) => void; auto_select?: boolean; cancel_on_tap_outside?: boolean }) => void;
      renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

declare global {
  interface Window { google?: GoogleIdentityApi; }
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle } = useApp();
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGoogleConfigured, setIsGoogleConfigured] = useState(false);

  const handleGoogleCredential = useCallback(async (response: GoogleCredentialResponse) => {
    setIsGoogleLoading(true);
    setError(null);
    const result = await loginWithGoogle(response.credential);
    setIsGoogleLoading(false);
    if (result.success) navigate('/');
    else setError(result.error || 'Google sign-in failed.');
  }, [loginWithGoogle, navigate]);
  const googleCredentialHandlerRef = useRef(handleGoogleCredential);
  googleCredentialHandlerRef.current = handleGoogleCredential;

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
    if (!clientId) return;
    setIsGoogleConfigured(true);

    let cancelled = false;
    const initializeGoogleButton = () => {
      if (cancelled || !window.google || !googleButtonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: response => { void googleCredentialHandlerRef.current(response); },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      googleButtonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        type: 'standard', theme: 'outline', size: 'large', text: 'signin_with',
        shape: 'rectangular', logo_alignment: 'left', width: 384,
      });
    };

    if (window.google) {
      initializeGoogleButton();
    } else {
      let script = document.querySelector<HTMLScriptElement>('script[data-google-identity-services="true"]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.dataset.googleIdentityServices = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', initializeGoogleButton);
      return () => {
        cancelled = true;
        script?.removeEventListener('load', initializeGoogleButton);
      };
    }
    return () => { cancelled = true; };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.endsWith('@smail.iitm.ac.in') && !cleanEmail.endsWith('@iitm.ac.in')) {
      setError('Access restricted! Only @smail.iitm.ac.in or @iitm.ac.in email addresses are allowed.');
      return;
    }
    setIsLoading(true);
    const result = await login(cleanEmail, password);
    setIsLoading(false);
    if (result.success) navigate('/');
    else setError(result.error || 'Invalid credentials. Please verify email and password.');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl mx-auto flex items-center justify-center font-bold text-xl shadow-md">V</div>
          <h1 className="text-xl font-bold text-slate-900">IITM Student Portal Login</h1>
          <p className="text-xs text-slate-500">Sign in to Vector Stack Student Club Management Platform</p>
        </div>

        <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3 text-xs text-blue-900 space-y-1.5">
          <div className="flex items-center gap-2 font-semibold"><Shield className="w-4 h-4 text-blue-600 shrink-0" /><span>IIT Madras Domain Restricted</span></div>
          <p className="text-[11px] text-blue-700">This platform accepts only verified <code className="bg-blue-100 px-1 py-0.5 rounded font-mono font-bold">@smail.iitm.ac.in</code> or <code className="bg-blue-100 px-1 py-0.5 rounded font-mono font-bold">@iitm.ac.in</code> accounts.</p>
        </div>

        <div className="space-y-2">
          <div ref={googleButtonRef} className="min-h-10 flex justify-center" aria-label="Sign in with Google" />
          {isGoogleLoading && <p className="text-center text-xs text-slate-500">Verifying your Google account…</p>}
          {!isGoogleConfigured && <p className="text-center text-xs text-amber-700">Google Sign-In is not configured yet. Use your portal password instead.</p>}
          <div className="relative flex items-center justify-center"><div className="border-t border-slate-200 w-full" /><span className="bg-white px-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">or sign in with password</span></div>
        </div>

        {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs flex items-start gap-2.5"><AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" /><span className="leading-snug">{error}</span></div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">IITM Email Address</label>
            <div className="relative"><Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" /><input type="email" value={email} onChange={e => { setEmail(e.target.value); setError(null); }} required className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="rollnumber@smail.iitm.ac.in" /></div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative"><KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" /><input type="password" value={password} onChange={e => { setPassword(e.target.value); setError(null); }} required className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="••••••••" /></div>
          </div>
          <div className="flex items-center justify-between text-xs"><label className="flex items-center gap-1.5 text-slate-600"><input type="checkbox" defaultChecked className="rounded text-blue-600 focus:ring-blue-500" /><span>Remember me</span></label><Link to="/reset-password" className="text-blue-600 hover:underline font-medium">Forgot Password?</Link></div>
          <button type="submit" disabled={isLoading} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"><span>{isLoading ? 'Authenticating...' : 'Sign In to Dashboard'}</span><ArrowRight className="w-4 h-4" /></button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center space-y-2"><p className="text-xs text-slate-600">Don't have an account? <Link to="/register" className="text-blue-600 font-bold hover:underline">Register with Email OTP</Link></p></div>
      </div>
    </div>
  );
};
