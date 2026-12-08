import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIssues, type IssuePriority } from '../../context/IssueContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  ShieldAlert, CheckCircle, Clock, BarChart3, Activity,
  TrendingUp, TrendingDown, ArrowRight, Zap, Users, MapPin, RotateCcw, Trash2
} from 'lucide-react';

const OFFICERS = ['Officer Raj Kumar', 'Officer Priya Singh', 'Officer Anil Verma', 'Officer Meera Nair'];

const aiRisks = [
  { ward: 'Ward 18 (North Sector)', risk: 'Drainage & Flooding Congestion', confidence: 82, bar: 'bg-[#E07A4E]', badge: 'text-[#C9663D] bg-[#E07A4E]/15 border-[#E07A4E]/30' },
  { ward: 'Ward 12 (West Sector)', risk: 'Pothole & Surface Degradation', confidence: 71, bar: 'bg-[#176B5B]', badge: 'text-[#176B5B] bg-[#DCEFEA] border-[#BFD9D2]' },
  { ward: 'Ward 7 (Central Sector)', risk: 'Transformer & Lighting Load Spike', confidence: 58, bar: 'bg-[#176B5B]', badge: 'text-[#176B5B] bg-[#F7FAF9] border-[#BFD9D2]' },
];

const priorityStyles: Record<IssuePriority, { badge: string; border: string }> = {
  CRITICAL: { badge: 'text-[#C9663D] bg-[#E07A4E]/15 border-[#E07A4E]/30', border: 'border-l-[#E07A4E]' },
  HIGH: { badge: 'text-[#C9663D] bg-[#E07A4E]/10 border-[#E07A4E]/25', border: 'border-l-[#E07A4E]' },
  MEDIUM: { badge: 'text-[#176B5B] bg-[#DCEFEA] border-[#BFD9D2]', border: 'border-l-[#176B5B]' },
  LOW: { badge: 'text-[#5C726E] bg-[#F7FAF9] border-[#BFD9D2]', border: 'border-l-[#BFD9D2]' },
};

