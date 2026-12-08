import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { useIssues, analyzeIssueText, type CivicIssue } from '../../context/IssueContext';
import {
  Camera, MapPin, Mic, X, Upload, Loader2, CheckCircle,
  ArrowLeft, ArrowRight, Image as ImageIcon, Navigation, Zap, AlertTriangle
} from 'lucide-react';

const CATEGORIES = [
  { id: 'pothole', label: 'Pothole & Roads', emoji: '🕳️', desc: 'Road damage, cracks, potholes' },
  { id: 'streetlight', label: 'Street Lighting', emoji: '💡', desc: 'Broken lights, dark streets' },
  { id: 'garbage', label: 'Garbage & Waste', emoji: '🗑️', desc: 'Uncollected trash, dump yards' },
  { id: 'water', label: 'Water Leakage', emoji: '💧', desc: 'Pipe bursts, supply issues' },
  { id: 'drainage', label: 'Drainage & Sewage', emoji: '🌊', desc: 'Clogged drains, flooding' },
  { id: 'manhole', label: 'Open Manhole', emoji: '⚠️', desc: 'Hazardous uncovered holes' },
  { id: 'tree', label: 'Fallen Tree / Hazard', emoji: '🌳', desc: 'Blocked roads, dangerous branches' },
  { id: 'other', label: 'Other Civic Issue', emoji: '📋', desc: 'General municipal issues' },
];

const STEPS = [
  { num: 1, label: 'Issue Photo', subtitle: 'Upload or capture' },
  { num: 2, label: 'Category & Details', subtitle: 'Describe the problem' },
  { num: 3, label: 'Location Details', subtitle: 'Auto-detect or enter' },
  { num: 4, label: 'Review & Submit', subtitle: 'AI classification' },
];

