import { useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Camera, CheckCircle, Clock, Navigation, Home, ChevronRight, ArrowLeft, X } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../hooks/useApi';
import { useToast } from '../hooks/useToast';
import SimulatedMap from '../components/SimulatedMap';
import { StatusBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Loading';

// Seeded address lists per campaign zone
const ZONE_ADDRESSES = {
  1: [
    '3404 Speedway', '3108 Duval St', '3512 Avenue F', '3201 Guadalupe St',
    '3718 Grover Ave', '2905 Harris Blvd', '3346 Avenue G', '3102 Harris Blvd',
    '3215 Speedway', '3401 Avenue H', '3508 Duval St', '3020 Grover Ave',
    '3624 Avenue F', '3318 Harris Blvd', '3451 Speedway',
  ],
  2: [
    '4600 Mueller Blvd', '1501 Airport Blvd', '1200 Berkman Dr', '4501 E 51st St',
    '4307 Wilshire Blvd', '1350 Simond Ave', '4812 Mueller Blvd', '1608 Airport Blvd',
    '4402 Cherrywood Rd', '1720 Berkman Dr', '4215 E 51st St',
  ],
  3: [
    '6104 N Loop 1 Blvd', '804 W Rundberg Ln', '6302 N Loop 1 Blvd', '1012 Rundberg Ln',
    '6500 N Lamar Blvd', '608 W Rundberg Ln', '6218 N Lamar Blvd', '1108 Rundberg Ln',
  ],
};

function getAddresses(campaignId) {
  return (ZONE_ADDRESSES[campaignId] || ZONE_ADDRESSES[1]).map((addr, i) => ({
    id: i + 1,
    address: `${addr}, Austin TX`,
  }));
}

function UploadModal({ open, onClose, onSubmit, address }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate upload
    const photoUrl = `https://picsum.photos/seed/${Math.floor(Math.random() * 9000 + 1000)}/600/400`;
    onSubmit(photoUrl);
    setUploading(false);
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex flex-col">
      <div className="flex items-center justify-between p-4 text-white">
        <button onClick={onClose}><X className="w-6 h-6" /></button>
        <h3 className="font-semibold">Upload Proof Photo</h3>
        <div className="w-6" />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
        <div className="w-48 h-48 rounded-full bg-white/10 border-2 border-dashed border-white/30 flex flex-col items-center justify-center">
          <Camera className="w-16 h-16 text-white/60 mb-2" />
          <p className="text-white/60 text-sm text-center">Take or upload photo</p>
        </div>
        <p className="text-white/70 text-sm text-center">{address}</p>
        {uploading ? (
          <div className="text-white text-sm flex items-center gap-2">
            <div className="w-4 h-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Uploading...
          </div>
        ) : (
          <>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full max-w-xs py-4 bg-white text-gray-900 font-semibold rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <Camera className="w-5 h-5" /> Take Photo / Upload
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function WorkerMobileView() {
  const { id: workerId } = useParams();
  const toast = useToast();
  const { data, loading, error } = useApi(`/workers/${workerId}/assignment`);
  const { data: existingSubs, refetch: refetchSubs } = useApi(`/submissions?workerId=${workerId}`);
  const [completedIds, setCompletedIds] = useState(new Set());
  const [uploadTarget, setUploadTarget] = useState(null);
  const [showMap, setShowMap] = useState(false);

  if (loading) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center text-white">
        <div className="w-10 h-10 animate-spin rounded-full border-2 border-white/20 border-t-white mx-auto mb-3" />
        <p className="text-sm text-white/60">Loading your zone...</p>
      </div>
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
      <div className="text-center text-white">
        <MapPin className="w-12 h-12 text-white/30 mx-auto mb-3" />
        <h2 className="font-semibold mb-2">No active assignment</h2>
        <p className="text-white/50 text-sm">You don't have an active campaign right now.</p>
        <Link to="/login" className="inline-block mt-4 text-sm text-blue-400">← Back to login</Link>
      </div>
    </div>
  );

  const { worker, assignment } = data;
  const addresses = getAddresses(assignment?.campaignId);
  const submittedAddressIds = new Set(
    (existingSubs || []).map(s => {
      const found = addresses.findIndex(a => a.address === s.address);
      return found >= 0 ? found + 1 : null;
    }).filter(Boolean)
  );
  const allCompleted = new Set([...submittedAddressIds, ...completedIds]);
  const done = allCompleted.size;
  const total = addresses.length;
  const progress = Math.round((done / total) * 100);

  let polygon;
  try { polygon = typeof assignment?.polygon === 'string' ? JSON.parse(assignment.polygon) : assignment?.polygon; } catch { polygon = []; }
  const zone = polygon?.length >= 3 ? [{ id: assignment?.campaignId, name: assignment?.campaignName, polygon, status: 'active' }] : [];

  const handlePhotoSubmit = async (photoUrl) => {
    const addr = uploadTarget;
    try {
      await api.post('/submissions', {
        assignmentId: assignment.id,
        workerId: parseInt(workerId),
        campaignId: assignment.campaignId,
        photoUrl,
        address: addr.address,
        payoutAmount: assignment.pricePerFlyer || 1.50,
      });
      setCompletedIds(prev => new Set([...prev, addr.id]));
      toast('Photo submitted! Payout pending review.', 'success');
      refetchSubs();
    } catch (err) {
      toast(err.message || 'Failed to submit photo', 'error');
    }
    setUploadTarget(null);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col max-w-sm mx-auto">
      {/* Header */}
      <div className="bg-gray-900 px-4 pt-12 pb-4 safe-top">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-white/50 mb-0.5">Worker App</p>
            <h1 className="font-bold text-lg">{worker?.name || 'Field Worker'}</h1>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-400 text-xs font-medium px-3 py-1.5 rounded-full border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Active
          </div>
        </div>

        {/* Campaign card */}
        {assignment ? (
          <div className="bg-primary-700/30 border border-primary-500/30 rounded-2xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-primary-300/70 mb-1">Active Campaign</p>
                <h2 className="font-semibold text-base leading-tight">{assignment.campaignName}</h2>
              </div>
              <StatusBadge status={assignment.status} />
            </div>
            <div className="mt-3 flex items-center gap-4 text-xs text-white/60">
              <span className="flex items-center gap-1"><Home className="w-3.5 h-3.5" />{total} houses</span>
              <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />${assignment.pricePerFlyer}/flyer</span>
            </div>
          </div>
        ) : (
          <div className="bg-white/5 rounded-2xl p-4 text-center text-white/40 text-sm">
            No active campaign assigned
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="bg-gray-900 px-4 py-3 border-t border-white/5">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-white/60">Progress</span>
          <span className="font-semibold text-white">{done} / {total} houses</span>
        </div>
        <div className="bg-white/10 rounded-full h-2">
          <div
            className="bg-emerald-400 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-1.5 text-xs text-white/40">
          <span>{progress}% complete</span>
          <span>${((assignment?.pricePerFlyer || 1.50) * done).toFixed(2)} earned</span>
        </div>
      </div>

      {/* Map toggle */}
      <button
        className="mx-4 mt-3 flex items-center justify-between px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm"
        onClick={() => setShowMap(!showMap)}
      >
        <span className="flex items-center gap-2"><Navigation className="w-4 h-4 text-blue-400" /> View Zone Map</span>
        <ChevronRight className={`w-4 h-4 text-white/40 transition-transform ${showMap ? 'rotate-90' : ''}`} />
      </button>
      {showMap && (
        <div className="mx-4 mt-2 rounded-xl overflow-hidden">
          <SimulatedMap zones={zone} height="200px" showLabels />
        </div>
      )}

      {/* Houses list */}
      <div className="flex-1 overflow-y-auto mt-3 px-4 pb-6 space-y-2">
        <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide mb-2">Houses to visit</h3>
        {addresses.map((addr) => {
          const isDone = allCompleted.has(addr.id);
          return (
            <div
              key={addr.id}
              className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                isDone
                  ? 'bg-emerald-500/10 border-emerald-500/20'
                  : 'bg-white/5 border-white/10 active:scale-98'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                isDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/10 text-white/40'
              }`}>
                {isDone ? <CheckCircle className="w-4 h-4" /> : <Home className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${isDone ? 'line-through text-white/40' : 'text-white'}`}>
                  {addr.address}
                </p>
                {isDone && <p className="text-xs text-emerald-400 flex items-center gap-1 mt-0.5"><CheckCircle className="w-3 h-3" /> Submitted</p>}
              </div>
              {!isDone && (
                <button
                  onClick={() => setUploadTarget(addr)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" /> Done
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Earnings bar */}
      <div className="bg-gray-900 border-t border-white/10 px-4 py-4 safe-bottom">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-white/50">Today's earnings</p>
            <p className="text-xl font-bold text-emerald-400">${((assignment?.pricePerFlyer || 1.50) * done).toFixed(2)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/50">Pending payout</p>
            <p className="text-sm font-semibold">${(worker?.pendingBalance || 0).toFixed(2)}</p>
          </div>
        </div>
      </div>

      <UploadModal
        open={!!uploadTarget}
        onClose={() => setUploadTarget(null)}
        onSubmit={handlePhotoSubmit}
        address={uploadTarget?.address}
      />
    </div>
  );
}

function DollarSign({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>;
}
