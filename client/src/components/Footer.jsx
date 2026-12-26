import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock } from 'lucide-react';
import { STORE_ADDRESS } from '../api/client.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fff', fontWeight: 800, fontSize: '1.05rem', marginBottom: 12 }}>
              <span style={{ width: 30, height: 30, borderRadius: 8, background: '#0b6b58', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                +
              </span>
              {STORE_ADDRESS.name}
            </div>
            <p style={{ margin: 0, fontSize: '0.83rem', color: '#9fb4c7', lineHeight: 1.65 }}>
              Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP) generic medicine center committed to affordable, WHO-GMP quality healthcare for families in Jamalpur &amp; Munger.
            </p>
          </div>

          <div>
            <h4>Patient Services</h4>
            <ul>
              <li><Link to="/medicines">Search Generic Medicines</Link></li>
              <li><Link to="/prescriptions">Upload Prescription</Link></li>
              <li><Link to="/orders">Track My Orders</Link></li>
              <li><Link to="/checkout">Checkout &amp; Pickup</Link></li>
            </ul>
          </div>

          <div>
            <h4>Quick Info</h4>
            <ul>
              <li><Link to="/store">Store Address &amp; Map</Link></li>
              <li><Link to="/medicines?category=Women%27s%20Care">Suvidha ₹1 Sanitary Pads</Link></li>
              <li><Link to="/medicines?category=Diabetes">Diabetes Care</Link></li>
              <li><Link to="/medicines?category=Cardiac%20%26%20BP">Cardiac &amp; BP</Link></li>
            </ul>
          </div>

          <div>
            <h4>Visit Our Kendra</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.83rem', color: '#dbe7f1' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <MapPin size={15} color="#34d399" style={{ marginTop: 2, flexShrink: 0 }} />
                <span>
                  {STORE_ADDRESS.line}<br />
                  District – {STORE_ADDRESS.district}, State – {STORE_ADDRESS.state}<br />
                  PIN Code – {STORE_ADDRESS.pinCode}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Clock size={14} color="#34d399" />
                <span>Mon–Sat: 8:00 AM – 9:00 PM</span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Phone size={14} color="#34d399" />
                <span>Toll-Free Helpline: {STORE_ADDRESS.helpline}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© {new Date().getFullYear()} Jan Aushadhi Kendra, Rampur Basti, Jamalpur, Munger, Bihar – 811214.</div>
          <div>Always consult a doctor or registered pharmacist before changing prescribed medicines.</div>
        </div>
      </div>
    </footer>
  );
}
