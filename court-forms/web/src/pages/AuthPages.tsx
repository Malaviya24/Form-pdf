import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Key, Lock, Phone, ShieldAlert, User } from 'lucide-react';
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

  const rawNext = searchParams.get('next') || '/all-forms';
  const nextUrl = rawNext === '/' ? '/all-forms' : rawNext;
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
      else navigate(nextUrl.startsWith('/') ? nextUrl : '/all-forms');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-app py-10">
      {authRequired && (
        <div className="mx-auto max-w-5xl mb-5 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-3 text-xs sm:text-sm font-semibold text-amber-900">
          ફોર્મ PDF બનાવવા અથવા ટૂલ્સ વાપરવા માટે કૃપા કરીને લૉગિન અથવા રજીસ્ટર કરો. (Please login or register to generate PDFs and use tools.)
        </div>
      )}

      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl flex flex-col lg:flex-row">
        <div className="lg:w-1/2 w-full p-6 sm:p-10 lg:p-12 order-2 lg:order-1">
          <h2 className="text-center text-2xl lg:text-4xl font-bold mb-6 text-gray-800 font-exo">{t('લૉગિન', 'Login')}</h2>
          {error && <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">{error}</div>}
          <form className="space-y-4" onSubmit={submit}>
            <div className="relative flex items-center bg-white rounded-full shadow-sm border border-gray-200 border-l-3 border-l-blue-600 focus-within:border-blue-500 px-4 py-3 transition-all">
              <Phone className="w-4.5 h-4.5 text-gray-500 mr-3 shrink-0" />
              <div className="w-px h-5 bg-blue-600 mr-3 shrink-0" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                required
                placeholder="મોબાઇલ નંબર દાખલ કરો (10 digits)"
                value={mobile}
                onChange={(e) => setMobile(sanitizeMobileInput(e.target.value))}
                className="w-full outline-none text-sm bg-transparent"
              />
            </div>

            <div className="relative flex items-center bg-white rounded-full shadow-sm border border-gray-200 border-l-3 border-l-blue-600 focus-within:border-blue-500 px-4 py-3 transition-all">
              <Key className="w-4.5 h-4.5 text-gray-500 mr-3 shrink-0" />
              <div className="w-px h-5 bg-blue-600 mr-3 shrink-0" />
              <input
                type={showPass ? 'text' : 'password'}
                maxLength={72}
                required
                placeholder="પાસવર્ડ દાખલ કરો"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full outline-none text-sm bg-transparent"
              />
              <button type="button" onClick={() => setShowPass((v) => !v)} className="text-gray-400 hover:text-gray-600 ml-2">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs px-2">
              <span className="text-slate-500">Protected by Rate-Limit Lockout</span>
              <Link to="/forgot-password" className="font-semibold text-brand-blue hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-brand-blue py-3 text-sm font-bold text-white shadow-md hover:bg-blue-800 transition cursor-pointer disabled:opacity-60"
            >
              {busy ? 'LOGGING IN...' : 'LOG IN'}
            </button>
          </form>
        </div>

        <div className="lg:w-1/2 w-full order-1 lg:order-2 flex justify-end">
          <div className="relative w-full lg:w-[95%] min-h-48 lg:min-h-[430px] rounded-b-[420px] lg:rounded-tl-[450px] lg:rounded-bl-[450px] lg:rounded-b-none overflow-hidden flex items-center justify-center text-white bg-gradient-to-br from-blue-500 to-blue-900 p-8">
            <div className="relative z-10 text-center max-w-xs">
              <p className="mb-5 text-sm sm:text-base font-semibold leading-relaxed">
                ફરી આપનું હાર્દિક સ્વાગત છે!
                <br />
                તમારા ફોર્મ, ટૂલ્સ અને લોકલ PDF વોલ્ટ ચાલુ રાખવા સુરક્ષિત રીતે લૉગિન કરો.
              </p>
              <Link
                to={registerHref}
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-6 py-2 text-sm font-bold text-gray-900 shadow-md transition hover:border-blue-500"
              >
                <span>Register</span>
                <ArrowRight className="w-4 h-4 text-blue-600 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage({ onAuth }: AuthProps) {
  const [displayName, setDisplayName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawNext = searchParams.get('next') || '/all-forms';
  const nextUrl = rawNext === '/' ? '/all-forms' : rawNext;
  const loginHref = searchParams.get('next') ? `/login?next=${encodeURIComponent(nextUrl)}` : '/login';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Password and Confirm Password do not match');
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
      navigate(nextUrl.startsWith('/') ? nextUrl : '/all-forms');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-app py-10">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl flex flex-col lg:flex-row">
        <div className="lg:w-1/2 w-full flex justify-start">
          <div className="relative w-full lg:w-[95%] min-h-48 lg:min-h-[460px] rounded-b-[420px] lg:rounded-tr-[450px] lg:rounded-br-[450px] lg:rounded-b-none overflow-hidden flex items-center justify-center text-white bg-gradient-to-br from-blue-500 to-blue-900 p-8">
            <div className="relative z-10 text-center max-w-xs">
              <p className="mb-5 text-sm sm:text-base font-semibold leading-relaxed">
                કોર્ટ ફોર્મ્સ સાથે આજે જ જોડાઓ! તમારા જરૂરી ફોર્મ શોધવા, ભરવા અને મોબાઇલમાં PDF બનાવવા એકાઉન્ટ બનાવો.
              </p>
              <Link
                to={loginHref}
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-6 py-2 text-sm font-bold text-gray-900 shadow-md"
              >
                <span>Already have account? Login</span>
                <ArrowRight className="w-4 h-4 text-blue-600 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:w-1/2 w-full p-6 sm:p-10 lg:p-12">
          <h2 className="text-center text-2xl lg:text-4xl font-bold mb-6 text-gray-800 font-exo">Registration</h2>
          {error && <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">{error}</div>}
          <form className="space-y-4" onSubmit={submit}>
            <div className="relative flex items-center bg-white rounded-full shadow-sm border border-gray-200 border-l-3 border-l-blue-600 px-4 py-3">
              <User className="w-4.5 h-4.5 text-gray-500 mr-3 shrink-0" />
              <div className="w-px h-5 bg-blue-600 mr-3 shrink-0" />
              <input
                type="text"
                required
                placeholder="પૂર્ણ નામ (Full Name)"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full outline-none text-sm bg-transparent"
              />
            </div>

            <div className="relative flex items-center bg-white rounded-full shadow-sm border border-gray-200 border-l-3 border-l-blue-600 px-4 py-3">
              <Phone className="w-4.5 h-4.5 text-gray-500 mr-3 shrink-0" />
              <div className="w-px h-5 bg-blue-600 mr-3 shrink-0" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                required
                placeholder="મોબાઇલ નંબર (10 digits)"
                value={mobile}
                onChange={(e) => setMobile(sanitizeMobileInput(e.target.value))}
                className="w-full outline-none text-sm bg-transparent"
              />
            </div>

            <div className="relative flex items-center bg-white rounded-full shadow-sm border border-gray-200 border-l-3 border-l-blue-600 px-4 py-3">
              <Key className="w-4.5 h-4.5 text-gray-500 mr-3 shrink-0" />
              <div className="w-px h-5 bg-blue-600 mr-3 shrink-0" />
              <input
                type="password"
                minLength={6}
                required
                placeholder="પાસવર્ડ બનાવો (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full outline-none text-sm bg-transparent"
              />
            </div>

            <div className="relative flex items-center bg-white rounded-full shadow-sm border border-gray-200 border-l-3 border-l-blue-600 px-4 py-3">
              <Lock className="w-4.5 h-4.5 text-gray-500 mr-3 shrink-0" />
              <div className="w-px h-5 bg-blue-600 mr-3 shrink-0" />
              <input
                type="password"
                minLength={6}
                required
                placeholder="પાસવર્ડ ફરીથી લખો"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full outline-none text-sm bg-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-brand-orange py-3 text-sm font-bold text-white shadow-md hover:bg-orange-600 transition cursor-pointer disabled:opacity-60"
            >
              {busy ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  return (
    <div className="container-app py-12 max-w-xl">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl text-center space-y-4">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-brand-orange">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-brand-blue font-exo">Admin-Only Password Reset</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          પાસવર્ડ ભૂલી ગયા છો? આ પ્લેટફોર્મ પર સુરક્ષા માટે SMS OTP વગર ફક્ત <strong>Admin Verification</strong> દ્વારા જ પાસવર્ડ રીસેટ થાય છે.
        </p>
        <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 text-sm text-slate-700 text-left space-y-1.5">
          <p><strong>1.</strong> તમારો રજીસ્ટર્ડ 10-અંકનો મોબાઇલ નંબર Admin Support (+81 88663 53250 / malaviyadhruv02@gmail.com) પર મોકલો.</p>
          <p><strong>2.</strong> Admin દ્વારા <strong>Temporary Password</strong> આપ્યા પછી લૉગિન કરીને તરત નવો પાસવર્ડ સેટ કરવો ફરજિયાત રહેશે.</p>
        </div>
        <div className="pt-2 flex justify-center gap-3">
          <Link to="/login" className="rounded-full bg-brand-blue px-6 py-2.5 text-sm font-bold text-white">
            Back to Login
          </Link>
          <Link to="/contact-us" className="rounded-full border border-brand-orange px-6 py-2.5 text-sm font-bold text-brand-orange">
            Contact Admin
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
      navigate('/all-forms');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="container-app py-12 max-w-md">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl space-y-4">
        <h1 className="text-xl font-bold text-brand-blue font-exo">Set New Password Required</h1>
        <p className="text-xs text-slate-600">Admin reset this account. Choose a permanent password now to continue.</p>
        {error && <div className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}
        <form onSubmit={submit} className="space-y-3">
          <input
            type="password"
            required
            placeholder="Temporary Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            minLength={6}
            required
            placeholder="New Permanent Password (min 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <button type="submit" className="w-full rounded-xl bg-brand-blue py-2.5 text-sm font-bold text-white cursor-pointer">
            Update Password & Continue
          </button>
        </form>
      </div>
    </div>
  );
}
