'use client';

import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

export default function LiveStats() {
  const [stats, setStats] = useState(null);
  const [counts, setCounts] = useState([0, 0, 0, 0]);
  useEffect(() => { api('/stats').then(setStats).catch(() => setStats({ registeredDonors: 0, successfulDonations: 0, openRequests: 0, unitsDonated: 0 })); }, []);
  useEffect(() => {
    if (!stats) return;
    const values = [stats.registeredDonors, stats.successfulDonations, stats.openRequests, stats.unitsDonated];
    let frame;
    const start = performance.now();
    const animate = now => {
      const progress = Math.min((now - start) / 900, 1);
      setCounts(values.map(value => Math.round(value * progress)));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [stats]);
  const labels = ['Registered donors', 'Successful donations', 'Open emergency requests', 'Units of blood donated'];
  return <section className="stats-strip"><div className="stats-inner">{labels.map((label, index) => <div className="stat" key={label}><strong>{counts[index].toLocaleString()}</strong><span>{label}</span></div>)}</div></section>;
}
