import { useState } from 'react';
import { DollarSign, RefreshCw, TrendingUp, TrendingDown, Users, CreditCard, Zap, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../hooks/useApi';
import { useToast } from '../hooks/useToast';
import Layout from '../components/Layout';
import { PageLoader } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { Input } from '../components/ui/Input';

function TransactionRow({ tx }) {
  const isCredit = tx.type === 'deposit';
  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            isCredit ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
          }`}>
            {isCredit ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900 capitalize">{tx.type}</p>
            {tx.workerName && <p className="text-xs text-gray-400">→ {tx.workerName}</p>}
            {tx.campaignName && <p className="text-xs text-gray-400">{tx.campaignName}</p>}
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className={`text-sm font-semibold ${isCredit ? 'text-emerald-600' : 'text-gray-700'}`}>
          {isCredit ? '+' : '-'}${tx.amount.toFixed(2)}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
          tx.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
          tx.status === 'pending' ? 'bg-amber-50 text-amber-700' :
          'bg-red-50 text-red-700'
        }`}>
          {tx.status}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-gray-400">
        {tx.stripePaymentId ? (
          <span className="font-mono truncate max-w-32 block" title={tx.stripePaymentId}>
            {tx.stripePaymentId.slice(0, 16)}…
          </span>
        ) : '—'}
      </td>
      <td className="px-4 py-3 text-xs text-gray-400">
        {new Date(tx.createdAt).toLocaleDateString()}
      </td>
    </tr>
  );
}

