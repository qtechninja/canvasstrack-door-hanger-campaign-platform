import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, Search, ExternalLink, DollarSign, MapPin } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../hooks/useApi';
import { useToast } from '../hooks/useToast';
import Layout from '../components/Layout';
import { StatusBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { Input } from '../components/ui/Input';

function WorkerRow({ worker, onPayout, payoutLoading }) {
  const isLoading = payoutLoading === worker.id;
  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold shrink-0">
            {worker.name.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{worker.name}</p>
            <p className="text-xs text-gray-400">{worker.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3"><StatusBadge status={worker.status} /></td>
      <td className="px-4 py-3 text-sm text-gray-600">{worker.phone || '—'}</td>
      <td className="px-4 py-3">
        <span className={`text-sm font-semibold ${worker.pendingBalance > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
          ${worker.pendingBalance.toFixed(2)}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">${worker.paidBalance.toFixed(2)}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {worker.stripeAccountId ? (
            <span className="text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">Connected</span>
          ) : (
            <span className="text-[11px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">No Stripe</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Link
            to={`/worker/${worker.id}`}
            className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View App
          </Link>
          {worker.pendingBalance > 0 && worker.stripeAccountId && (
            <button
              onClick={() => onPayout(worker.id)}
              disabled={isLoading}
              className="text-xs text-emerald-700 hover:text-emerald-800 font-medium bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md transition-colors disabled:opacity-50 flex items-center gap-1"
            >
              {isLoading ? (
                <div className="w-3 h-3 animate-spin rounded-full border border-emerald-300 border-t-emerald-700" />
              ) : (
                <DollarSign className="w-3.5 h-3.5" />
              )}
              Pay ${worker.pendingBalance.toFixed(2)}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

export default function WorkersPage() {
  const toast = useToast();
  const { data: workers, loading, error, refetch } = useApi('/workers');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [payoutLoading, setPayoutLoading] = useState(null);
  const [addForm, setAddForm] = useState({ name: '', email: '', phone: '' });
  const [addErrors, setAddErrors] = useState({});
  const [addSubmitting, setAddSubmitting] = useState(false);

  const filtered = (workers || []).filter(w =>
    !search ||
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.email.toLowerCase().includes(search.toLowerCase())
  );

  const handlePayout = async (workerId) => {
    setPayoutLoading(workerId);
    try {
      const res = await api.post('/payouts/trigger', { workerId });
      toast(`Payout of $${res.data.amount.toFixed(2)} sent!`, 'success');
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPayoutLoading(null);
    }
  };

  const validateAdd = () => {
    const e = {};
    if (!addForm.name.trim()) e.name = 'Name is required';
    if (!addForm.email.includes('@')) e.email = 'Valid email required';
    return e;
  };

  const handleAddWorker = async (e) => {
    e.preventDefault();
    const errs = validateAdd();
    if (Object.keys(errs).length) { setAddErrors(errs); return; }
    setAddSubmitting(true);
    try {
      await api.post('/workers', { name: addForm.name.trim(), email: addForm.email.trim(), phone: addForm.phone });
      toast(`Worker "${addForm.name}" added!`, 'success');
      setAddForm({ name: '', email: '', phone: '' });
      setShowAdd(false);
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setAddSubmitting(false);
    }
  };

  const totalPending = (workers || []).reduce((s, w) => s + w.pendingBalance, 0);
  const totalPaid = (workers || []).reduce((s, w) => s + w.paidBalance, 0);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Workers</h1>
            <p className="text-sm text-gray-500 mt-1">Manage field workers and track payouts</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-primary gap-2">
            <Plus className="w-4 h-4" /> Add Worker
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card card-body flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Active Workers</p>
              <p className="text-xl font-bold text-gray-900">{(workers || []).filter(w => w.status === 'active').length}</p>
            </div>
          </div>
          <div className="card card-body flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Pending</p>
              <p className="text-xl font-bold text-amber-600">${totalPending.toFixed(2)}</p>
            </div>
          </div>
          <div className="card card-body flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Paid Out</p>
              <p className="text-xl font-bold text-emerald-600">${totalPaid.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search workers..."
                className="input-field pl-9 py-2 text-sm"
              />
            </div>
          </div>

          {loading ? (
            <PageLoader />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : !filtered.length ? (
            <EmptyState
              icon={Users}
              title={search ? 'No workers match your search' : 'No workers yet'}
              description={search ? 'Try a different search term.' : 'Add your first field worker to get started.'}
              action={!search ? <button onClick={() => setShowAdd(true)} className="btn-primary">Add First Worker</button> : null}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Worker', 'Status', 'Phone', 'Pending', 'Paid Out', 'Stripe', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(w => (
                    <WorkerRow key={w.id} worker={w} onPayout={handlePayout} payoutLoading={payoutLoading} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Worker Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); setAddErrors({}); }} title="Add New Worker">
        <form onSubmit={handleAddWorker} className="space-y-4">
          <Input
            label="Full name"
            value={addForm.name}
            onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
            error={addErrors.name}
            placeholder="Jane Smith"
          />
          <Input
            label="Email address"
            type="email"
            value={addForm.email}
            onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))}
            error={addErrors.email}
            placeholder="jane@example.com"
          />
          <Input
            label="Phone number (optional)"
            type="tel"
            value={addForm.phone}
            onChange={e => setAddForm(f => ({ ...f, phone: e.target.value }))}
            placeholder="512-555-0100"
          />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={addSubmitting} className="btn-primary flex-1">
              {addSubmitting ? 'Adding…' : 'Add Worker'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
