import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Users, CheckSquare, Calendar, DollarSign, Play, Pause, CheckCircle, Eye } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../hooks/useApi';
import { useToast } from '../hooks/useToast';
import Layout from '../components/Layout';
import SimulatedMap from '../components/SimulatedMap';
import { StatusBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';

function AssignmentRow({ assignment }) {
  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <div className="font-medium text-sm text-gray-900">{assignment.workerName}</div>
        <div className="text-xs text-gray-400">{assignment.workerEmail}</div>
      </td>
      <td className="px-4 py-3"><StatusBadge status={assignment.status} /></td>
      <td className="px-4 py-3 text-xs text-gray-500">
        {assignment.acceptedAt ? new Date(assignment.acceptedAt).toLocaleDateString() : '—'}
      </td>
      <td className="px-4 py-3 text-xs text-gray-500">
        {assignment.completedAt ? new Date(assignment.completedAt).toLocaleDateString() : '—'}
      </td>
    </tr>
  );
}

function ProofThumbnail({ submission, onView }) {
  return (
    <div
      className="relative group rounded-lg overflow-hidden bg-gray-100 cursor-pointer"
      onClick={() => onView(submission)}
    >
      <img
        src={submission.photoUrl}
        alt={submission.address}
        className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-200"
        onError={e => { e.target.src = 'https://picsum.photos/seed/fallback/400/300'; }}
      />
      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <Eye className="w-6 h-6 text-white" />
      </div>
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
        <div className={`text-[10px] font-medium ${submission.status === 'approved' ? 'text-emerald-300' : submission.status === 'rejected' ? 'text-red-300' : 'text-amber-300'}`}>
          {submission.status.toUpperCase()}
        </div>
      </div>
    </div>
  );
}

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: campaign, loading, error, refetch } = useApi(`/campaigns/${id}`);
  const { data: submissions, refetch: refetchSubs } = useApi(`/submissions?campaignId=${id}`);
  const [statusLoading, setStatusLoading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  if (loading) return <Layout><PageLoader /></Layout>;
  if (error) return <Layout><ErrorState message={error} onRetry={refetch} /></Layout>;
  if (!campaign) return <Layout><ErrorState message="Campaign not found" onRetry={() => navigate('/admin')} /></Layout>;

  const handleStatusChange = async (newStatus) => {
    setStatusLoading(true);
    try {
      await api.patch(`/campaigns/${id}/status`, { status: newStatus });
      toast(`Campaign status updated to ${newStatus}`, 'success');
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setStatusLoading(false);
    }
  };

  let polygon;
  try { polygon = typeof campaign.polygon === 'string' ? JSON.parse(campaign.polygon) : campaign.polygon; } catch { polygon = []; }
  const zone = polygon.length >= 3 ? [{ id, name: campaign.name, polygon, status: campaign.status }] : [];
  const stats = campaign.stats || {};

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link to="/admin" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-3 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
              <StatusBadge status={campaign.status} />
            </div>
            {campaign.instructions && (
              <p className="text-sm text-gray-500 mt-1 max-w-xl">{campaign.instructions}</p>
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            {campaign.status === 'active' && (
              <button
                onClick={() => handleStatusChange('paused')}
                disabled={statusLoading}
                className="btn-secondary gap-2"
              >
                <Pause className="w-4 h-4" /> Pause
              </button>
            )}
            {(campaign.status === 'draft' || campaign.status === 'paused') && (
              <button
                onClick={() => handleStatusChange('active')}
                disabled={statusLoading}
                className="btn-primary gap-2"
              >
                <Play className="w-4 h-4" /> Launch
              </button>
            )}
            {campaign.status === 'active' && (
              <button
                onClick={() => handleStatusChange('completed')}
                disabled={statusLoading}
                className="btn-secondary gap-2 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
              >
                <CheckCircle className="w-4 h-4" /> Mark Complete
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Est. Homes" value={campaign.estimatedHomes?.toLocaleString() || '0'} icon={MapPin} color="primary" />
          <StatCard label="Price / Flyer" value={`$${campaign.pricePerFlyer?.toFixed(2)}`} icon={DollarSign} color="amber" />
          <StatCard
            label="Submissions"
            value={stats.total || 0}
            sub={`${stats.approved || 0} approved · ${stats.pending || 0} pending`}
            icon={CheckSquare}
            color="emerald"
          />
          <StatCard
            label="Est. Campaign Cost"
            value={`$${((campaign.estimatedHomes || 0) * (campaign.pricePerFlyer || 0)).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            sub={campaign.startDate ? `${campaign.startDate} → ${campaign.endDate || '…'}` : 'Dates not set'}
            icon={Calendar}
            color="primary"
          />
        </div>

        {/* Map + Assignments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Zone Map */}
          <div className="card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Campaign Zone</h2>
            </div>
            <SimulatedMap zones={zone} height="320px" showLabels />
          </div>

          {/* Assigned Workers */}
          <div className="card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-500" />
              <h2 className="text-sm font-semibold text-gray-900">
                Assigned Workers ({(campaign.assignments || []).length})
              </h2>
            </div>
            {!(campaign.assignments || []).length ? (
              <EmptyState
                icon={Users}
                title="No workers assigned"
                description="Workers will be assigned when they accept this campaign."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Worker', 'Status', 'Started', 'Completed'].map(h => (
                        <th key={h} className="px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {(campaign.assignments || []).map(a => <AssignmentRow key={a.id} assignment={a} />)}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Photo Submissions */}
        <div className="card card-body">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">
              Proof Photos ({(submissions || []).length})
            </h2>
            <Link to={`/proofs?campaignId=${id}`} className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              Review all →
            </Link>
          </div>
          {!(submissions || []).length ? (
            <EmptyState
              icon={CheckSquare}
              title="No submissions yet"
              description="Workers will submit GPS-tagged photos as they complete each door."
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {(submissions || []).slice(0, 12).map(s => (
                <ProofThumbnail key={s.id} submission={s} onView={setSelectedPhoto} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Photo Modal */}
      <Modal open={!!selectedPhoto} onClose={() => setSelectedPhoto(null)} title="Proof Photo">
        {selectedPhoto && (
          <div className="space-y-4">
            <img
              src={selectedPhoto.photoUrl}
              alt="Proof"
              className="w-full rounded-lg object-cover max-h-80"
              onError={e => { e.target.src = 'https://picsum.photos/seed/fallback/600/400'; }}
            />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Worker</span><p className="font-medium">{selectedPhoto.workerName}</p></div>
              <div><span className="text-gray-500">Status</span><p><StatusBadge status={selectedPhoto.status} /></p></div>
              <div><span className="text-gray-500">Address</span><p className="font-medium">{selectedPhoto.address || '—'}</p></div>
              <div><span className="text-gray-500">GPS</span><p className="font-medium text-xs">{selectedPhoto.lat?.toFixed(4)}, {selectedPhoto.lng?.toFixed(4)}</p></div>
              <div className="col-span-2"><span className="text-gray-500">Submitted</span><p className="font-medium">{new Date(selectedPhoto.submittedAt).toLocaleString()}</p></div>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
