import { Check, X } from 'lucide-react';

const PICKUP_STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'verified', label: 'Verified' },
  { key: 'packed', label: 'Packed' },
  { key: 'ready_for_pickup', label: 'Ready' },
  { key: 'delivered', label: 'Picked Up' },
];

const DELIVERY_STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'verified', label: 'Verified' },
  { key: 'packed', label: 'Packed' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export const STATUS_LABELS = {
  placed: 'Placed',
  verified: 'Rx Verified',
  packed: 'Packed',
  ready_for_pickup: 'Ready for Pickup',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Completed',
  cancelled: 'Cancelled',
};

export function statusBadgeClass(status) {
  if (status === 'delivered' || status === 'ready_for_pickup') return 'badge-green';
  if (status === 'cancelled') return 'badge-red';
  if (status === 'packed' || status === 'out_for_delivery') return 'badge-amber';
  return 'badge-slate';
}

export default function StatusTimeline({ status, fulfillmentType = 'pickup' }) {
  const steps = fulfillmentType === 'delivery' ? DELIVERY_STEPS : PICKUP_STEPS;

  if (status === 'cancelled') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 10, background: '#fee2e2', color: '#991b1b', fontSize: '0.84rem', fontWeight: 600 }}>
        <X size={16} /> This order was cancelled and medicine stock was restored.
      </div>
    );
  }

  const currentIdx = Math.max(0, steps.findIndex((s) => s.key === status));

  return (
    <div className="timeline" role="list" aria-label="Order progress">
      {steps.map((step, idx) => {
        const done = idx < currentIdx || status === 'delivered';
        const current = idx === currentIdx && status !== 'delivered';
        return (
          <div
            key={step.key}
            role="listitem"
            className={`timeline-step ${done ? 'done' : ''} ${current ? 'current' : ''}`}
          >
            <div className="timeline-dot">{done ? <Check size={14} /> : idx + 1}</div>
            <div style={{ fontSize: '0.74rem', fontWeight: current || done ? 700 : 500, color: current || done ? '#0f2942' : '#6a7f8e' }}>
              {step.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
