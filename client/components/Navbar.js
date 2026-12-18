'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (user) api('/notifications').then(items => setUnread(items.filter(item => !item.read).length)).catch(() => setUnread(0));
    else setUnread(0);
  }, [user]);
  return <header className="navbar"><div className="nav-inner">
    <Link className="brand" href="/"><span className="brand-drop" aria-hidden="true">♥</span><span>Blood<span>Link</span></span></Link>
    <nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/about">About</Link><Link href="/find-donors">Find Donors</Link><Link href="/emergency">Emergency</Link>{user && <><Link href="/dashboard">Dashboard</Link><Link href="/notifications">Notifications{unread > 0 && <span className="badge">{unread}</span>}</Link></>}</nav>
    <div className="nav-actions">{user ? <><span className="welcome">Hi, {user.name.split(' ')[0]}</span><button className="button button-outline button-small" onClick={logout}>Log out</button></> : <><Link className="button button-outline button-small" href="/login">Login</Link><Link className="button button-small" href="/register">Register</Link></>}</div>
  </div></header>;
}
