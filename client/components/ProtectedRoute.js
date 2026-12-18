'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-shell"><p>Loading your account…</p></div>;
  if (!user) return <div className="page-shell"><div className="card"><h1>Sign in required</h1><p>Please sign in to view this page.</p><Link className="button" href="/login">Go to login</Link></div></div>;
  return children;
}
