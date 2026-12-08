import { useSearchParams, useNavigate } from 'react-router-dom';
import { useIssues, type IssueStatus } from '../../context/IssueContext';
import { useNotifications } from '../../context/NotificationContext';
import { ArrowLeft, MapPin, Clock, CheckCircle, AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';

const statusMeta: Record<IssueStatus, { label: string; stepIndex: number; badge: string }> = {
  'pending': { label: 'Submitted & Under Review', stepIndex: 1, badge: 'bg-[#E07A4E]/15 text-[#C9663D] border-[#E07A4E]/30' },
  'in-progress': { label: 'Field Work In Progress', stepIndex: 3, badge: 'bg-[#DCEFEA] text-[#176B5B] border-[#BFD9D2]' },
  'resolved': { label: 'Resolved & Verified', stepIndex: 4, badge: 'bg-[#176B5B] text-white border-[#176B5B]' },
  'reopened': { label: 'Reopened for Inspection', stepIndex: 2, badge: 'bg-red-50 text-red-700 border-red-200' },
};

const MILESTONES = [
  { title: 'Reported', sub: 'Logged by citizen' },
  { title: 'AI Triaged', sub: 'Priority & SLA set' },
  { title: 'Assigned', sub: 'Officer dispatched' },
  { title: 'In Progress', sub: 'Field action underway' },
  { title: 'Resolved', sub: 'Verified proof uploaded' },
];

const TrackStatus = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { issues, updateIssueStatus, deleteIssue } = useIssues();
  const { addNotification } = useNotifications();

  const selectedId = searchParams.get('id') || issues[0]?.id;
  const activeIssue = issues.find((i) => i.id === selectedId) || issues[0] || null;

  const meta = activeIssue ? statusMeta[activeIssue.status] : statusMeta.pending;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/citizen/dashboard')}
            className="w-10 h-10 rounded-xl bg-white border border-[#BFD9D2] flex items-center justify-center text-[#5C726E] hover:text-[#176B5B] hover:bg-[#F7FAF9] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-syne text-2xl sm:text-3xl font-bold text-[#1F2A28]">Check Complaint Status</h1>
            <p className="font-outfit text-xs sm:text-sm text-[#5C726E]">
              Live milestone tracking across municipal dispatch and field resolution
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/citizen/report')}
          className="px-5 py-2.5 rounded-xl bg-linear-to-b from-[#176B5B] to-[#125649] text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer"
        >
          + Raise New Issue
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 bg-white border border-[#BFD9D2] rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-[#BFD9D2]/60 bg-[#F7FAF9]">
            <h2 className="font-syne text-sm font-bold text-[#1F2A28]">Select Issue ({issues.length})</h2>
          </div>
          <div className="divide-y divide-[#BFD9D2]/40 max-h-[540px] overflow-y-auto font-outfit">
            {issues.map((issue) => {
              const isSelected = activeIssue?.id === issue.id;
              return (
                <div
                  key={issue.id}
                  onClick={() => setSearchParams({ id: issue.id })}
                  className={`p-4 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#F7FAF9] border-l-4 border-[#176B5B]' : 'bg-white hover:bg-[#F7FAF9]/70'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs font-bold text-[#176B5B]">#{issue.id}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusMeta[issue.status].badge}`}>
                      {issue.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1F2A28] line-clamp-1">{issue.title}</p>
                  <p className="text-xs text-[#5C726E] mt-1 truncate">{issue.ward}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Detail & Timeline */}
        <div className="lg:col-span-8 bg-white border border-[#BFD9D2] rounded-2xl p-6 sm:p-8 space-y-6 font-outfit">
          {activeIssue ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#BFD9D2]/50 pb-5">
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F7FAF9] border border-[#BFD9D2] text-[#176B5B]">
                      #{activeIssue.id}
                    </span>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${meta.badge}`}>
                      {meta.label}
                    </span>
                  </div>
                  <h2 className="font-syne text-xl sm:text-2xl font-bold text-[#1F2A28]">{activeIssue.title}</h2>
                  <p className="text-sm text-[#5C726E] mt-2 leading-relaxed">{activeIssue.description}</p>
                </div>
              </div>

              {/* Milestone Progress Track */}
              <div className="bg-[#F7FAF9] border border-[#BFD9D2] rounded-2xl p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#176B5B] mb-4">
                  Live Resolution Timeline
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {MILESTONES.map((m, idx) => {
                    const reached = idx <= meta.stepIndex;
                    return (
                      <div key={m.title} className="flex flex-col items-start sm:items-center sm:text-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-2 ${
                          reached
                            ? 'bg-[#176B5B] text-white'
                            : 'bg-white text-[#5C726E] border border-[#BFD9D2]'
                        }`}>
                          {reached ? <CheckCircle className="h-4 w-4" /> : idx + 1}
                        </div>
                        <p className={`text-xs font-bold ${reached ? 'text-[#1F2A28]' : 'text-[#5C726E]'}`}>{m.title}</p>
                        <p className="text-[11px] text-[#5C726E]">{m.sub}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F7FAF9] p-4 rounded-xl border border-[#BFD9D2]/60 text-xs">
                <div className="flex items-center gap-2 text-[#1F2A28]">
                  <MapPin className="h-4 w-4 text-[#176B5B] shrink-0" />
                  <span><strong>Location:</strong> {activeIssue.ward} — {activeIssue.address}</span>
                </div>
                <div className="flex items-center gap-2 text-[#1F2A28]">
                  <Clock className="h-4 w-4 text-[#E07A4E] shrink-0" />
                  <span><strong>SLA Target:</strong> {activeIssue.slaHours}h ({activeIssue.priority})</span>
                </div>
                <div className="flex items-center gap-2 text-[#1F2A28]">
                  <AlertTriangle className="h-4 w-4 text-[#176B5B] shrink-0" />
                  <span><strong>Department:</strong> {activeIssue.department}</span>
                </div>
                <div className="flex items-center gap-2 text-[#1F2A28]">
                  <CheckCircle className="h-4 w-4 text-[#176B5B] shrink-0" />
                  <span><strong>Assigned Officer:</strong> {activeIssue.assignedOfficer}</span>
                </div>
              </div>

              {(activeIssue.beforePhoto || activeIssue.afterPhoto) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeIssue.beforePhoto && (
                    <div className="rounded-xl overflow-hidden border border-[#BFD9D2]">
                      <div className="px-3 py-1.5 bg-[#F7FAF9] text-xs font-semibold text-[#1F2A28] border-b border-[#BFD9D2]">
                        Reported Photo
                      </div>
                      <img src={activeIssue.beforePhoto} alt="Reported" className="w-full h-44 object-cover" />
                    </div>
                  )}
                  {activeIssue.afterPhoto && (
                    <div className="rounded-xl overflow-hidden border border-[#176B5B]/40">
                      <div className="px-3 py-1.5 bg-[#DCEFEA] text-xs font-semibold text-[#176B5B] border-b border-[#BFD9D2]">
                        After Repair Proof
                      </div>
                      <img src={activeIssue.afterPhoto} alt="Resolved" className="w-full h-44 object-cover" />
                    </div>
                  )}
                </div>
              )}

              {activeIssue.officerNotes && (
                <div className="bg-[#DCEFEA]/50 border border-[#BFD9D2] rounded-xl p-4 text-xs text-[#1F2A28]">
                  <span className="font-bold text-[#176B5B] block mb-1">Officer Resolution Notes</span>
                  {activeIssue.officerNotes}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                {activeIssue.status === 'resolved' && (
                  <button
                    onClick={() => {
                      updateIssueStatus(activeIssue.id, 'reopened');
                      addNotification('warning', `Issue #${activeIssue.id} Reopened`, 'Officer has been notified for re-inspection.', true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E07A4E] text-[#C9663D] hover:bg-[#E07A4E]/10 text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reopen Issue
                  </button>
                )}
                <button
                  onClick={() => {
                    const deletedId = activeIssue.id;
                    deleteIssue(deletedId);
                    addNotification('info', `Complaint #${deletedId} Deleted`, 'Removed from recent reported issues.', true);
                    navigate('/citizen/dashboard');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Complaint
                </button>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-[#5C726E] text-sm">No issues reported yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackStatus;
