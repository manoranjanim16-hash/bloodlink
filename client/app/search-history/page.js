'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import SearchHistoryList from '../../components/SearchHistoryList';
import { api } from '../../lib/api';
import Message from '../../components/Message';

function HistoryContent() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/search-history').then(setItems).catch(err => setError(err.message));
  useEffect(() => { load(); }, []);
  const remove = async id => { try { await api(`/search-history/${id}`, { method: 'DELETE' }); setItems(items.filter(item => item._id !== id)); } catch (err) { setError(err.message); } };
  const clear = async () => { try { await api('/search-history', { method: 'DELETE' }); setItems([]); } catch (err) { setError(err.message); } };
  return <div className="page-shell"><div className="page-heading"><span className="eyebrow">Your activity</span><h1>Search history</h1><p>Revisit previous donor searches or remove your saved history.</p></div><Message type="error">{error}</Message><SearchHistoryList items={items} onDelete={remove} onClear={clear} /></div>;
}
export default function SearchHistoryPage() { return <ProtectedRoute><HistoryContent /></ProtectedRoute>; }
