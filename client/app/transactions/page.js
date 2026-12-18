'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import TransactionTable from '../../components/TransactionTable';
import { api } from '../../lib/api';
import Message from '../../components/Message';
import { useAuth } from '../../context/AuthContext';

function TransactionsContent() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState('donor');
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState('');
  const load = async () => {
    try { const params = new URLSearchParams({ as: tab }); if (status) params.set('status', status); if (from) params.set('from', from); if (to) params.set('to', to); setRows(await api(`/transactions?${params}`)); }
    catch (err) { setError(err.message); }
  };
  useEffect(() => { load(); }, [tab, status, from, to]);
  const update = async (item, nextStatus) => { try { await api(`/transactions/${item._id}/status`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) }); await load(); } catch (err) { setError(err.message); } };
  return <div className="page-shell"><div className="page-heading"><span className="eyebrow">Donations in progress</span><h1>Blood transactions</h1><p>Review offers and coordinate donation progress.</p></div><Message type="error">{error}</Message><div className="tabs"><button className={tab === 'donor' ? 'tab-active' : ''} onClick={() => setTab('donor')}>As donor</button><button className={tab === 'requester' ? 'tab-active' : ''} onClick={() => setTab('requester')}>As requester</button></div><div className="transaction-filters"><label>Status<select value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option>{['Pending', 'Confirmed', 'Completed', 'Cancelled'].map(value => <option key={value}>{value}</option>)}</select></label><label>From<input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label><label>To<input type="date" value={to} onChange={event => setTo(event.target.value)} /></label></div><TransactionTable rows={rows} currentUser={user} onStatus={update} /></div>;
}
export default function TransactionsPage() { return <ProtectedRoute><TransactionsContent /></ProtectedRoute>; }
