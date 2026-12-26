import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, FileText, ShieldCheck } from 'lucide-react';
import { apiRequest, STORE_ADDRESS } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [file, setFile] = useState(null);
  const [patientName, setPatientName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [pinCode, setPinCode] = useState('811214');
  const [preference, setPreference] = useState('pickup');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [list, setList] = useState([]);

  useEffect(() => {
    if (user) {
      setPatientName((v) => v || user.name);
      setPhone((v) => v || user.phone);
      apiRequest('/api/prescriptions/my')
        .then((res) => setList(res.prescriptions || []))
        .catch(() => {});
    }
  }, [user]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      notify('Please attach your prescription image or PDF', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('patientName', patientName);
      fd.append('phone', phone);
      fd.append('pinCode', pinCode);
      fd.append('preference', preference);
      fd.append('notes', notes);

      const res = await apiRequest('/api/prescriptions', { method: 'POST', body: fd });
      setList((prev) => [res.prescription, ...prev]);
      setFile(null);
      setNotes('');
      notify('Prescription uploaded for pharmacist review!');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title">Upload Prescription</h1>
          <p className="section-desc">
            Our registered pharmacist at Rampur Basti, Jamalpur will suggest WHO-GMP generic alternatives and send you the savings estimate.
          </p>
        </div>
      </div>

      <div className="detail-grid">
        <div className="card" style={{ padding: 26 }}>
          {!user ? (
            <div style={{ textAlign: 'center', padding: '24px 12px' }}>
              <FileText size={34} color="#0b6b58" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ margin: '0 0 8px', color: '#0f2942' }}>Sign in to upload prescriptions securely</h3>
              <p style={{ margin: '0 0 18px', fontSize: '0.86rem', color: '#506575' }}>
                Prescriptions are stored privately under your patient account for pharmacist review.
              </p>
              <Link to="/auth" state={{ from: '/prescriptions' }} className="btn btn-primary btn-sm">
                Sign In / Register
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label
                style={{
                  border: '2px dashed #bfd0cc',
                  borderRadius: 14,
                  padding: 28,
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: file ? '#ecf7f4' : '#f9fbfb',
                }}
              >
                <input
                  type="file"
                  accept="image/*,.pdf"
                  style={{ display: 'none' }}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <Upload size={28} color="#0b6b58" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f2942' }}>
                  {file ? `Selected: ${file.name}` : 'Click to attach JPG, PNG, WEBP, or PDF (max 5 MB)'}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#506575', marginTop: 4 }}>
                  Ensure doctor name, medicine names, and date are clearly readable.
                </div>
              </label>

              <div className="grid-2" style={{ gap: 12 }}>
                <div className="field">
                  <label>Patient Name</label>
                  <input className="input" required value={patientName} onChange={(e) => setPatientName(e.target.value)} />
                </div>
                <div className="field">
                  <label>Mobile Number</label>
                  <input className="input tabular" required value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div className="field">
                  <label>PIN Code</label>
                  <input className="input tabular" maxLength={6} value={pinCode} onChange={(e) => setPinCode(e.target.value)} />
                </div>
                <div className="field">
                  <label>Preference</label>
                  <select className="select" value={preference} onChange={(e) => setPreference(e.target.value)}>
                    <option value="pickup">Pickup at Rampur Basti, Jamalpur</option>
                    <option value="delivery">Local Home Delivery</option>
                    <option value="quote_only">Price Estimate Only</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Notes for Pharmacist (Optional)</label>
                <textarea className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Need 1 month supply for BP & diabetes tablets..." />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Uploading...' : 'Submit Prescription for Quote'}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', color: '#506575' }}>
                <ShieldCheck size={14} color="#0b6b58" /> Handled securely by {STORE_ADDRESS.name}
              </div>
            </form>
          )}
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', color: '#0f2942' }}>My Prescription Requests</h3>
          {list.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#506575' }}>
              Your uploaded prescriptions and pharmacist quotes will appear here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {list.map((rx) => (
                <div key={rx._id} style={{ padding: 14, borderRadius: 10, border: '1px solid #d9e4e1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#0f2942', wordBreak: 'break-word' }}>
                      {rx.originalName}
                    </div>
                    <span className="badge badge-slate" style={{ textTransform: 'capitalize' }}>{rx.status}</span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#506575', marginTop: 4 }}>
                    {rx.patientName} · {new Date(rx.createdAt).toLocaleDateString('en-IN')}
                  </div>
                  {rx.estimatedTotal != null && (
                    <div className="tabular" style={{ marginTop: 6, fontSize: '0.82rem', fontWeight: 700, color: '#0b6b58' }}>
                      Estimated Quote: ₹{rx.estimatedTotal}
                    </div>
                  )}
                  {rx.pharmacistNote && (
                    <div style={{ marginTop: 4, fontSize: '0.78rem', color: '#334959' }}>
                      Pharmacist: {rx.pharmacistNote}
                    </div>
                  )}
                  <a
                    href={rx.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-block', marginTop: 6, fontSize: '0.76rem', fontWeight: 600, color: '#0b6b58', textDecoration: 'underline' }}
                  >
                    View uploaded file
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