const KPICard = ({ title, value, change, trend, icon: Icon, accent }: {
  title: string; value: string | number; change: string; trend: 'up' | 'down';
  icon: React.ComponentType<{ className?: string }>; accent: string;
}) => {
  const isPositive = trend === 'up';
  return (
    <div className="bg-white rounded-2xl p-5 border border-[#BFD9D2]/80 shadow-2xs hover:border-[#176B5B]/60 transition-all font-outfit">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-[#F7FAF9] border border-[#BFD9D2]/50">
          <Icon className={`h-4 w-4 ${accent}`} />
        </div>
        <span className="text-[11px] font-semibold text-[#5C726E] flex items-center gap-1">
          {isPositive ? <TrendingUp className="h-3 w-3 text-[#176B5B]" /> : <TrendingDown className="h-3 w-3 text-[#E07A4E]" />}
          {change}
        </span>
      </div>
      <p className="font-syne text-2xl sm:text-3xl font-bold text-[#1F2A28] tracking-tight mb-0.5">{value}</p>
      <p className="text-xs font-medium text-[#5C726E]">{title}</p>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { issues, assignOfficer, updatePriority, deleteIssue, resetDemoData } = useIssues();
  const { addNotification } = useNotifications();
  const [activeTab, setActiveTab] = useState<'queue' | 'ai'>('queue');

  const stats = useMemo(() => {
    const total = issues.length;
    const critical = issues.filter(i => i.priority === 'CRITICAL' && i.status !== 'resolved').length;
    const resolved = issues.filter(i => i.status === 'resolved').length;
    const pending = issues.filter(i => i.status === 'pending' || i.status === 'reopened').length;
    const inProgress = issues.filter(i => i.status === 'in-progress').length;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const avgSla = total > 0 ? Math.round(issues.reduce((acc, cur) => acc + cur.slaHours, 0) / total) : 0;
    return { total, critical, resolved, pending, inProgress, rate, avgSla };
  }, [issues]);

  const activeQueue = useMemo(() => {
    return [...issues]
      .filter(i => i.status !== 'resolved')
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [issues]);

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Banner */}
      <div className="bg-linear-to-r from-[#176B5B] to-[#125649] rounded-2xl p-6 sm:p-8 text-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 font-outfit">
            <span className="w-2 h-2 rounded-full bg-[#DCEFEA]" />
            <span>Civic Command Intelligence • Live Sync</span>
          </div>
          <h1 className="font-syne text-2xl sm:text-3xl font-bold tracking-tight">Executive Command Center</h1>
          <p className="font-outfit text-white/85 text-xs sm:text-sm mt-1">
            Live incident triage, real-time officer dispatch, and predictive failure modeling.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center font-outfit">
          <button
            onClick={() => {
              resetDemoData();
              addNotification('info', 'Demo Data Reset', 'Restored default sample civic issues.', false);
            }}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            onClick={() => navigate('/admin/map')}
            className="px-5 py-2.5 rounded-xl bg-white text-[#176B5B] hover:bg-[#F7FAF9] font-semibold text-sm shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <MapPin className="h-4 w-4" />
            <span>Launch Civic Map</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KPICard title="Total Issues" value={stats.total} change="Live total" trend="up" icon={BarChart3} accent="text-[#176B5B]" />
        <KPICard title="Critical Open" value={stats.critical} change="Needs action" trend="down" icon={ShieldAlert} accent="text-[#E07A4E]" />
        <KPICard title="Resolved" value={stats.resolved} change={`${stats.rate}% rate`} trend="up" icon={CheckCircle} accent="text-[#176B5B]" />
        <KPICard title="Pending Queue" value={stats.pending} change="Awaiting triage" trend="up" icon={Clock} accent="text-[#E07A4E]" />
        <KPICard title="Avg SLA Target" value={`${stats.avgSla}h`} change="Auto-routed" trend="down" icon={Activity} accent="text-[#176B5B]" />
        <KPICard title="In Progress" value={stats.inProgress} change="Active crews" trend="up" icon={Users} accent="text-[#176B5B]" />
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-outfit">

        {/* Left Column */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#BFD9D2] overflow-hidden shadow-2xs">
          <div className="flex border-b border-[#BFD9D2]/60 bg-[#F7FAF9]">
            <button
              onClick={() => setActiveTab('queue')}
              className={`flex-1 py-4 px-6 text-xs sm:text-sm font-bold transition-all border-b-2 cursor-pointer ${
                activeTab === 'queue'
                  ? 'border-[#176B5B] text-[#176B5B] bg-white'
                  : 'border-transparent text-[#5C726E] hover:text-[#1F2A28]'
              }`}
            >
              Active Priority Queue ({activeQueue.length})
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`flex-1 py-4 px-6 text-xs sm:text-sm font-bold transition-all border-b-2 cursor-pointer ${
                activeTab === 'ai'
                  ? 'border-[#176B5B] text-[#176B5B] bg-white'
                  : 'border-transparent text-[#5C726E] hover:text-[#1F2A28]'
              }`}
            >
              AI Predictive Risk Engine
            </button>
          </div>

          <div className="p-6 space-y-4">
            {activeTab === 'queue' && (
              <div className="space-y-3">
                {activeQueue.length === 0 ? (
                  <div className="py-10 text-center text-[#5C726E] text-sm">
                    All reported issues are currently resolved!
                  </div>
                ) : (
                  activeQueue.map((item) => {
                    const pStyle = priorityStyles[item.priority];
                    return (
                      <div
                        key={item.id}
                        className={`bg-white rounded-xl p-5 border-l-4 ${pStyle.border} border border-[#BFD9D2]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#176B5B]/60 transition-colors`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <span className="font-mono text-xs font-bold text-[#176B5B]">#{item.id}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${pStyle.badge}`}>
                              {item.priority}
                            </span>
                            <span className="text-[11px] text-[#5C726E] font-medium">Index: {item.priorityScore}/100</span>
                            <span className="text-[11px] text-[#5C726E] font-medium capitalize">• {item.status}</span>
                          </div>
                          <p className="font-semibold text-sm sm:text-base text-[#1F2A28]">{item.title}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-[#5C726E] flex-wrap">
                            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {item.ward}</span>
                            <span>•</span>
                            <span>By: {item.reportedBy}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap sm:flex-col items-end gap-2 flex-shrink-0">
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Assign officer for ${item.id}`}
                              value={item.assignedOfficer}
                              onChange={(e) => {
                                assignOfficer(item.id, e.target.value);
                                addNotification('info', `Officer Reassigned (#${item.id})`, `Assigned to ${e.target.value}.`, false);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#F7FAF9] border border-[#BFD9D2] text-xs font-semibold text-[#1F2A28] focus:outline-hidden"
                            >
                              {OFFICERS.map(off => (
                                <option key={off} value={off}>{off}</option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => {
                                deleteIssue(item.id);
                                addNotification('info', `Issue #${item.id} Deleted`, 'Removed from active queue.', false);
                              }}
                              title="Delete issue"
                              aria-label={`Delete issue ${item.id}`}
                              className="p-1.5 rounded-lg border border-[#BFD9D2] bg-white text-[#5C726E] hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <select
                            aria-label={`Update priority for ${item.id}`}
                            value={item.priority}
                            onChange={(e) => {
                              const nextP = e.target.value as IssuePriority;
                              updatePriority(item.id, nextP);
                              addNotification('warning', `Priority Updated (#${item.id})`, `Set to ${nextP}.`, false);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white border border-[#BFD9D2] text-[11px] font-semibold text-[#1F2A28] focus:outline-hidden"
                          >
                            <option value="CRITICAL">CRITICAL (4h)</option>
                            <option value="HIGH">HIGH (12h)</option>
                            <option value="MEDIUM">MEDIUM (24h)</option>
                            <option value="LOW">LOW (48h)</option>
                          </select>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-4">
                <div className="bg-[#F7FAF9] border border-[#BFD9D2] rounded-xl p-4 flex items-start gap-3 text-xs text-[#1F2A28]">
                  <Zap className="h-5 w-5 text-[#176B5B] flex-shrink-0 mt-0.5" />
                  <span>
                    Predictive model recalculates failure probabilities using complaint density, seasonal rainfall patterns, and asset age.
                  </span>
                </div>

                <div className="space-y-3">
                  {aiRisks.map((risk) => (
                    <div key={risk.ward} className="bg-white rounded-xl p-5 border border-[#BFD9D2]/70">
                      <div className="flex items-center justify-between mb-2 gap-2">
                        <div>
                          <p className="font-bold text-sm text-[#1F2A28]">{risk.ward}</p>
                          <p className="text-xs text-[#5C726E]">{risk.risk}</p>
                        </div>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border flex-shrink-0 ${risk.badge}`}>
                          {risk.confidence}% Risk Probability
                        </span>
                      </div>
                      <div className="w-full bg-[#F7FAF9] rounded-full h-2.5 overflow-hidden mt-3 border border-[#BFD9D2]/50">
                        <div className={`h-full ${risk.bar} rounded-full`} style={{ width: `${risk.confidence}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-[#BFD9D2] p-6 space-y-4 shadow-2xs">
            <h3 className="font-syne font-bold text-[#1F2A28] text-sm flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#176B5B]" />
              Live Operational Velocity
            </h3>

            <div className="space-y-3">
              {[
                { label: 'Total Live Reports', val: stats.total, color: 'text-[#1F2A28]' },
                { label: 'Field Verified Resolved', val: stats.resolved, color: 'text-[#176B5B]' },
                { label: 'Work In Progress', val: stats.inProgress, color: 'text-[#176B5B]' },
                { label: 'Pending / Reopened', val: stats.pending, color: 'text-[#E07A4E]' },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center text-xs">
                  <span className="text-[#5C726E] font-medium">{item.label}</span>
                  <span className={`font-bold ${item.color}`}>{item.val}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#BFD9D2]/50">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#5C726E]">Resolution Efficiency</span>
                <span className="text-[#176B5B] font-bold">{stats.rate}%</span>
              </div>
              <div className="w-full bg-[#F7FAF9] rounded-full h-2 border border-[#BFD9D2]/60">
                <div className="h-full bg-[#176B5B] rounded-full transition-all duration-300" style={{ width: `${stats.rate}%` }} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#BFD9D2] p-6 space-y-3 shadow-2xs">
            <h3 className="font-syne font-bold text-[#1F2A28] text-sm">System Health &amp; Sync</h3>
            <div className="space-y-2.5">
              {[
                { name: 'Real-Time Local Sync', state: 'Connected' },
                { name: 'AI Auto-Triage Engine', state: 'Operational' },
                { name: 'OpenStreetMap Geocoder', state: 'Connected' },
                { name: 'Notification Service', state: 'Healthy' },
              ].map((svc) => (
                <div key={svc.name} className="flex items-center justify-between text-xs gap-2">
                  <span className="text-[#5C726E] font-medium truncate">{svc.name}</span>
                  <span className="text-[#176B5B] font-bold flex items-center gap-1.5 flex-shrink-0">
                    <span className="w-2 h-2 rounded-full bg-[#176B5B] status-live" />
                    {svc.state}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;
