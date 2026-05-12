import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users, CheckSquare, DollarSign, Plus, Clock, TrendingUp, Activity } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import Layout from '../components/Layout';
import SimulatedMap from '../components/SimulatedMap';
import StatCard from '../components/ui/StatCard';
import { StatusBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';

function CampaignProgress({ campaign }) {
  const progress = campaign.estimatedHomes > 0
    ? Math.min(100, Math.round((campaign.approvedSubmissions || 0) / campaign.estimatedHomes * 100))
    : 0;
  return (
    <Link to={`/campaigns/${campaign.id}`} className="block hover:bg-gray-50 transition-colors -mx-4 px-4 py-3 rounded-lg group">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-primary-700">{campaign.name}</p>
          <p className="text-xs text-gray-500">{campaign.estimatedHomes} homes · ${campaign.pricePerFlyer}/flyer</p>
        </div>
        <StatusBadge status={campaign.status} />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-gray-100 rounded-full h-1.5">
          <div
            className="bg-primary-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs font-medium text-gray-500 shrink-0">{progress}%</span>
      </div>
    </Link>
  );
}

const ACTIVITY_FEED = [
  { id: 1, msg: 'Marcus Johnson submitted proof at 3404 Speedway', time: '2m ago', type: 'photo' },
  { id: 2, msg: 'Sarah Chen started Mueller District Blitz', time: '8m ago', type: 'start' },
  { id: 3, msg: 'Submission approved — $1.75 queued for Deja Williams', time: '15m ago', type: 'approve' },
  { id: 4, msg: 'Ryan Torres uploaded 2 new proof photos', time: '23m ago', type: 'photo' },
  { id: 5, msg: 'Kevin Park joined North Loop Promotion', time: '34m ago', type: 'join' },
  { id: 6, msg: 'Payout of $22.50 sent to Sarah Chen via Stripe', time: '1h ago', type: 'payout' },
  { id: 7, msg: 'Hyde Park Spring Drive reached 50% completion', time: '2h ago', type: 'milestone' },
  { id: 8, msg: 'Brittany Davis submitted proof at 2905 Harris Blvd', time: '2h ago', type: 'photo' },
];

const activityColors = {
  photo: 'bg-blue-100 text-blue-600',
  start: 'bg-emerald-100 text-emerald-600',
  approve: 'bg-emerald-100 text-emerald-600',
  join: 'bg-purple-100 text-purple-600',
  payout: 'bg-amber-100 text-amber-600',
  milestone: 'bg-primary-100 text-primary-600',
};

export default function AdminDashboard() {
  const { data: campaigns, loading: cLoading, error: cError, refetch: cRefetch } = useApi('/campaigns');
  const { data: workers, loading: wLoading } = useApi('/workers');
  const { data: workerLocs } = useApi('/workers/locations');
  const { data: wallet } = useApi('/wallet/balance');
  const { data: submissions } = useApi('/submissions');
  const [tick, setTick] = useState(0);

  // Simulate live location updates
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 8000);
    return () => clearInterval(interval);
  }, []);

  if (cLoading || wLoading) return <Layout><PageLoader /></Layout>;
  if (cError) return <Layout><ErrorState message={cError} onRetry={cRefetch} /></Layout>;

  const activeCampaigns = (campaigns || []).filter(c => c.status === 'active');
  const activeWorkers = (workers || []).filter(w => w.status === 'active');
  const todaySubmissions = (submissions || []).filter(s => s.submittedAt?.startsWith('2026-05-12')).length;
  const pendingReview = (submissions || []).filter(s => s.status === 'pending').length;

  // Add slight jitter to worker pins for live feel
  const pins = (workerLocs || []).map(p => ({
    ...p,
    lat: p.lat + (Math.sin(tick + p.workerId) * 0.0004),
    lng: p.lng + (Math.cos(tick + p.workerId) * 0.0004),
  }));

  const zoneData = activeCampaigns.map(c => ({ ...c, color: '#2563EB' }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Operations Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Real-time campaign and worker overview</p>
          </div>
          <Link to="/campaigns/new" className="btn-primary gap-2">
            <Plus className="w-4 h-4" />
            New Campaign
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Active Campaigns"
            value={activeCampaigns.length}
            sub={`${(campaigns || []).length} total`}
            icon={MapPin}
            color="primary"
            trend={{ up: true, label: '2 this week' }}
          />
          <StatCard
            label="Workers Deployed"
            value={pins.length}
            sub={`${activeWorkers.length} active workers`}
            icon={Users}
            color="emerald"
          />
          <StatCard
            label="Pending Review"
            value={pendingReview}
            sub={`${todaySubmissions} submitted today`}
            icon={CheckSquare}
            color="amber"
          />
          <StatCard
            label="Wallet Balance"
            value={wallet ? `$${wallet.balance.toFixed(2)}` : '–'}
            sub={wallet ? `$${(wallet.totalPending || 0).toFixed(2)} pending payouts` : ''}
            icon={DollarSign}
            color="emerald"
          />
        </div>

        {/* Map + Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2 card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Live Worker Map</h2>
                <p className="text-xs text-gray-500">{pins.length} workers active · updates every 8s</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </div>
            </div>
            <SimulatedMap zones={zoneData} workerPins={pins} height="420px" />
          </div>

          {/* Activity Feed */}
          <div className="card flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-gray-500" />
              <h2 className="text-base font-semibold text-gray-900">Live Activity</h2>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
              {ACTIVITY_FEED.map((item) => (
                <div key={item.id} className="px-4 py-3 flex gap-3 items-start">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${activityColors[item.type]}`}>
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 leading-snug">{item.msg}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Campaign Progress */}
        <div className="card card-body">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Campaign Progress</h2>
            <Link to="/campaigns/new" className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              <TrendingUp className="w-4 h-4" /> All campaigns
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {(campaigns || []).filter(c => c.status !== 'draft').map(c => (
              <CampaignProgress key={c.id} campaign={c} />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
