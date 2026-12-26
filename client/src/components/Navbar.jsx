import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, MapPin, Phone, Menu, X, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { STORE_ADDRESS } from '../api/client.js';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { summary, setDrawerOpen } = useCart();
  const { lang, setLang, t } = useLang();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const links = [
    { to: '/', label: t('navHome') },
    { to: '/medicines', label: t('navMedicines') },
    { to: '/prescriptions', label: t('navRx') },
    ...(user ? [{ to: '/orders', label: t('navOrders') }] : []),
    { to: '/store', label: t('navStore') },
    ...(isAdmin ? [{ to: '/admin', label: t('navAdmin') }] : []),
  ];

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/');
  }

  return (
    <>
      <div className="utility-bar">
        <div className="container utility-inner">
          <div className="utility-left">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, color: '#0f2942' }}>
              <MapPin size={13} color="#0b6b58" />
              {STORE_ADDRESS.full}
            </span>
          </div>
          <div className="utility-right">
            <span className="hide-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Phone size={12} color="#0b6b58" /> Helpline: {STORE_ADDRESS.helpline}
            </span>
            <div className="lang-switch" role="group" aria-label="Language switch">
              <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
              <button className={lang === 'hi' ? 'active' : ''} onClick={() => setLang('hi')}>हिंदी</button>
            </div>
          </div>
        </div>
      </div>

      <header className="navbar-wrap">
        <div className="container navbar">
          <Link to="/" className="brand-link">
            <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <rect width="40" height="40" rx="10" fill="#ECF7F4" />
              <path d="M17 9h6v8h8v6h-8v8h-6v-8H9v-6h8V9z" fill="#0B6B58" />
              <path d="M23 17c4.5-4 8-3.5 8-3.5s.5 4-3.5 7.5c-1.8 1.6-3.7 2-4.5 2V17z" fill="#1FA385" />
            </svg>
            <div>
              <div className="brand-title">{t('brand')}</div>
              <div className="brand-sub hide-sm">{t('brandSub')}</div>
            </div>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="nav-link-indicator"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            {user ? (
              <button
                className="btn btn-outline btn-sm hide-sm"
                onClick={handleLogout}
                title={`Signed in as ${user.name}`}
              >
                {isAdmin ? <ShieldCheck size={15} color="#0b6b58" /> : <User size={15} />}
                <span>{user.name.split(' ')[0]}</span>
                <LogOut size={14} />
              </button>
            ) : (
              <Link to="/auth" className="btn btn-outline btn-sm hide-sm">
                {t('login')}
              </Link>
            )}

            <button
              className="btn btn-primary btn-sm"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open shopping cart"
            >
              <ShoppingBag size={15} />
              <span className="hide-sm">{t('cart')}</span>
              <motion.span
                key={summary.count}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                className="cart-badge tabular"
              >
                {summary.count}
              </motion.span>
            </button>

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              className="mobile-nav-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ overflow: 'hidden' }}
            >
              {links.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="nav-link"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {user ? (
                <button className="btn btn-outline btn-sm" style={{ marginTop: 8 }} onClick={handleLogout}>
                  <LogOut size={14} /> Logout ({user.name})
                </button>
              ) : (
                <Link to="/auth" className="btn btn-primary btn-sm" style={{ marginTop: 8 }} onClick={() => setMobileOpen(false)}>
                  {t('login')}
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
