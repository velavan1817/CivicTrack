import { useState, useMemo } from 'react';
import { Zap, Layers, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useIssues } from '../../context/IssueContext';

const AdminMap = () => {
  const navigate = useNavigate();
  const { issues } = useIssues();
  const [filter, setFilter] = useState<'heatmap' | 'predictive'>('heatmap');

  const counts = useMemo(() => ({
    critical: issues.filter(i => i.priority === 'CRITICAL' && i.status !== 'resolved').length,
    high: issues.filter(i => i.priority === 'HIGH' && i.status !== 'resolved').length,
    moderate: issues.filter(i => (i.priority === 'MEDIUM' || i.priority === 'LOW') && i.status !== 'resolved').length,
    resolved: issues.filter(i => i.status === 'resolved').length,
  }), [issues]);

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="w-10 h-10 rounded-xl bg-white border border-[#BFD9D2] flex items-center justify-center text-[#5C726E] hover:text-[#176B5B] hover:bg-[#F7FAF9] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-syne text-2xl sm:text-3xl font-bold text-[#1F2A28] tracking-tight">Civic Intelligence Map</h1>
            <p className="font-outfit text-[#5C726E] text-xs sm:text-sm">Real-time geospatial heatmaps and predictive risk zoning across municipal wards.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-outfit">
          <button
            onClick={() => setFilter('heatmap')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              filter === 'heatmap'
                ? 'bg-[#176B5B] text-white shadow-xs'
                : 'bg-white text-[#1F2A28] hover:bg-[#F7FAF9] border border-[#BFD9D2]'
            }`}
          >
            <Layers className="h-4 w-4" />
            Live Issue Heatmap
          </button>

          <button
            onClick={() => setFilter('predictive')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              filter === 'predictive'
                ? 'bg-[#176B5B] text-white shadow-xs'
                : 'bg-white text-[#1F2A28] hover:bg-[#F7FAF9] border border-[#BFD9D2]'
            }`}
          >
            <Zap className="h-4 w-4" />
            AI Predictive Risk
          </button>
        </div>
      </div>

      {/* Map Card */}
      <div className="bg-white rounded-2xl border border-[#BFD9D2] overflow-hidden h-[600px] relative shadow-2xs font-outfit">
        <iframe
          title="Interactive Municipal Map"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          src="https://www.openstreetmap.org/export/embed.html?bbox=77.5000%2C12.9000%2C77.7000%2C13.0500&layer=mapnik"
        />

        {/* Legend Overlay */}
        <div className="absolute bottom-6 right-6 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-[#BFD9D2] shadow-lg z-20 w-56">
          <h4 className="text-[11px] font-bold text-[#176B5B] uppercase tracking-wider mb-3">Live Map Legend</h4>
          {filter === 'heatmap' ? (
            <div className="space-y-2 text-xs font-semibold">
              <div className="flex items-center text-[#1F2A28]"><span className="w-3 h-3 rounded-full bg-red-600 mr-2" /> Critical Hazard ({counts.critical})</div>
              <div className="flex items-center text-[#1F2A28]"><span className="w-3 h-3 rounded-full bg-[#E07A4E] mr-2" /> High Priority ({counts.high})</div>
              <div className="flex items-center text-[#1F2A28]"><span className="w-3 h-3 rounded-full bg-amber-400 mr-2" /> Moderate / Low ({counts.moderate})</div>
              <div className="flex items-center text-[#1F2A28]"><span className="w-3 h-3 rounded-full bg-[#176B5B] mr-2" /> Resolved / Clean ({counts.resolved})</div>
            </div>
          ) : (
            <div className="space-y-2 text-xs font-semibold">
              <div className="flex items-center text-[#1F2A28]"><span className="w-3 h-3 rounded bg-[#E07A4E] mr-2" /> Severe Flood / Drain Risk</div>
              <div className="flex items-center text-[#1F2A28]"><span className="w-3 h-3 rounded bg-[#176B5B] mr-2" /> Road Deterioration Risk</div>
              <div className="flex items-center text-[#1F2A28]"><span className="w-3 h-3 rounded bg-[#BFD9D2] mr-2" /> Nominal Baseline</div>
            </div>
          )}
        </div>

        {/* Predictive Mode Alert Banner */}
        {filter === 'predictive' && (
          <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-md border border-[#BFD9D2] border-l-4 border-l-[#176B5B] p-5 rounded-2xl shadow-lg z-20 max-w-sm">
            <div className="flex items-center gap-2 mb-1.5">
              <Zap className="h-5 w-5 text-[#176B5B]" />
              <h3 className="font-syne font-bold text-[#1F2A28] text-sm">Predictive Alert: Ward 18</h3>
            </div>
            <p className="text-xs text-[#5C726E] leading-relaxed">
              Temporal analysis models forecast an <strong className="text-[#176B5B]">82% probability</strong> of secondary stormwater overflow within 48h. Advance de-silting crew recommended.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminMap;
