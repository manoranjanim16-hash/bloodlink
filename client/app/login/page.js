'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Message from '../../components/Message';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async event => { event.preventDefault(); setLoading(true); setError(''); try { await login(Object.fromEntries(new FormData(event.currentTarget))); router.push('/dashboard'); } catch (err) { setError(err.message); } finally { setLoading(false); } };
  return <div className="page-shell auth-shell"><div className="card auth-card"><span className="eyebrow">Welcome back</span><h1>Sign in to Blood Link</h1><Message type="error">{error}</Message><form className="stack-form" onSubmit={submit}><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" minLength="8" autoComplete="current-password" required /></label><button className="button" disabled={loading}>{loading ? 'Signing in…' : 'Login'}</button></form><p className="form-foot">New to Blood Link? <Link href="/register">Create an account</Link></p></div></div>;
}
