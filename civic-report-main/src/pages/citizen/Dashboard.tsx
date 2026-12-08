import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useIssues, type IssueStatus } from '../../context/IssueContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  FileText, CheckCircle, AlertTriangle, RefreshCw,
  ArrowRight, MapPin, Clock, Search, ShieldAlert, Trash2
} from 'lucide-react';

const statusConfig: Record<IssueStatus, { label: string; bg: string; text: string; dot: string; border: string }> = {
  'pending': { label: 'Pending Review', bg: 'bg-[#E07A4E]/10', text: 'text-[#C9663D]', dot: 'bg-[#E07A4E]', border: 'border-[#E07A4E]/30' },
  'in-progress': { label: 'In Progress', bg: 'bg-[#DCEFEA]', text: 'text-[#176B5B]', dot: 'bg-[#176B5B]', border: 'border-[#BFD9D2]' },
  'resolved': { label: 'Resolved', bg: 'bg-[#DCEFEA]', text: 'text-[#125649]', dot: 'bg-[#176B5B]', border: 'border-[#176B5B]/30' },
  'reopened': { label: 'Reopened', bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-600', border: 'border-red-200' },
};

function formatTimeAgo(iso: string): string {
  const sec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const CitizenDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { issues, deleteIssue } = useIssues();
  const { addNotification } = useNotifications();

  const firstName = user?.name?.split(' ')[0] || 'Citizen';
  const userWard = user?.ward || 'Ward 12, West Zone';

  const [statusFilter, setStatusFilter] = useState<'all' | IssueStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = useMemo(() => {
    const total = issues.length;
    const pending = issues.filter(i => i.status === 'pending' || i.status === 'reopened').length;
    const inProgress = issues.filter(i => i.status === 'in-progress').length;
    const resolved = issues.filter(i => i.status === 'resolved').length;
    const critical = issues.filter(i => i.priority === 'CRITICAL' && i.status !== 'resolved').length;
    return { total, pending, inProgress, resolved, critical };
  }, [issues]);

  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        issue.id.toLowerCase().includes(q) ||
        issue.title.toLowerCase().includes(q) ||
        issue.ward.toLowerCase().includes(q) ||
        issue.category.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [issues, statusFilter, searchQuery]);

  const metricCards = [
    { label: 'Total Reported', value: stats.total, icon: FileText, color: 'text-[#176B5B]' },
    { label: 'Under Review', value: stats.pending, icon: Clock, color: 'text-[#E07A4E]' },
    { label: 'In Progress', value: stats.inProgress, icon: RefreshCw, color: 'text-[#176B5B]' },
    { label: 'Resolved', value: stats.resolved, icon: CheckCircle, color: 'text-[#176B5B]' },
    { label: 'Critical Open', value: stats.critical, icon: ShieldAlert, color: 'text-[#E07A4E]' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">

      {/* 1. Welcome Banner */}
      <div className="bg-linear-to-r from-[#176B5B] to-[#125649] rounded-2xl p-6 sm:p-8 text-white shadow-xs relative overflow-hidden select-none">
        <svg
          className="absolute -right-12 -bottom-12 w-64 h-64 pointer-events-none opacity-15"
          viewBox="0 0 200 200"
          fill="none"
        >
          <circle cx="100" cy="100" r="80" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8 8" />
          <circle cx="100" cy="100" r="50" stroke="#FFFFFF" strokeWidth="3" />
        </svg>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-white/15 text-white backdrop-blur-xs border border-white/20 mb-3.5 font-outfit">
            <MapPin className="w-3.5 h-3.5 text-[#DCEFEA] shrink-0" />
            <span className="tracking-wide">{userWard}</span>
          </div>

          <h1 className="font-syne text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight">
            Welcome back, {firstName}
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-white/85 font-outfit font-normal leading-relaxed">
            Share civic problems in real time, monitor AI-routed dispatch, and track verified neighborhood resolutions.
          </p>
        </div>
      </div>

      {/* 2. Overview Metric Cards */}
      <div className="space-y-3 font-outfit select-none">
        <h2 className="font-syne text-xl font-bold text-[#1F2A28]">Overview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="p-4 sm:p-5 rounded-2xl border border-[#BFD9D2]/70 bg-white shadow-2xs flex flex-col justify-between hover:border-[#176B5B]/60 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm text-[#5C726E] font-medium leading-tight">
                    {card.label}
                  </span>
                  <div className="p-1.5 rounded-lg bg-[#F7FAF9] border border-[#BFD9D2]/40">
                    <Icon className={`w-4 h-4 ${card.color}`} />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="font-syne text-2xl sm:text-3xl font-bold text-[#1F2A28]">
                    {card.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Raise Issue Banner */}
      <div className="bg-[#F7FAF9] border border-[#BFD9D2] rounded-2xl p-6 sm:p-7 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 font-outfit">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCEFEA] text-[#176B5B] border border-[#BFD9D2]/70 mb-2.5">
            <span>★ Community Action</span>
          </div>
          <h2 className="font-syne text-xl sm:text-2xl font-bold text-[#1F2A28]">
            Spot a civic problem nearby?
          </h2>
          <p className="mt-2 text-sm text-[#5C726E] leading-relaxed">
            Submit photos, GPS coordinates, and details in under 30 seconds. Your report is routed immediately to the local ward officer.
          </p>
        </div>

        <button
          onClick={() => navigate('/citizen/report')}
          className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-linear-to-b from-[#176B5B] to-[#125649] hover:from-[#156152] hover:to-[#0F473C] px-6 py-3.5 rounded-xl shadow-xs transition-all duration-200 cursor-pointer active:scale-[0.99] shrink-0 font-outfit"
        >
          <span>Raise an Issue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 4. Recent Issues List */}
      <div className="bg-white rounded-2xl border border-[#BFD9D2]/80 overflow-hidden shadow-2xs">
        <div className="p-5 sm:p-6 border-b border-[#BFD9D2]/50 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-[#F7FAF9]">
          <div>
            <h2 className="font-syne text-lg sm:text-xl font-bold text-[#1F2A28]">
              Recent Reported Issues ({filteredIssues.length})
            </h2>
            <p className="text-xs sm:text-sm text-[#5C726E] font-outfit mt-0.5">
              Click any complaint to open its live tracking timeline
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto font-outfit">
            <div className="relative flex-1 sm:w-56">
              <Search className="h-4 w-4 text-[#5C726E] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, title, ward..."
                className="form-input-light pl-9 py-1.5 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | IssueStatus)}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#BFD9D2] text-xs font-semibold text-[#1F2A28] focus:outline-hidden focus:border-[#176B5B]"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="reopened">Reopened</option>
            </select>

            <button
              onClick={() => navigate('/citizen/track')}
              className="px-3.5 py-1.5 rounded-lg bg-white border border-[#BFD9D2] hover:bg-[#DCEFEA]/40 text-[#176B5B] text-xs font-semibold transition-colors cursor-pointer"
            >
              Check Status
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#BFD9D2]/40">
          {filteredIssues.length === 0 ? (
            <div className="py-12 text-center text-[#5C726E] text-sm font-outfit">
              No matching issues found. Click <strong className="text-[#176B5B]">Raise an Issue</strong> to submit a new report.
            </div>
          ) : (
            filteredIssues.map((issue) => {
              const status = statusConfig[issue.status];
              return (
                <div
                  key={issue.id}
                  onClick={() => navigate(`/citizen/track?id=${issue.id}`)}
                  className="p-5 sm:p-6 hover:bg-[#F7FAF9] transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group cursor-pointer bg-white font-outfit"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#F7FAF9] border border-[#BFD9D2]/70 flex items-center justify-center flex-shrink-0 group-hover:border-[#176B5B] transition-colors overflow-hidden">
                      {issue.beforePhoto ? (
                        <img src={issue.beforePhoto} alt={issue.title} className="w-full h-full object-cover" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-[#176B5B]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#176B5B]">#{issue.id}</span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F7FAF9] text-[#1F2A28] border border-[#BFD9D2]/60">
                          {issue.category}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#DCEFEA] text-[#176B5B]">
                          {issue.priority}
                        </span>
                      </div>
                      <p className="font-semibold text-sm sm:text-base text-[#1F2A28] truncate max-w-lg">{issue.title}</p>
                      <div className="flex items-center gap-4 mt-1.5 text-xs text-[#5C726E] flex-wrap">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {issue.ward}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {formatTimeAgo(issue.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="self-end sm:self-center flex items-center gap-2.5 flex-shrink-0">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${status.bg} ${status.text} ${status.border}`}>
                      <div className={`w-2 h-2 rounded-full ${status.dot} status-live`} />
                      {status.label}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteIssue(issue.id);
                        addNotification('info', `Complaint #${issue.id} Deleted`, 'Removed from recent reported issues.', true);
                      }}
                      title="Delete reported issue"
                      aria-label={`Delete issue ${issue.id}`}
                      className="p-2 rounded-lg border border-[#BFD9D2]/70 bg-white text-[#5C726E] hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <ArrowRight className="h-4 w-4 text-[#5C726E] group-hover:text-[#176B5B] group-hover:translate-x-1 transition-all hidden sm:block" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
};

export default CitizenDashboard;
