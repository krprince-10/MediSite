import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, FileText } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function MedicineCard({ medicine, index = 0 }) {
  const { addItem } = useCart();
  const { notify } = useToast();
  const medicineId = medicine._id || medicine.id || medicine.drugCode;

  const pct =
    medicine.savingsPercent ??
    (medicine.brandedPrice > 0
      ? Math.round(((medicine.brandedPrice - medicine.janAushadhiPrice) / medicine.brandedPrice) * 100)
      : 0);
  const ratio = medicine.brandedPrice > 0
    ? Math.max(8, Math.round((medicine.janAushadhiPrice / medicine.brandedPrice) * 100))
    : 30;
  const outOfStock = medicine.stock <= 0;

  function handleAdd() {
    addItem(medicine, 1);
    notify(`Added ${medicine.name} to cart`);
  }

  return (
    <motion.article
      className="med-card"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.24) }}
      whileHover={{ y: -3 }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <span style={{ fontSize: '0.74rem', color: '#506575', fontWeight: 500 }}>
            {medicine.category} · <span className="tabular">{medicine.drugCode}</span>
          </span>
          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            {medicine.requiresPrescription && (
              <span className="badge badge-slate" title="Prescription required">
                <FileText size={11} /> Rx
              </span>
            )}
            <span className="badge badge-amber tabular">Save {pct}%</span>
          </div>
        </div>

        <div>
          <Link
            to={`/medicines/${medicineId}`}
            style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f2942', lineHeight: 1.32, display: 'block' }}
          >
            {medicine.name}
          </Link>
          <div style={{ fontSize: '0.78rem', color: '#506575', marginTop: 3 }}>
            Alt. to: <strong style={{ color: '#334959' }}>{medicine.brandEquivalent || 'Branded retail'}</strong> · {medicine.packSize}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div className="tabular">
              <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0b6b58' }}>
                ₹{medicine.janAushadhiPrice}
              </span>
              <span style={{ fontSize: '0.78rem', color: '#6a7f8e', textDecoration: 'line-through', marginLeft: 7 }}>
                ₹{medicine.brandedPrice}
              </span>
            </div>
            <span
              style={{
                fontSize: '0.74rem',
                fontWeight: 600,
                color: outOfStock ? '#b91c1c' : medicine.stock <= 15 ? '#b45309' : '#085948',
              }}
            >
              {outOfStock ? 'Out of stock' : medicine.stock <= 15 ? `Only ${medicine.stock} left` : 'In Stock'}
            </span>
          </div>
          <div className="price-bar-track" title={`Jan Aushadhi price is ${ratio}% of branded MRP`}>
            <motion.div
              className="price-bar-fill"
              initial={{ width: 0 }}
              whileInView={{ width: `${ratio}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            disabled={outOfStock}
            onClick={handleAdd}
          >
            <Plus size={14} /> Add to Cart
          </button>
          <Link to={`/medicines/${medicineId}`} className="btn btn-outline btn-sm">
            Details
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