function WorkerPayoutCard({ worker, onPay, loading }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm">
          {worker.name.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{worker.name}</p>
          <p className="text-xs text-gray-400">{worker.stripeAccountId ? 'Stripe connected' : 'No Stripe account'}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-xs text-gray-400">Pending</p>
          <p className={`text-sm font-bold ${worker.pendingBalance > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
            ${worker.pendingBalance.toFixed(2)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Paid total</p>
          <p className="text-sm font-medium text-gray-700">${worker.paidBalance.toFixed(2)}</p>
        </div>
        {worker.pendingBalance > 0 && worker.stripeAccountId && (
          <button
            onClick={() => onPay(worker.id)}
            disabled={loading === worker.id}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            {loading === worker.id ? (
              <div className="w-3.5 h-3.5 animate-spin rounded-full border border-white/30 border-t-white" />
            ) : (
              <DollarSign className="w-3.5 h-3.5" />
            )}
            Pay Out
          </button>
        )}
      </div>
    </div>
  );
}

export default function Wallet() {
  const toast = useToast();
  const { data: wallet, loading: wLoading, error: wError, refetch: refetchWallet } = useApi('/wallet/balance');
  const { data: transactions, loading: tLoading, refetch: refetchTx } = useApi('/wallet/transactions');
  const { data: workers, refetch: refetchWorkers } = useApi('/workers');
  const [payoutLoading, setPayoutLoading] = useState(null);
  const [payoutAllLoading, setPayoutAllLoading] = useState(false);
  const [showDeposit, setShowDeposit] = useState(false);
  const [depositAmount, setDepositAmount] = useState('500');
  const [depositLoading, setDepositLoading] = useState(false);

  const handleToggleAutoReload = async () => {
    try {
      await api.patch('/wallet/balance', { autoReload: !wallet.autoReload });
      toast(wallet.autoReload ? 'Auto-reload disabled' : 'Auto-reload enabled', 'success');
      refetchWallet();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handlePayout = async (workerId) => {
    setPayoutLoading(workerId);
    try {
      const res = await api.post('/payouts/trigger', { workerId });
      toast(`Payout of $${res.data.amount.toFixed(2)} sent!`, 'success');
      refetchWallet();
      refetchTx();
      refetchWorkers();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPayoutLoading(null);
    }
  };

  const handlePayoutAll = async () => {
    setPayoutAllLoading(true);
    try {
      const res = await api.post('/payouts/trigger-all', {});
      toast(`Paid out $${res.data.totalPaid.toFixed(2)} to ${res.data.payouts.length} workers!`, 'success');
      refetchWallet();
      refetchTx();
      refetchWorkers();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPayoutAllLoading(false);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (!amt || amt <= 0) { toast('Enter a valid amount', 'error'); return; }
    setDepositLoading(true);
    try {
      await api.post('/wallet/deposit', { amount: amt });
      toast(`$${amt.toFixed(2)} added to wallet!`, 'success');
      setShowDeposit(false);
      refetchWallet();
      refetchTx();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDepositLoading(false);
    }
  };

  const eligibleWorkers = (workers || []).filter(w => w.pendingBalance > 0 && w.stripeAccountId);
  const totalEligible = eligibleWorkers.reduce((s, w) => s + w.pendingBalance, 0);

  if (wLoading) return <Layout><PageLoader /></Layout>;
  if (wError) return <Layout><ErrorState message={wError} onRetry={refetchWallet} /></Layout>;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Wallet</h1>
            <p className="text-sm text-gray-500 mt-1">Business wallet balance and worker payouts</p>
          </div>
          <button onClick={() => setShowDeposit(true)} className="btn-primary gap-2">
            <CreditCard className="w-4 h-4" /> Add Funds
          </button>
        </div>

        {/* Wallet balance card */}
        <div className="bg-gradient-to-br from-primary-700 to-primary-900 rounded-2xl p-8 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-primary-200 text-sm mb-2">Available Balance</p>
              <p className="text-5xl font-extrabold tracking-tight">${wallet?.balance.toFixed(2)}</p>
              <div className="mt-4 flex items-center gap-6 text-sm text-primary-200">
                <span>${(wallet?.totalPending || 0).toFixed(2)} pending payouts</span>
                <span>${(wallet?.totalPaid || 0).toFixed(2)} paid out total</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center">
              <DollarSign className="w-7 h-7 text-white" />
            </div>
          </div>

          {/* Auto-reload toggle */}
          <div className="mt-6 pt-6 border-t border-white/20 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary-200" />
                <span className="text-sm font-medium">Auto-reload</span>
              </div>
              <p className="text-xs text-primary-300 mt-0.5">
                Reload ${wallet?.autoReloadAmount} when balance drops below ${wallet?.autoReloadThreshold}
              </p>
            </div>
            <button
              onClick={handleToggleAutoReload}
              className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                wallet?.autoReload ? 'bg-emerald-400' : 'bg-white/20'
              }`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
                wallet?.autoReload ? 'translate-x-7' : 'translate-x-1'
              }`} />
            </button>
          </div>
        </div>

        {/* Worker payouts */}
        <div className="card card-body">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Worker Payouts</h2>
              {eligibleWorkers.length > 0 && (
                <p className="text-sm text-gray-500">{eligibleWorkers.length} workers with pending balance totaling ${totalEligible.toFixed(2)}</p>
              )}
            </div>
            {eligibleWorkers.length > 1 && (
              <button
                onClick={handlePayoutAll}
                disabled={payoutAllLoading}
                className="btn-primary gap-2 text-sm"
              >
                {payoutAllLoading ? (
                  <div className="w-4 h-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                Pay All (${totalEligible.toFixed(2)})
              </button>
            )}
          </div>

          {!(workers || []).length ? (
            <EmptyState icon={Users} title="No workers yet" description="Add workers to start tracking payouts." />
          ) : (
            <div className="space-y-2">
              {(workers || []).map(w => (
                <WorkerPayoutCard key={w.id} worker={w} onPay={handlePayout} loading={payoutLoading} />
              ))}
            </div>
          )}
        </div>

        {/* Transaction history */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Transaction History</h2>
          </div>
          {tLoading ? (
            <PageLoader />
          ) : !(transactions || []).length ? (
            <EmptyState icon={CreditCard} title="No transactions" description="Transactions will appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Transaction', 'Amount', 'Status', 'Reference', 'Date'].map(h => (
                      <th key={h} className="px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(transactions || []).map(tx => <TransactionRow key={tx.id} tx={tx} />)}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Deposit Modal */}
      <Modal open={showDeposit} onClose={() => setShowDeposit(false)} title="Add Funds to Wallet">
        <form onSubmit={handleDeposit} className="space-y-5">
          <p className="text-sm text-gray-500">Funds are added instantly from your connected Stripe account.</p>
          <div className="grid grid-cols-3 gap-3">
            {[100, 250, 500, 1000, 2500, 5000].map(amt => (
              <button
                key={amt}
                type="button"
                onClick={() => setDepositAmount(String(amt))}
                className={`py-2.5 text-sm font-medium rounded-lg border transition-colors ${
                  depositAmount === String(amt)
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                ${amt.toLocaleString()}
              </button>
            ))}
          </div>
          <Input
            label="Or enter custom amount ($)"
            type="number"
            min="10"
            step="10"
            value={depositAmount}
            onChange={e => setDepositAmount(e.target.value)}
          />
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowDeposit(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={depositLoading} className="btn-primary flex-1 gap-2">
              {depositLoading ? (
                <div className="w-4 h-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <CreditCard className="w-4 h-4" />
              )}
              Add ${parseFloat(depositAmount || 0).toFixed(2)}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
