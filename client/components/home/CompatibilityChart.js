import { bloodGroups } from '../../lib/api';

const compatibility = { 'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], 'O+': ['O+', 'A+', 'B+', 'AB+'], 'A-': ['A-', 'A+', 'AB-', 'AB+'], 'A+': ['A+', 'AB+'], 'B-': ['B-', 'B+', 'AB-', 'AB+'], 'B+': ['B+', 'AB+'], 'AB-': ['AB-', 'AB+'], 'AB+': ['AB+'] };

export default function CompatibilityChart() {
  return <section className="section compatibility-section"><div className="section-heading"><span className="eyebrow">Red cell compatibility</span><h2>Every group has a match</h2><p>Compatibility shown is for red blood cell donation; clinical teams determine suitability.</p></div><div className="table-wrap card compatibility-table"><table><thead><tr><th>Donor group</th><th>Can donate to</th></tr></thead><tbody>{bloodGroups.map(group => <tr key={group}><th><span className="blood-tag">{group}</span></th><td><div className="compat-chips">{compatibility[group].map(recipient => <span key={recipient} className="chip chip-static">{recipient}</span>)}</div></td></tr>)}</tbody></table></div></section>;
}
