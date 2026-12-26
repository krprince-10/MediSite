import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Truck, ShieldCheck, FileText } from 'lucide-react';
import { apiRequest, STORE_ADDRESS } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, summary, clearCart } = useCart();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [fulfillmentType, setFulfillmentType] = useState('pickup');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [line1, setLine1] = useState(user?.defaultAddress?.line1 || '');
  const [city, setCity] = useState(user?.defaultAddress?.city || 'Jamalpur');
  const [district, setDistrict] = useState(user?.defaultAddress?.district || 'Munger');
  const [stateName, setStateName] = useState(user?.defaultAddress?.state || 'Bihar');
  const [pinCode, setPinCode] = useState(user?.defaultAddress?.pinCode || '811214');
  const [paymentMethod, setPaymentMethod] = useState('PAY_AT_COUNTER');
  const [prescriptionId, setPrescriptionId] = useState('');
  const [notes, setNotes] = useState('');
  const [myRx, setMyRx] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/prescriptions/my')
      .then((res) => setMyRx(res.prescriptions || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setPaymentMethod(fulfillmentType === 'delivery' ? 'COD' : 'PAY_AT_COUNTER');
  }, [fulfillmentType]);

  const deliveryFee = fulfillmentType === 'delivery' && summary.subtotal < 299 ? 25 : 0;
  const grandTotal = summary.subtotal + deliveryFee;

  async function placeOrder(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({ medicineId: i.medicineId, quantity: i.quantity })),
        fulfillmentType,
        shippingAddress: {
          name,
          phone,
          line1: fulfillmentType === 'delivery' ? line1 : STORE_ADDRESS.full,
          city,
          district,
          state: stateName,
          pinCode,
        },
        paymentMethod,
        prescriptionId: prescriptionId || null,
        notes,
      };
      const res = await apiRequest('/api/orders', { method: 'POST', body: payload });
      clearCart();
      notify(`Order ${res.order.orderNumber} placed!`);
      navigate(`/orders/${res.order._id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container section">
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2 style={{ margin: '0 0 8px', color: '#0f2942' }}>Your cart is empty</h2>
          <p style={{ margin: '0 0 18px', color: '#506575' }}>Add medicines to your cart before proceeding to checkout.</p>
          <Link to="/medicines" className="btn btn-primary btn-sm">Browse Medicines</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <h1 className="section-title" style={{ marginBottom: 6 }}>Checkout &amp; Order Placement</h1>
      <p className="section-desc" style={{ marginBottom: 24 }}>
        Choose quick pickup at Rampur Basti, Jamalpur or same-day local delivery across Munger district.
      </p>

      {error && (
        <div className="card" style={{ background: '#fee2e2', borderColor: '#fecaca', color: '#991b1b', marginBottom: 18 }}>
          {error}
        </div>
      )}

      <form className="checkout-grid" onSubmit={placeOrder}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Fulfillment Toggle */}
          <div className="card">
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: '#0f2942' }}>1. Pickup or Local Delivery</h3>
            <div className="grid-2" style={{ gap: 12 }}>
              <button
                type="button"
                className="card"
                onClick={() => setFulfillmentType('pickup')}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: fulfillmentType === 'pickup' ? '#0b6b58' : '#d9e4e1',
                  background: fulfillmentType === 'pickup' ? '#ecf7f4' : '#fff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0f2942' }}>
                  <MapPin size={17} color="#0b6b58" /> Store Pickup (Free)
                </div>
                <div style={{ fontSize: '0.78rem', color: '#506575', marginTop: 4 }}>
                  {STORE_ADDRESS.full}
                </div>
              </button>
              <button
                type="button"
                className="card"
                onClick={() => setFulfillmentType('delivery')}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: fulfillmentType === 'delivery' ? '#0b6b58' : '#d9e4e1',
                  background: fulfillmentType === 'delivery' ? '#ecf7f4' : '#fff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0f2942' }}>
                  <Truck size={17} color="#0b6b58" /> Home Delivery
                </div>
                <div style={{ fontSize: '0.78rem', color: '#506575', marginTop: 4 }}>
                  Free above ₹299 · Otherwise ₹25 in Jamalpur/Munger
                </div>
              </button>
            </div>
          </div>

          {/* Contact & Address */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h3 style={{ margin: 0, fontSize: '1rem', color: '#0f2942' }}>
              2. {fulfillmentType === 'pickup' ? 'Contact Details for Pickup' : 'Delivery Address'}
            </h3>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="field">
                <label>Patient / Receiver Name</label>
                <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label>Mobile Number</label>
                <input className="input tabular" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>

            {fulfillmentType === 'delivery' && (
              <>
                <div className="field">
                  <label>House / Street / Landmark</label>
                  <input className="input" required value={line1} onChange={(e) => setLine1(e.target.value)} placeholder="e.g. Near Kali Mandir, Rampur Basti" />
                </div>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="field">
                    <label>Town / City</label>
                    <input className="input" required value={city} onChange={(e) => setCity(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>District</label>
                    <input className="input" required value={district} onChange={(e) => setDistrict(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>State</label>
                    <input className="input" required value={stateName} onChange={(e) => setStateName(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>PIN Code</label>
                    <input className="input tabular" required maxLength={6} value={pinCode} onChange={(e) => setPinCode(e.target.value)} />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Prescription & Payment */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h3 style={{ margin: 0, fontSize: '1rem', color: '#0f2942' }}>3. Payment &amp; Prescription</h3>
            <div className="field">
              <label>Payment Option</label>
              <select className="select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                {fulfillmentType === 'pickup' ? (
                  <>
                    <option value="PAY_AT_COUNTER">Pay Cash at Kendra Counter</option>
                    <option value="UPI_AT_STORE">Pay via UPI at Kendra Counter</option>
                  </>
                ) : (
                  <>
                    <option value="COD">Cash on Delivery (COD)</option>
                    <option value="UPI_AT_STORE">Pay via UPI on Delivery</option>
                  </>
                )}
              </select>
            </div>

            {summary.requiresRx && (
              <div style={{ background: '#fef3c7', color: '#92400e', padding: 12, borderRadius: 10, fontSize: '0.8rem', display: 'flex', gap: 8 }}>
                <FileText size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  Your order includes prescription (Rx) medicine(s). Attach a saved prescription below or bring it at pickup/delivery.{' '}
                  <Link to="/prescriptions" style={{ textDecoration: 'underline', fontWeight: 700 }}>Upload new Rx</Link>
                </span>
              </div>
            )}

            {myRx.length > 0 && (
              <div className="field">
                <label>Link Uploaded Prescription (Optional)</label>
                <select className="select" value={prescriptionId} onChange={(e) => setPrescriptionId(e.target.value)}>
                  <option value="">— No prescription attached —</option>
                  {myRx.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.originalName} ({r.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="field">
              <label>Order Notes (Optional)</label>
              <textarea className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Preferred pickup time or delivery landmark..." />
            </div>
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="card" style={{ position: 'sticky', top: 88, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#0f2942' }}>Order Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
            {items.map((item) => (
              <div key={item.medicineId} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.82rem', paddingBottom: 8, borderBottom: '1px solid #edf2f1' }}>
                <div>
                  <div style={{ fontWeight: 600, color: '#0f2942' }}>{item.name}</div>
                  <div style={{ fontSize: '0.74rem', color: '#506575' }}>Qty: {item.quantity} × ₹{item.janAushadhiPrice}</div>
                </div>
                <div className="tabular" style={{ fontWeight: 700, color: '#0f2942' }}>
                  ₹{(item.janAushadhiPrice * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#506575' }}>
              <span>Branded Retail Value</span>
              <span className="tabular" style={{ textDecoration: 'line-through' }}>₹{summary.brandedTotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334959' }}>
              <span>Jan Aushadhi Subtotal</span>
              <span className="tabular" style={{ fontWeight: 600 }}>₹{summary.subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334959' }}>
              <span>Delivery Fee</span>
              <span className="tabular" style={{ fontWeight: 600, color: deliveryFee === 0 ? '#085948' : undefined }}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid #d9e4e1', fontSize: '1.1rem', fontWeight: 800, color: '#0f2942' }}>
              <span>Total Payable</span>
              <span className="tabular" style={{ color: '#0b6b58' }}>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div style={{ background: '#e1f4ee', color: '#085948', borderRadius: 8, padding: '9px 12px', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700 }}>
            Total Savings: ₹{summary.savings.toFixed(2)} ({summary.savingsPercent}%)
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Placing Order...' : `Place Order · ₹${grandTotal.toFixed(2)}`}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', fontSize: '0.74rem', color: '#506575' }}>
            <ShieldCheck size={14} color="#0b6b58" /> Final prices verified directly by server
          </div>
        </div>
      </form>
    </div>
  );
}
