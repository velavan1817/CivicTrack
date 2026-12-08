import { useState, useRef, useMemo } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { useIssues, type IssuePriority } from '../../context/IssueContext';
import {
  Camera, CheckCircle, Clock, MapPin,
  Loader2, X, Shield, Play
} from 'lucide-react';

const priorityBadge: Record<IssuePriority, string> = {
  CRITICAL: 'text-[#C9663D] bg-[#E07A4E]/15 border-[#E07A4E]/30',
  HIGH: 'text-[#C9663D] bg-[#E07A4E]/10 border-[#E07A4E]/25',
  MEDIUM: 'text-[#176B5B] bg-[#DCEFEA] border-[#BFD9D2]',
  LOW: 'text-[#5C726E] bg-[#F7FAF9] border-[#BFD9D2]',
};

const OfficerDashboard = () => {
  const { addNotification } = useNotifications();
  const { issues, updateIssueStatus } = useIssues();

  const [selectedId, setSelectedId] = useState<string>(issues[0]?.id || '');
  const [filterPriority, setFilterPriority] = useState<'ALL' | IssuePriority>('ALL');
  const [resolvePhoto, setResolvePhoto] = useState<string | null>(null);
  const [officerNotes, setOfficerNotes] = useState('');
  const [resolving, setResolving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredTasks = useMemo(() => {
    return issues.filter(t => filterPriority === 'ALL' || t.priority === filterPriority);
  }, [issues, filterPriority]);

  const selectedTask = filteredTasks.find(t => t.id === selectedId) || filteredTasks[0] || issues[0];

  const stats = useMemo(() => {
    const active = issues.filter(i => i.status !== 'resolved').length;
    const critical = issues.filter(i => i.priority === 'CRITICAL' && i.status !== 'resolved').length;
    const high = issues.filter(i => i.priority === 'HIGH' && i.status !== 'resolved').length;
    const resolvedCount = issues.filter(i => i.status === 'resolved').length;
    const rate = issues.length > 0 ? Math.round((resolvedCount / issues.length) * 100) : 100;
    return { active, critical, high, rate };
  }, [issues]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setResolvePhoto(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleStartWork = () => {
    if (!selectedTask) return;
    updateIssueStatus(selectedTask.id, 'in-progress');
    addNotification('info', `Issue #${selectedTask.id} In Progress`, 'Status updated live for citizen & admin.', true);
  };

  const handleResolve = async () => {
    if (!selectedTask) return;
    setResolving(true);
    await new Promise(r => setTimeout(r, 800));
    updateIssueStatus(selectedTask.id, 'resolved', {
      afterPhoto: resolvePhoto,
      officerNotes: officerNotes.trim() || 'Field inspection & repair completed and verified.',
    });
    setResolving(false);
    addNotification('success', `Issue #${selectedTask.id} Resolved`, 'Verification completed. Citizen and Admin dashboards updated live.', true);
    setResolvePhoto(null);
    setOfficerNotes('');
  };

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Banner */}
      <div className="bg-linear-to-r from-[#176B5B] to-[#125649] rounded-2xl p-6 sm:p-8 text-white shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 font-outfit">
          <span className="w-2 h-2 rounded-full bg-[#DCEFEA]" />
          <span>Field Operations Hub • Live Sync</span>
        </div>
        <h1 className="font-syne text-2xl sm:text-3xl font-bold tracking-tight">Officer Work Center</h1>
        <p className="font-outfit text-white/85 text-xs sm:text-sm mt-1">
          Manage assigned municipal work orders, enter field notes, and submit resolution proof in real time.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-outfit">
        <div className="bg-white rounded-2xl p-5 border border-[#BFD9D2]/80 shadow-2xs">
          <p className="font-syne text-3xl font-bold text-[#1F2A28] mb-1">{stats.active}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#176B5B]">Open Tasks</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#BFD9D2]/80 shadow-2xs">
          <p className="font-syne text-3xl font-bold text-[#1F2A28] mb-1">{stats.critical}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E07A4E]">Critical Priority</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#BFD9D2]/80 shadow-2xs">
          <p className="font-syne text-3xl font-bold text-[#1F2A28] mb-1">{stats.high}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E07A4E]">High Priority</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#BFD9D2]/80 shadow-2xs">
          <p className="font-syne text-3xl font-bold text-[#1F2A28] mb-1">{stats.rate}%</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#176B5B]">Resolution Rate</p>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-outfit">

        {/* Left Column: Task List */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#BFD9D2] overflow-hidden shadow-2xs">
          <div className="p-5 border-b border-[#BFD9D2]/60 flex items-center justify-between gap-2 bg-[#F7FAF9]">
            <div>
              <h2 className="font-syne font-bold text-[#1F2A28] text-base">Assigned Work Queue ({filteredTasks.length})</h2>
              <p className="text-xs text-[#5C726E]">Select an issue to inspect &amp; resolve</p>
            </div>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as 'ALL' | IssuePriority)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#BFD9D2] text-xs font-semibold text-[#1F2A28] focus:outline-hidden"
            >
              <option value="ALL">All</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="divide-y divide-[#BFD9D2]/40 max-h-[600px] overflow-y-auto">
            {filteredTasks.map((task) => {
              const isSelected = selectedTask?.id === task.id;
              const isDone = task.status === 'resolved';
              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedId(task.id)}
                  className={`p-5 cursor-pointer transition-all duration-150 ${isSelected ? 'bg-[#F7FAF9] border-l-4 border-[#176B5B]' : 'bg-white hover:bg-[#F7FAF9]/70'}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-[#176B5B]">#{task.id}</span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${priorityBadge[task.priority]}`}>
                      {task.priority}
                    </span>
                  </div>

                  <p className="font-semibold text-sm text-[#1F2A28] mb-2 line-clamp-1">{task.title}</p>

                  <div className="flex items-center justify-between text-xs text-[#5C726E]">
                    <span className="flex items-center gap-1 truncate">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0" /> {task.ward}
                    </span>

                    {isDone ? (
                      <span className="text-[#176B5B] font-bold flex items-center gap-1 flex-shrink-0">
                        <CheckCircle className="h-3.5 w-3.5" /> Resolved
                      </span>
                    ) : (
                      <span className="text-[#E07A4E] font-semibold flex items-center gap-1 flex-shrink-0">
                        <Clock className="h-3.5 w-3.5" /> {task.slaHours}h SLA
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Work Order Details */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#BFD9D2] p-6 sm:p-8 space-y-6 shadow-2xs">
          {selectedTask ? (
            <>
              <div className="border-b border-[#BFD9D2]/50 pb-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#176B5B] bg-[#F7FAF9] px-2.5 py-1 rounded-lg border border-[#BFD9D2]">
                      #{selectedTask.id}
                    </span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${priorityBadge[selectedTask.priority]}`}>
                      {selectedTask.priority} PRIORITY
                    </span>
                  </div>

                  {selectedTask.status === 'resolved' ? (
                    <span className="px-3 py-1 rounded-full bg-[#DCEFEA] border border-[#BFD9D2] text-[#176B5B] font-bold text-xs flex items-center gap-1.5">
                      <CheckCircle className="h-4 w-4" /> VERIFIED RESOLVED
                    </span>
                  ) : selectedTask.status === 'in-progress' ? (
                    <span className="px-3 py-1 rounded-full bg-[#DCEFEA]/70 border border-[#BFD9D2] text-[#176B5B] font-bold text-xs flex items-center gap-1.5">
                      <Clock className="h-4 w-4 status-live" /> WORK IN PROGRESS
                    </span>
                  ) : (
                    <button
                      onClick={handleStartWork}
                      className="px-3.5 py-1.5 rounded-full bg-[#176B5B] hover:bg-[#125649] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" /> Start Work Order
                    </button>
                  )}
                </div>

                <h2 className="font-syne text-xl sm:text-2xl font-bold text-[#1F2A28] tracking-tight mb-2">{selectedTask.title}</h2>
                <p className="text-xs sm:text-sm text-[#5C726E] leading-relaxed mb-4">{selectedTask.description}</p>

                {selectedTask.beforePhoto && (
                  <div className="mb-4 rounded-xl overflow-hidden border border-[#BFD9D2] h-44 bg-[#F7FAF9]">
                    <img src={selectedTask.beforePhoto} alt="Reported issue" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#1F2A28] font-medium bg-[#F7FAF9] p-3.5 rounded-xl border border-[#BFD9D2]/70">
                  <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#176B5B]" /> {selectedTask.ward}</span>
                  <span className="text-[#BFD9D2]">•</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#E07A4E]" /> SLA Target: {selectedTask.slaHours}h</span>
                  <span className="text-[#BFD9D2]">•</span>
                  <span>Reporter: {selectedTask.reportedBy}</span>
                </div>
              </div>

              {selectedTask.status === 'resolved' ? (
                <div className="bg-[#DCEFEA]/40 border border-[#BFD9D2] rounded-2xl p-6 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-[#176B5B] text-white flex items-center justify-center mx-auto shadow-xs">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <h3 className="font-syne text-lg font-bold text-[#1F2A28]">Work Order Completed!</h3>
                  <p className="text-xs text-[#5C726E] max-w-md mx-auto">
                    {selectedTask.officerNotes || 'Verification confirms repair matched initial report. Status updated on city dashboard.'}
                  </p>
                  {selectedTask.afterPhoto && (
                    <img src={selectedTask.afterPhoto} alt="After repair" className="w-full max-h-48 object-cover rounded-xl border border-[#BFD9D2] mt-3" />
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-syne text-base font-bold text-[#1F2A28] mb-1 flex items-center gap-2">
                      <Camera className="h-4 w-4 text-[#176B5B]" />
                      Submit Resolution Proof &amp; Notes
                    </h3>
                    <p className="text-xs text-[#5C726E]">
                      Enter repair notes and attach an &ldquo;After-Repair&rdquo; photograph to close this work order in real time.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#1F2A28]">Field Resolution Notes</label>
                    <textarea
                      rows={3}
                      value={officerNotes}
                      onChange={(e) => setOfficerNotes(e.target.value)}
                      placeholder="Describe work carried out..."
                      className="form-input-light resize-none"
                    />
                  </div>

                  {resolvePhoto ? (
                    <div className="relative rounded-xl overflow-hidden border border-[#BFD9D2] h-52 bg-[#F7FAF9] group">
                      <img src={resolvePhoto} alt="After repair" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3">
                        <button
                          onClick={() => setResolvePhoto(null)}
                          className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                        >
                          <X className="h-4 w-4" /> Remove
                        </button>
                      </div>
                      <div className="absolute top-3 right-3 bg-[#176B5B] text-white text-xs px-3 py-1 rounded-full font-semibold shadow-sm">
                        ✓ Evidence Ready
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileRef.current?.click()}
                      className="border-2 border-dashed border-[#BFD9D2] hover:border-[#176B5B] rounded-2xl p-6 text-center cursor-pointer bg-[#F7FAF9] hover:bg-[#DCEFEA]/30 transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-white border border-[#BFD9D2] flex items-center justify-center mx-auto mb-2.5 group-hover:scale-105 transition-transform">
                        <Camera className="h-6 w-6 text-[#176B5B]" />
                      </div>
                      <p className="text-sm font-semibold text-[#1F2A28] mb-0.5">Click to Upload &ldquo;After Repair&rdquo; Photo</p>
                      <p className="text-xs text-[#5C726E]">Optional for demo or attach photo proof</p>
                    </div>
                  )}

                  <input ref={fileRef} type="file" className="hidden" accept="image/*" capture="environment" onChange={handlePhotoChange} />

                  <button
                    onClick={handleResolve}
                    disabled={resolving}
                    className="w-full py-3.5 rounded-xl bg-linear-to-b from-[#176B5B] to-[#125649] hover:from-[#156152] hover:to-[#0F473C] text-white font-semibold text-sm shadow-xs disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {resolving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying &amp; Closing Work Order...
                      </>
                    ) : (
                      <>
                        <Shield className="h-4 w-4" />
                        Verify &amp; Close Out Work Order
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-center text-[#5C726E] text-sm">No tasks available in the queue.</div>
          )}
        </div>

      </div>

    </div>
  );
};

export default OfficerDashboard;
