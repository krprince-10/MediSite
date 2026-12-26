import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Phone, Truck, ShieldCheck, ExternalLink, Copy } from 'lucide-react';
import { apiRequest, STORE_ADDRESS } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function StorePage() {
  const [info, setInfo] = useState(null);
  const { notify } = useToast();

  useEffect(() => {
    apiRequest('/api/store').then(setInfo).catch(() => {});
  }, []);

  const fullAddress = info?.fullAddress || STORE_ADDRESS.full;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    info?.mapsQuery || 'Rampur Basti, Jamalpur, Munger, Bihar 811214'
  )}`;

  function copyAddress() {
    navigator.clipboard?.writeText(fullAddress).catch(() => {});
    notify('Store address copied to clipboard');
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title">Visit Our Jan Aushadhi Kendra</h1>
          <p className="section-desc">Serving affordable WHO-GMP certified generic medicines in Jamalpur &amp; Munger, Bihar.</p>
        </div>
      </div>

      <div className="detail-grid">
        <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <span className="badge badge-green" style={{ marginBottom: 10 }}>Open &amp; Accepting Orders</span>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#0f2942' }}>
              {info?.name || STORE_ADDRESS.name}
            </h2>
            <p style={{ margin: 0, color: '#506575', fontSize: '0.88rem' }}>
              {info?.schemeName || 'Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP)'}
            </p>
          </div>

          <div style={{ background: '#f4f8f7', border: '1px solid #d9e4e1', borderRadius: 12, padding: 18 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <MapPin size={20} color="#0b6b58" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.76rem', color: '#506575', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Exact Store Address
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f2942', marginTop: 4, lineHeight: 1.5 }}>
                  Rampur Basti, Jamalpur<br />
                  District – Munger, State – Bihar<br />
                  PIN Code – 811214
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                <ExternalLink size={14} /> Open in Google Maps
              </a>
              <button className="btn btn-outline btn-sm" onClick={copyAddress}>
                <Copy size={14} /> Copy Address
              </button>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 10, border: '1px solid #d9e4e1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#0f2942', fontSize: '0.86rem' }}>
                <Clock size={15} color="#0b6b58" /> Store Timings
              </div>
              <div style={{ fontSize: '0.8rem', color: '#506575', marginTop: 6, lineHeight: 1.6 }}>
                Mon–Sat: {info?.timings?.weekdays || '8:00 AM – 9:00 PM'}<br />
                Sunday: {info?.timings?.sunday || '9:00 AM – 2:00 PM'}
              </div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, border: '1px solid #d9e4e1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#0f2942', fontSize: '0.86rem' }}>
                <Phone size={15} color="#0b6b58" /> Contact &amp; Helpline
              </div>
              <div style={{ fontSize: '0.8rem', color: '#506575', marginTop: 6, lineHeight: 1.6 }}>
                PMBJP Toll-Free: <strong className="tabular">{info?.helpline || '1800-180-8080'}</strong><br />
                Store Phone: <strong className="tabular">{info?.storePhone || '+91-XXXXXXXXXX'}</strong>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#0f2942', marginBottom: 10 }}>
              <Truck size={18} color="#0b6b58" /> Local Delivery Coverage
            </div>
            <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: '#506575' }}>
              {info?.delivery?.estimatedTime || 'Same-day local delivery across Jamalpur (811214) & nearby Munger areas.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(info?.delivery?.serviceablePins || ['811214', '811201', '811202', '811211', '811212', '811213']).map((pin) => (
                <span key={pin} className={`badge tabular ${pin === '811214' ? 'badge-green' : 'badge-slate'}`}>
                  PIN {pin}
                </span>
              ))}
            </div>
            <div style={{ marginTop: 14, fontSize: '0.8rem', color: '#334959' }}>
              Free delivery on orders above <strong>₹{info?.delivery?.freeAbove ?? 299}</strong> (otherwise ₹{info?.delivery?.standardFee ?? 25}).
            </div>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#0f2942', marginBottom: 10 }}>
              <ShieldCheck size={18} color="#0b6b58" /> Quality &amp; Store Credentials
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', color: '#506575', lineHeight: 1.8 }}>
              <li>WHO-GMP certified manufacturing partners</li>
              <li>NABL-accredited laboratory testing for every batch</li>
              <li>Kendra Code: <strong className="tabular">{info?.kendraCode || 'PMBJK-811214-XX'}</strong> (editable in <code>storeInfo.js</code>)</li>
              <li>Drug License: <strong className="tabular">{info?.drugLicenseNo || 'BR-MNG-XXXXXX'}</strong> (editable in <code>storeInfo.js</code>)</li>
            </ul>
            <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
              <Link to="/medicines" className="btn btn-primary btn-sm">Order Medicines</Link>
              <Link to="/prescriptions" className="btn btn-outline btn-sm">Upload Rx</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
