'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Message from '../../components/Message';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async event => { event.preventDefault(); setLoading(true); setError(''); try { await register(Object.fromEntries(new FormData(event.currentTarget))); router.push('/dashboard'); } catch (err) { setError(err.message); } finally { setLoading(false); } };
  return <div className="page-shell auth-shell"><div className="card auth-card"><span className="eyebrow">Join our community</span><h1>Create your account</h1><Message type="error">{error}</Message><form className="stack-form" onSubmit={submit}><label>Full name<input name="name" autoComplete="name" maxLength="100" required /></label><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength="30" required /></label><label>Password<input name="password" type="password" minLength="8" autoComplete="new-password" required /><small>Use at least 8 characters.</small></label><button className="button" disabled={loading}>{loading ? 'Creating account…' : 'Register'}</button></form><p className="form-foot">Already registered? <Link href="/login">Login</Link></p></div></div>;
}
