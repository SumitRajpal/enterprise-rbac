'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Shield,
  Eye,
  EyeOff,
  Lock,
  User,
  CheckCircle2,
  Layers,
  GitBranch,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const FEATURES = [
  {
    icon: Layers,
    title: 'Granular Entity Control',
    description: '20+ entities with full CRUD permission matrices across your org.',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20',
  },
  {
    icon: GitBranch,
    title: 'Multi-tenant Architecture',
    description: 'Isolate each enterprise with its own role graph and feature set.',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
  },
  {
    icon: Zap,
    title: 'Permission Cascade Engine',
    description: 'Write/Edit/Delete auto-enable Read. Consistency by design.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
  },
];

const STATS = [
  { value: '20+', label: 'Entities' },
  { value: 'CRUD', label: 'Controls' },
  { value: '100%', label: 'Type-safe' },
];

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, session } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (session) {
      if (session.userType === 'super_admin') {
        router.replace('/super-admin/dashboard');
      } else {
        router.replace('/enterprise/dashboard');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.userType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter your credentials');
      return;
    }
    setLoading(true);
    try {
      const result = await login(username, password);
      if (result.success) {
        toast.success('Welcome back!');
        if (result.session.userType === 'super_admin') {
          router.push('/super-admin/dashboard');
        } else {
          router.push('/enterprise/dashboard');
        }
      } else {
        setError(result.error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden">

      {/* ═══════════════════════════════════════
          LEFT PANEL — Animated description
      ═══════════════════════════════════════ */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden gradient-dark-panel">

        {/* Grid dot overlay */}
        <div className="absolute inset-0 bg-grid-pattern" />

        {/* Ambient orbs */}
        <div className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)', animation: 'float-slow 8s ease-in-out infinite' }} />
        <div className="absolute -bottom-60 right-0 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)', animation: 'float-medium 6s ease-in-out 1s infinite' }} />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.10) 0%, transparent 70%)', animation: 'float-fast 5s ease-in-out 2s infinite' }} />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between px-14 py-12 w-full max-w-2xl">

          {/* Wordmark — weight 700 bold */}
          <div className="flex items-center gap-3"
            style={{ opacity: 0, animation: 'fade-up 0.6s ease-out 0.1s forwards' }}>
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              {/* 700 bold for product name */}
              <p className="text-white font-bold text-sm leading-none tracking-tight">RBAC Admin</p>
              {/* 400 regular for sub-label */}
              <p className="text-white/40 text-xs mt-0.5 font-normal">Enterprise Portal</p>
            </div>
          </div>

          {/* Hero content */}
          <div className="space-y-10">
            <div className="space-y-5">
              {/* Badge — 500 medium */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20"
                style={{ opacity: 0, animation: 'fade-up 0.6s ease-out 0.2s forwards' }}>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                <span className="text-indigo-300 text-xs font-medium tracking-wide">Access Control System</span>
              </div>

              {/* Headline — 800 extrabold, the largest display weight Open Sans offers */}
              <h1 className="text-5xl font-extrabold leading-[1.06] tracking-tight"
                style={{ opacity: 0, animation: 'fade-up 0.6s ease-out 0.3s forwards' }}>
                <span className="text-white">Enterprise</span><br />
                <span className="text-gradient">Permission</span><br />
                <span className="text-white">Management</span><br />
                {/* One size down, 700 bold for the tagline */}
                <span className="text-white/40 text-4xl font-bold">Done Right.</span>
              </h1>

              {/* Paragraph — 400 regular, light-weighted for readability on dark bg */}
              <p className="text-slate-400 text-base font-normal leading-relaxed max-w-sm"
                style={{ opacity: 0, animation: 'fade-up 0.6s ease-out 0.4s forwards' }}>
                Define, assign, and cascade permissions across every entity in your
                organization — with full type-safety and audit clarity.
              </p>
            </div>

            {/* Feature cards */}
            <div className="space-y-3"
              style={{ opacity: 0, animation: 'fade-up 0.6s ease-out 0.5s forwards' }}>
              {FEATURES.map((feat) => (
                <div key={feat.title}
                  className={cn(
                    'flex items-start gap-4 p-4 rounded-2xl border transition-all duration-300 hover:bg-white/5 cursor-default',
                    feat.bg, feat.border,
                  )}>
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', feat.bg, 'border', feat.border)}>
                    <feat.icon className={cn('h-4 w-4', feat.color)} />
                  </div>
                  <div>
                    {/* 600 semibold for feature title */}
                    <p className="text-white text-sm font-semibold leading-snug">{feat.title}</p>
                    {/* 400 regular for description */}
                    <p className="text-slate-400 text-xs font-normal mt-0.5 leading-relaxed">{feat.description}</p>
                  </div>
                  <CheckCircle2 className={cn('h-4 w-4 shrink-0 mt-0.5 ml-auto', feat.color, 'opacity-60')} />
                </div>
              ))}
            </div>
          </div>

          {/* Bottom stats — 800 extrabold for numbers, 500 medium for labels */}
          <div className="flex items-center gap-0 pt-6 border-t border-white/8"
            style={{ opacity: 0, animation: 'fade-up 0.6s ease-out 0.6s forwards' }}>
            {STATS.map((stat, i) => (
              <React.Fragment key={stat.label}>
                {i > 0 && <div className="w-px h-8 bg-white/10 mx-6" />}
                <div>
                  <p className="text-white text-xl font-extrabold">{stat.value}</p>
                  <p className="text-slate-500 text-xs font-medium">{stat.label}</p>
                </div>
              </React.Fragment>
            ))}
            <div className="ml-auto flex items-center gap-1.5 text-slate-500 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              All systems operational
            </div>
          </div>

        </div>
      </div>

      {/* ═══════════════════════════════════════
          RIGHT PANEL — Login form
      ═══════════════════════════════════════ */}
      <div className="flex-1 lg:flex-none lg:w-[440px] xl:w-[480px] flex flex-col bg-white relative">

        {/* Top accent stripe */}
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-indigo-500 via-violet-500 to-purple-500" />

        <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 py-12">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2.5 mb-10">
            <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Shield className="h-4 w-4 text-white" />
            </div>
            {/* 700 bold for mobile wordmark */}
            <p className="font-bold text-slate-800 text-sm tracking-tight">RBAC Admin Portal</p>
          </div>

          {/* Heading block */}
          <div className="mb-8">
            {/* 800 extrabold display heading */}
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Welcome back</h2>
            {/* 400 regular supporting text */}
            <p className="text-slate-400 text-sm font-normal mt-1.5 leading-relaxed">
              Sign in with your admin credentials to continue.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Username */}
            <div className="space-y-2">
              {/* 600 semibold for form labels (uppercase tracking) */}
              <Label htmlFor="username" className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                Username
              </Label>
              <div className="relative group">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none" />
                <Input
                  id="username"
                  type="text"
                  placeholder="e.g. superadmin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={cn(
                    'pl-10 h-12 rounded-xl border-slate-200 bg-slate-50/60',
                    'text-slate-800 text-sm font-normal placeholder:text-slate-300',
                    'focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20',
                    'transition-all duration-200',
                  )}
                  autoComplete="username"
                  autoFocus
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                Password
              </Label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(
                    'pl-10 pr-12 h-12 rounded-xl border-slate-200 bg-slate-50/60',
                    'text-slate-800 text-sm font-normal placeholder:text-slate-300',
                    'focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20',
                    'transition-all duration-200',
                  )}
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Error — 500 medium for readability */}
            {error && (
              <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-100 px-4 py-3">
                <div className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-red-600 text-xs font-bold leading-none">!</span>
                </div>
                <p className="text-sm text-red-600 font-medium">{error}</p>
              </div>
            )}

            {/* Submit — 600 semibold label inside button */}
            <Button
              type="submit"
              disabled={loading}
              className={cn(
                'w-full h-12 rounded-xl text-sm font-semibold mt-1',
                'bg-linear-to-r from-indigo-600 to-violet-600',
                'hover:from-indigo-700 hover:to-violet-700',
                'shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30',
                'transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed',
              )}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2.5">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span className="font-semibold">Signing in…</span>
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2 font-semibold">
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100" />
            </div>
            <div className="relative flex justify-center">
              {/* 600 semibold for divider label */}
              <span className="bg-white px-3 text-[11px] font-semibold text-slate-300 uppercase tracking-widest">
                Demo Access
              </span>
            </div>
          </div>

          {/* Demo credentials */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => { setUsername('superadmin'); setPassword('password123'); }}
              className="text-left p-3.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50 transition-all duration-150 group"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-5 h-5 rounded-md bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0">
                  <Shield className="h-3 w-3 text-white" />
                </div>
                {/* 600 semibold for credential type label */}
                <p className="text-xs font-semibold text-slate-700 group-hover:text-indigo-700 transition-colors">Super Admin</p>
              </div>
              {/* 400 regular mono for the actual credentials */}
              <p className="text-[11px] text-slate-400 font-normal font-mono leading-none">superadmin / password123</p>
            </button>

            <button type="button" disabled
              className="text-left p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 opacity-60 cursor-not-allowed">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-5 h-5 rounded-md bg-slate-200 flex items-center justify-center shrink-0">
                  <User className="h-3 w-3 text-slate-400" />
                </div>
                <p className="text-xs font-semibold text-slate-500">Enterprise Admin</p>
              </div>
              <p className="text-[11px] text-slate-400 font-normal leading-none">Create enterprise first</p>
            </button>
          </div>

        </div>

        {/* Footer — 400 regular, lightest weight for least-important text */}
        <div className="px-8 sm:px-12 py-5 border-t border-slate-50">
          <p className="text-xs font-normal text-slate-300 text-center">
            RBAC Admin Portal &middot; Enterprise Permission Management
          </p>
        </div>

      </div>
    </div>
  );
}
