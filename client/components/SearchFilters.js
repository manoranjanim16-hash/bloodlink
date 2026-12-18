'use client';

import { bloodGroups } from '../lib/api';

export default function SearchFilters({ filters, onChange, onSearch, onClear, loading }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });
  return <form className="card filters" onSubmit={event => { event.preventDefault(); onSearch(); }}>
    <label>Blood group<select value={filters.bloodGroup || ''} onChange={event => set('bloodGroup', event.target.value)}><option value="">Any blood group</option>{bloodGroups.map(group => <option key={group}>{group}</option>)}</select></label>
    <label>City<input value={filters.city || ''} onChange={event => set('city', event.target.value)} placeholder="e.g. Cuddalore" /></label>
    <label>District<input value={filters.district || ''} onChange={event => set('district', event.target.value)} placeholder="District" /></label>
    <label>State<input value={filters.state || ''} onChange={event => set('state', event.target.value)} placeholder="State" /></label>
    <label className="check-label"><input type="checkbox" checked={Boolean(filters.availableOnly)} onChange={event => set('availableOnly', event.target.checked)} />Available only</label>
    <div className="filter-actions"><button className="button" disabled={loading}>{loading ? 'Searching…' : 'Search'}</button><button className="button button-muted" type="button" onClick={onClear}>Clear filters</button></div>
  </form>;
}
