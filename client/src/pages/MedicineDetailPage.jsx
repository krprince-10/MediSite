import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileText, Plus, Minus, ShoppingBag, MapPin } from 'lucide-react';
import { apiRequest, STORE_ADDRESS } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import MedicineCard from '../components/MedicineCard.jsx';

export default function MedicineDetailPage() {
  const { id } = useParams();
  const { addItem, setDrawerOpen } = useCart();
  const { notify } = useToast();
  const [medicine, setMedicine] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setMedicine(null);
    setRelated([]);
    setQty(1);
    apiRequest(`/api/medicines/${id}`)
      .then((res) => {
        setMedicine(res.medicine || res);
        setRelated(res.related || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 320 }} />
      </div>
    );
  }

  if (error || !medicine) {
    return (
      <div className="container section">
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h2 style={{ margin: '0 0 8px' }}>Medicine not found</h2>
          <p style={{ color: '#506575' }}>{error}</p>
          <Link to="/medicines" className="btn btn-primary btn-sm">Back to Catalog</Link>
        </div>
      </div>
    );
  }

  const janAushadhiPrice = Number(medicine.janAushadhiPrice ?? 0);
  const brandedPrice = Number(medicine.brandedPrice ?? 0);
  const stock = Math.max(0, Number(medicine.stock ?? 0));
  const pct = Number(medicine.savingsPercent ?? (
    brandedPrice > 0
      ? Math.round(((brandedPrice - janAushadhiPrice) / brandedPrice) * 100)
      : 0
  ));
  const savedPerPack = Math.max(0, brandedPrice - janAushadhiPrice);
  const outOfStock = stock <= 0;

  return (
    <div className="container section">
      <Link to="/medicines" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 600, color: '#0b6b58', marginBottom: 18 }}>
        <ArrowLeft size={16} /> Back to Medicines
      </Link>

      <div className="detail-grid">
        <div className="card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <span className="badge badge-slate">{medicine.category}</span>
            <span className="badge badge-slate tabular">{medicine.drugCode}</span>
            {medicine.requiresPrescription ? (
              <span className="badge badge-amber"><FileText size={12} /> Rx Required</span>
            ) : (
              <span className="badge badge-green">OTC Available</span>
            )}
          </div>

          <h1 style={{ margin: '0 0 8px', fontSize: '1.85rem', fontWeight: 800, color: '#0f2942', letterSpacing: '-0.02em' }}>
            {medicine.name}
          </h1>
          <p style={{ margin: '0 0 18px', fontSize: '0.94rem', color: '#506575' }}>
            {medicine.description || 'Quality generic medicine supplied under PMBJP standards.'}
          </p>

          <div className="grid-2" style={{ gap: 12, marginBottom: 18 }}>
            <div style={{ padding: 14, borderRadius: 10, background: '#f4f8f7', border: '1px solid #d9e4e1' }}>
              <div style={{ fontSize: '0.74rem', color: '#506575', fontWeight: 600 }}>Active Composition</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f2942', marginTop: 3 }}>{medicine.saltComposition || 'Not specified'}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, background: '#f4f8f7', border: '1px solid #d9e4e1' }}>
              <div style={{ fontSize: '0.74rem', color: '#506575', fontWeight: 600 }}>Equivalent Retail Brands</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f2942', marginTop: 3 }}>{medicine.brandEquivalent || 'Standard branded version'}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, background: '#f4f8f7', border: '1px solid #d9e4e1' }}>
              <div style={{ fontSize: '0.74rem', color: '#506575', fontWeight: 600 }}>Dosage Form &amp; Pack</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f2942', marginTop: 3 }}>{medicine.dosageForm || 'Standard'} · {medicine.packSize || 'Pack size not specified'}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, background: '#f4f8f7', border: '1px solid #d9e4e1' }}>
              <div style={{ fontSize: '0.74rem', color: '#506575', fontWeight: 600 }}>Quality Assurance</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#085948', marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={15} /> {medicine.qualityBadge || 'WHO-GMP & NABL Lab Tested'}
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#506575', lineHeight: 1.6, paddingTop: 14, borderTop: '1px solid #edf2f1' }}>
            <strong>Storage:</strong> {medicine.storageInfo || 'Store below 30°C in a cool, dry place.'} <br />
            <strong>Safety Note:</strong> Always consult a registered doctor or pharmacist before altering prescribed medication.
          </div>
        </div>

        {/* Buy Box */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: '#f4f8f7', borderRadius: 12, padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.76rem', color: '#506575', fontWeight: 600 }}>Jan Aushadhi MRP ({medicine.packSize})</div>
                <div className="tabular" style={{ fontSize: '2rem', fontWeight: 800, color: '#0b6b58', lineHeight: 1.15 }}>
                  ₹{janAushadhiPrice.toFixed(2)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.74rem', color: '#506575' }}>Branded MRP</div>
                <div className="tabular" style={{ fontSize: '1rem', color: '#6a7f8e', textDecoration: 'line-through' }}>
                  ₹{brandedPrice.toFixed(2)}
                </div>
                <span className="badge badge-amber tabular" style={{ marginTop: 4 }}>
                  Save {pct}% (₹{savedPerPack.toFixed(2)})
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
            <span style={{ fontWeight: 600, color: '#334959' }}>Availability</span>
            <span style={{ fontWeight: 700, color: outOfStock ? '#b91c1c' : '#085948' }}>
              {outOfStock ? 'Currently Out of Stock' : `In Stock (${stock} packs)`}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #bfd0cc', borderRadius: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease">
                <Minus size={15} />
              </button>
              <span className="tabular" style={{ minWidth: 34, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setQty((n) => Math.min(stock || 1, n + 1))} aria-label="Increase">
                <Plus size={15} />
              </button>
            </div>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={outOfStock}
              onClick={() => {
                addItem(medicine, qty);
                notify(`Added ${qty} × ${medicine.name}`);
                setDrawerOpen(true);
              }}
            >
              <ShoppingBag size={16} /> Add · ₹{(janAushadhiPrice * qty).toFixed(2)}
            </button>
          </div>

          <div style={{ fontSize: '0.78rem', color: '#506575', display: 'flex', gap: 8, alignItems: 'flex-start', paddingTop: 12, borderTop: '1px solid #edf2f1' }}>
            <MapPin size={15} color="#0b6b58" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>Pickup available at <strong>{STORE_ADDRESS.full}</strong> or choose local home delivery during checkout.</span>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <h2 className="section-title" style={{ marginBottom: 18 }}>More in {medicine.category}</h2>
          <div className="grid-4">
            {related.map((m, i) => (
              <MedicineCard key={m._id || m.id || m.drugCode} medicine={m} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
