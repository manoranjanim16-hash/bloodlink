'use client';

import { useAuth } from '../context/AuthContext';

export default function RequestCard({ request, onHelp }) {
  const { user } = useAuth();
  const isRequester = user && String(request.requester?._id || request.requester) === String(user._id);
  return <article className="card request-card"><div className="blood-mark">{request.bloodGroup}</div><div className="request-info"><h3>{request.patientName || 'Urgent blood request'}</h3><p><strong>{request.hospital}</strong> · {[request.city, request.district, request.state].filter(Boolean).join(', ')}</p><p>{Math.max(0, request.units - (request.fulfilledUnits || 0))} unit(s) needed · {new Date(request.createdAt).toLocaleString()}</p></div>{onHelp && request.status === 'Open' && user && !isRequester && <button className="button button-small" onClick={() => onHelp(request)}>I can help</button>}</article>;
}
