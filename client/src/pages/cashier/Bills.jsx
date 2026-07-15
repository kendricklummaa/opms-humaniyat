import { useEffect, useState } from 'react';
import { billsAPI } from '../../api/bills';
import PageHeader from '../../components/shared/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import Spinner from '../../components/shared/Spinner';
import EmptyState from '../../components/shared/EmptyState';

const PaymentModal = ({ bill, onClose, onPaid }) => {
  const [form, setForm] = useState({ amountPaid: bill.total, method: 'cash', reference: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handlePay = async e => {
    e.preventDefault();
    setError(''); setSubmitting(true);
    try {
      const res = await billsAPI.processPayment(bill._id, form);
      onPaid(res.bill);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed.');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Process Payment</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">✕</button>
        </div>
        <div className="p-6 space-y-4">
          {/* Bill summary */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <p className="text-sm font-medium text-gray-700">
              {bill.patient?.firstName} {bill.patient?.lastName}
              <span className="ml-2 text-xs text-gray-400">{bill.patient?.patientId}</span>
            </p>
            {bill.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-gray-600">{item.service}</span>
                <span className="font-medium">₦{item.amount.toLocaleString()}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm font-bold border-t border-gray-200 pt-2 mt-1">
              <span>Total</span>
              <span className="text-brand-600">₦{bill.total.toLocaleString()}</span>
            </div>
          </div>

          {error && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>}

          <form onSubmit={handlePay} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount Received (₦)</label>
              <input
                type="number" min={bill.total} step="0.01"
                value={form.amountPaid}
                onChange={e => setForm(f => ({ ...f, amountPaid: parseFloat(e.target.value) }))}
                className="input-field" required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
                {['cash','transfer','pos'].map(m => (
                  <button
                    key={m} type="button"
                    onClick={() => setForm(f => ({ ...f, method: m }))}
                    className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                      form.method === m
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-brand-300'
                    }`}
                  >
                    {m.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            {form.method !== 'cash' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Reference</label>
                <input
                  value={form.reference}
                  onChange={e => setForm(f => ({ ...f, reference: e.target.value }))}
                  placeholder="Ref / RRN / Receipt no."
                  className="input-field"
                />
              </div>
            )}
            {form.amountPaid > bill.total && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-700">
                Change to return: <strong>₦{(form.amountPaid - bill.total).toLocaleString()}</strong>
              </div>
            )}
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Processing…' : 'Confirm Payment'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const ReceiptModal = ({ bill, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Receipt</h3>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">✕</button>
      </div>
      <div className="p-6">
        <div className="text-center mb-4">
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center mx-auto mb-2">
            <span className="text-white text-xs font-bold">FMC</span>
          </div>
          <p className="font-bold text-gray-900">Federal Medical Centre, Keffi</p>
          <p className="text-xs text-gray-400">Online Patient Management System</p>
        </div>
        <div className="border-t border-dashed border-gray-200 py-3 space-y-1.5">
          <div className="flex justify-between text-sm"><span className="text-gray-500">Patient</span><span className="font-medium">{bill.patient?.firstName} {bill.patient?.lastName}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Patient ID</span><span>{bill.patient?.patientId}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Date</span><span>{new Date(bill.updatedAt).toLocaleDateString()}</span></div>
        </div>
        <div className="border-t border-dashed border-gray-200 py-3 space-y-1.5">
          {bill.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="text-gray-600">{item.service}</span>
              <span>₦{item.amount.toLocaleString()}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-dashed border-gray-200 pt-3">
          <div className="flex justify-between font-bold"><span>Total Paid</span><span className="text-brand-600">₦{bill.total.toLocaleString()}</span></div>
          {bill.payments?.[0] && (
            <div className="flex justify-between text-sm mt-1 text-gray-500">
              <span>Method</span>
              <span className="uppercase">{bill.payments[0].method}</span>
            </div>
          )}
        </div>
        <div className="text-center mt-4">
          <p className="text-xs text-green-600 font-semibold">✓ PAYMENT CONFIRMED</p>
          <p className="text-xs text-gray-400 mt-1">Thank you for choosing FMC Keffi</p>
        </div>
        <button onClick={onClose} className="btn-secondary w-full mt-4">Close</button>
      </div>
    </div>
  </div>
);

const Bills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('unpaid');
  const [payingBill, setPayingBill] = useState(null);
  const [receiptBill, setReceiptBill] = useState(null);

  const load = () => {
    setLoading(true);
    const params = filter !== 'all' ? { status: filter } : {};
    billsAPI.getAll(params)
      .then(data => setBills(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handlePaid = updatedBill => {
    setPayingBill(null);
    setReceiptBill(updatedBill);
    load();
  };

  return (
    <div>
      <PageHeader
        title="Bills"
        subtitle="Process patient payments"
      />

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['unpaid','paid','all'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === s ? 'bg-brand-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-300'
            }`}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : bills.length === 0 ? (
        <EmptyState title="No bills found" message={`No ${filter} bills.`} />
      ) : (
          <div className="space-y-3">
            {bills.map(bill => (
              <div key={bill._id} className="card">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="font-semibold text-gray-900">
                      {bill.patient?.firstName} {bill.patient?.lastName}
                    </p>
                    <StatusBadge status={bill.status} />
                  </div>
                  <p className="text-xs text-gray-400">{bill.patient?.patientId}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {bill.items?.length} item{bill.items?.length !== 1 ? 's' : ''} · Total:
                    <span className="font-bold text-brand-600 ml-1">₦{bill.total?.toLocaleString()}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Visit: {bill.appointment?.date || '—'}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  {bill.status === 'unpaid' && (
                    <button onClick={() => setPayingBill(bill)} className="btn-primary text-xs px-3 py-1.5">
                      Process Payment
                    </button>
                  )}
                  {bill.status === 'paid' && (
                    <button onClick={() => setReceiptBill(bill)} className="btn-secondary text-xs px-3 py-1.5">
                      View Receipt
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {payingBill  && <PaymentModal  bill={payingBill}  onClose={() => setPayingBill(null)}  onPaid={handlePaid} />}
      {receiptBill && <ReceiptModal  bill={receiptBill} onClose={() => setReceiptBill(null)} />}
    </div>
  );
};

export default Bills;
