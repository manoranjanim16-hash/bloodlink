'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '../../lib/api';
import SearchFilters from '../../components/SearchFilters';
import DonorCard from '../../components/DonorCard';
import SearchHistoryList from '../../components/SearchHistoryList';
import ProtectedRoute from '../../components/ProtectedRoute';
import Message from '../../components/Message';
import { useAuth } from '../../context/AuthContext';

function SearchPageContent() {
  const params = useSearchParams();
  const { user } = useAuth();
  const initial = () => ({ bloodGroup: params.get('bloodGroup') || '', city: params.get('city') || '', district: params.get('district') || '', state: params.get('state') || '', availableOnly: params.get('availableOnly') === 'true' });
  const [filters, setFilters] = useState(initial);
  const [donors, setDonors] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { setFilters(initial()); }, [params]);
  useEffect(() => { if (user) api('/search-history').then(items => setHistory(items.slice(0, 5))).catch(() => {}); }, [user]);
  const search = async () => {
    setLoading(true); setError('');
    try {
      const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== '' && value !== false).map(([key, value]) => [key, String(value)]));
      setDonors(await api(`/donors?${query}`));
      if (user) setHistory((await api('/search-history')).slice(0, 5));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  const clear = () => { setFilters({ bloodGroup: '', city: '', district: '', state: '', availableOnly: false }); setDonors([]); setError(''); };

  return <div className="page-shell"><div className="page-heading pale-heading"><span className="eyebrow">Find help nearby</span><h1>Find a blood donor</h1><p>Search compatible donors by blood group and location.</p></div><SearchFilters filters={filters} onChange={setFilters} onSearch={search} onClear={clear} loading={loading} /><Message type="error">{error}</Message>
    {donors.length > 0 && <div className="result-heading"><h2>Donors near you</h2><span>{donors.length} result(s)</span></div>}
    <div className="donor-list">{donors.map(donor => <DonorCard key={donor._id} donor={donor} />)}</div>{!loading && donors.length === 0 && <div className="empty-panel">No donors found.</div>}
    {user && history.length > 0 && <div className="spaced-section"><SearchHistoryList items={history} compact /></div>}
  </div>;
}

export default function FindDonorsPage() {
  return <Suspense fallback={<div className="page-shell">Loading donor search…</div>}><SearchPageContent /></Suspense>;
}