const ReportIssue = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addIssue } = useIssues();
  const { addNotification } = useNotifications();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submittedIssue, setSubmittedIssue] = useState<CivicIssue | null>(null);

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [listening, setListening] = useState(false);

  const [ward, setWard] = useState(user?.ward || 'Ward 12, West Zone');
  const [location, setLocation] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const selectedCategory = CATEGORIES.find(c => c.id === categoryId);

  const liveAnalysis = useMemo(() => {
    if (!categoryId) return null;
    return analyzeIssueText(categoryId, description, title);
  }, [categoryId, description, title]);

  const fetchLocation = useCallback(() => {
    setLocationLoading(true);
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser. Please enter address manually.');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lng: longitude });

        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await resp.json();
          const addr = data.display_name || `Coordinates: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          setLocation(addr);
        } catch {
          setLocation(`Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}`);
        }
        setLocationLoading(false);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        setCoords({ lat: 12.9716, lng: 77.5946 });
        setLocation(prev => prev || 'Main Road, Ward 12, Civic Zone');
        setLocationError('GPS auto-detection unavailable — you can edit the address or ward below.');
        setLocationLoading(false);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  }, []);

  useEffect(() => {
    if (step === 2 && !location && !coords) {
      fetchLocation();
    }
  }, [step, location, coords, fetchLocation]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  }, []);

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addNotification('warning', 'Voice Not Supported', 'Your browser does not support voice input. Please type description.', false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setDescription(prev => prev + (prev ? ' ' : '') + transcript);
    };
    recognition.onerror = () => {
      addNotification('error', 'Voice Error', 'Could not capture voice input. Please try typing.', false);
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 800));

    const created = addIssue({
      title: title.trim() || `${selectedCategory?.label || 'Civic'} issue`,
      description,
      category: selectedCategory?.label || 'Other Civic Issue',
      categoryId: categoryId || 'other',
      ward,
      address: location,
      coords,
      beforePhoto: photoPreview,
      reportedBy: user?.name || 'Citizen',
      reportedByEmail: user?.email || undefined,
    });

    setSubmitting(false);
    setSubmittedIssue(created);
    addNotification(
      'success',
      `Issue #${created.id} Submitted Live!`,
      `Routed to ${created.department} (${created.assignedOfficer}) with ${created.priority} priority.`,
      true
    );
  };

  const canProceed = [
    true,
    categoryId !== '' && title.trim().length >= 3 && description.trim().length >= 10,
    location.trim().length > 0 && ward.trim().length > 0,
    true,
  ];

  if (submittedIssue) {
    return (
      <div className="max-w-2xl mx-auto py-8 sm:py-12 px-4 animate-fade-in">
        <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-[#BFD9D2] shadow-xs">
          <div className="w-20 h-20 rounded-full bg-[#DCEFEA] border-2 border-[#176B5B] flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-[#176B5B]" />
          </div>

          <h2 className="font-syne text-2xl sm:text-3xl font-bold text-[#1F2A28] mb-2">Report Submitted Live!</h2>
          <p className="font-outfit text-[#5C726E] text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed">
            Your report is now live across the Citizen, Field Officer, and City Command portals.
          </p>

          <div className="bg-[#F7FAF9] rounded-xl p-6 border border-[#BFD9D2] mb-8 text-left divide-y divide-[#BFD9D2]/50 font-outfit">
            <div className="flex justify-between items-center pb-3">
              <span className="text-xs text-[#5C726E] font-semibold uppercase tracking-wider">Tracking ID</span>
              <span className="text-base font-bold text-[#176B5B] font-mono">#{submittedIssue.id}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-xs text-[#5C726E] font-semibold uppercase tracking-wider">Issue Title</span>
              <span className="text-sm font-bold text-[#1F2A28]">{submittedIssue.title}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-xs text-[#5C726E] font-semibold uppercase tracking-wider">Department</span>
              <span className="text-sm font-semibold text-[#1F2A28]">{submittedIssue.department}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-xs text-[#5C726E] font-semibold uppercase tracking-wider">Priority &amp; SLA</span>
              <span className="text-sm font-bold text-[#E07A4E]">{submittedIssue.priority} ({submittedIssue.slaHours}h SLA)</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-xs text-[#5C726E] font-semibold uppercase tracking-wider">Assigned Officer</span>
              <span className="text-sm font-bold text-[#176B5B]">{submittedIssue.assignedOfficer}</span>
            </div>
            <div className="pt-3">
              <span className="text-xs text-[#5C726E] font-semibold uppercase tracking-wider block mb-1">Location</span>
              <p className="text-xs text-[#1F2A28] font-medium line-clamp-2">{submittedIssue.ward} — {submittedIssue.address}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center font-outfit">
            <button
              onClick={() => navigate(`/citizen/track?id=${submittedIssue.id}`)}
              className="px-7 py-3.5 rounded-xl bg-linear-to-b from-[#176B5B] to-[#125649] text-white font-semibold text-sm shadow-xs cursor-pointer"
            >
              Track Status Live →
            </button>
            <button
              onClick={() => navigate('/citizen/dashboard')}
              className="px-6 py-3.5 rounded-xl bg-[#F7FAF9] border border-[#BFD9D2] text-[#1F2A28] hover:bg-[#DCEFEA]/40 font-semibold text-sm transition-all cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-2 sm:py-4 animate-fade-in">

      {/* Top Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => step > 0 ? setStep(step - 1) : navigate('/citizen/dashboard')}
          className="w-10 h-10 rounded-xl bg-white border border-[#BFD9D2] flex items-center justify-center text-[#5C726E] hover:text-[#176B5B] hover:bg-[#F7FAF9] transition-all cursor-pointer"
          title="Go back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="font-syne text-2xl sm:text-3xl font-bold text-[#1F2A28] tracking-tight">Raise a Civic Issue</h1>
          <p className="font-outfit text-[#5C726E] text-xs sm:text-sm mt-0.5">
            Step {step + 1} of 4: <span className="text-[#176B5B] font-semibold">{STEPS[step].label}</span>
          </p>
        </div>
      </div>

      {/* Stepper Bar */}
      <div className="bg-[#F7FAF9] border border-[#BFD9D2] rounded-2xl p-4 sm:p-5 mb-6 font-outfit">
        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((s, idx) => {
            const isDone = idx < step;
            const isCurrent = idx === step;
            return (
              <div
                key={s.num}
                onClick={() => isDone && setStep(idx)}
                className={`flex flex-col items-center text-center cursor-pointer transition-all ${isDone ? 'hover:opacity-80' : ''}`}
              >
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-xs sm:text-sm font-bold mb-2 transition-all duration-300
                  ${isDone ? 'bg-[#176B5B] text-white' :
                    isCurrent ? 'bg-[#176B5B] text-white ring-4 ring-[#DCEFEA]' :
                    'bg-white text-[#5C726E] border border-[#BFD9D2]'}`}
                >
                  {isDone ? <CheckCircle className="h-5 w-5" /> : s.num}
                </div>
                <p className={`text-xs font-semibold truncate max-w-full ${isCurrent || isDone ? 'text-[#176B5B]' : 'text-[#5C726E]'}`}>
                  {s.label}
                </p>
                <p className="text-[10px] text-[#5C726E] hidden sm:block truncate max-w-full">{s.subtitle}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Form Card */}
      <div className="bg-white border border-[#BFD9D2] rounded-2xl overflow-hidden shadow-2xs font-outfit">
        <div className="p-6 sm:p-8 space-y-6">

          {/* STEP 0: PHOTO */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-syne text-xl font-bold text-[#1F2A28] mb-1.5 flex items-center gap-2">
                  <Camera className="h-5 w-5 text-[#176B5B]" />
                  Capture or Upload Photo
                </h2>
                <p className="text-sm text-[#5C726E] leading-relaxed">
                  Clear pictures allow our AI model to automatically classify issue type, severity, and ward routing.
                </p>
              </div>

              {photoPreview ? (
                <div className="relative rounded-xl overflow-hidden border border-[#BFD9D2] bg-[#F7FAF9] group">
                  <img src={photoPreview} alt="Issue preview" className="w-full h-72 sm:h-80 object-cover" />
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-3 backdrop-blur-xs">
                    <button
                      onClick={() => { setPhoto(null); setPhotoPreview(null); }}
                      className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer"
                    >
                      <X className="h-4 w-4" /> Remove Photo
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F7FAF9] text-[#1F2A28] text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer"
                    >
                      <Upload className="h-4 w-4" /> Replace Photo
                    </button>
                  </div>
                  <div className="absolute top-3 right-3 bg-[#176B5B] text-white text-xs px-3 py-1.5 rounded-full font-semibold flex items-center gap-1.5 shadow-md">
                    <CheckCircle className="h-3.5 w-3.5" /> Photo Attached
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  className="border-2 border-dashed border-[#BFD9D2] hover:border-[#176B5B] rounded-2xl p-8 sm:p-12 text-center cursor-pointer bg-[#F7FAF9] hover:bg-[#DCEFEA]/30 transition-all duration-300 group"
                >
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#BFD9D2] flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-all">
                    <Camera className="h-8 w-8 text-[#176B5B]" />
                  </div>
                  <p className="text-base sm:text-lg font-semibold text-[#1F2A28] mb-1">Click to Upload or Drag &amp; Drop</p>
                  <p className="text-xs sm:text-sm text-[#5C726E] mb-5">Supports JPG, PNG, HEIC up to 15MB (optional)</p>

                  <div className="inline-flex items-center gap-4 bg-white px-4 py-2 rounded-xl border border-[#BFD9D2] text-xs font-medium text-[#1F2A28]">
                    <span className="flex items-center gap-1.5">
                      <ImageIcon className="h-3.5 w-3.5 text-[#176B5B]" /> Choose Gallery
                    </span>
                    <span className="text-[#BFD9D2]">•</span>
                    <span className="flex items-center gap-1.5">
                      <Camera className="h-3.5 w-3.5 text-[#176B5B]" /> Take with Camera
                    </span>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
              />

              {photo && (
                <div className="flex items-center justify-between bg-[#DCEFEA]/50 border border-[#BFD9D2] p-3.5 rounded-xl text-xs text-[#176B5B]">
                  <div className="flex items-center gap-2 truncate">
                    <CheckCircle className="h-4 w-4 flex-shrink-0" />
                    <span className="font-semibold truncate">{photo.name}</span>
                  </div>
                  <span className="flex-shrink-0 font-mono ml-2">
                    {(photo.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              )}
            </div>
          )}

          {/* STEP 1: CATEGORY & DESCRIPTION */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-syne text-xl font-bold text-[#1F2A28] mb-1.5">Issue Classification &amp; Details</h2>
                <p className="text-sm text-[#5C726E]">Select the category and enter the issue title and details in real time.</p>
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#1F2A28]">
                  Select Category <span className="text-[#E07A4E]">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {CATEGORIES.map((cat) => {
                    const isSelected = categoryId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryId(cat.id)}
                        className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all duration-150 cursor-pointer
                          ${isSelected
                            ? 'bg-[#176B5B] border-[#176B5B] text-white shadow-xs'
                            : 'bg-[#F7FAF9] border-[#BFD9D2] text-[#1F2A28] hover:border-[#176B5B]/60'
                          }`}
                      >
                        <span className="text-2xl mb-1.5">{cat.emoji}</span>
                        <p className={`font-semibold text-xs truncate w-full ${isSelected ? 'text-white' : 'text-[#1F2A28]'}`}>{cat.label}</p>
                        <p className={`text-[10px] line-clamp-1 mt-0.5 ${isSelected ? 'text-white/80' : 'text-[#5C726E]'}`}>{cat.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#1F2A28]">
                  Issue Title <span className="text-[#E07A4E]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input-light"
                  placeholder="e.g. Deep pothole outside City Bus Stand"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1F2A28]">
                    Detailed Description <span className="text-[#E07A4E]">*</span>
                  </label>
                  <span className="text-xs text-[#5C726E]">Minimum 10 characters</span>
                </div>

                <div className="relative">
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="form-input-light resize-none pr-14"
                    placeholder="Describe the problem, severity, and any hazards..."
                  />
                  <button
                    type="button"
                    onClick={handleVoiceInput}
                    title="Voice Input (Speech-to-Text)"
                    className={`absolute top-3 right-3 w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer
                      ${listening
                        ? 'bg-[#E07A4E] text-white shadow-md scale-105'
                        : 'bg-[#F7FAF9] hover:bg-[#176B5B] text-[#176B5B] hover:text-white border border-[#BFD9D2]'
                      }`}
                  >
                    <Mic className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className={description.trim().length >= 10 ? 'text-[#176B5B] font-semibold' : 'text-[#5C726E]'}>
                    {description.length} / 500 characters {description.trim().length >= 10 && '✓'}
                  </span>
                  {listening && (
                    <span className="text-[#E07A4E] font-bold flex items-center gap-1 animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-[#E07A4E]" />
                      Listening to speech...
                    </span>
                  )}
                </div>
              </div>

              {liveAnalysis && (
                <div className="bg-[#F7FAF9] border border-[#BFD9D2] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#176B5B]">
                    <Zap className="h-4 w-4" />
                    <span>Live AI Triage Preview:</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#BFD9D2] font-semibold text-[#1F2A28]">
                      {liveAnalysis.department}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#BFD9D2] font-semibold text-[#1F2A28]">
                      Priority: {liveAnalysis.priority} ({liveAnalysis.priorityScore}/100)
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#DCEFEA] border border-[#BFD9D2] font-semibold text-[#176B5B]">
                      SLA: {liveAnalysis.slaHours}h
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: LOCATION */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-syne text-xl font-bold text-[#1F2A28] mb-1.5 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#176B5B]" />
                  Issue Location
                </h2>
                <p className="text-sm text-[#5C726E]">Provide the ward and physical address so field officers can be dispatched accurately.</p>
              </div>

              <div className="bg-[#F7FAF9] rounded-xl p-4 sm:p-5 border border-[#BFD9D2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#BFD9D2] flex items-center justify-center flex-shrink-0">
                    <Navigation className="h-5 w-5 text-[#176B5B]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1F2A28]">GPS Auto-Location</p>
                    <p className="text-xs text-[#5C726E]">Detect device coordinates and reverse-geocode address</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={fetchLocation}
                  disabled={locationLoading}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#176B5B] hover:bg-[#125649] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {locationLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Detecting GPS...
                    </>
                  ) : (
                    <>
                      <Navigation className="h-4 w-4" />
                      Detect Current Location
                    </>
                  )}
                </button>
              </div>

              {coords && (
                <div className="flex items-center gap-2 bg-[#DCEFEA]/50 border border-[#BFD9D2] px-4 py-3 rounded-xl text-xs text-[#176B5B]">
                  <CheckCircle className="h-4 w-4 flex-shrink-0" />
                  <span className="font-mono font-semibold">Lat: {coords.lat.toFixed(5)}, Lng: {coords.lng.toFixed(5)}</span>
                  <span className="ml-auto font-bold">GPS Locked</span>
                </div>
              )}

              {locationError && (
                <div className="flex items-center gap-2 bg-[#E07A4E]/10 border border-[#E07A4E]/30 px-4 py-3 rounded-xl text-xs text-[#C9663D]">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <span>{locationError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5 sm:col-span-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1F2A28]">
                    Ward / Zone <span className="text-[#E07A4E]">*</span>
                  </label>
                  <input
                    type="text"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="form-input-light py-3 text-sm"
                    placeholder="e.g. Ward 12, West Zone"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1F2A28]">
                    Address / Landmark / Street <span className="text-[#E07A4E]">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3.5 h-5 w-5 text-[#5C726E] pointer-events-none" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="form-input-light pl-11 py-3 text-sm"
                      placeholder="Enter landmark, street name..."
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-[#BFD9D2] bg-[#F7FAF9] h-44 relative">
                {coords ? (
                  <iframe
                    title="Civic Location Map"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.008},${coords.lat - 0.008},${coords.lng + 0.008},${coords.lat + 0.008}&layer=mapnik&marker=${coords.lat},${coords.lng}`}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-4">
                    <MapPin className="h-8 w-8 text-[#5C726E] mb-2" />
                    <p className="text-xs font-semibold text-[#5C726E]">Map view will be generated once location is detected</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW & SUBMIT */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-syne text-xl font-bold text-[#1F2A28] mb-1.5 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-[#176B5B]" />
                  Review Issue Details
                </h2>
                <p className="text-sm text-[#5C726E]">Verify the information before dispatching to city authorities.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {photoPreview ? (
                  <div className="rounded-xl overflow-hidden border border-[#BFD9D2] bg-[#F7FAF9] md:col-span-1 h-48 md:h-auto">
                    <img src={photoPreview} alt="Issue" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#BFD9D2] bg-[#F7FAF9] md:col-span-1 flex flex-col items-center justify-center p-6 text-center text-[#5C726E]">
                    <Camera className="h-8 w-8 mb-2" />
                    <span className="text-xs font-medium">No photo attached</span>
                  </div>
                )}

                <div className="md:col-span-2 bg-[#F7FAF9] rounded-xl p-5 border border-[#BFD9D2] space-y-3.5">
                  <div>
                    <span className="text-[11px] font-semibold text-[#5C726E] uppercase tracking-wider">Title &amp; Category</span>
                    <p className="text-sm font-bold text-[#1F2A28] mt-0.5">{title} — {selectedCategory?.label}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#5C726E] uppercase tracking-wider">Description</span>
                    <p className="text-xs text-[#1F2A28] mt-0.5 leading-relaxed">{description}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#5C726E] uppercase tracking-wider">Location</span>
                    <p className="text-xs text-[#1F2A28] mt-0.5 leading-relaxed">{ward} — {location}</p>
                  </div>
                  {liveAnalysis && (
                    <div className="pt-2 border-t border-[#BFD9D2]/50 flex flex-wrap gap-2 text-[11px] font-semibold">
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#BFD9D2] text-[#1F2A28]">
                        Dept: {liveAnalysis.department}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#BFD9D2] text-[#1F2A28]">
                        Officer: {liveAnalysis.assignedOfficer}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#E07A4E]/15 border border-[#E07A4E]/30 text-[#C9663D]">
                        {liveAnalysis.priority} ({liveAnalysis.slaHours}h SLA)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Navigation */}
        <div className="border-t border-[#BFD9D2]/60 bg-[#F7FAF9] px-6 sm:px-8 py-5 flex items-center justify-between gap-4">
          <button
            onClick={() => step > 0 ? setStep(step - 1) : navigate('/citizen/dashboard')}
            className="px-5 py-2.5 rounded-xl bg-white border border-[#BFD9D2] hover:bg-[#DCEFEA]/40 text-[#1F2A28] text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            {step === 0 ? 'Cancel' : 'Back'}
          </button>

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed[step]}
              className="px-6 py-2.5 rounded-xl bg-linear-to-b from-[#176B5B] to-[#125649] text-white text-xs sm:text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2 cursor-pointer"
            >
              Continue to {STEPS[step + 1].label}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-8 py-3 rounded-xl bg-linear-to-b from-[#176B5B] to-[#125649] text-white text-xs sm:text-sm font-semibold disabled:opacity-60 transition-all flex items-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Publishing Live...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Confirm &amp; Submit Issue
                </>
              )}
            </button>
          )}
        </div>

      </div>

    </div>
  );
};

export default ReportIssue;
