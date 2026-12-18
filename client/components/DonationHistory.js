'use client';

import { useState } from 'react';

export default function DonationHistory({ donations, onAdd }) {
  const [open, setOpen] = useState(false);
  const submit = async event => { event.preventDefault(); await onAdd(Object.fromEntries(new FormData(event.currentTarget))); event.currentTarget.reset(); setOpen(false); };
  return <section className="card"><div className="section-title-row"><h2>Donation history</h2><button className="button button-small" onClick={() => setOpen(!open)}>{open ? 'Cancel' : 'Add donation'}</button></div>
    {open && <form className="inline-form" onSubmit={submit}><label>Date<input type="date" name="date" required max={new Date().toISOString().slice(0, 10)} /></label><label>Place<input name="place" required /></label><label>Units<input type="number" name="units" min="1" max="10" defaultValue="1" required /></label><button className="button">Save</button></form>}
    {donations.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Place</th><th>Units</th></tr></thead><tbody>{donations.map(item => <tr key={item._id}><td>{new Date(item.date).toLocaleDateString()}</td><td>{item.place}</td><td>{item.units}</td></tr>)}</tbody></table></div> : <p className="empty-inline">No donations recorded yet.</p>}
  </section>;
}
