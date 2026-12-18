'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import RequestCard from '../RequestCard';

export default function UrgentRequests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api('/requests/urgent').then(setRequests).catch(err => setError(err.message)); }, []);
  return <section className="section urgent-section"><div className="section-title-row"><div><span className="eyebrow">Community needs</span><h2>Urgent requests</h2></div><Link className="text-button" href="/emergency">View all requests →</Link></div>{error ? <p className="message message-error">{error}</p> : requests.length ? <div className="request-list">{requests.slice(0, 4).map(request => <RequestCard key={request._id} request={request} />)}</div> : <div className="message">There are no open emergency requests right now.</div>}</section>;
}
