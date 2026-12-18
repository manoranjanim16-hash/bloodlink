'use client';

import Link from 'next/link';

export default function SearchHistoryList({ items, onDelete, onClear, compact = false }) {
  return <section className="card"><div className="section-title-row"><h2>{compact ? 'Recent searches' : 'Your search history'}</h2>{!compact && items.length > 0 && <button className="text-button danger-text" onClick={onClear}>Clear all history</button>}</div>
    {!items.length ? <p className="empty-inline">No searches saved yet.</p> : <div className="history-list">{items.slice(0, compact ? 5 : 100).map(item => {
      const filters = item.filters || {};
      const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== '' && value !== false).map(([key, value]) => [key, String(value)])).toString();
      return <div className="history-row" key={item._id}><div><strong>{[filters.bloodGroup, filters.city, filters.district, filters.state].filter(Boolean).join(' · ') || 'All donors'}</strong><small>{new Date(item.createdAt).toLocaleString()} · {item.resultCount} result(s)</small></div><div className="history-actions"><Link className="button button-small" href={`/find-donors?${query}`}>Search again</Link>{!compact && <button className="text-button danger-text" onClick={() => onDelete(item._id)}>Delete</button>}</div></div>;
    })}</div>}
  </section>;
}
