import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, FileText, ArrowRight } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { STATUS_LABELS, statusBadgeClass } from '../components/StatusTimeline.jsx';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest('/api/orders/my'),
      apiRequest('/api/prescriptions/my'),
    ])
      .then(([oRes, pRes]) => {
        setOrders(oRes.orders || []);
        setPrescriptions(pRes.prescriptions || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 220 }} />
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title">My Orders &amp; Prescriptions</h1>
          <p className="section-desc">Track your medicine pickup or delivery status from our Jamalpur Kendra.</p>
        </div>
        <Link to="/medicines" className="btn btn-primary btn-sm">New Medicine Order</Link>
      </div>

      {orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, marginBottom: 28 }}>
          <Package size={36} color="#9ec8be" style={{ margin: '0 auto 10px' }} />
          <h3 style={{ margin: '0 0 6px', color: '#0f2942' }}>No orders yet</h3>
          <p style={{ margin: '0 0 16px', fontSize: '0.86rem', color: '#506575' }}>
            Once you place an order, track every step right here.
          </p>
          <Link to="/medicines" className="btn btn-outline btn-sm">Browse Medicines</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 36 }}>
          {orders.map((order) => (
            <div key={order._id} className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="tabular" style={{ fontWeight: 800, color: '#0f2942' }}>{order.orderNumber}</span>
                  <span className={`badge ${statusBadgeClass(order.status)}`}>{STATUS_LABELS[order.status] || order.status}</span>
                  <span className="badge badge-slate" style={{ textTransform: 'capitalize' }}>{order.fulfillmentType}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#506575', marginTop: 6 }}>
                  {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · {order.items.length} item(s)
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ textAlign: 'right' }}>
                  <div className="tabular" style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0b6b58' }}>
                    ₹{order.grandTotal.toFixed(2)}
                  </div>
                  <div className="tabular" style={{ fontSize: '0.74rem', color: '#085948', fontWeight: 600 }}>
                    Saved ₹{order.totalSavings.toFixed(2)}
                  </div>
                </div>
                <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">
                  Track <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Prescriptions */}
      <div className="section-header" style={{ marginBottom: 14 }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0f2942', display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={18} color="#0b6b58" /> Uploaded Prescriptions ({prescriptions.length})
        </h2>
        <Link to="/prescriptions" className="btn btn-outline btn-sm">Upload Rx</Link>
      </div>

      {prescriptions.length === 0 ? (
        <div className="card" style={{ fontSize: '0.84rem', color: '#506575' }}>
          No prescriptions uploaded yet.
        </div>
      ) : (
        <div className="grid-2" style={{ gap: 12 }}>
          {prescriptions.map((rx) => (
            <div key={rx._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f2942' }}>{rx.originalName}</div>
                <div style={{ fontSize: '0.76rem', color: '#506575', marginTop: 2 }}>
                  Patient: {rx.patientName} · {rx.preference.replace('_', ' ')}
                </div>
                {rx.estimatedTotal != null && (
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0b6b58', marginTop: 4 }} className="tabular">
                    Quoted Estimate: ₹{rx.estimatedTotal}
                  </div>
                )}
              </div>
              <span className="badge badge-slate" style={{ textTransform: 'capitalize' }}>{rx.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
