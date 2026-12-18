'use client';

import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import EmergencyForm from '../../components/EmergencyForm';
import RequestCard from '../../components/RequestCard';
import Message from '../../components/Message';

export default function EmergencyPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const load = () => api('/requests').then(setRequests).catch(err => setError(err.message));
  useEffect(() => { load(); }, []);
  const submit = async event => {
    event.preventDefault(); setLoading(true); setError(''); setNotice('');
    try { await api('/requests', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) }); event.currentTarget.reset(); setNotice('Your emergency request was posted. Compatible donors nearby have been notified.'); await load(); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  const help = async request => {
    try { await api(`/requests/${request._id}/respond`, { method: 'POST', body: JSON.stringify({ units: 1 }) }); setNotice('Thank you. The requester has been notified of your offer.'); await load(); }
    catch (err) { setError(err.message); }
  };
  return <div className="page-shell"><div className="page-heading"><span className="eyebrow">When help is urgent</span><h1>Emergency blood requests</h1><p>Post a request or see where your donation may help.</p></div>{user && <><h2>Raise an emergency request</h2><EmergencyForm onSubmit={submit} loading={loading} /></>}<Message type="error">{error}</Message><Message>{notice}</Message><div className="section-title-row list-title"><h2>Open requests</h2></div><div className="request-list">{requests.filter(request => request.status === 'Open').map(request => <RequestCard key={request._id} request={request} onHelp={user ? help : null} />)}</div>{requests.filter(request => request.status === 'Open').length === 0 && <div className="empty-panel">No open emergency requests.</div>}</div>;
}
