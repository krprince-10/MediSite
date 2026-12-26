import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Upload,
  ShieldCheck,
  Pill,
  IndianRupee,
  MapPin,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest, STORE_ADDRESS } from '../api/client.js';
import { useLang } from '../context/LangContext.jsx';
import MedicineCard from '../components/MedicineCard.jsx';
import SavingsCalculator from '../components/SavingsCalculator.jsx';

export default function HomePage() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest('/api/medicines?limit=18&sort=savings'),
      apiRequest('/api/medicines/categories'),
    ])
      .then(([medRes, catRes]) => {
        setMedicines(medRes.items || []);
        setCategories(catRes.categories || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    navigate(query.trim() ? `/medicines?q=${encodeURIComponent(query.trim())}` : '/medicines');
  }

  const featured = medicines.filter((m) => m.isFeatured).slice(0, 6);
  const displayFeatured = featured.length ? featured : medicines.slice(0, 6);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38 }}
          >
            <div className="kicker">{t('heroKicker')}</div>
            <h1 className="hero-title">{t('heroTitle')}</h1>
            <p className="hero-subtitle">{t('heroSubtitle')}</p>

            <form className="hero-search" onSubmit={handleSearch}>
              <Search size={18} color="#506575" style={{ flexShrink: 0 }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label="Search medicines"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                {t('searchBtn')}
              </button>
            </form>

            <div className="quick-tags">
              <span>Popular:</span>
              {['Paracetamol', 'Metformin', 'Pan 40', 'Atorvastatin', 'Suvidha'].map((term) => (
                <button key={term} type="button" onClick={() => navigate(`/medicines?q=${encodeURIComponent(term)}`)}>
                  {term}
                </button>
              ))}
            </div>

            <div className="hero-cta-row">
              <Link to="/prescriptions" className="btn btn-outline">
                <Upload size={16} /> {t('uploadCta')}
              </Link>
              <Link to="/medicines" className="btn btn-ghost">
                {t('browseCta')} <ArrowRight size={15} />
              </Link>
            </div>

            <Link to="/store" className="hero-address-strip">
              <MapPin size={15} color="#0b6b58" />
              <span>{STORE_ADDRESS.full}</span>
            </Link>
          </motion.div>

          <SavingsCalculator medicines={medicines} />
        </div>
      </section>

      {/* Trust Strip */}
      <section className="section-surface" style={{ padding: '28px 0' }}>
        <div className="container trust-grid">
          <div className="trust-item">
            <div className="icon-box"><ShieldCheck size={20} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f2942' }}>{t('trust1T')}</div>
              <div style={{ fontSize: '0.78rem', color: '#506575' }}>{t('trust1S')}</div>
            </div>
          </div>
          <div className="trust-item">
            <div className="icon-box"><Pill size={20} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f2942' }}>{t('trust2T')}</div>
              <div style={{ fontSize: '0.78rem', color: '#506575' }}>{t('trust2S')}</div>
            </div>
          </div>
          <div className="trust-item">
            <div className="icon-box"><IndianRupee size={20} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f2942' }}>{t('trust3T')}</div>
              <div style={{ fontSize: '0.78rem', color: '#506575' }}>{t('trust3S')}</div>
            </div>
          </div>
          <div className="trust-item">
            <div className="icon-box"><MapPin size={20} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f2942' }}>{t('trust4T')}</div>
              <div style={{ fontSize: '0.78rem', color: '#506575' }}>{t('trust4S')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Medicines */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{t('featuredTitle')}</h2>
              <p className="section-desc">{t('featuredDesc')}</p>
            </div>
            <Link to="/medicines" className="btn btn-outline btn-sm">
              {t('viewAll')} <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="grid-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="skeleton" style={{ height: 200 }} />
              ))}
            </div>
          ) : (
            <div className="grid-3">
              {displayFeatured.map((med, i) => (
                <MedicineCard key={med._id} medicine={med} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="section section-surface">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Shop by Health Category</h2>
              <p className="section-desc">Quickly filter chronic care refills, antibiotics, supplements, and devices.</p>
            </div>
          </div>
          <div className="grid-4">
            {categories.map((cat, idx) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(idx * 0.04, 0.2) }}
              >
                <Link
                  to={`/medicines?category=${encodeURIComponent(cat.name)}`}
                  className="card"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'border-color 0.16s ease' }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f2942' }}>{cat.name}</div>
                    <div style={{ fontSize: '0.76rem', color: '#506575', marginTop: 2 }}>{cat.count} item(s)</div>
                  </div>
                  <ArrowRight size={16} color="#0b6b58" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Store Location Highlight */}
      <section className="section">
        <div className="container">
          <div
            style={{
              background: '#0b6b58',
              color: '#ffffff',
              borderRadius: 20,
              padding: '36px 32px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 28,
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#bde8de', marginBottom: 8 }}>
                Our Pharmacy Location
              </div>
              <h2 style={{ margin: '0 0 10px', fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                Visit Jan Aushadhi Kendra, Jamalpur
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: '0.92rem', color: '#dcf2ec', lineHeight: 1.65 }}>
                <strong>{STORE_ADDRESS.line}</strong><br />
                District: {STORE_ADDRESS.district}, State: {STORE_ADDRESS.state} – {STORE_ADDRESS.pinCode}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <Link to="/store" className="btn btn-white">
                  Store Details &amp; Directions
                </Link>
                <Link
                  to="/prescriptions"
                  className="btn"
                  style={{ borderColor: 'rgba(255,255,255,0.45)', color: '#ffffff', background: 'transparent' }}
                >
                  Send Prescription
                </Link>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 14 }}>
                <Clock size={18} color="#bde8de" />
                <div>
                  <div style={{ fontWeight: 700 }}>Open 7 Days</div>
                  <div style={{ color: '#dcf2ec', fontSize: '0.8rem' }}>Mon–Sat: 8:00 AM – 9:00 PM · Sun: 9:00 AM – 2:00 PM</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 14 }}>
                <CheckCircle2 size={18} color="#bde8de" />
                <div>
                  <div style={{ fontWeight: 700 }}>Free Local Delivery above ₹299</div>
                  <div style={{ color: '#dcf2ec', fontSize: '0.8rem' }}>Same-day dispatch across Jamalpur (811214) &amp; nearby Munger</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
