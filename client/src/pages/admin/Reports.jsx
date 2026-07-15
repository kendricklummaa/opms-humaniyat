import { useEffect, useState } from 'react';
import { reportsAPI } from '../../api/reports';
import PageHeader from '../../components/shared/PageHeader';
import Spinner from '../../components/shared/Spinner';

const thisMonth = () => {
  const d = new Date();
  const from = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`;
  const to   = new Date(d.getFullYear(), d.getMonth()+1, 0).toISOString().split('T')[0];
  return { from, to };
};

const StatBox = ({ label, value, sub, color='brand' }) => (
  <div className="card">
    <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">{label}</p>
    <p className={`text-2xl sm:text-3xl font-bold text-${color}-500`}>{value ?? '—'}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

const Reports = () => {
  const [dateRange, setDateRange] = useState(thisMonth());
  const [summary, setSummary]   = useState(null);
  const [visits,  setVisits]    = useState([]);
  const [revenue, setRevenue]   = useState({ dailyRevenue: [], methodBreakdown: [] });
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState('summary');

  const load = () => {
    setLoading(true);
    const p = { from: dateRange.from, to: dateRange.to };
    Promise.all([
      reportsAPI.getSummary(p),
      reportsAPI.getVisits(p),
      reportsAPI.getRevenue(p),
    ]).then(([s, v, r]) => {
      setSummary(s);
      setVisits(Array.isArray(v) ? v : []);
      setRevenue(r || { dailyRevenue: [], methodBreakdown: [] });
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [dateRange.from, dateRange.to]);

  return (
    <div>
      <PageHeader title="Reports" subtitle="Date-range analytics" />

      {/* Date range picker */}
      <div className="card mb-5">
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">From</label>
            <input type="date" value={dateRange.from}
              onChange={e => setDateRange(d => ({ ...d, from: e.target.value }))}
              className="input-field" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">To</label>
            <input type="date" value={dateRange.to}
              onChange={e => setDateRange(d => ({ ...d, to: e.target.value }))}
              className="input-field" />
          </div>
          <button onClick={load} className="btn-primary px-5">Apply</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['summary','visits','revenue'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
              tab === t ? 'bg-brand-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-300'
            }`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <>
          {/* ── SUMMARY ── */}
          {tab === 'summary' && summary && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatBox label="Total Patients"    value={summary.patients.total}                   />
                <StatBox label="New Patients"      value={summary.patients.new}     color="blue"   />
                <StatBox label="Total Visits"      value={summary.appointments.total}               />
                <StatBox label="Completed Visits"  value={summary.appointments.completed} color="green" />
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatBox label="Cancelled"         value={summary.appointments.cancelled}  color="red"    />
                <StatBox label="Completion Rate"   value={`${summary.appointments.completionRate}%`} color="green" />
                <StatBox label="Total Revenue"     value={`₦${summary.billing.totalRevenue.toLocaleString()}`} color="brand"
                  sub={`${summary.billing.paidBills} paid bills`} />
                <StatBox label="Collection Rate"   value={`${summary.billing.collectionRate}%`} color="blue" />
              </div>

              {/* By department */}
              {summary.appointmentsByDepartment?.length > 0 && (
                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-4">Visits by Department</h3>
                  <div className="space-y-3">
                    {summary.appointmentsByDepartment.map((d, i) => {
                      const max = summary.appointmentsByDepartment[0].count;
                      const pct = Math.round((d.count / max) * 100);
                      return (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-700 font-medium">{d.name}</span>
                            <span className="text-gray-500 font-semibold">{d.count}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2">
                            <div className="bg-brand-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── VISITS ── */}
          {tab === 'visits' && (
            <div className="card overflow-x-auto">
              <h3 className="font-semibold text-gray-900 mb-4">Daily Visit Breakdown</h3>
              {visits.length === 0 ? (
                <p className="text-sm text-gray-400 py-6 text-center">No data for selected period.</p>
              ) : (
                <table className="w-full text-sm min-w-[460px]">
                  <thead>
                    <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                      <th className="pb-2 font-medium">Date</th>
                      <th className="pb-2 font-medium">Total</th>
                      <th className="pb-2 font-medium text-green-600">Completed</th>
                      <th className="pb-2 font-medium text-yellow-600">Pending</th>
                      <th className="pb-2 font-medium text-red-500">Cancelled</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {visits.map(row => (
                      <tr key={row.date} className="hover:bg-gray-50">
                        <td className="py-2.5 font-medium">{row.date}</td>
                        <td className="py-2.5">{row.total}</td>
                        <td className="py-2.5 text-green-600">{row.completed}</td>
                        <td className="py-2.5 text-yellow-600">{row.pending}</td>
                        <td className="py-2.5 text-red-500">{row.cancelled}</td>
                      </tr>
                    ))}
                    <tr className="font-bold border-t-2 border-gray-200">
                      <td className="py-2.5">Total</td>
                      <td className="py-2.5">{visits.reduce((s,r)=>s+r.total,0)}</td>
                      <td className="py-2.5 text-green-600">{visits.reduce((s,r)=>s+r.completed,0)}</td>
                      <td className="py-2.5 text-yellow-600">{visits.reduce((s,r)=>s+r.pending,0)}</td>
                      <td className="py-2.5 text-red-500">{visits.reduce((s,r)=>s+r.cancelled,0)}</td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* ── REVENUE ── */}
          {tab === 'revenue' && (
            <div className="space-y-4">
              {/* Method breakdown */}
              {revenue.methodBreakdown?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {revenue.methodBreakdown.map(m => (
                    <div key={m.method} className="card text-center">
                      <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">{m.method}</p>
                      <p className="text-2xl font-bold text-brand-600">₦{m.total.toLocaleString()}</p>
                      <p className="text-xs text-gray-400 mt-1">{m.count} transaction{m.count !== 1 ? 's' : ''}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="card overflow-x-auto">
                <h3 className="font-semibold text-gray-900 mb-4">Daily Revenue</h3>
                {revenue.dailyRevenue?.length === 0 ? (
                  <p className="text-sm text-gray-400 py-6 text-center">No revenue data for selected period.</p>
                ) : (
                  <table className="w-full text-sm min-w-[320px]">
                    <thead>
                      <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                        <th className="pb-2 font-medium">Date</th>
                        <th className="pb-2 font-medium">Bills Paid</th>
                        <th className="pb-2 font-medium">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {revenue.dailyRevenue.map(row => (
                        <tr key={row.date} className="hover:bg-gray-50">
                          <td className="py-2.5 font-medium">{row.date}</td>
                          <td className="py-2.5">{row.bills}</td>
                          <td className="py-2.5 font-semibold text-brand-600">₦{row.revenue.toLocaleString()}</td>
                        </tr>
                      ))}
                      <tr className="font-bold border-t-2 border-gray-200">
                        <td className="py-2.5">Total</td>
                        <td className="py-2.5">{revenue.dailyRevenue.reduce((s,r)=>s+r.bills,0)}</td>
                        <td className="py-2.5 text-brand-600">₦{revenue.dailyRevenue.reduce((s,r)=>s+r.revenue,0).toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reports;
