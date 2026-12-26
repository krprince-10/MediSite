import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function SavingsCalculator({ medicines = [] }) {
  const { addItem, setDrawerOpen } = useCart();
  const { notify } = useToast();

  const samples = useMemo(() => {
    const preferred = ['JAK-082', 'JAK-311', 'JAK-119', 'JAK-203'];
    const found = preferred
      .map((code) => medicines.find((m) => m.drugCode === code))
      .filter(Boolean);
    return found.length >= 3 ? found : medicines.slice(0, 4);
  }, [medicines]);

  const [selected, setSelected] = useState(() => new Set(['JAK-082', 'JAK-311', 'JAK-119']));

  function toggle(code) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  const totals = useMemo(() => {
    let jan = 0;
    let brand = 0;
    for (const m of samples) {
      if (selected.has(m.drugCode)) {
        // Estimate 30-day supply (3 strips of 10 tabs)
        jan += m.janAushadhiPrice * 3;
        brand += m.brandedPrice * 3;
      }
    }
    const pct = brand > 0 ? Math.round(((brand - jan) / brand) * 100) : 0;
    return { jan, brand, pct, annual: (brand - jan) * 12 };
  }, [samples, selected]);

  function addSelected() {
    const chosen = samples.filter((m) => selected.has(m.drugCode));
    if (!chosen.length) {
      notify('Select at least one medicine first', 'info');
      return;
    }
    chosen.forEach((m) => addItem(m, 3));
    setDrawerOpen(true);
    notify(`Added ${chosen.length} monthly refill items`);
  }

  return (
    <motion.div
      className="calc-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.12 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, paddingBottom: 12, borderBottom: '1px solid #dce6e3' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#0f2942' }}>
            Monthly Savings Estimator
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: '0.76rem', color: '#506575' }}>
            30-day chronic care estimate vs. retail brands
          </p>
        </div>
        <span className="badge badge-amber tabular">Save {totals.pct}%</span>
      </div>

      <div style={{ margin: '6px 0' }}>
        {samples.map((m) => (
          <label key={m.drugCode} className="calc-row">
            <span style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <input
                type="checkbox"
                checked={selected.has(m.drugCode)}
                onChange={() => toggle(m.drugCode)}
                style={{ accentColor: '#0b6b58', width: 16, height: 16, flexShrink: 0 }}
              />
              <span style={{ fontWeight: 600, color: '#0f2942', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {m.name}
              </span>
            </span>
            <span className="tabular" style={{ flexShrink: 0 }}>
              <strong style={{ color: '#0b6b58' }}>₹{m.janAushadhiPrice * 3}</strong>
              <span style={{ color: '#6a7f8e', textDecoration: 'line-through', fontSize: '0.74rem', marginLeft: 5 }}>
                ₹{m.brandedPrice * 3}
              </span>
            </span>
          </label>
        ))}
        {samples.length === 0 && (
          <div className="skeleton" style={{ height: 140, marginTop: 10 }} />
        )}
      </div>

      <div style={{ borderTop: '1px solid #cbd9d5', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#506575' }}>
          <span>Branded bill / month</span>
          <span className="tabular" style={{ textDecoration: 'line-through' }}>₹{totals.brand.toLocaleString('en-IN')}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f2942' }}>Jan Aushadhi / month</span>
          <span className="tabular" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0b6b58' }}>
            ₹{totals.jan.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="calc-banner">
        <div>
          <div style={{ fontSize: '0.72rem', color: '#c8ebe3' }}>Estimated annual savings</div>
          <motion.div
            key={totals.annual}
            initial={{ scale: 0.92, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            className="tabular"
            style={{ fontSize: '1.3rem', fontWeight: 800 }}
          >
            ₹{totals.annual.toLocaleString('en-IN')}
          </motion.div>
        </div>
        <button className="btn btn-white btn-sm" onClick={addSelected}>
          Add Refill
        </button>
      </div>
    </motion.div>
  );
}
