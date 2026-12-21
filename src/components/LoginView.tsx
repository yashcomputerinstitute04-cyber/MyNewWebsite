import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck, User } from 'lucide-react';
import { InstituteSettings } from '../types';
import { IMG_LOGO } from '../data/seedData';

interface LoginViewProps {
  initialTab: 'student' | 'admin';
  settings: InstituteSettings;
  onLoginStudent: (identifier: string, password: string) => { ok: boolean; error?: string };
  onLoginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  onSuccess: (role: 'student' | 'admin') => void;
  onBackHome: () => void;
  onGoToInquiry: () => void;
}

export function LoginView({
  initialTab,
  settings,
  onLoginStudent,
  onLoginAdmin,
  onSuccess,
  onBackHome,
  onGoToInquiry,
}: LoginViewProps) {
  const [roleTab, setRoleTab] = useState<'student' | 'admin'>(initialTab);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter both your login ID and password.');
      return;
    }
    const result =
      roleTab === 'student'
        ? onLoginStudent(identifier, password)
        : onLoginAdmin(identifier, password);

    if (!result.ok) {
      setError(result.error || 'Sign in failed.');
      return;
    }
    onSuccess(roleTab);
  };

  const handleSwitchTab = (next: 'student' | 'admin') => {
    setRoleTab(next);
    setIdentifier('');
    setPassword('');
    setError('');
  };

  const fillDemo = (idValue: string, pwdValue: string) => {
    setIdentifier(idValue);
    setPassword(pwdValue);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src={IMG_LOGO}
              alt={`${settings.name} logo`}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-md object-contain bg-white shrink-0"
            />
            <span>{settings.name}</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Website
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#0F172A] p-8 text-white md:col-span-5 md:p-10">
            <div>
              <img
                src={IMG_LOGO}
                alt={`${settings.name} logo`}
                referrerPolicy="no-referrer"
                className="mb-6 h-14 w-14 rounded-xl bg-white p-1 object-contain"
              />
              <p className="text-xs font-medium text-slate-400">Portal Access</p>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-balance leading-tight">
                {roleTab === 'student'
                  ? 'Your classes, attendance, and fee receipts in one place.'
                  : 'Run batches, admissions, attendance, and accounts.'}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {roleTab === 'student'
                  ? 'Sign in with your assigned roll number or registered email address to track syllabus progress, view exam marks, and download fee receipts.'
                  : 'Authorized institute staff can review website inquiries, enroll students, mark daily batch attendance, record fee payments, and publish notices.'}
              </p>
            </div>

            <div className="mt-10 border-t border-slate-800 pt-6 text-xs text-slate-400">
              <p className="font-medium text-slate-200">Need admission assistance?</p>
              <p className="mt-1">{settings.hours}</p>
              <p className="mt-0.5">{settings.phone}</p>
            </div>
          </div>

          <div className="p-8 md:col-span-7 md:p-10">
            <div className="inline-flex w-full rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleSwitchTab('student')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  roleTab === 'student'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="h-3.5 w-3.5" />
                Student Login
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTab('admin')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  roleTab === 'admin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Institute Admin
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-medium text-slate-700"
                >
                  {roleTab === 'student' ? 'Roll Number or Email' : 'Administrator Email'}
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    roleTab === 'student' ? 'e.g. YC-2026-101' : 'admin@yashcomputers.in'
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
              >
                {roleTab === 'student' ? 'Sign In to Student Portal' : 'Open Management Console'}
              </button>
            </form>

            <div className="mt-7 border-t border-slate-200 pt-5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <KeyRound className="h-3.5 w-3.5" />
                Quick demo access
              </div>
              {roleTab === 'student' ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo('YC-2026-101', 'student123')}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                  >
                    Aarav Sharma · <span className="font-mono">YC-2026-101</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('YC-2026-102', 'student123')}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                  >
                    Priya Patil · <span className="font-mono">YC-2026-102</span>
                  </button>
                </div>
              ) : (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => fillDemo(settings.adminEmail, settings.adminPassword)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 cursor-pointer"
                  >
                    Fill Admin · <span className="font-mono">{settings.adminEmail}</span> /{' '}
                    <span className="font-mono">{settings.adminPassword}</span>
                  </button>
                </div>
              )}

              {roleTab === 'student' && (
                <p className="mt-5 text-xs text-slate-500">
                  Not enrolled yet?{' '}
                  <button
                    type="button"
                    onClick={onGoToInquiry}
                    className="font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Submit an admission inquiry
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
