import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQuantity, removeItem, summary } = useCart();

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          className="overlay no-print"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && setDrawerOpen(false)}
        >
          <motion.aside
            className="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            aria-label="Shopping cart"
          >
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f2942' }}>
                  My Medicine Cart ({summary.count})
                </h3>
                <div style={{ fontSize: '0.76rem', color: '#506575' }}>
                  Pickup at Rampur Basti, Jamalpur or local delivery
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setDrawerOpen(false)} aria-label="Close cart">
                <X size={20} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '56px 16px', color: '#506575' }}>
                  <ShoppingBag size={36} color="#9ec8be" style={{ margin: '0 auto 12px' }} />
                  <div style={{ fontWeight: 700, color: '#0f2942', marginBottom: 4 }}>Your cart is empty</div>
                  <div style={{ fontSize: '0.82rem', marginBottom: 16 }}>
                    Search generic medicines to compare prices and save up to 90%.
                  </div>
                  <Link
                    to="/medicines"
                    className="btn btn-primary btn-sm"
                    onClick={() => setDrawerOpen(false)}
                  >
                    Browse Medicines
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.medicineId}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="card"
                      style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f2942', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#506575' }} className="tabular">
                          ₹{item.janAushadhiPrice} <span style={{ textDecoration: 'line-through', color: '#6a7f8e', marginLeft: 4 }}>₹{item.brandedPrice}</span> · {item.packSize}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <button className="btn btn-outline btn-sm" style={{ padding: '4px 7px', minHeight: 30 }} onClick={() => updateQuantity(item.medicineId, -1)} aria-label="Decrease">
                          <Minus size={13} />
                        </button>
                        <span className="tabular" style={{ minWidth: 22, textAlign: 'center', fontSize: '0.82rem', fontWeight: 700 }}>
                          {item.quantity}
                        </span>
                        <button className="btn btn-outline btn-sm" style={{ padding: '4px 7px', minHeight: 30 }} onClick={() => updateQuantity(item.medicineId, 1)} aria-label="Increase">
                          <Plus size={13} />
                        </button>
                        <button className="btn btn-ghost btn-sm" style={{ padding: 5, minHeight: 30, color: '#b91c1c' }} onClick={() => removeItem(item.medicineId)} aria-label="Remove">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {items.length > 0 && (
              <div style={{ padding: 18, borderTop: '1px solid #d9e4e1', background: '#f4f8f7', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#506575' }}>
                  <span>Typical branded MRP total</span>
                  <span className="tabular" style={{ textDecoration: 'line-through' }}>₹{summary.brandedTotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, color: '#0f2942' }}>
                  <span>Jan Aushadhi Subtotal</span>
                  <span className="tabular" style={{ fontSize: '1.2rem', color: '#0b6b58' }}>₹{summary.subtotal.toFixed(2)}</span>
                </div>
                <div style={{ background: '#e1f4ee', color: '#085948', borderRadius: 8, padding: '8px 10px', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700 }}>
                  You save ₹{summary.savings.toFixed(2)} ({summary.savingsPercent}%)
                </div>
                {summary.requiresRx && (
                  <div style={{ fontSize: '0.75rem', color: '#92400e', background: '#fef3c7', borderRadius: 8, padding: '6px 10px' }}>
                    Contains Rx medicine(s) — pharmacist verification required at pickup/delivery.
                  </div>
                )}
                <Link
                  to="/checkout"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setDrawerOpen(false)}
                >
                  Proceed to Order <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
