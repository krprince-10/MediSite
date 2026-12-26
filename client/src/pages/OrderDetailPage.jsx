import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, MapPin, XCircle } from 'lucide-react';
import { apiRequest, STORE_ADDRESS } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import StatusTimeline, { STATUS_LABELS, statusBadgeClass } from '../components/StatusTimeline.jsx';

export default function OrderDetailPage() {
  const { id } = useParams();
  const { notify } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    apiRequest(`/api/orders/${id}`)
      .then((res) => setOrder(res.order))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleCancel() {
    if (!window.confirm('Cancel this order and restore medicine stock?')) return;
    setCancelling(true);
    try {
      const res = await apiRequest(`/api/orders/${id}/cancel`, {
        method: 'POST',
        body: { reason: 'Cancelled by customer' },
      });
      setOrder(res.order);
      notify('Order cancelled successfully');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 340 }} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container section">
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h2>Order not found</h2>
          <p>{error}</p>
          <Link to="/orders" className="btn btn-primary btn-sm">Back to Orders</Link>
        </div>
      </div>
    );
  }

  const canCancel = ['placed', 'verified'].includes(order.status);

  return (
    <div className="container section">
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <Link to="/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 600, color: '#0b6b58' }}>
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> Print Receipt
          </button>
          {canCancel && (
            <button className="btn btn-danger btn-sm" disabled={cancelling} onClick={handleCancel}>
              <XCircle size={14} /> {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 28 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14, paddingBottom: 18, borderBottom: '1px solid #d9e4e1' }}>
          <div>
            <div style={{ fontSize: '0.76rem', color: '#506575', fontWeight: 700, textTransform: 'uppercase' }}>
              Jan Aushadhi Kendra · Order Invoice
            </div>
            <h1 className="tabular" style={{ margin: '4px 0', fontSize: '1.55rem', fontWeight: 800, color: '#0f2942' }}>
              {order.orderNumber}
            </h1>
            <div style={{ fontSize: '0.8rem', color: '#506575' }}>
              Placed on {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${statusBadgeClass(order.status)}`} style={{ fontSize: '0.8rem', padding: '5px 10px' }}>
              {STATUS_LABELS[order.status] || order.status}
            </span>
            <div style={{ fontSize: '0.78rem', color: '#506575', marginTop: 8, display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'flex-end' }}>
              <MapPin size={13} color="#0b6b58" /> {STORE_ADDRESS.full}
            </div>
          </div>
        </div>

        <StatusTimeline status={order.status} fulfillmentType={order.fulfillmentType} />

        <div className="grid-2" style={{ gap: 14, margin: '18px 0 22px' }}>
          <div style={{ padding: 14, borderRadius: 10, background: '#f4f8f7', fontSize: '0.82rem' }}>
            <div style={{ fontWeight: 700, color: '#0f2942', marginBottom: 4 }}>
              {order.fulfillmentType === 'pickup' ? 'Pickup Details' : 'Delivery Address'}
            </div>
            <div>{order.shippingAddress.name} · <span className="tabular">{order.shippingAddress.phone}</span></div>
            <div style={{ color: '#506575', marginTop: 2 }}>
              {order.shippingAddress.line1}<br />
              {order.shippingAddress.city}, Dist. {order.shippingAddress.district}, {order.shippingAddress.state} – {order.shippingAddress.pinCode}
            </div>
          </div>
          <div style={{ padding: 14, borderRadius: 10, background: '#f4f8f7', fontSize: '0.82rem' }}>
            <div style={{ fontWeight: 700, color: '#0f2942', marginBottom: 4 }}>Payment Info</div>
            <div>Method: <strong>{order.paymentMethod.replace(/_/g, ' ')}</strong></div>
            <div>Status: <strong style={{ textTransform: 'capitalize' }}>{order.paymentStatus}</strong></div>
            {order.notes && <div style={{ color: '#506575', marginTop: 4 }}>Note: {order.notes}</div>}
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Pack</th>
                <th>Qty</th>
                <th>Jan Aushadhi MRP</th>
                <th>Branded MRP</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i}>
                  <td>
                    <div style={{ fontWeight: 700, color: '#0f2942' }}>{item.name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#506575' }}>{item.drugCode}</div>
                  </td>
                  <td>{item.packSize}</td>
                  <td className="tabular">{item.quantity}</td>
                  <td className="tabular">₹{item.unitPrice.toFixed(2)}</td>
                  <td className="tabular" style={{ textDecoration: 'line-through', color: '#6a7f8e' }}>₹{item.brandedUnitPrice.toFixed(2)}</td>
                  <td className="tabular" style={{ textAlign: 'right', fontWeight: 700 }}>₹{item.lineTotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#506575' }}>
              <span>Subtotal</span>
              <span className="tabular">₹{order.subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#506575' }}>
              <span>Delivery Fee</span>
              <span className="tabular">{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#085948', fontWeight: 700 }}>
              <span>Total Savings vs. Brands</span>
              <span className="tabular">₹{order.totalSavings.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #d9e4e1', paddingTop: 8, fontSize: '1.1rem', fontWeight: 800, color: '#0f2942' }}>
              <span>Grand Total</span>
              <span className="tabular" style={{ color: '#0b6b58' }}>₹{order.grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {order.statusHistory?.length > 0 && (
          <div style={{ marginTop: 26, paddingTop: 18, borderTop: '1px solid #edf2f1' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '0.92rem', color: '#0f2942' }}>Activity Log</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.8rem', color: '#506575' }}>
              {order.statusHistory.map((h, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <span>
                    <strong style={{ color: '#0f2942' }}>{STATUS_LABELS[h.status] || h.status}:</strong> {h.note}
                  </span>
                  <span className="tabular">{new Date(h.at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
