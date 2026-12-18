'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { bloodGroups } from '../../lib/api';

export default function QuickSearch() {
  const router = useRouter();
  const [group, setGroup] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  return <form className="quick-search card" onSubmit={event => { event.preventDefault(); const params = new URLSearchParams(); if (group) params.set('bloodGroup', group); if (city.trim()) params.set('city', city.trim()); if (district.trim()) params.set('district', district.trim()); router.push(`/find-donors?${params}`); }}>
    <div><span className="eyebrow">Start your search</span><h2>Find a donor near you</h2></div>
    <label className="full-label">Choose a blood group</label><div className="blood-chips">{bloodGroups.map(item => <button key={item} type="button" className={`chip ${group === item ? 'chip-active' : ''}`} onClick={() => setGroup(group === item ? '' : item)} aria-pressed={group === item}>{item}</button>)}</div>
    <div className="quick-fields"><label>City<input value={city} onChange={event => setCity(event.target.value)} placeholder="Your city" /></label><label>District<input value={district} onChange={event => setDistrict(event.target.value)} placeholder="Your district" /></label><button className="button">Search donors <span aria-hidden="true">→</span></button></div>
  </form>;
}
