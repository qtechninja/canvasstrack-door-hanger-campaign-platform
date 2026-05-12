import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Trash2, Home, DollarSign, RotateCcw, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../hooks/useToast';
import Layout from '../components/Layout';
import SimulatedMap from '../components/SimulatedMap';
import { Input, Textarea, Select } from '../components/ui/Input';
import { LoadingSpinner } from '../components/ui/Loading';

// Shoelace formula → area in sq miles
function polygonAreaSqMiles(points) {
  if (points.length < 3) return 0;
  let area = 0;
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += points[i][1] * points[j][0];
    area -= points[j][1] * points[i][0];
  }
  area = Math.abs(area) / 2;
  return area * 69 * 59.7; // degrees² → sq miles (Austin latitude)
}

function estimateHomes(points) {
  const sqMiles = polygonAreaSqMiles(points);
  return Math.round(sqMiles * 1400); // ~1400 homes/sq mile for Austin suburban
}

export default function CampaignCreate() {
  const navigate = useNavigate();
  const toast = useToast();
  const [drawingPoints, setDrawingPoints] = useState([]);
  const [form, setForm] = useState({
    name: '',
    pricePerFlyer: '1.75',
    startDate: '',
    endDate: '',
    instructions: '',
    status: 'draft',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const estimated = estimateHomes(drawingPoints);
  const totalCost = estimated * parseFloat(form.pricePerFlyer || 0);

  const handleMapClick = (lat, lng) => {
    setDrawingPoints(prev => [...prev, [lat, lng]]);
  };

  const handleUndo = () => setDrawingPoints(prev => prev.slice(0, -1));
  const handleClear = () => setDrawingPoints([]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Campaign name is required';
    if (!form.pricePerFlyer || isNaN(form.pricePerFlyer) || parseFloat(form.pricePerFlyer) <= 0) {
      e.pricePerFlyer = 'Enter a valid price per flyer';
    }
    if (drawingPoints.length < 3) e.polygon = 'Draw at least 3 points on the map to define a zone';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const res = await api.post('/campaigns', {
        name: form.name.trim(),
        polygon: drawingPoints,
        pricePerFlyer: parseFloat(form.pricePerFlyer),
        estimatedHomes: estimated,
        status: form.status,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        instructions: form.instructions || null,
      });
      toast(`Campaign "${res.data.name}" created!`, 'success');
      navigate(`/campaigns/${res.data.id}`);
    } catch (err) {
      toast(err.message || 'Failed to create campaign', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const previewZone = drawingPoints.length >= 3
    ? [{ id: 'preview', name: form.name || 'New Zone', polygon: drawingPoints, status: 'draft' }]
    : [];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <span>Campaigns</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 font-medium">New Campaign</span>
          </nav>
          <h1 className="text-2xl font-bold text-gray-900">Create Campaign</h1>
          <p className="text-sm text-gray-500 mt-1">Draw your target zone on the map, then fill in campaign details</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Map Panel */}
          <div className="lg:col-span-3 space-y-4">
            <div className="card overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <MapPin className="w-4 h-4 text-primary-600" />
                  Zone Builder — click to place points
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleUndo} disabled={!drawingPoints.length} className="btn-secondary py-1.5 px-3 text-xs gap-1.5 disabled:opacity-40">
                    <RotateCcw className="w-3.5 h-3.5" /> Undo
                  </button>
                  <button onClick={handleClear} disabled={!drawingPoints.length} className="btn-danger py-1.5 px-3 text-xs gap-1.5 disabled:opacity-40">
                    <Trash2 className="w-3.5 h-3.5" /> Clear
                  </button>
                </div>
              </div>
              <SimulatedMap
                zones={previewZone}
                drawingPoints={drawingPoints}
                onMapClick={handleMapClick}
                interactive
                height="460px"
                showLabels={false}
              />
            </div>
            {errors.polygon && (
              <p className="text-sm text-red-600 flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> {errors.polygon}
              </p>
            )}

            {/* Live estimates */}
            <div className="grid grid-cols-3 gap-4">
              <div className="card card-body text-center py-4">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-xl font-bold text-gray-900">{drawingPoints.length}</p>
                <p className="text-xs text-gray-500">Points placed</p>
              </div>
              <div className="card card-body text-center py-4">
                <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Home className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-xl font-bold text-gray-900">{drawingPoints.length >= 3 ? estimated.toLocaleString() : '–'}</p>
                <p className="text-xs text-gray-500">Est. homes</p>
              </div>
              <div className="card card-body text-center py-4">
                <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <DollarSign className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-xl font-bold text-gray-900">
                  {drawingPoints.length >= 3 ? `$${totalCost.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}` : '–'}
                </p>
                <p className="text-xs text-gray-500">Est. total cost</p>
              </div>
            </div>
          </div>

          {/* Form Panel */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="card card-body space-y-5">
              <Input
                label="Campaign name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                error={errors.name}
                placeholder="e.g. Hyde Park Spring Drive"
              />

              <Input
                label="Price per flyer ($)"
                type="number"
                step="0.25"
                min="0.50"
                max="10.00"
                value={form.pricePerFlyer}
                onChange={e => setForm(f => ({ ...f, pricePerFlyer: e.target.value }))}
                error={errors.pricePerFlyer}
                placeholder="1.75"
              />

              <Select
                label="Status"
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              >
                <option value="draft">Draft</option>
                <option value="active">Active (launch now)</option>
              </Select>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Start date"
                  type="date"
                  value={form.startDate}
                  onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                />
                <Input
                  label="End date"
                  type="date"
                  value={form.endDate}
                  onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                />
              </div>

              <Textarea
                label="Worker instructions"
                value={form.instructions}
                onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))}
                placeholder="e.g. Place one hanger per door. Skip apartment complexes. Photograph each completed door."
                rows={4}
              />

              {/* Cost summary */}
              {drawingPoints.length >= 3 && (
                <div className="bg-primary-50 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Estimated homes</span>
                    <span className="font-medium text-gray-900">{estimated.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Price per flyer</span>
                    <span className="font-medium text-gray-900">${parseFloat(form.pricePerFlyer || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-primary-100 pt-2 font-semibold text-gray-900">
                    <span>Estimated total</span>
                    <span className="text-primary-700">${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => navigate('/admin')} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 gap-2">
                  {submitting ? <LoadingSpinner size="sm" /> : null}
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
