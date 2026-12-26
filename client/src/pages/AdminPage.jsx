import { useEffect, useState } from 'react';
import { Package, Pill, FileText, IndianRupee, Plus, X } from 'lucide-react';
import { apiRequest, STORE_ADDRESS } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { STATUS_LABELS, statusBadgeClass } from '../components/StatusTimeline.jsx';

const EMPTY_MED = {
  drugCode: '',
  name: '',
  saltComposition: '',
  brandEquivalent: '',
  category: 'Pain & Fever',
  dosageForm: 'Tablet',
  packSize: '10 Tablets',
  janAushadhiPrice: '',
  brandedPrice: '',
  stock: 50,
  requiresPrescription: false,
  isFeatured: false,
};

export default function AdminPage() {
  const { notify } = useToast();
  const [tab, setTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [medForm, setMedForm] = useState(EMPTY_MED);

  async function loadAll() {
    try {
      const [s, o, m, p] = await Promise.all([
        apiRequest('/api/admin/stats'),
        apiRequest('/api/orders'),
        apiRequest('/api/medicines?limit=100&sort=name'),
        apiRequest('/api/prescriptions'),
      ]);
      setStats(s);
      setOrders(o.orders || []);
      setMedicines(m.items || []);
      setPrescriptions(p.prescriptions || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function updateOrderStatus(orderId, status) {
    try {
      await apiRequest(`/api/orders/${orderId}/status`, { method: 'PATCH', body: { status } });
      notify(`Order updated to ${STATUS_LABELS[status] || status}`);
      loadAll();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function updateRx(rxId, status, estimatedTotal, pharmacistNote) {
    try {
      await apiRequest(`/api/prescriptions/${rxId}`, {
        method: 'PATCH',
        body: { status, estimatedTotal, pharmacistNote },
      });
      notify('Prescription updated');
      loadAll();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  function openNewMed() {
    setEditingMed(null);
    setMedForm(EMPTY_MED);
    setMedModalOpen(true);
  }

  function openEditMed(med) {
    setEditingMed(med);
    setMedForm({
      drugCode: med.drugCode,
      name: med.name,
      saltComposition: med.saltComposition,
      brandEquivalent: med.brandEquivalent || '',
      category: med.category,
      dosageForm: med.dosageForm,
      packSize: med.packSize,
      janAushadhiPrice: med.janAushadhiPrice,
      brandedPrice: med.brandedPrice,
      stock: med.stock,
      requiresPrescription: med.requiresPrescription,
      isFeatured: med.isFeatured,
    });
    setMedModalOpen(true);
  }

  async function saveMed(e) {
    e.preventDefault();
    const payload = {
      ...medForm,
      janAushadhiPrice: Number(medForm.janAushadhiPrice),
      brandedPrice: Number(medForm.brandedPrice),
      stock: Number(medForm.stock),
    };
    try {
      if (editingMed) {
        await apiRequest(`/api/medicines/${editingMed._id}`, { method: 'PUT', body: payload });
        notify('Medicine updated');
      } else {
        await apiRequest('/api/medicines', { method: 'POST', body: payload });
        notify('New medicine added');
      }
      setMedModalOpen(false);
      loadAll();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title">Store Manager Console</h1>
          <p className="section-desc">{STORE_ADDRESS.full}</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openNewMed}>
          <Plus size={15} /> Add Medicine
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#506575', fontSize: '0.78rem', fontWeight: 600 }}>
            <span>Pending Orders</span> <Package size={16} color="#0b6b58" />
          </div>
          <div className="tabular" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#0f2942', marginTop: 6 }}>
            {stats?.pendingOrders ?? '—'}
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#506575', fontSize: '0.78rem', fontWeight: 600 }}>
            <span>Total Revenue</span> <IndianRupee size={16} color="#0b6b58" />
          </div>
          <div className="tabular" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#0b6b58', marginTop: 6 }}>
            ₹{stats ? stats.revenue.toLocaleString('en-IN') : '—'}
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#506575', fontSize: '0.78rem', fontWeight: 600 }}>
            <span>Pending Rx</span> <FileText size={16} color="#d97706" />
          </div>
          <div className="tabular" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#0f2942', marginTop: 6 }}>
            {stats?.pendingPrescriptions ?? '—'}
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#506575', fontSize: '0.78rem', fontWeight: 600 }}>
            <span>Low Stock (&le;15)</span> <Pill size={16} color="#b91c1c" />
          </div>
          <div className="tabular" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#b91c1c', marginTop: 6 }}>
            {stats?.lowStockMedicines ?? '—'}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="chip-row" style={{ marginBottom: 18 }}>
        <button className={`chip ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          Orders ({orders.length})
        </button>
        <button className={`chip ${tab === 'prescriptions' ? 'active' : ''}`} onClick={() => setTab('prescriptions')}>
          Prescriptions ({prescriptions.length})
        </button>
        <button className={`chip ${tab === 'medicines' ? 'active' : ''}`} onClick={() => setTab('medicines')}>
          Inventory ({medicines.length})
        </button>
      </div>

      {tab === 'orders' && (
        <div className="card table-wrap" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="tabular" style={{ fontWeight: 700, color: '#0f2942' }}>{o.orderNumber}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.shippingAddress.name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#506575' }}>{o.shippingAddress.phone}</div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{o.fulfillmentType}</td>
                  <td className="tabular" style={{ fontWeight: 700 }}>₹{o.grandTotal.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${statusBadgeClass(o.status)}`}>{STATUS_LABELS[o.status] || o.status}</span>
                  </td>
                  <td>
                    <select
                      className="select"
                      style={{ minHeight: 34, padding: '4px 8px', width: 'auto' }}
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                    >
                      <option value="placed">Placed</option>
                      <option value="verified">Rx Verified</option>
                      <option value="packed">Packed</option>
                      <option value="ready_for_pickup">Ready for Pickup</option>
                      <option value="out_for_delivery">Out for Delivery</option>
                      <option value="delivered">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'prescriptions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {prescriptions.length === 0 ? (
            <div className="card" style={{ color: '#506575', fontSize: '0.86rem' }}>No prescriptions uploaded yet.</div>
          ) : (
            prescriptions.map((rx) => (
              <div key={rx._id} className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#0f2942' }}>{rx.patientName} ({rx.phone})</div>
                  <div style={{ fontSize: '0.78rem', color: '#506575' }}>
                    PIN: {rx.pinCode} · {rx.preference} · <a href={rx.fileUrl} target="_blank" rel="noreferrer" style={{ color: '#0b6b58', textDecoration: 'underline' }}>View File</a>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    className="select"
                    style={{ width: 'auto', minHeight: 36 }}
                    defaultValue={rx.status}
                    onChange={(e) => updateRx(rx._id, e.target.value, rx.estimatedTotal, rx.pharmacistNote)}
                  >
                    <option value="submitted">Submitted</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="quoted">Quoted</option>
                    <option value="fulfilled">Fulfilled</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      const amt = window.prompt('Enter Jan Aushadhi estimate (₹):', rx.estimatedTotal || '');
                      if (amt !== null) updateRx(rx._id, 'quoted', amt, 'Ready at Rampur Basti, Jamalpur counter');
                    }}
                  >
                    Send Quote
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'medicines' && (
        <div className="card table-wrap" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price / Brand</th>
                <th>Stock</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((m) => (
                <tr key={m._id}>
                  <td className="tabular">{m.drugCode}</td>
                  <td>
                    <div style={{ fontWeight: 700, color: '#0f2942' }}>{m.name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#506575' }}>{m.packSize}</div>
                  </td>
                  <td>{m.category}</td>
                  <td className="tabular">
                    <strong style={{ color: '#0b6b58' }}>₹{m.janAushadhiPrice}</strong> / <span style={{ color: '#6a7f8e', textDecoration: 'line-through' }}>₹{m.brandedPrice}</span>
                  </td>
                  <td>
                    <span className={`badge tabular ${m.stock <= 15 ? 'badge-red' : 'badge-green'}`}>{m.stock}</span>
                  </td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => openEditMed(m)}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Medicine Modal */}
      {medModalOpen && (
        <div className="overlay overlay-center" onClick={(e) => e.target === e.currentTarget && setMedModalOpen(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ margin: 0, color: '#0f2942' }}>{editingMed ? 'Edit Medicine' : 'Add Generic Medicine'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setMedModalOpen(false)}><X size={18} /></button>
            </div>
            <form className="modal-body" onSubmit={saveMed} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>Drug Code</label>
                  <input className="input" required value={medForm.drugCode} onChange={(e) => setMedForm({ ...medForm, drugCode: e.target.value })} placeholder="JAK-999" />
                </div>
                <div className="field">
                  <label>Category</label>
                  <select className="select" value={medForm.category} onChange={(e) => setMedForm({ ...medForm, category: e.target.value })}>
                    {['Diabetes', 'Cardiac & BP', 'Pain & Fever', 'Gastro', 'Antibiotics', 'Vitamins', "Women's Care", 'Respiratory', 'Thyroid', 'Devices'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Medicine Name</label>
                <input className="input" required value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Salt Composition</label>
                <input className="input" required value={medForm.saltComposition} onChange={(e) => setMedForm({ ...medForm, saltComposition: e.target.value })} />
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>Brand Equivalent</label>
                  <input className="input" value={medForm.brandEquivalent} onChange={(e) => setMedForm({ ...medForm, brandEquivalent: e.target.value })} />
                </div>
                <div className="field">
                  <label>Pack Size</label>
                  <input className="input" required value={medForm.packSize} onChange={(e) => setMedForm({ ...medForm, packSize: e.target.value })} />
                </div>
              </div>
              <div className="grid-3" style={{ gap: 10 }}>
                <div className="field">
                  <label>Jan MRP (₹)</label>
                  <input className="input tabular" type="number" step="0.01" required value={medForm.janAushadhiPrice} onChange={(e) => setMedForm({ ...medForm, janAushadhiPrice: e.target.value })} />
                </div>
                <div className="field">
                  <label>Brand MRP (₹)</label>
                  <input className="input tabular" type="number" step="0.01" required value={medForm.brandedPrice} onChange={(e) => setMedForm({ ...medForm, brandedPrice: e.target.value })} />
                </div>
                <div className="field">
                  <label>Stock</label>
                  <input className="input tabular" type="number" required value={medForm.stock} onChange={(e) => setMedForm({ ...medForm, stock: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: '0.82rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={medForm.requiresPrescription} onChange={(e) => setMedForm({ ...medForm, requiresPrescription: e.target.checked })} />
                  Requires Rx
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={medForm.isFeatured} onChange={(e) => setMedForm({ ...medForm, isFeatured: e.target.checked })} />
                  Featured on Home
                </label>
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
                {editingMed ? 'Save Changes' : 'Create Medicine'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
