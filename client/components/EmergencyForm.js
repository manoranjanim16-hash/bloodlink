'use client';

import { bloodGroups } from '../lib/api';

export default function EmergencyForm({ onSubmit, loading }) {
  return <form className="card form-grid" onSubmit={onSubmit}>
    <label>Patient name<input name="patientName" required maxLength="100" /></label>
    <label>Blood group<select name="bloodGroup" required defaultValue=""><option value="" disabled>Select group</option>{bloodGroups.map(group => <option key={group}>{group}</option>)}</select></label>
    <label>Units needed<input name="units" type="number" min="1" max="20" required /></label>
    <label>Hospital<input name="hospital" required maxLength="200" /></label>
    <label>City<input name="city" required /></label><label>District<input name="district" required /></label><label>State<input name="state" required /></label>
    <button className="button form-submit" disabled={loading}>{loading ? 'Submitting…' : 'Post emergency request'}</button>
  </form>;
}
