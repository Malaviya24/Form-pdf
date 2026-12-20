import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Key, Lock, Phone, ShieldAlert, User } from 'lucide-react';
import { api, setAuthSession } from '../lib/api';
import { sanitizeMobileInput } from '../lib/fieldConstraints';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser } from '../types';

interface AuthProps {
  onAuth: (user: AuthUser) => void;
}

export function LoginPage({ onAuth }: AuthProps) {
  const { t } = useLang();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const nextUrl = searchParams.get('next') || '/';
  const authRequired = searchParams.get('reason') === 'auth_required';
  const registerHref = searchParams.get('next') ? `/register?next=${encodeURIComponent(nextUrl)}` : '/register';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.login({ mobile, password, turnstile_token: 'dev-turnstile-token' });
      setAuthSession(res.token, res.user);
      onAuth(res.user);
      if (res.user.force_password_change) navigate('/force-password-change');
      else navigate(nextUrl.startsWith('/') ? nextUrl : '/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-app py-8 sm:py-12 max-w-md">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold text-brand-blue font-exo">{t('લૉગિન', 'Login')}</h1>
          {authRequired && (
            <p className="text-xs font-medium text-slate-600">
              {t('ફોર્મ ભરવા અને PDF બનાવવા માટે લૉગિન કરો.', 'Please sign in to fill forms and create PDFs.')}
            </p>
          )}
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={submit}>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">{t('મોબાઇલ નંબર', 'Mobile Number')}</label>
            <div className="flex items-center min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/15">
              <Phone className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                required
                placeholder="10-digit mobile"
                value={mobile}
                onChange={(e) => setMobile(sanitizeMobileInput(e.target.value))}
                className="w-full outline-none text-base bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">{t('પાસવર્ડ', 'Password')}</label>
            <div className="flex items-center min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/15">
              <Key className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type={showPass ? 'text' : 'password'}
                maxLength={72}
                required
                placeholder={t('પાસવર્ડ દાખલ કરો', 'Enter password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full outline-none text-base bg-transparent"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPass((v) => !v)}
                className="text-slate-400 hover:text-slate-600 ml-2 cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-blue hover:underline">
              {t('પાસવર્ડ ભૂલી ગયા?', 'Forgot password?')}
            </Link>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-11 rounded-xl bg-brand-blue py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition cursor-pointer disabled:opacity-60"
          >
            {busy ? t('લૉગિન થઈ રહ્યું છે...', 'Logging in...') : t('લૉગિન કરો', 'Login')}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
          {t('નવું એકાઉન્ટ બનાવવું છે?', "Don't have an account?")}{' '}
          <Link to={registerHref} className="font-bold text-brand-orange hover:underline">
            {t('રજીસ્ટર કરો', 'Register')}
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage({ onAuth }: AuthProps) {
  const { t } = useLang();
  const [displayName, setDisplayName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const nextUrl = searchParams.get('next') || '/';
  const loginHref = searchParams.get('next') ? `/login?next=${encodeURIComponent(nextUrl)}` : '/login';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError(t('બંને પાસવર્ડ સરખા હોવા જરૂરી છે.', 'Password and Confirm Password do not match'));
      return;
    }
    setBusy(true);
    try {
      const res = await api.register({
        display_name: displayName,
        mobile,
        password,
        turnstile_token: 'dev-turnstile-token',
      });
      setAuthSession(res.token, res.user);
      onAuth(res.user);
      navigate(nextUrl.startsWith('/') ? nextUrl : '/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-app py-8 sm:py-12 max-w-md">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
        <h1 className="text-center text-2xl font-extrabold text-brand-blue font-exo">{t('નવું એકાઉન્ટ બનાવો', 'Register')}</h1>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form className="space-y-3.5" onSubmit={submit}>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('પૂર્ણ નામ', 'Full Name')}</label>
            <div className="flex items-center min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-brand-blue">
              <User className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type="text"
                required
                placeholder={t('પૂર્ણ નામ', 'Full Name')}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full outline-none text-base bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('મોબાઇલ નંબર', 'Mobile Number')}</label>
            <div className="flex items-center min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-brand-blue">
              <Phone className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                required
                placeholder="10-digit mobile"
                value={mobile}
                onChange={(e) => setMobile(sanitizeMobileInput(e.target.value))}
                className="w-full outline-none text-base bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('પાસવર્ડ', 'Password')}</label>
            <div className="flex items-center min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-brand-blue">
              <Key className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type="password"
                minLength={6}
                required
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full outline-none text-base bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('પાસવર્ડ ફરી લખો', 'Confirm Password')}</label>
            <div className="flex items-center min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-brand-blue">
              <Lock className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type="password"
                minLength={6}
                required
                placeholder="Confirm password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full outline-none text-base bg-transparent"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-11 rounded-xl bg-brand-orange py-2.5 text-sm font-bold text-white hover:bg-orange-600 transition cursor-pointer disabled:opacity-60"
          >
            {busy ? t('એકાઉન્ટ બની રહ્યું છે...', 'Creating account...') : t('એકાઉન્ટ બનાવો', 'Create Account')}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
          {t('પહેલેથી એકાઉન્ટ છે?', 'Already have an account?')}{' '}
          <Link to={loginHref} className="font-bold text-brand-blue hover:underline">
            {t('લૉગિન કરો', 'Login')}
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { t } = useLang();
  return (
    <div className="container-app py-10 max-w-md">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-brand-blue">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-brand-blue font-exo">{t('પાસવર્ડ રીસેટ મદદ', 'Password Reset')}</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          {t(
            'તમારો રજીસ્ટર્ડ 10-અંકનો મોબાઇલ નંબર Support (+81 88663 53250) પર મોકલી નવો Temporary Password મેળવો.',
            'Send your registered 10-digit mobile number to Support (+81 88663 53250) to receive a temporary password.',
          )}
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link to="/login" className="min-h-10 inline-flex items-center rounded-xl bg-brand-blue px-5 text-sm font-bold text-white">
            {t('લૉગિન', 'Login')}
          </Link>
          <Link to="/contact-us" className="min-h-10 inline-flex items-center rounded-xl border border-slate-300 px-5 text-sm font-bold text-slate-700">
            {t('સંપર્ક', 'Contact')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForcePasswordChangePage({ onAuth }: AuthProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.changePassword({ current_password: currentPassword, new_password: newPassword });
      setAuthSession(res.token, res.user);
      onAuth(res.user);
      navigate('/');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="container-app py-10 max-w-md">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4">
        <h1 className="text-xl font-bold text-brand-blue font-exo">Set New Password</h1>
        {error && <div className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}
        <form onSubmit={submit} className="space-y-3">
          <input
            type="password"
            required
            placeholder="Temporary Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-slate-300 px-3.5 text-base"
          />
          <input
            type="password"
            minLength={6}
            required
            placeholder="New Password (min 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-slate-300 px-3.5 text-base"
          />
          <button type="submit" className="w-full min-h-11 rounded-xl bg-brand-blue text-sm font-bold text-white cursor-pointer">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
