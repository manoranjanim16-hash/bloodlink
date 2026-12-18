'use client';

import TransactionStatusBadge from './TransactionStatusBadge';

export default function TransactionTable({ rows, currentUser, onStatus }) {
  return <div className="table-wrap card"><table><thead><tr><th>Date</th><th>Donor</th><th>Recipient</th><th>Group</th><th>Units</th><th>Hospital</th><th>Status</th><th>Actions</th></tr></thead><tbody>
    {rows.map(item => {
      const donor = String(item.donor?._id) === String(currentUser._id);
      return <tr key={item._id}>
        <td>{new Date(item.date).toLocaleDateString()}</td>
        <td>{item.donor?.name}{item.donor?.phone && <small className="table-sub">{item.donor.phone}</small>}</td>
        <td>{item.recipient?.name}</td>
        <td>{item.bloodGroup}</td>
        <td>{item.units}</td>
        <td>{item.hospital}</td>
        <td><TransactionStatusBadge status={item.status} /></td>
        <td className="actions-cell">
          {item.status === 'Pending' && !donor && <button className="text-button" onClick={() => onStatus(item, 'Confirmed')}>Confirm</button>}
          {item.status === 'Confirmed' && !donor && <button className="text-button" onClick={() => onStatus(item, 'Completed')}>Complete</button>}
          {['Pending', 'Confirmed'].includes(item.status) && <button className="text-button danger-text" onClick={() => onStatus(item, 'Cancelled')}>Cancel</button>}
        </td>
      </tr>;
    })}
    {!rows.length && <tr><td colSpan="8">No transactions found.</td></tr>}
  </tbody></table></div>;
}
