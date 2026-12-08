import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Bell, ChevronDown, LayoutDashboard, PlusCircle, Search, MapPin } from 'lucide-react';

const roleConfig = {
  citizen: { label: 'Citizen Portal', short: 'Citizen', badge: 'bg-[#DCEFEA] text-[#176B5B] border-[#BFD9D2]' },
  officer: { label: 'Officer Portal', short: 'Officer', badge: 'bg-[#DCEFEA] text-[#176B5B] border-[#BFD9D2]' },
  admin: { label: 'Command Portal', short: 'Admin', badge: 'bg-[#F7FAF9] text-[#1F2A28] border-[#BFD9D2]' },
};

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const role = user?.role;
  const config = role ? roleConfig[role] : null;
  const visibleNotifications = notifications.filter(n => n.persistent).slice(0, 8);
  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-xs border-b border-[#BFD9D2]/60 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">

        {/* Brand & Portal Identity */}
        <button
          onClick={() => navigate(user ? `/${user.role}/dashboard` : '/')}
          className="flex items-center gap-2.5 text-left focus:outline-hidden group cursor-pointer"
        >
          <span className="font-syne text-2xl font-bold tracking-tight text-[#176B5B] group-hover:opacity-90">
            CivicTrack
          </span>
          {config ? (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border font-outfit ${config.badge}`}>
              <span className="w-2 h-2 rounded-full bg-[#176B5B]" />
              {config.label}
            </span>
          ) : (
            <span className="hidden sm:inline-block text-xs md:text-sm font-medium text-[#1F2A28]/60 font-outfit border-l border-[#BFD9D2] pl-3 py-0.5">
              Societal Engagement &amp; Civic Action
            </span>
          )}
        </button>

        {/* Center Nav Links */}
        {user?.role === 'citizen' && (
          <nav className="hidden md:flex items-center gap-2 font-outfit">
            <button
              onClick={() => navigate('/citizen/dashboard')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                isActive('/citizen/dashboard')
                  ? 'bg-[#F7FAF9] text-[#176B5B] font-semibold border border-[#BFD9D2]/70 shadow-2xs'
                  : 'text-[#1F2A28]/80 hover:text-[#176B5B] hover:bg-[#F7FAF9]/60'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Home
            </button>
            <button
              onClick={() => navigate('/citizen/report')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                isActive('/citizen/report')
                  ? 'bg-[#F7FAF9] text-[#176B5B] font-semibold border border-[#BFD9D2]/70 shadow-2xs'
                  : 'text-[#1F2A28]/80 hover:text-[#176B5B] hover:bg-[#F7FAF9]/60'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              Raise Issue
            </button>
            <button
              onClick={() => navigate('/citizen/track')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                isActive('/citizen/track')
                  ? 'bg-[#F7FAF9] text-[#176B5B] font-semibold border border-[#BFD9D2]/70 shadow-2xs'
                  : 'text-[#1F2A28]/80 hover:text-[#176B5B] hover:bg-[#F7FAF9]/60'
              }`}
            >
              <Search className="h-4 w-4" />
              Check Status
            </button>
          </nav>
        )}

        {user?.role === 'admin' && (
          <nav className="hidden md:flex items-center gap-2 font-outfit">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                isActive('/admin/dashboard')
                  ? 'bg-[#F7FAF9] text-[#176B5B] font-semibold border border-[#BFD9D2]/70 shadow-2xs'
                  : 'text-[#1F2A28]/80 hover:text-[#176B5B] hover:bg-[#F7FAF9]/60'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Command Center
            </button>
            <button
              onClick={() => navigate('/admin/map')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                isActive('/admin/map')
                  ? 'bg-[#F7FAF9] text-[#176B5B] font-semibold border border-[#BFD9D2]/70 shadow-2xs'
                  : 'text-[#1F2A28]/80 hover:text-[#176B5B] hover:bg-[#F7FAF9]/60'
              }`}
            >
              <MapPin className="h-4 w-4" />
              Live Civic Map
            </button>
          </nav>
        )}

        {/* Right Action Menu */}
        <div className="flex items-center gap-2.5 sm:gap-3 font-outfit">
          {user ? (
            <>
              {/* Notification Bell */}
              <div ref={bellRef} className="relative">
                <button
                  onClick={() => { setBellOpen(!bellOpen); setProfileOpen(false); }}
                  className="p-2.5 rounded-xl border border-[#BFD9D2] bg-white hover:bg-[#F7FAF9] text-[#1F2A28] relative transition-colors focus:outline-hidden cursor-pointer shadow-2xs"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4 text-[#176B5B]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#E07A4E] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-[#BFD9D2] rounded-xl shadow-lg overflow-hidden z-40 animate-fade-in">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#BFD9D2]/50 bg-[#F7FAF9]">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[#176B5B]">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="text-[11px] bg-[#DCEFEA] text-[#176B5B] px-2 py-0.5 rounded-full font-semibold">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      <button
                        onClick={markAllRead}
                        className="text-xs text-[#5C726E] hover:text-[#176B5B] font-medium cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-[#BFD9D2]/40">
                      {visibleNotifications.length === 0 ? (
                        <div className="py-10 text-center text-[#5C726E] text-xs">No notifications yet</div>
                      ) : (
                        visibleNotifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-3.5 hover:bg-[#F7FAF9] transition-colors ${!notif.read ? 'bg-[#DCEFEA]/25' : 'bg-white'}`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="text-sm shrink-0 mt-0.5">
                                {notif.type === 'success' ? '✅' : notif.type === 'warning' ? '⚠️' : notif.type === 'error' ? '❌' : 'ℹ️'}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                  <p className="text-xs font-semibold text-[#1F2A28] truncate">{notif.title}</p>
                                  {!notif.read && <div className="w-2 h-2 rounded-full bg-[#176B5B] shrink-0" />}
                                </div>
                                <p className="text-[11px] text-[#5C726E] leading-relaxed">{notif.message}</p>
                                <p className="text-[10px] text-[#5C726E]/80 mt-1">{timeAgo(notif.timestamp)}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Pill & Dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  onClick={() => { setProfileOpen(!profileOpen); setBellOpen(false); }}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-[#BFD9D2] bg-white hover:bg-[#F7FAF9] transition-colors focus:outline-hidden cursor-pointer shadow-2xs"
                >
                  <div className="w-7 h-7 rounded-full bg-[#176B5B] text-white flex items-center justify-center text-xs font-bold font-syne shadow-2xs">
                    {initials}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-semibold text-[#1F2A28] leading-tight">{user.name}</p>
                    <p className="text-[10px] text-[#5C726E] leading-tight capitalize">{user.role}</p>
                  </div>
                  <ChevronDown className={`h-3.5 w-3.5 text-[#5C726E] transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-[#BFD9D2] rounded-xl shadow-lg p-2.5 z-40 animate-fade-in">
                    <div className="p-2.5 border-b border-[#BFD9D2]/50 mb-1">
                      <p className="text-sm font-bold text-[#1F2A28] font-syne truncate">{user.name}</p>
                      <p className="text-xs text-[#5C726E] truncate mt-0.5">{user.email}</p>
                      {user.ward && (
                        <p className="text-[11px] text-[#176B5B] font-medium mt-1">{user.ward}</p>
                      )}
                    </div>

                    <button
                      onClick={() => { setProfileOpen(false); navigate(`/${user.role}/dashboard`); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#1F2A28] hover:bg-[#F7FAF9] rounded-lg transition-colors text-left cursor-pointer"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-[#176B5B]" />
                      Dashboard
                    </button>

                    {user.role === 'citizen' && (
                      <>
                        <button
                          onClick={() => { setProfileOpen(false); navigate('/citizen/report'); }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#1F2A28] hover:bg-[#F7FAF9] rounded-lg transition-colors text-left cursor-pointer"
                        >
                          <PlusCircle className="h-3.5 w-3.5 text-[#176B5B]" />
                          Raise Issue
                        </button>
                        <button
                          onClick={() => { setProfileOpen(false); navigate('/citizen/track'); }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#1F2A28] hover:bg-[#F7FAF9] rounded-lg transition-colors text-left cursor-pointer"
                        >
                          <Search className="h-3.5 w-3.5 text-[#176B5B]" />
                          Check Status
                        </button>
                      </>
                    )}

                    {user.role === 'admin' && (
                      <button
                        onClick={() => { setProfileOpen(false); navigate('/admin/map'); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#1F2A28] hover:bg-[#F7FAF9] rounded-lg transition-colors text-left cursor-pointer"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#176B5B]" />
                        Live Civic Map
                      </button>
                    )}

                    <div className="border-t border-[#BFD9D2]/50 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#E07A4E] hover:bg-[#F7FAF9] rounded-lg transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 sm:gap-5">
              <button
                onClick={() => navigate('/roles?mode=login')}
                className="text-sm font-medium text-[#1F2A28] hover:text-[#176B5B] transition-colors py-2 px-3 rounded-md cursor-pointer"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/roles?mode=signup')}
                className="inline-flex items-center justify-center text-sm font-medium text-white bg-linear-to-b from-[#176B5B] to-[#135A4D] hover:from-[#156152] hover:to-[#0F4A3F] px-4 sm:px-5 py-2.5 rounded-lg shadow-xs transition-all duration-200 cursor-pointer active:scale-[0.99]"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar for Citizen & Admin */}
      {user?.role === 'citizen' && (
        <div className="md:hidden flex items-center justify-around border-t border-[#BFD9D2]/40 bg-[#F7FAF9] py-2 px-2 font-outfit text-xs gap-1">
          <button
            onClick={() => navigate('/citizen/dashboard')}
            className={`flex-1 text-center py-2 px-1 rounded-lg font-medium cursor-pointer transition-colors truncate ${
              isActive('/citizen/dashboard') ? 'bg-[#176B5B] text-white font-semibold shadow-2xs' : 'text-[#1F2A28]'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => navigate('/citizen/report')}
            className={`flex-1 text-center py-2 px-1 rounded-lg font-medium cursor-pointer transition-colors truncate ${
              isActive('/citizen/report') ? 'bg-[#176B5B] text-white font-semibold shadow-2xs' : 'text-[#1F2A28]'
            }`}
          >
            Raise Issue
          </button>
          <button
            onClick={() => navigate('/citizen/track')}
            className={`flex-1 text-center py-2 px-1 rounded-lg font-medium cursor-pointer transition-colors truncate ${
              isActive('/citizen/track') ? 'bg-[#176B5B] text-white font-semibold shadow-2xs' : 'text-[#1F2A28]'
            }`}
          >
            Check Status
          </button>
        </div>
      )}

      {user?.role === 'admin' && (
        <div className="md:hidden flex items-center justify-around border-t border-[#BFD9D2]/40 bg-[#F7FAF9] py-2 px-2 font-outfit text-xs gap-1">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className={`flex-1 text-center py-2 px-1 rounded-lg font-medium cursor-pointer transition-colors truncate ${
              isActive('/admin/dashboard') ? 'bg-[#176B5B] text-white font-semibold shadow-2xs' : 'text-[#1F2A28]'
            }`}
          >
            Command Center
          </button>
          <button
            onClick={() => navigate('/admin/map')}
            className={`flex-1 text-center py-2 px-1 rounded-lg font-medium cursor-pointer transition-colors truncate ${
              isActive('/admin/map') ? 'bg-[#176B5B] text-white font-semibold shadow-2xs' : 'text-[#1F2A28]'
            }`}
          >
            Live Civic Map
          </button>
        </div>
      )}
    </header>
  );
};
