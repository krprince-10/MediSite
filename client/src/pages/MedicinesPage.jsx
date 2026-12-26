import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import MedicineCard from '../components/MedicineCard.jsx';

const CATEGORIES = [
  'All',
  'Diabetes',
  'Cardiac & BP',
  'Pain & Fever',
  'Gastro',
  'Antibiotics',
  'Vitamins',
  "Women's Care",
  'Respiratory',
  'Thyroid',
  'Devices',
];

export default function MedicinesPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [category, setCategory] = useState(params.get('category') || 'All');
  const [rxFilter, setRxFilter] = useState(params.get('rx') || 'all');
  const [sort, setSort] = useState(params.get('sort') || 'savings');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      const qs = new URLSearchParams();
      if (q.trim()) qs.set('q', q.trim());
      if (category !== 'All') qs.set('category', category);
      if (rxFilter === 'rx') qs.set('rx', 'true');
      if (rxFilter === 'otc') qs.set('rx', 'false');
      qs.set('sort', sort);
      qs.set('page', String(page));
      qs.set('limit', '12');

      apiRequest(`/api/medicines?${qs.toString()}`)
        .then((res) => {
          setItems(res.items || []);
          setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));

      const urlQs = new URLSearchParams();
      if (q.trim()) urlQs.set('q', q.trim());
      if (category !== 'All') urlQs.set('category', category);
      if (rxFilter !== 'all') urlQs.set('rx', rxFilter);
      if (sort !== 'savings') urlQs.set('sort', sort);
      setParams(urlQs, { replace: true });
    }, 180);

    return () => clearTimeout(timer);
  }, [q, category, rxFilter, sort, page, setParams]);

  function resetFilters() {
    setQ('');
    setCategory('All');
    setRxFilter('all');
    setSort('savings');
    setPage(1);
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title">Generic Medicine Catalog</h1>
          <p className="section-desc">
            Search by salt composition, generic drug code, or branded equivalent (e.g. Dolo, Pan 40, Glycomet).
          </p>
        </div>
        <div className="tabular" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#506575' }}>
          {pagination.total} medicine(s)
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="card" style={{ marginBottom: 22, padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search size={16} color="#6a7f8e" style={{ position: 'absolute', left: 12, top: 13 }} />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 36, paddingRight: 32 }}
              placeholder="Search medicine, salt, or brand name..."
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
            {q && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQ('')}
                style={{ position: 'absolute', right: 8, top: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#6a7f8e' }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            value={rxFilter}
            onChange={(e) => {
              setRxFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All (Rx &amp; OTC)</option>
            <option value="otc">OTC Only (No Rx)</option>
            <option value="rx">Prescription (Rx)</option>
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 165 }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="savings">Highest Savings</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>

        <div className="chip-row">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${category === c ? 'active' : ''}`}
              onClick={() => {
                setCategory(c);
                setPage(1);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: '#fecaca', background: '#fef2f2', color: '#991b1b', marginBottom: 16 }}>
          Could not load medicines: {error}. Make sure the Express backend and MongoDB are running.
        </div>
      )}

      {loading ? (
        <div className="grid-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="skeleton" style={{ height: 205 }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ margin: '0 0 6px', color: '#0f2942' }}>No medicines matched your search</h3>
          <p style={{ margin: '0 0 16px', color: '#506575', fontSize: '0.88rem' }}>
            Try another salt composition or reset filters to view the full catalog.
          </p>
          <button className="btn btn-outline btn-sm" onClick={resetFilters}>
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid-3">
            {items.map((med, i) => (
              <MedicineCard key={med._id} medicine={med} index={i} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 28 }}>
              <button
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="tabular" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334959' }}>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                className="btn btn-outline btn-sm"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
