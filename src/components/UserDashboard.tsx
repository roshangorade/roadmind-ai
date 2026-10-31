import React, { useState, useEffect } from 'react';
import { UserProfile, TravelItinerary } from '../types';
import {
  User,
  Calendar,
  MapPin,
  Award,
  Heart,
  Compass,
  ShieldCheck,
  Edit3,
  Camera,
  Mail,
  Phone,
  Globe,
  Clock,
  CheckCircle2,
  DollarSign,
  X,
  Save,
  LogOut,
  Sparkles,
  KeyRound,
  FileText,
  Building2,
  QrCode,
  Printer,
  Ticket,
  MessageSquare,
  AlertCircle,
  Trash2
} from 'lucide-react';

interface UserDashboardProps {
  isDarkMode: boolean;
  savedItineraries: TravelItinerary[];
  onOpenItinerary: (itinerary: TravelItinerary) => void;
  currentUser: UserProfile | null;
  onUpdateProfile: (updated: UserProfile) => void;
  onLogout: () => void;
  onOpenAuthModal: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  isDarkMode,
  savedItineraries,
  onOpenItinerary,
  currentUser,
  onUpdateProfile,
  onLogout,
  onOpenAuthModal,
  onNavigateTab
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Editable Form State initialized from currentUser
  const [formData, setFormData] = useState<UserProfile>(
    currentUser || {
      id: 'USR001',
      firstName: 'Roshan',
      lastName: 'Gorade',
      name: 'Roshan Gorade',
      username: 'roshan_g',
      email: 'roshan@example.com',
      phone: '+91 9876543210',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      gender: 'Male',
      dateOfBirth: '2005-08-15',
      country: 'India',
      state: 'Maharashtra',
      city: 'Chhatrapati Sambhajinagar',
      preferredLanguage: 'English',
      currency: 'INR',
      timeZone: 'Asia/Kolkata',
      bio: 'Passionate traveler exploring India and the world.',
      memberSince: '2026-01-10',
      verified: true,
      role: 'USER',
      visitedDestinationsCount: 14,
      totalKmTraveled: 18450,
      badges: ['Himalayan Explorer', 'Beach Nomad', 'Foodie Pioneer', 'Cultural Historian']
    }
  );

