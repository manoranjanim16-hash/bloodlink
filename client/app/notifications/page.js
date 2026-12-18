'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import { api } from '../../lib/api';
import Message from '../../components/Message';

function NotificationsContent() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api('/notifications').then(setItems).catch(err => setError(err.message)); }, []);
  const markRead = async () => { try { await api('/notifications/read', { method: 'POST', body: JSON.stringify({}) }); setItems(items.map(item => ({ ...item, read: true }))); } catch (err) { setError(err.message); } };
  return <div className="page-shell"><div className="section-title-row page-heading"><div><span className="eyebrow">Stay up to date</span><h1>Notifications <span className="badge">{items.filter(item => !item.read).length}</span></h1></div>{items.some(item => !item.read) && <button className="button button-muted" onClick={markRead}>Mark all read</button>}</div><Message type="error">{error}</Message>{items.length ? <div className="notification-list">{items.map(item => <article className={`card notification-item ${item.read ? '' : 'notification-unread'}`} key={item._id}><span className="notification-dot"></span><div><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div></article>)}</div> : <div className="empty-panel">You’re all caught up. No notifications yet.</div>}</div>;
}
export default function NotificationsPage() { return <ProtectedRoute><NotificationsContent /></ProtectedRoute>; }
