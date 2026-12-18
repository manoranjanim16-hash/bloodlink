'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import { useAuth } from '../../context/AuthContext';
import { api, bloodGroups } from '../../lib/api';
import DonationHistory from '../../components/DonationHistory';
import LoginHistory from '../../components/LoginHistory';
import Message from '../../components/Message';

function DashboardContent() {
  const { user, setUser } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const refresh = async () => {
    const [donationsData, me, requestData, tx] = await Promise.all([api('/donations'), api('/me'), api('/requests'), api('/transactions')]);
    setDonations(donationsData); setLoginHistory(me.loginHistory || []); setRequests(requestData.filter(item => String(item.requester?._id || item.requester) === String(user._id))); setTransactions(tx);
  };
  useEffect(() => { refresh().catch(err => setError(err.message)); }, []);
  const saveProfile = async event => {
    event.preventDefault(); setError(''); setNotice('');
    try { const values = Object.fromEntries(new FormData(event.currentTarget)); values.age = Number(values.age); values.weight = Number(values.weight); values.available = values.available === 'on'; const data = await api('/donor/profile', { method: 'PUT', body: JSON.stringify(values) }); setUser(data.user); setNotice('Donor profile saved.'); }
    catch (err) { setError(err.message); }
  };
  const addDonation = async entry => { try { await api('/donations', { method: 'POST', body: JSON.stringify(entry) }); await refresh(); } catch (err) { setError(err.message); } };
  const closeRequest = async id => { try { await api(`/requests/${id}/close`, { method: 'POST' }); await refresh(); } catch (err) { setError(err.message); } };
  const displayRequests = requests.filter(request => request.status === 'Open');
  const myRequestIds = new Set(requests.map(request => String(request._id)));
  const respondingTransactions = transactions.filter(tx => myRequestIds.has(String(tx.request?._id)) && tx.status !== 'Cancelled');
  return <div className="page-shell"><div className="page-heading"><span className="eyebrow">Your Blood Link</span><h1>Donor dashboard</h1><p>Keep your profile current and manage your activity.</p><div className="dashboard-links"><a className="button button-outline button-small" href="/transactions">View transactions</a><a className="button button-outline button-small" href="/search-history">Search history</a></div></div><Message type="error">{error}</Message><Message>{notice}</Message>
    <section className="card"><h2>Donor profile</h2><form className="form-grid" onSubmit={saveProfile}>
      <label>Blood group<select name="bloodGroup" defaultValue={user.bloodGroup || ''} required><option value="" disabled>Select group</option>{bloodGroups.map(group => <option key={group}>{group}</option>)}</select></label>
      <label>City<input name="city" defaultValue={user.city || ''} required /></label><label>District<input name="district" defaultValue={user.district || ''} required /></label><label>State<input name="state" defaultValue={user.state || ''} required /></label>
      <label>Age<input name="age" type="number" min="18" max="65" defaultValue={user.age || ''} required /></label><label>Weight (kg)<input name="weight" type="number" min="45" step="0.1" defaultValue={user.weight || ''} required /></label>
      <label className="check-label"><input name="available" type="checkbox" defaultChecked={user.available} />Available to donate</label><button className="button form-submit">Save profile</button>
    </form></section>
    <div className="dashboard-grid"><DonationHistory donations={donations} onAdd={addDonation} /><section className="card"><h2>My open requests</h2>{displayRequests.map(request => <div className="managed-request" key={request._id}><div><strong>{request.bloodGroup} · {request.hospital}</strong><small>{request.fulfilledUnits}/{request.units} units fulfilled</small></div><button className="text-button danger-text" onClick={() => closeRequest(request._id)}>Close request</button></div>)}{!displayRequests.length && <p className="empty-inline">No open requests created by you.</p>}<h3 className="subheading">Responding donors</h3>{respondingTransactions.map(tx => <p key={tx._id}>{tx.donor?.name || 'Donor'} · {tx.status} · {tx.units} unit(s)</p>)}{!respondingTransactions.length && <p className="empty-inline">No donor responses yet.</p>}</section></div>
    <LoginHistory entries={loginHistory} />
  </div>;
}

export default function DashboardPage() { return <ProtectedRoute><DashboardContent /></ProtectedRoute>; }