  // Bookings & Tickets State
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [myTickets, setMyTickets] = useState<any[]>([]);
  const [selectedVoucher, setSelectedVoucher] = useState<any | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const avatarPresets = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80'
  ];

  // Sync if currentUser prop updates
  React.useEffect(() => {
    if (currentUser) {
      setFormData(currentUser);
    }
  }, [currentUser]);

  // Fetch real database bookings and support tickets
  useEffect(() => {
    const fetchUserData = async () => {
      setIsLoadingData(true);
      const token = localStorage.getItem('tripnova_token');
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      try {
        const [bookRes, tickRes] = await Promise.all([
          fetch('/api/bookings/my-bookings', { headers }),
          fetch('/api/support/my-tickets', { headers })
        ]);

        if (bookRes.ok) {
          const bData = await bookRes.json().catch(() => null);
          if (bData && bData.success) setMyBookings(Array.isArray(bData.bookings) ? bData.bookings : []);
        }

        if (tickRes.ok) {
          const tData = await tickRes.json().catch(() => null);
          if (tData && tData.success) setMyTickets(Array.isArray(tData.tickets) ? tData.tickets : []);
        }
      } catch (err) {
        console.error('Error loading user records:', err);
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchUserData();
  }, [currentUser]);

  const handleCancelBooking = async (bookingId: number) => {
    if (!window.confirm('Are you sure you want to cancel this booking? If already paid, a full refund will be initiated.')) return;
    const token = localStorage.getItem('tripnova_token');
    try {
      // Check if booking has payment to refund
      const booking = myBookings.find(b => b.id === bookingId);
      if (booking && (booking.paymentStatus === 'PAID' || booking.status === 'PAYMENT_CONFIRMED' || booking.status === 'CONFIRMED')) {
        await fetch(`/api/payments/refund`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            paymentId: booking.paymentId || booking.id,
            reason: 'User requested cancellation from dashboard'
          })
        });
      }

      const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      if (res.ok) {
        setMyBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'CANCELLED', paymentStatus: 'REFUNDED' } : b));
      }
    } catch (err) {
      console.error('Cancel booking error:', err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const computedName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim() || formData.username;
    const updated: UserProfile = {
      ...formData,
      name: computedName,
      avatar: formData.profileImage
    };

    // Save to PostgreSQL backend
    const token = localStorage.getItem('tripnova_token');
    if (token) {
      try {
        await fetch('/api/auth/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updated)
        });
      } catch (err) {
        console.error('Profile sync error:', err);
      }
    }

    onUpdateProfile(updated);
    localStorage.setItem('tripnova_user', JSON.stringify(updated));
    setSaveSuccess(true);
    setIsEditing(false);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFormData(prev => ({
            ...prev,
            profileImage: reader.result as string,
            avatar: reader.result as string
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!currentUser) {
    return (
      <section className={`py-16 transition-colors ${isDarkMode ? 'bg-[#0B1120] text-white' : 'bg-slate-50 text-slate-900'}`}>
        <div className="max-w-md mx-auto px-4 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto border border-sky-500/20">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Sign In Required</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Log in to view and edit your profile details, manage itineraries, and track travel badges.
            </p>
          </div>
          <button
            onClick={onOpenAuthModal}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            Sign In / Register
          </button>
        </div>
      </section>
    );
  }

  const profile = formData;

  return (
    <section className={`py-12 transition-colors ${isDarkMode ? 'bg-[#0B1120] text-white' : 'bg-slate-50/50 text-slate-900'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* Save Success Banner */}
        {saveSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-semibold">Profile details successfully updated!</span>
            </div>
            <button onClick={() => setSaveSuccess(false)} className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main User Banner Header */}
        <div className={`p-6 sm:p-8 rounded-2xl border flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 ${
          isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 w-full lg:w-auto">
            <div className="relative group">
              <img
                src={profile.profileImage || profile.avatar}
                alt={profile.firstName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-2 ring-slate-200 dark:ring-slate-700 shadow-xs"
              />
              {profile.verified && (
                <span className="absolute -bottom-1 -right-1 p-1 bg-emerald-500 text-white rounded-full ring-2 ring-white dark:ring-slate-900" title="Verified Account">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {profile.firstName} {profile.lastName}
                </h2>
                <span className="text-xs text-slate-600 dark:text-slate-400 font-mono font-medium">@{profile.username}</span>
                <span className="px-2.5 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-semibold border border-sky-500/20">
                  {profile.role}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl">
                {profile.bio || 'Passionate traveler exploring India and the world.'}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  {profile.city}, {profile.state}, {profile.country}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-sky-500" />
                  Member since {profile.memberSince}
                </span>
                <span className="flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                  ID: <code className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{profile.id}</code>
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-200 dark:border-slate-800">
            <button
              id="edit-profile-trigger-btn"
              onClick={() => setIsEditing(!isEditing)}
              className="flex-1 lg:flex-none px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold text-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Close Editor' : 'Edit Profile'}</span>
            </button>

            <button
              id="dashboard-logout-btn"
              onClick={onLogout}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-500" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* PROFILE EDITOR FORM (COLLAPSIBLE / MODAL VIEW) */}
        {isEditing && (
          <div className={`p-6 sm:p-8 rounded-2xl border shadow-lg transition-all animate-fade-in ${
            isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 mb-6">
              <div>
                <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  Profile Information Editor
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                  Update your personal credentials, avatar, location, preferences, and bio.
                </p>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Profile Image & Avatar Picker */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-3">
                  Profile Photo & Avatar
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="relative shrink-0">
                    <img
                      src={formData.profileImage || formData.avatar}
                      alt="Preview"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover ring-2 ring-slate-300 dark:ring-slate-700"
                    />
                  </div>

                  <div className="space-y-3 flex-1 w-full">
                    <div>
                      <label className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1">
                        Option A: Image URL
                      </label>
                      <input
                        type="url"
                        placeholder="https://domain.com/images/profile.jpg"
                        value={formData.profileImage}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          profileImage: e.target.value,
                          avatar: e.target.value
                        }))}
                        className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-sky-500 placeholder:text-slate-500 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer flex items-center gap-1.5 transition-colors">
                        <Camera className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                        <span>Upload Photo File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          className="hidden"
                        />
                      </label>
                      <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">or pick preset avatar:</span>
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {avatarPresets.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            profileImage: preset,
                            avatar: preset
                          }))}
                          className={`w-9 h-9 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                            formData.profileImage === preset ? 'border-sky-500 scale-105 shadow-xs' : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={preset} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Grid: Core Identity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-Binary">Non-Binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Preferred Language
                  </label>
                  <input
                    type="text"
                    value={formData.preferredLanguage}
                    onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Currency & TimeZone
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                      className="px-2 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium focus:outline-none"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                    <input
                      type="text"
                      value={formData.timeZone}
                      onChange={(e) => setFormData({ ...formData, timeZone: e.target.value })}
                      className="px-2 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Traveler Bio / Headline
                </label>
                <textarea
                  rows={2}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell us about your favorite travel vibes, bucket list goals, or motto..."
                  className="w-full p-3 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:outline-none"
                />
              </div>

              {/* Submit / Cancel Footer Buttons */}
              <div className="flex gap-3 justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Save className="w-4 h-4 text-sky-300" />
                  <span>Save Profile Updates</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Detailed Schema Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Personal & Contact */}
          <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'}`}>
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
              <User className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Contact & Identity</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">User ID</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{profile.id}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Full Name</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.firstName} {profile.lastName}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Username</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">@{profile.username}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Email</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.email}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Phone</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.phone || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Gender / DOB</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.gender} • {profile.dateOfBirth}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Location & Regional Preferences */}
          <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'}`}>
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
              <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Location & Preferences</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">City / State</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.city}, {profile.state}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Country</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.country}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Language</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.preferredLanguage}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Currency</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.currency}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Time Zone</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{profile.timeZone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Account Status</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                  {profile.verified ? 'Verified Client' : 'Standard'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Nomad Telemetry Stats */}
          <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'}`}>
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
              <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Travel Telemetry</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-center border border-slate-200/60 dark:border-slate-800">
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {profile.visitedDestinationsCount || 14}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">States Visited</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-center border border-slate-200/60 dark:border-slate-800">
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {(((profile.totalKmTraveled || 18450)) / 1000).toFixed(1)}k
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">KM Traveled</div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Saved Itineraries</span>
                <span className="font-bold text-slate-900 dark:text-white">{savedItineraries.length} Trips</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Member Role</span>
                <span className="font-semibold text-sky-600 dark:text-sky-400">{profile.role}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Monitoring-II Feature Hub in User Dashboard */}
        <div className={`p-6 rounded-2xl border ${
          isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-gradient-to-r from-indigo-50/70 via-white to-purple-50/70 border-indigo-200 shadow-xs'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                Monitoring-II Smart Safety & Social Hub
              </span>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Personalized Travel Intelligence & Controls
              </h3>
            </div>
            {onNavigateTab && (
              <button
                onClick={() => onNavigateTab('monitoring-ii')}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
              >
                <span>View Full Presentation Matrix</span>
                <span>→</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <button
              onClick={() => onNavigateTab && onNavigateTab('community-alerts')}
              className={`p-3.5 rounded-xl border text-left transition-all hover:scale-[1.02] ${
                isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-rose-500' : 'bg-white border-slate-200 hover:border-rose-400 shadow-xs'
              }`}
            >
              <div className="text-lg mb-1">🚨</div>
              <strong className="block text-slate-900 dark:text-white font-bold">Community Alerts</strong>
              <span className="text-[11px] text-slate-500">Report & verify road hazards</span>
            </button>

            <button
              onClick={() => onNavigateTab && onNavigateTab('travel-history')}
              className={`p-3.5 rounded-xl border text-left transition-all hover:scale-[1.02] ${
                isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-400 shadow-xs'
              }`}
            >
              <div className="text-lg mb-1">📍</div>
              <strong className="block text-slate-900 dark:text-white font-bold">Travel History</strong>
              <span className="text-[11px] text-slate-500">Past routes & AI insights</span>
            </button>

            <button
              onClick={() => onNavigateTab && onNavigateTab('guardian-mode')}
              className={`p-3.5 rounded-xl border text-left transition-all hover:scale-[1.02] ${
                isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-emerald-500' : 'bg-white border-slate-200 hover:border-emerald-400 shadow-xs'
              }`}
            >
              <div className="text-lg mb-1">👨‍👩‍👧</div>
              <strong className="block text-slate-900 dark:text-white font-bold">Guardian Mode</strong>
              <span className="text-[11px] text-slate-500">Consent-based family safety</span>
            </button>

            <button
              onClick={() => onNavigateTab && onNavigateTab('friend-discovery')}
              className={`p-3.5 rounded-xl border text-left transition-all hover:scale-[1.02] ${
                isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-cyan-500' : 'bg-white border-slate-200 hover:border-cyan-400 shadow-xs'
              }`}
            >
              <div className="text-lg mb-1">👥</div>
              <strong className="block text-slate-900 dark:text-white font-bold">Travel Buddies</strong>
              <span className="text-[11px] text-slate-500">Opt-in destination discovery</span>
            </button>
          </div>
        </div>

        {/* Saved & Generated Itineraries Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Saved Itineraries</h3>
            <span className="text-xs text-slate-700 dark:text-slate-400 font-semibold">{savedItineraries.length} Saved</span>
          </div>

          {savedItineraries.length === 0 ? (
            <div className={`p-8 rounded-2xl border text-center text-xs text-slate-600 dark:text-slate-400 font-medium ${
              isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-300'
            }`}>
              No trip itineraries generated yet. Head to the <strong className="text-sky-600 dark:text-sky-400 font-bold">Plan with AI</strong> tab to create your first customized journey!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(savedItineraries || []).map((trip, tripIdx) => (
                <div
                  key={`${trip.id || 'trip'}_${tripIdx}`}
                  className={`p-5 rounded-2xl border transition-all hover:shadow-sm flex flex-col justify-between ${
                    isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-semibold">
                        {trip.durationDays} Days Trip
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        ₹{trip.totalEstimatedCostINR?.toLocaleString('en-IN') || '12,500'}
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-slate-900 dark:text-white">{trip.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-1">From {trip.origin} to {trip.destination}</p>
                  </div>

                  <div className="flex gap-2 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onOpenItinerary(trip)}
                      className="flex-1 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs text-center cursor-pointer shadow-xs transition-colors"
                    >
                      View & Manage Trip
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Bookings & Reservations Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Ticket className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <span>My Reservations & E-Tickets</span>
            </h3>
            <span className="text-xs text-slate-700 dark:text-slate-400 font-semibold">{myBookings.length} Bookings</span>
          </div>

          {myBookings.length === 0 ? (
            <div className={`p-8 rounded-2xl border text-center text-xs text-slate-600 dark:text-slate-400 font-medium ${
              isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-300'
            }`}>
              No bookings made yet. Explore the <strong className="text-sky-600 dark:text-sky-400 font-bold">Hotels & Stays</strong> section to reserve your next retreat!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(myBookings || []).map((bk, bkIdx) => (
                <div
                  key={`${bk.id || 'bk'}_${bkIdx}`}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                    isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                        bk.status === 'CONFIRMED' || bk.status === 'PAYMENT_CONFIRMED'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : bk.status === 'PENDING' || bk.status === 'PENDING_PAYMENT'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}>
                        {bk.status === 'PAYMENT_CONFIRMED' ? 'PAID & CONFIRMED' : bk.status === 'PENDING_PAYMENT' ? 'PENDING PAYMENT' : bk.status === 'PENDING' ? 'PENDING CONFIRMATION' : bk.status === 'CANCELLED' ? (bk.paymentStatus === 'REFUNDED' ? 'CANCELLED (REFUNDED)' : 'CANCELLED') : bk.status}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                        {bk.bookingCode}
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-slate-900 dark:text-white">{bk.itemName}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-sky-500" />
                      {bk.destination}
                    </p>

                    <div className="my-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Check-In:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{bk.checkIn}</span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Check-Out:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{bk.checkOut}</span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>{bk.status === 'CONFIRMED' ? 'Total Paid:' : 'Estimated Total:'}</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹{bk.totalAmountINR?.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSelectedVoucher(bk)}
                      className="flex-1 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>View Voucher</span>
                    </button>
                    {(bk.status === 'CONFIRMED' || bk.status === 'PENDING') && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(bk.id)}
                        className="px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold cursor-pointer"
                        title="Cancel reservation"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Support Tickets & Inquiries */}
        {myTickets.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <span>Support Inquiries & Feedback</span>
              </h3>
              <span className="text-xs text-slate-700 dark:text-slate-400 font-semibold">{myTickets.length} Tickets</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(myTickets || []).map((t, tIdx) => (
                <div
                  key={`${t.id || 'ticket'}_${tIdx}`}
                  className={`p-4 rounded-2xl border text-xs space-y-2 ${
                    isDarkMode ? 'bg-[#131E32] border-slate-800' : 'bg-white border-slate-200/90 shadow-xs'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{t.ticketCode}</span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold">
                      {t.status || 'OPEN'}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">{t.subject || t.category}</div>
                  <p className="text-slate-600 dark:text-slate-400 line-clamp-2">{t.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Unlocked Badges */}
        <div>
          <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white mb-4">Travel Badges</h3>
          <div className="flex flex-wrap gap-3">
            {(profile.badges || ['Himalayan Explorer', 'Beach Nomad', 'Foodie Pioneer', 'Cultural Historian']).map((badge, i) => (
              <div
                key={i}
                className={`px-3.5 py-2 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                  isDarkMode ? 'bg-[#131E32] border-slate-800 text-amber-400' : 'bg-white border-slate-200/90 text-slate-800 shadow-xs'
                }`}
              >
                <Award className="w-4 h-4 text-amber-500" />
                <span>{badge}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* E-Ticket Voucher Modal */}
      {selectedVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className={`w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden p-6 ${
            isDarkMode ? 'bg-[#111A2E] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">E-Ticket & Stay Pass</h3>
                  <p className="text-[11px] text-slate-500 font-mono">Reference #{selectedVoucher.bookingCode}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedVoucher(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className={`p-6 my-5 rounded-2xl border-2 border-dashed ${
              isDarkMode ? 'bg-[#0E1627] border-slate-700' : 'bg-slate-50 border-slate-300'
            }`}>
              <div className="flex justify-between items-start pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">{selectedVoucher.itemName}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-500" />
                    {selectedVoucher.destination}
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                  <QrCode className="w-10 h-10 text-slate-900 dark:text-white mx-auto" />
                  <span className="text-[9px] font-mono font-bold block mt-0.5">{selectedVoucher.bookingCode}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Guest Name</span>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">{selectedVoucher.userName}</div>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Check-In</span>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">{selectedVoucher.checkIn}</div>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Check-Out</span>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">{selectedVoucher.checkOut}</div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Status: </span>
                  <span className={`font-bold ${
                    selectedVoucher.status === 'CONFIRMED'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : selectedVoucher.status === 'PENDING'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {selectedVoucher.status === 'PENDING' ? 'PENDING CONFIRMATION' : selectedVoucher.status}
                  </span>
                </div>
                <div className="font-bold text-sky-600 dark:text-sky-400">
                  {selectedVoucher.status === 'CONFIRMED' ? 'Paid' : 'Estimated Total:'} ₹{selectedVoucher.totalAmountINR?.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                <span>Print Pass</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedVoucher(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs font-semibold shadow-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
