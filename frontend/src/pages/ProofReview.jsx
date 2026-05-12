import { useState } from 'react';
import { CheckCircle, XCircle, MapPin, Clock, Filter, Search, Eye } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../hooks/useApi';
import { useToast } from '../hooks/useToast';
import Layout from '../components/Layout';
import { StatusBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';

function ProofCard({ submission, onApprove, onReject, onView, actionLoading }) {
  const isLoading = actionLoading === submission.id;
  return (
    <div className="card overflow-hidden group hover:shadow-md transition-shadow duration-200">
      <div className="relative">
        <img
          src={submission.photoUrl}
          alt="Proof"
          className="w-full h-44 object-cover"
          onError={e => { e.target.src = 'https://picsum.photos/seed/fallback/400/300'; }}
        />
        <button
          onClick={() => onView(submission)}
          className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center"
        >
          <Eye className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
        </button>
        <div className="absolute top-2 right-2">
          <StatusBadge status={submission.status} />
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <p className="text-sm font-semibold text-gray-900 truncate">{submission.workerName}</p>
          <p className="text-xs text-gray-500 truncate">{submission.campaignName}</p>
        </div>
        {submission.address && (
          <p className="text-xs text-gray-600 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-gray-400" />
            {submission.address}
          </p>
        )}
        {submission.lat && (
          <p className="text-[11px] text-gray-400">
            GPS: {submission.lat.toFixed(4)}, {submission.lng.toFixed(4)}
          </p>
        )}
        <p className="text-[11px] text-gray-400 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {new Date(submission.submittedAt).toLocaleString()}
        </p>
        {submission.payoutAmount > 0 && (
          <p className="text-xs font-medium text-emerald-600">
            Payout: ${submission.payoutAmount.toFixed(2)}
          </p>
        )}
        {submission.status === 'pending' && (
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => onApprove(submission.id)}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {isLoading
                ? <div className="w-3.5 h-3.5 animate-spin rounded-full border border-white/30 border-t-white" />
                : <CheckCircle className="w-3.5 h-3.5" />}
              Approve
            </button>
            <button
              onClick={() => onReject(submission.id)}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-lg transition-colors border border-red-200 disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" /> Reject
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProofReview() {
  const toast = useToast();
  const [filters, setFilters] = useState({ status: '', campaignId: '' });
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const queryParts = [];
  if (filters.status) queryParts.push(`status=${filters.status}`);
  if (filters.campaignId) queryParts.push(`campaignId=${filters.campaignId}`);
  const queryString = queryParts.length ? '?' + queryParts.join('&') : '';

  const { data: submissions, loading, error, refetch } = useApi(`/submissions${queryString}`);
  const { data: campaigns } = useApi('/campaigns');

  const filtered = (submissions || []).filter(s =>
    !search ||
    s.workerName?.toLowerCase().includes(search.toLowerCase()) ||
    s.address?.toLowerCase().includes(search.toLowerCase())
  );

  const handleApprove = async (id) => {
    setActionLoading(id);
    try {
      await api.patch(`/submissions/${id}/approve`);
      toast('Submission approved — payout queued!', 'success');
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(id);
    try {
      await api.patch(`/submissions/${id}/reject`);
      toast('Submission rejected', 'info');
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const pending = (submissions || []).filter(s => s.status === 'pending').length;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Proof Review</h1>
            <p className="text-sm text-gray-500 mt-1">
              Review GPS-tagged photo submissions from field workers
              {pending > 0 && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                  {pending} pending
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="card card-body py-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by worker or address..."
                className="input-field pl-9"
              />
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  value={filters.status}
                  onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
                  className="input-field pl-9 pr-8"
                >
                  <option value="">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <select
                value={filters.campaignId}
                onChange={e => setFilters(f => ({ ...f, campaignId: e.target.value }))}
                className="input-field"
              >
                <option value="">All campaigns</option>
                {(campaigns || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : !filtered.length ? (
          <EmptyState
            icon={CheckCircle}
            title={filters.status || search ? 'No submissions match your filters' : 'No submissions yet'}
            description={filters.status || search ? 'Try adjusting your filter criteria.' : 'Submissions will appear here as workers upload proof photos.'}
            action={
              (filters.status || search) ? (
                <button onClick={() => { setFilters({ status: '', campaignId: '' }); setSearch(''); }} className="btn-secondary">
                  Clear filters
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{filtered.length} submission{filtered.length !== 1 ? 's' : ''}</p>
              {pending > 0 && <p className="text-sm text-amber-600 font-medium">{pending} pending review</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map(s => (
                <ProofCard
                  key={s.id}
                  submission={s}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  onView={setSelectedPhoto}
                  actionLoading={actionLoading}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Full photo modal */}
      <Modal open={!!selectedPhoto} onClose={() => setSelectedPhoto(null)} title="Proof Photo Detail" size="lg">
        {selectedPhoto && (
          <div className="space-y-5">
            <img
              src={selectedPhoto.photoUrl}
              alt="Proof"
              className="w-full rounded-xl object-cover max-h-72"
              onError={e => { e.target.src = 'https://picsum.photos/seed/fallback/600/400'; }}
            />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Worker</p>
                <p className="font-semibold text-gray-900">{selectedPhoto.workerName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Status</p>
                <StatusBadge status={selectedPhoto.status} />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Campaign</p>
                <p className="font-medium text-gray-900">{selectedPhoto.campaignName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Payout</p>
                <p className="font-semibold text-emerald-600">
                  {selectedPhoto.payoutAmount ? `$${selectedPhoto.payoutAmount.toFixed(2)}` : '—'}
                </p>
              </div>
              {selectedPhoto.address && (
                <div className="col-span-2 space-y-1">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Address</p>
                  <p className="font-medium text-gray-900">{selectedPhoto.address}</p>
                </div>
              )}
              {selectedPhoto.lat && (
                <div className="col-span-2 space-y-1">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">GPS Coordinates</p>
                  <p className="text-gray-700 font-mono text-xs">{selectedPhoto.lat.toFixed(6)}, {selectedPhoto.lng.toFixed(6)}</p>
                </div>
              )}
              <div className="col-span-2 space-y-1">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Submitted</p>
                <p className="text-gray-700">{new Date(selectedPhoto.submittedAt).toLocaleString()}</p>
              </div>
            </div>
            {selectedPhoto.status === 'pending' && (
              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button
                  onClick={() => { handleApprove(selectedPhoto.id); setSelectedPhoto(null); }}
                  className="flex-1 btn-primary gap-2"
                >
                  <CheckCircle className="w-4 h-4" /> Approve & Queue Payout
                </button>
                <button
                  onClick={() => { handleReject(selectedPhoto.id); setSelectedPhoto(null); }}
                  className="flex-1 btn-danger gap-2"
                >
                  <XCircle className="w-4 h-4" /> Reject
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
}
