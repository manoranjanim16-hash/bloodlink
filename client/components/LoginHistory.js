export default function LoginHistory({ entries = [] }) {
  return <section className="card"><h2>Login history</h2>{entries.length ? <div className="table-wrap"><table><thead><tr><th>Date and time</th><th>Result</th><th>IP address</th><th>Browser</th></tr></thead><tbody>{entries.map(item => <tr key={item._id}><td>{new Date(item.createdAt).toLocaleString()}</td><td>{item.success ? 'Success' : 'Failed'}</td><td>{item.ipAddress || '—'}</td><td>{item.browser || '—'}</td></tr>)}</tbody></table></div> : <p className="empty-inline">No login records.</p>}</section>;
}
