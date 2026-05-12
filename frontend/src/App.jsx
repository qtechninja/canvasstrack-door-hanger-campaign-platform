import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import CampaignCreate from './pages/CampaignCreate';
import CampaignDetail from './pages/CampaignDetail';
import WorkerMobileView from './pages/WorkerMobileView';
import ProofReview from './pages/ProofReview';
import WorkersPage from './pages/WorkersPage';
import Wallet from './pages/Wallet';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/campaigns/new" element={<CampaignCreate />} />
      <Route path="/campaigns/:id" element={<CampaignDetail />} />
      <Route path="/worker/:id" element={<WorkerMobileView />} />
      <Route path="/proofs" element={<ProofReview />} />
      <Route path="/workers" element={<WorkersPage />} />
      <Route path="/wallet" element={<Wallet />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
