import { Link } from 'react-router-dom';
import { MapPin, Users, Camera, CreditCard, ChevronRight, CheckCircle } from 'lucide-react';

const features = [
  {
    icon: MapPin,
    title: 'Campaign Map Builder',
    desc: 'Draw polygon target zones on an interactive map with live home count estimates and real-time cost projections.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Users,
    title: 'Worker Tracking',
    desc: 'Monitor your canvassers in real-time with GPS location pins, campaign progress cards, and live activity feeds.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Camera,
    title: 'Photo Proof Review',
    desc: 'GPS-tagged photo submissions with timestamps. Approve or reject with one click to trigger automated payouts.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: CreditCard,
    title: 'Stripe Wallet',
    desc: 'Business wallet with auto-reload, per-worker payout cards, and full transaction history synced to Stripe.',
    color: 'bg-amber-50 text-amber-600',
  },
];

const steps = [
  { n: '1', title: 'Draw Your Zone', desc: 'Use the map builder to draw your canvassing zone. We estimate the homes inside automatically.' },
  { n: '2', title: 'Assign Workers', desc: 'Assign door-hanger workers to your campaign. They get a mobile app view with their zone and houses.' },
  { n: '3', title: 'Workers Submit Proof', desc: 'Workers photograph each completed door. Photos are GPS-tagged and timestamped for verification.' },
  { n: '4', title: 'Approve & Pay', desc: 'Review photos and approve with one click. Workers get paid instantly via Stripe Connect.' },
];

const stats = [
  { value: '2.4M+', label: 'Flyers Delivered' },
  { value: '3,800+', label: 'Active Workers' },
  { value: '$1.2M', label: 'Payouts Processed' },
  { value: '98.7%', label: 'Proof Approval Rate' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">CanvassTrack</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
              Sign in
            </Link>
            <Link to="/login" className="btn-primary text-sm px-4 py-2">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white py-24 lg:py-32">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm font-medium mb-8 border border-white/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Trusted by 500+ businesses nationwide
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 max-w-4xl mx-auto">
            Run Door Hanger Campaigns{' '}
            <span className="text-primary-200">at Scale</span>
          </h1>
          <p className="text-lg sm:text-xl text-primary-100 max-w-2xl mx-auto mb-10 leading-relaxed">
            Draw your zone, deploy workers, verify every delivery with GPS-tagged photos,
            and pay out automatically — all in one platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors text-base shadow-lg">
              Start Free Trial
              <ChevronRight className="w-5 h-5" />
            </Link>
            <Link to="/admin" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white/10 border border-white/30 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors text-base">
              View Live Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gray-50 py-12 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-bold text-gray-900 mb-1">{s.value}</div>
                <div className="text-sm text-gray-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to run campaigns</h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            From zone planning to final payout, CanvassTrack handles the entire workflow.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((f) => (
            <div key={f.title} className="card card-body group hover:shadow-md transition-shadow duration-200">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-gray-500 text-lg">Four simple steps from zone to payout.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={step.n} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-[calc(50%+24px)] right-0 h-px bg-gray-300" />
                )}
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-primary-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4">
                    {step.n}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="bg-primary-600 rounded-2xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to launch your first campaign?</h2>
          <p className="text-primary-100 text-lg mb-8 max-w-lg mx-auto">
            Join hundreds of businesses automating their door hanger campaigns with CanvassTrack.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/login" className="inline-flex items-center justify-center px-8 py-3.5 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors">
              Get Started Free
            </Link>
            <Link to="/admin" className="inline-flex items-center justify-center px-8 py-3.5 border border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">
              View Demo Dashboard
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-6 justify-center text-sm text-primary-200">
            {['No credit card required', 'Free 14-day trial', 'Cancel anytime'].map(t => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-400">
        © 2026 CanvassTrack. All rights reserved.
      </footer>
    </div>
  );
}
