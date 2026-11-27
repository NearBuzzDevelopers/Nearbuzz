import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../../api/axios';
import {
  LocationPickerMap,
  NoticeComposer,
  StudentPreviewModal,
  VoiceMicButton,
} from '../index';

const TABS = [
  { id: 'menu', icon: '🍲', label: "Today's Menu & Photos" },
  { id: 'plans', icon: '🍽️', label: 'Meal Plans & Rates' },
  { id: 'facilities', icon: '🥗', label: 'Food Type & Facilities' },
  { id: 'timings', icon: '⏰', label: 'Timings & Notices' },
  { id: 'info', icon: '📍', label: 'Shop Info, Photos & GPS' },
];

const BOOKING_STATUS_OPTIONS = [
  { value: 'Taking Orders Now', label: '✅ Taking Orders Now', tone: 'emerald' },
  { value: 'Lunch Sold Out', label: '🟠 Lunch Sold Out', tone: 'amber' },
  { value: 'Dinner Sold Out', label: '🔴 Dinner Sold Out', tone: 'rose' },
];

const SPECIAL_DISH_CHIPS = [
  'Shahi Paneer',
  'Gulab Jamun',
  'Chole Bhature',
  'Dal Baati',
  'Kheer / Halwa',
  'Veg Biryani',
];

const BILLING_CYCLES = [
  { label: 'Per Month', unit: 'PER_MONTH' },
  { label: 'Per Week', unit: 'PER_WEEK' },
  { label: 'Per Plate', unit: 'PER_PLATE' },
];

const FOOD_TYPE_OPTIONS = ['Pure Veg', 'Veg & Egg', 'Veg & Non-Veg', 'Jain Available'];
const SERVICE_MODE_OPTIONS = ['Dine-in Mess', 'Tiffin Delivery', 'Both'];
const WEEKLY_OFF_OPTIONS = ['Open All Days', 'Sunday Dinner Off', 'Full Sunday Off'];

const FACILITY_OPTIONS = [
  'Home-Style Food',
  'Free Tiffin Delivery',
  'RO Drinking Water',
  'AC Dining Hall',
  'Monthly Pause Option',
  'Sunday Special Feast',
  'Evening Tea / Snacks',
  'Hygienic Kitchen',
];

const MESS_NOTICE_TEMPLATES = [
  'Sunday Special: Paneer Butter Masala + Gulab Jamun in Lunch!',
  'Mess will remain closed for Sunday Dinner.',
  'New month tiffin registrations open — call to book.',
];

const WEEK_DAYS = [
  { day: 'Monday', dayOfWeek: 1 },
  { day: 'Tuesday', dayOfWeek: 2 },
  { day: 'Wednesday', dayOfWeek: 3 },
  { day: 'Thursday', dayOfWeek: 4 },
  { day: 'Friday', dayOfWeek: 5 },
  { day: 'Saturday', dayOfWeek: 6 },
  { day: 'Sunday', dayOfWeek: 0 },
];

const DEFAULT_SCHEDULE = WEEK_DAYS.map(({ day }) => ({
  day,
  lunchOpen: true,
  lunchFrom: '12:00',
  lunchTo: '14:30',
  dinnerOpen: day !== 'Sunday',
  dinnerFrom: '19:30',
  dinnerTo: '22:00',
}));

const DEFAULT_MEAL = {
  items: '',
  specialDish: '',
  photoUrl: '',
  photoId: null,
  photoTime: '',
  publishedAt: '',
};

const DEFAULT_SETTINGS = {
  foodType: 'Pure Veg',
  serviceMode: 'Both',
  weeklyOff: 'Sunday Dinner Off',
  trialAvailable: true,
  trialPrice: '70',
  facilities: ['Home-Style Food', 'RO Drinking Water', 'Sunday Special Feast'],
};

const EMPTY_PLAN_FORM = {
  title: '',
  price: '',
  cycle: 'Per Month',
  included: '',
  popular: false,
};

function formatTimeStamp(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function cycleUnitToLabel(unit, fallback = 'Per Month') {
  const found = BILLING_CYCLES.find((c) => c.unit === unit);
  return found ? found.label : fallback;
}

function labelToCycleUnit(label) {
  const found = BILLING_CYCLES.find((c) => c.label === label);
  return found ? found.unit : 'PER_MONTH';
}

function OptionGroup({ label, options, value, onChange }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-bold text-slate-800">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold border transition cursor-pointer ${
                active
                  ? 'bg-[#059669] text-white border-[#059669] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-[#ECFDF5]'
              }`}
            >
              {active ? `✓ ${opt}` : opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MealMenuCard({
  mealKey,
  title,
  subtitle,
  accentBadge,
  meal,
  uploadingPhoto,
  savingMenu,
  onChangeMeal,
  onUploadPhoto,
  onRemovePhoto,
  onSaveMeal,
  onVoiceError,
}) {
  return (
    <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 space-y-4 flex flex-col justify-between">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#ECFDF5] text-[#047857] mb-1">
              {accentBadge}
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
          {meal.publishedAt && (
            <span className="text-[11px] font-bold text-[#047857] bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
              Published {meal.publishedAt}
            </span>
          )}
        </div>

        {/* Food Photo Upload */}
        <div className="rounded-2xl border-2 border-dashed border-emerald-200 bg-[#F4FBF7] p-3.5">
          {meal.photoUrl ? (
            <div className="space-y-2.5">
              <div className="relative rounded-xl overflow-hidden bg-slate-100 h-44">
                <img
                  src={meal.photoUrl}
                  alt={`${title} thali`}
                  className="w-full h-full object-cover"
                />
                {meal.photoTime && (
                  <span className="absolute bottom-2 left-2 bg-slate-900/80 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                    📷 Uploaded {meal.photoTime}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="flex-1 min-h-[42px] inline-flex items-center justify-center px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-[#047857] hover:bg-emerald-50 cursor-pointer">
                  {uploadingPhoto ? 'Uploading…' : '🔄 Change Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingPhoto}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) onUploadPhoto(mealKey, file);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => onRemovePhoto(mealKey)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  🗑 Remove
                </button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center text-center py-5 cursor-pointer hover:bg-emerald-50/70 rounded-xl transition">
              <span className="text-2xl mb-1">📸</span>
              <span className="text-sm font-bold text-[#047857]">
                {uploadingPhoto ? 'Uploading Food Photo…' : `Upload Today's ${title} Photo`}
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                Show students real thali portions (with live timestamp)
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingPhoto}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) onUploadPhoto(mealKey, file);
                }}
              />
            </label>
          )}
        </div>

        {/* Menu Items + Voice Mic */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label className="text-sm font-bold text-slate-800">Today&apos;s Sabzi, Dal, Rice &amp; Roti</label>
            <VoiceMicButton
              compact
              ariaLabel={`Speak ${title} menu`}
              onTranscript={(spoken) =>
                onChangeMeal(mealKey, {
                  items: meal.items ? `${meal.items}, ${spoken}` : spoken,
                })
              }
              onError={onVoiceError}
            />
          </div>
          <textarea
            rows={3}
            value={meal.items}
            onChange={(e) => onChangeMeal(mealKey, { items: e.target.value })}
            placeholder="e.g. Aloo Gobi, Dal Tadka, Jeera Rice, 4 Butter Roti, Salad & Pickle"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        {/* 1-Tap Special Dish Chips */}
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">
            ✨ 1-Tap Today&apos;s Special Dish
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SPECIAL_DISH_CHIPS.map((dish) => {
              const active = meal.specialDish === dish;
              return (
                <button
                  key={dish}
                  type="button"
                  onClick={() =>
                    onChangeMeal(mealKey, { specialDish: active ? '' : dish })
                  }
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                      : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {active ? `★ ${dish}` : `+ ${dish}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={savingMenu}
        onClick={() => onSaveMeal(mealKey)}
        className="w-full min-h-[48px] rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm transition cursor-pointer disabled:opacity-60"
      >
        {savingMenu ? 'Saving…' : `✓ Save & Publish ${title}`}
      </button>
    </div>
  );
}

/**
 * Mess & Tiffin Vendor Dashboard (2/6) matching the Emerald Green reference UI.
 * All menus, food photos, meal plans, preferences, timings, notices, and GPS coordinates
 * persist to the backend and database across reloads.
 */
export default function MessDashboard({
  business,
  onBusinessUpdated,
  previewOpen,
  onClosePreview,
}) {
  const [activeTab, setActiveTab] = useState('menu');
  const [toast, setToast] = useState(null);

  // Persisted metadata slices
  const meta = business?.metadata || {};
  const [isOpenToday, setIsOpenToday] = useState(meta.messStatus?.isOpenToday ?? true);
  const [bookingStatus, setBookingStatus] = useState(
    meta.messStatus?.bookingStatus || 'Taking Orders Now'
  );
  const [ownerName, setOwnerName] = useState(meta.messStatus?.ownerName || '');

  const [todayMenu, setTodayMenu] = useState(() => ({
    lunch: { ...DEFAULT_MEAL, ...(meta.todayMenu?.lunch || {}) },
    dinner: { ...DEFAULT_MEAL, ...(meta.todayMenu?.dinner || {}) },
  }));

  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...(meta.messSettings || {}),
    facilities: meta.messSettings?.facilities || DEFAULT_SETTINGS.facilities,
  }));

  const [schedule, setSchedule] = useState(() =>
    Array.isArray(meta.messSchedule) && meta.messSchedule.length === 7
      ? meta.messSchedule
      : DEFAULT_SCHEDULE
  );

  // Offerings / Meal Plans
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [planForm, setPlanForm] = useState(EMPTY_PLAN_FORM);
  const [savingPlan, setSavingPlan] = useState(false);

  // Notices synced from NoticeComposer for Student Preview
  const [notices, setNotices] = useState([]);

  // Photos (rate card & kitchen photos — menu photos carry "Menu:" caption prefix)
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [uploadingMealPhoto, setUploadingMealPhoto] = useState(null);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  // Saving flags
  const [savingMenuKey, setSavingMenuKey] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);

  // Shop info form
  const [infoForm, setInfoForm] = useState({
    name: business?.name || '',
    phone: business?.phone || '',
    whatsapp: business?.whatsapp || '',
    address: business?.address || '',
    description: business?.description || '',
    latitude: business?.latitude ?? null,
    longitude: business?.longitude ?? null,
    locationConfirmed: Boolean(business?.latitude && business?.longitude),
  });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    window.clearTimeout(window.__messToastTimer);
    window.__messToastTimer = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Re-sync local state if business prop updates cleanly
  useEffect(() => {
    if (!business) return;
    const m = business.metadata || {};
    if (m.messStatus) {
      setIsOpenToday(m.messStatus.isOpenToday ?? true);
      setBookingStatus(m.messStatus.bookingStatus || 'Taking Orders Now');
      setOwnerName(m.messStatus.ownerName || '');
    }
    if (m.todayMenu) {
      setTodayMenu({
        lunch: { ...DEFAULT_MEAL, ...(m.todayMenu.lunch || {}) },
        dinner: { ...DEFAULT_MEAL, ...(m.todayMenu.dinner || {}) },
      });
    }
    if (m.messSettings) {
      setSettings({
        ...DEFAULT_SETTINGS,
        ...m.messSettings,
        facilities: m.messSettings.facilities || DEFAULT_SETTINGS.facilities,
      });
    }
    if (Array.isArray(m.messSchedule) && m.messSchedule.length === 7) {
      setSchedule(m.messSchedule);
    }
    setInfoForm({
      name: business.name || '',
      phone: business.phone || '',
      whatsapp: business.whatsapp || '',
      address: business.address || '',
      description: business.description || '',
      latitude: business.latitude ?? null,
      longitude: business.longitude ?? null,
      locationConfirmed: Boolean(business.latitude && business.longitude),
    });
  }, [business]);

  const loadBusinessData = useCallback(async () => {
    if (!business?.id) return;
    setLoadingPlans(true);
    try {
      const [offeringsRes, photosRes, updatesRes] = await Promise.all([
        api.get(`/businesses/${business.id}/offerings`),
        api.get(`/businesses/${business.id}/photos`),
        api.get(`/businesses/${business.id}/updates`),
      ]);
      const messPlans = (offeringsRes.data || []).filter(
        (o) => o.offeringType === 'MESS_MENU'
      );
      setPlans(messPlans);
      const nonInternalPhotos = (photosRes.data || []).filter(
        (p) => !p.caption?.startsWith('Menu:') && !p.caption?.startsWith('Room:')
      );
      setGalleryPhotos(nonInternalPhotos);
      setNotices(updatesRes.data || []);
    } catch {
      showToast('Could not load meal plans or photos.', 'error');
    } finally {
      setLoadingPlans(false);
    }
  }, [business?.id, showToast]);

  useEffect(() => {
    loadBusinessData();
  }, [loadBusinessData]);

  const patchMetadata = async (partialMetadata, successMessage) => {
    const res = await api.patch('/businesses/my/metadata', {
      metadata: partialMetadata,
    });
    if (onBusinessUpdated) onBusinessUpdated(res.data);
    if (successMessage) showToast(successMessage);
    return res.data;
  };

  // Header status toggle
  const handleToggleOpenToday = async () => {
    const nextOpen = !isOpenToday;
    setIsOpenToday(nextOpen);
    try {
      await patchMetadata(
        {
          messStatus: { isOpenToday: nextOpen, bookingStatus, ownerName },
        },
        nextOpen ? 'Mess marked Open Today!' : 'Mess marked Closed Today.'
      );
    } catch {
      setIsOpenToday(!nextOpen);
      showToast('Failed to update status.', 'error');
    }
  };

  const handleBookingStatusChange = async (nextStatus) => {
    const prev = bookingStatus;
    setBookingStatus(nextStatus);
    try {
      await patchMetadata(
        {
          messStatus: { isOpenToday, bookingStatus: nextStatus, ownerName },
        },
        `Booking status: ${nextStatus}`
      );
    } catch {
      setBookingStatus(prev);
      showToast('Could not save booking status.', 'error');
    }
  };

  // Today's Menu handlers
  const handleChangeMeal = (mealKey, patch) => {
    setTodayMenu((prev) => ({
      ...prev,
      [mealKey]: { ...prev[mealKey], ...patch },
    }));
  };

  const handleUploadMealPhoto = async (mealKey, file) => {
    setUploadingMealPhoto(mealKey);
    try {
      const prevPhotoId = todayMenu[mealKey]?.photoId;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('caption', `Menu: ${mealKey === 'lunch' ? 'Lunch' : 'Dinner'}`);
      const uploadRes = await api.post(
        `/businesses/${business.id}/photos/upload`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      const uploaded = uploadRes.data;
      const nowTime = formatTimeStamp();
      const updatedMenu = {
        ...todayMenu,
        [mealKey]: {
          ...todayMenu[mealKey],
          photoUrl: uploaded.publicUrl,
          photoId: uploaded.id,
          photoTime: nowTime,
        },
      };
      setTodayMenu(updatedMenu);
      await patchMetadata({ todayMenu: updatedMenu }, 'Food photo uploaded & published!');
      if (prevPhotoId) {
        api.delete(`/businesses/${business.id}/photos/${prevPhotoId}`).catch(() => {});
      }
    } catch {
      showToast('Photo upload failed. Use JPG/PNG under 5MB.', 'error');
    } finally {
      setUploadingMealPhoto(null);
    }
  };

  const handleRemoveMealPhoto = async (mealKey) => {
    const photoId = todayMenu[mealKey]?.photoId;
    const updatedMenu = {
      ...todayMenu,
      [mealKey]: {
        ...todayMenu[mealKey],
        photoUrl: '',
        photoId: null,
        photoTime: '',
      },
    };
    setTodayMenu(updatedMenu);
    try {
      if (photoId) {
        await api.delete(`/businesses/${business.id}/photos/${photoId}`);
      }
      await patchMetadata({ todayMenu: updatedMenu }, 'Food photo removed.');
    } catch {
      showToast('Could not remove photo cleanly.', 'error');
    }
  };

  const handleSaveMeal = async (mealKey) => {
    setSavingMenuKey(mealKey);
    try {
      const updatedMenu = {
        ...todayMenu,
        [mealKey]: {
          ...todayMenu[mealKey],
          publishedAt: formatTimeStamp(),
        },
      };
      setTodayMenu(updatedMenu);
      await patchMetadata(
        { todayMenu: updatedMenu },
        `Today's ${mealKey === 'lunch' ? 'Lunch' : 'Dinner'} menu published!`
      );
    } catch {
      showToast('Failed to publish menu.', 'error');
    } finally {
      setSavingMenuKey(null);
    }
  };

  // Meal Plan CRUD
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!planForm.title.trim() || !planForm.price) {
      showToast('Enter a plan name and rate in ₹.', 'error');
      return;
    }
    setSavingPlan(true);
    try {
      const res = await api.post(`/businesses/${business.id}/offerings`, {
        offeringType: 'MESS_MENU',
        title: planForm.title.trim(),
        price: Number(planForm.price),
        pricingUnit: labelToCycleUnit(planForm.cycle),
        status: 'AVAILABLE',
        attributes: {
          included: planForm.included.trim(),
          popular: planForm.popular,
          cycle: planForm.cycle,
        },
      });
      setPlans((prev) => [res.data, ...prev]);
      setPlanForm(EMPTY_PLAN_FORM);
      setShowAddPlan(false);
      showToast('Meal plan added!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create meal plan.', 'error');
    } finally {
      setSavingPlan(false);
    }
  };

  const handleTogglePlanStatus = async (plan) => {
    const nextStatus = plan.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    try {
      const res = await api.put(`/offerings/${plan.id}`, {
        status: nextStatus,
        expectedVersion: plan.version,
      });
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? res.data : p)));
      showToast(nextStatus === 'AVAILABLE' ? 'Plan set Active.' : 'Plan paused.');
    } catch {
      showToast('Could not update plan status.', 'error');
      loadBusinessData();
    }
  };

  const handleDuplicatePlan = async (plan) => {
    try {
      const res = await api.post(`/businesses/${business.id}/offerings`, {
        offeringType: 'MESS_MENU',
        title: `${plan.title} (Copy)`,
        price: plan.price,
        pricingUnit: plan.pricingUnit,
        status: 'AVAILABLE',
        attributes: {
          ...(plan.attributes || {}),
          popular: false,
        },
      });
      setPlans((prev) => [res.data, ...prev]);
      showToast('Plan duplicated!');
    } catch {
      showToast('Could not copy meal plan.', 'error');
    }
  };

  const handleDeletePlan = async (planId) => {
    try {
      await api.delete(`/offerings/${planId}`);
      setPlans((prev) => prev.filter((p) => p.id !== planId));
      showToast('Meal plan deleted.');
    } catch {
      showToast('Could not delete meal plan.', 'error');
    }
  };

  // Food Type & Facilities persistence
  const toggleFacility = (facility) => {
    setSettings((prev) => {
      const exists = prev.facilities.includes(facility);
      return {
        ...prev,
        facilities: exists
          ? prev.facilities.filter((f) => f !== facility)
          : [...prev.facilities, facility],
      };
    });
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await patchMetadata({ messSettings: settings }, 'Food type & facilities saved!');
    } catch {
      showToast('Could not save preferences.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  // Weekly Lunch & Dinner Timings persistence (+ sync to BusinessHours)
  const updateDaySchedule = (dayIdx, patch) => {
    setSchedule((prev) => prev.map((row, idx) => (idx === dayIdx ? { ...row, ...patch } : row)));
  };

  const copyMondayToAllDays = () => {
    const mon = schedule[0];
    if (!mon) return;
    setSchedule((prev) =>
      prev.map((row, idx) =>
        idx === 0
          ? row
          : {
              ...row,
              lunchOpen: mon.lunchOpen,
              lunchFrom: mon.lunchFrom,
              lunchTo: mon.lunchTo,
              dinnerOpen: mon.dinnerOpen,
              dinnerFrom: mon.dinnerFrom,
              dinnerTo: mon.dinnerTo,
            }
      )
    );
    showToast('Copied Monday timings to all days — click Save to persist.', 'info');
  };

  const handleSaveSchedule = async () => {
    setSavingSchedule(true);
    try {
      await patchMetadata({ messSchedule: schedule });
      const hoursPayload = schedule.map((row) => {
        const metaDay = WEEK_DAYS.find((d) => d.day === row.day);
        const closed = !row.lunchOpen && !row.dinnerOpen;
        const openTime = row.lunchOpen
          ? `${row.lunchFrom}:00`
          : `${row.dinnerFrom}:00`;
        const closeTime = row.dinnerOpen
          ? `${row.dinnerTo}:00`
          : `${row.lunchTo}:00`;
        return {
          dayOfWeek: metaDay ? metaDay.dayOfWeek : 1,
          openTime,
          closeTime,
          isClosed: closed,
        };
      });
      await api.put(`/businesses/${business.id}/hours`, hoursPayload);
      showToast('Weekly Lunch & Dinner timings saved!');
    } catch {
      showToast('Failed to save weekly timings.', 'error');
    } finally {
      setSavingSchedule(false);
    }
  };

  // Shop Info, Rate Card/Kitchen Photos & GPS
  const handleUploadGalleryPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingGallery(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('caption', 'Rate Card & Kitchen');
      const res = await api.post(`/businesses/${business.id}/photos/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setGalleryPhotos((prev) => [...prev, res.data]);
      showToast('Photo uploaded to Mess gallery!');
    } catch {
      showToast('Photo upload failed.', 'error');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleDeleteGalleryPhoto = async (photoId) => {
    try {
      await api.delete(`/businesses/${business.id}/photos/${photoId}`);
      setGalleryPhotos((prev) => prev.filter((p) => p.id !== photoId));
      showToast('Photo deleted.');
    } catch {
      showToast('Could not delete photo.', 'error');
    }
  };

  const handleSaveShopInfo = async (e) => {
    e.preventDefault();
    setSavingInfo(true);
    try {
      const nextMetadata = {
        ...(business.metadata || {}),
        messStatus: { isOpenToday, bookingStatus, ownerName: ownerName.trim() },
      };
      const res = await api.put('/businesses/my', {
        name: infoForm.name.trim(),
        category: business.category,
        businessType: 'mess',
        description: infoForm.description.trim(),
        address: infoForm.address.trim(),
        latitude: infoForm.latitude,
        longitude: infoForm.longitude,
        phone: infoForm.phone.trim(),
        whatsapp: infoForm.whatsapp.trim(),
        metadata: nextMetadata,
      });
      if (onBusinessUpdated) onBusinessUpdated(res.data);
      showToast('Mess profile & GPS location saved!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save mess info.', 'error');
    } finally {
      setSavingInfo(false);
    }
  };

  const activePlans = useMemo(
    () => plans.filter((p) => p.status === 'AVAILABLE'),
    [plans]
  );

  const previewBadges = useMemo(
    () => [settings.foodType, settings.serviceMode, bookingStatus].filter(Boolean),
    [settings.foodType, settings.serviceMode, bookingStatus]
  );

  return (
    <div className="space-y-5">
      {/* Toast banner */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg text-sm font-bold text-white transition ${
            toast.type === 'error'
              ? 'bg-rose-600'
              : toast.type === 'info'
              ? 'bg-slate-800'
              : 'bg-[#059669]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Top Quick Status + Summary Strip */}
      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-2xl">
              🍛
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-slate-900">{business?.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#047857]">
                  Mess &amp; Tiffin Portal
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {settings.foodType} • {settings.serviceMode} • {business?.address || 'Set address in Info tab'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleOpenToday}
            className={`min-h-[48px] px-5 py-2.5 rounded-2xl font-extrabold text-sm border transition cursor-pointer flex items-center gap-2 ${
              isOpenToday
                ? 'bg-[#059669] text-white border-[#059669] shadow-sm hover:bg-[#047857]'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOpenToday ? 'bg-emerald-200 animate-pulse' : 'bg-rose-500'
              }`}
            />
            {isOpenToday ? 'Mess Open Today (Tap to Close)' : 'Closed Today (Tap to Open)'}
          </button>
        </div>

        {/* Quick stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="rounded-xl bg-[#F4FBF7] border border-emerald-100 px-3.5 py-2.5">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Booking Status</p>
            <p className="text-sm font-extrabold text-[#047857] mt-0.5 truncate">{bookingStatus}</p>
          </div>
          <div className="rounded-xl bg-[#F4FBF7] border border-emerald-100 px-3.5 py-2.5">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Active Plans</p>
            <p className="text-sm font-extrabold text-slate-900 mt-0.5">
              {activePlans.length} / {plans.length} Live
            </p>
          </div>
          <div className="rounded-xl bg-[#F4FBF7] border border-emerald-100 px-3.5 py-2.5">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Trial Meal</p>
            <p className="text-sm font-extrabold text-slate-900 mt-0.5">
              {settings.trialAvailable ? `₹${settings.trialPrice || '70'} / Plate` : 'Not Offered'}
            </p>
          </div>
          <div className="rounded-xl bg-[#F4FBF7] border border-emerald-100 px-3.5 py-2.5">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Weekly Off</p>
            <p className="text-sm font-extrabold text-slate-900 mt-0.5 truncate">{settings.weeklyOff}</p>
          </div>
        </div>
      </div>

      {/* 5 Touch-Friendly Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[48px] px-4 py-2.5 rounded-2xl text-sm font-extrabold transition cursor-pointer flex items-center gap-2 ${
                active
                  ? 'bg-[#059669] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-emerald-100 hover:bg-[#ECFDF5] hover:text-[#047857]'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Today's Menu & Food Photos */}
      {activeTab === 'menu' && (
        <div className="space-y-5">
          {/* Tiffin Booking Status Bar */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-slate-900">
                🍱 Live Tiffin &amp; Thali Booking Status
              </span>
              <span className="text-xs text-slate-500">
                Students see this badge immediately when browsing
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {BOOKING_STATUS_OPTIONS.map((opt) => {
                const selected = bookingStatus === opt.value;
                const activeTone =
                  opt.tone === 'emerald'
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : opt.tone === 'amber'
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-rose-600 text-white border-rose-600';
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleBookingStatusChange(opt.value)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-extrabold border transition cursor-pointer ${
                      selected
                        ? `${activeTone} shadow-sm`
                        : 'bg-[#F4FBF7] text-slate-700 border-emerald-100 hover:bg-emerald-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lunch + Dinner Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <MealMenuCard
              mealKey="lunch"
              title="Today's Lunch"
              subtitle="Update afternoon thali items & upload fresh kitchen photo"
              accentBadge="☀️ Lunch Menu"
              meal={todayMenu.lunch}
              uploadingPhoto={uploadingMealPhoto === 'lunch'}
              savingMenu={savingMenuKey === 'lunch'}
              onChangeMeal={handleChangeMeal}
              onUploadPhoto={handleUploadMealPhoto}
              onRemovePhoto={handleRemoveMealPhoto}
              onSaveMeal={handleSaveMeal}
              onVoiceError={(msg) => showToast(msg, 'info')}
            />

            <MealMenuCard
              mealKey="dinner"
              title="Today's Dinner"
              subtitle="Update evening menu, special sweet/sabzi & food photo"
              accentBadge="🌙 Dinner Menu"
              meal={todayMenu.dinner}
              uploadingPhoto={uploadingMealPhoto === 'dinner'}
              savingMenu={savingMenuKey === 'dinner'}
              onChangeMeal={handleChangeMeal}
              onUploadPhoto={handleUploadMealPhoto}
              onRemovePhoto={handleRemoveMealPhoto}
              onSaveMeal={handleSaveMeal}
              onVoiceError={(msg) => showToast(msg, 'info')}
            />
          </div>
        </div>
      )}

      {/* TAB 2: Meal Plans & Rates */}
      {activeTab === 'plans' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Meal Plans &amp; Tiffin Rates</h3>
              <p className="text-xs text-slate-500">
                Add monthly, weekly, or per-plate rates so students can compare options easily.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddPlan((v) => !v)}
              className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer"
            >
              {showAddPlan ? '✕ Cancel' : '➕ Add New Meal Plan'}
            </button>
          </div>

          {showAddPlan && (
            <form
              onSubmit={handleCreatePlan}
              className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm p-5 space-y-4"
            >
              <h4 className="font-extrabold text-slate-900">Create Meal / Tiffin Plan</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm font-bold text-slate-700">Plan Name *</label>
                    <VoiceMicButton
                      compact
                      ariaLabel="Speak plan name"
                      onTranscript={(t) => setPlanForm((f) => ({ ...f, title: t }))}
                      onError={(msg) => showToast(msg, 'info')}
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={planForm.title}
                    onChange={(e) => setPlanForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Monthly 2-Time Full Thali"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={planForm.price}
                    onChange={(e) => setPlanForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="e.g. 2800"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>

              <OptionGroup
                label="Billing Cycle"
                options={BILLING_CYCLES.map((c) => c.label)}
                value={planForm.cycle}
                onChange={(cycle) => setPlanForm((f) => ({ ...f, cycle }))}
              />

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-sm font-bold text-slate-700">What&apos;s Included</label>
                  <VoiceMicButton
                    compact
                    ariaLabel="Speak what is included"
                    onTranscript={(t) =>
                      setPlanForm((f) => ({
                        ...f,
                        included: f.included ? `${f.included}, ${t}` : t,
                      }))
                    }
                    onError={(msg) => showToast(msg, 'info')}
                  />
                </div>
                <input
                  type="text"
                  value={planForm.included}
                  onChange={(e) => setPlanForm((f) => ({ ...f, included: e.target.value }))}
                  placeholder="e.g. Lunch + Dinner, 5 Roti, 2 Sabzi, Dal, Rice, Sunday Sweet"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setPlanForm((f) => ({ ...f, popular: !f.popular }))}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold border transition cursor-pointer ${
                    planForm.popular
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {planForm.popular ? '★ Marked as Popular Plan' : '☆ Mark as Popular Plan'}
                </button>

                <button
                  type="submit"
                  disabled={savingPlan}
                  className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {savingPlan ? 'Saving…' : '✓ Save Meal Plan'}
                </button>
              </div>
            </form>
          )}

          {loadingPlans ? (
            <div className="h-32 bg-white rounded-2xl border border-emerald-100 animate-pulse" />
          ) : plans.length === 0 ? (
            <div className="bg-white rounded-2xl border border-emerald-100 p-8 text-center space-y-2">
              <p className="text-base font-extrabold text-slate-800">No meal plans added yet</p>
              <p className="text-xs text-slate-500">
                Tap &ldquo;Add New Meal Plan&rdquo; above to add Monthly Tiffin, Weekly Plan, or Single Thali rates.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plans.map((plan) => {
                const isActive = plan.status === 'AVAILABLE';
                const cycleLabel =
                  plan.attributes?.cycle || cycleUnitToLabel(plan.pricingUnit);
                const popular = Boolean(plan.attributes?.popular);
                return (
                  <div
                    key={plan.id}
                    className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between gap-4 ${
                      isActive ? 'border-emerald-200' : 'border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {popular && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">
                              ★ Popular
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#047857]">
                            {cycleLabel}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                            isActive
                              ? 'bg-emerald-100 text-[#047857]'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isActive ? '● Active' : '❚❚ Paused'}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="text-base font-extrabold text-slate-900">{plan.title}</h4>
                        <span className="text-xl font-extrabold text-[#059669] shrink-0">
                          ₹{plan.price}
                        </span>
                      </div>

                      {plan.attributes?.included && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {plan.attributes.included}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleTogglePlanStatus(plan)}
                        className={`flex-1 min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                          isActive
                            ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                            : 'bg-[#059669] text-white border-[#059669] hover:bg-[#047857]'
                        }`}
                      >
                        {isActive ? 'Pause Plan' : 'Activate Plan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicatePlan(plan)}
                        className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer"
                      >
                        📋 Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePlan(plan.id)}
                        className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Food Type & Facilities */}
      {activeTab === 'facilities' && (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-6">
          <OptionGroup
            label="Food Type"
            options={FOOD_TYPE_OPTIONS}
            value={settings.foodType}
            onChange={(foodType) => setSettings((s) => ({ ...s, foodType }))}
          />

          <OptionGroup
            label="Service Mode"
            options={SERVICE_MODE_OPTIONS}
            value={settings.serviceMode}
            onChange={(serviceMode) => setSettings((s) => ({ ...s, serviceMode }))}
          />

          <OptionGroup
            label="Weekly Off Day"
            options={WEEKLY_OFF_OPTIONS}
            value={settings.weeklyOff}
            onChange={(weeklyOff) => setSettings((s) => ({ ...s, weeklyOff }))}
          />

          {/* Trial Meal toggle + rate */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-800">
              Trial Meal / Walk-in Guest Thali Available?
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {[true, false].map((val) => {
                const active = settings.trialAvailable === val;
                return (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, trialAvailable: val }))}
                    className={`min-h-[44px] px-5 py-2 rounded-xl text-sm font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-[#ECFDF5]'
                    }`}
                  >
                    {val ? '✓ Yes, Available' : 'No, Members Only'}
                  </button>
                );
              })}

              {settings.trialAvailable && (
                <div className="flex items-center gap-2 bg-[#F4FBF7] border border-emerald-200 rounded-xl px-3 py-1.5">
                  <span className="text-xs font-bold text-[#047857]">Trial Rate ₹</span>
                  <input
                    type="number"
                    min="1"
                    value={settings.trialPrice}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, trialPrice: e.target.value }))
                    }
                    className="w-20 px-2 py-1 rounded-lg border border-emerald-200 bg-white text-sm font-bold text-slate-900"
                  />
                </div>
              )}
            </div>
          </div>

          {/* 8 Facility Chips */}
          <div className="space-y-2.5">
            <label className="block text-sm font-bold text-slate-800">
              Kitchen &amp; Dining Facilities (Tap to toggle)
            </label>
            <div className="flex flex-wrap gap-2">
              {FACILITY_OPTIONS.map((facility) => {
                const active = settings.facilities.includes(facility);
                return (
                  <button
                    key={facility}
                    type="button"
                    onClick={() => toggleFacility(facility)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#ECFDF5] text-[#047857] border-[#059669] shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-200'
                    }`}
                  >
                    {active ? `✓ ${facility}` : `+ ${facility}`}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={savingSettings}
            onClick={handleSaveSettings}
            className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-60"
          >
            {savingSettings ? 'Saving…' : '✓ Save Food Type & Facilities'}
          </button>
        </div>
      )}

      {/* TAB 4: Timings & Notices */}
      {activeTab === 'timings' && (
        <div className="space-y-6">
          {/* Weekly Lunch & Dinner Serving Timings */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  ⏰ Weekly Lunch &amp; Dinner Serving Timings
                </h3>
                <p className="text-xs text-slate-500">
                  Set separate lunch &amp; dinner open hours for dine-in and tiffin delivery.
                </p>
              </div>
              <button
                type="button"
                onClick={copyMondayToAllDays}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#ECFDF5] text-[#047857] border border-emerald-200 text-xs font-extrabold hover:bg-emerald-100 cursor-pointer"
              >
                📋 Copy Monday to All Days
              </button>
            </div>

            <div className="space-y-2.5">
              {schedule.map((row, idx) => (
                <div
                  key={row.day}
                  className="rounded-xl border border-slate-200 bg-[#F4FBF7]/60 p-3 grid grid-cols-1 xl:grid-cols-[110px_1fr_1fr] gap-3 items-center"
                >
                  <span className="font-extrabold text-sm text-slate-900">{row.day}</span>

                  {/* Lunch slot */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateDaySchedule(idx, { lunchOpen: !row.lunchOpen })}
                      className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        row.lunchOpen
                          ? 'bg-[#059669] text-white border-[#059669]'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      ☀️ Lunch {row.lunchOpen ? 'Open' : 'Off'}
                    </button>
                    {row.lunchOpen && (
                      <>
                        <input
                          type="time"
                          value={row.lunchFrom}
                          onChange={(e) => updateDaySchedule(idx, { lunchFrom: e.target.value })}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                        />
                        <span className="text-xs text-slate-400">to</span>
                        <input
                          type="time"
                          value={row.lunchTo}
                          onChange={(e) => updateDaySchedule(idx, { lunchTo: e.target.value })}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                        />
                      </>
                    )}
                  </div>

                  {/* Dinner slot */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateDaySchedule(idx, { dinnerOpen: !row.dinnerOpen })}
                      className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        row.dinnerOpen
                          ? 'bg-[#059669] text-white border-[#059669]'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      🌙 Dinner {row.dinnerOpen ? 'Open' : 'Off'}
                    </button>
                    {row.dinnerOpen && (
                      <>
                        <input
                          type="time"
                          value={row.dinnerFrom}
                          onChange={(e) => updateDaySchedule(idx, { dinnerFrom: e.target.value })}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                        />
                        <span className="text-xs text-slate-400">to</span>
                        <input
                          type="time"
                          value={row.dinnerTo}
                          onChange={(e) => updateDaySchedule(idx, { dinnerTo: e.target.value })}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                        />
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={savingSchedule}
              onClick={handleSaveSchedule}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-60"
            >
              {savingSchedule ? 'Saving…' : '✓ Save Weekly Timings'}
            </button>
          </div>

          {/* Notice Composer */}
          <NoticeComposer
            businessId={business.id}
            templates={MESS_NOTICE_TEMPLATES}
            offerings={plans}
            onUpdatesChanged={setNotices}
          />
        </div>
      )}

      {/* TAB 5: Shop Info, Photos & GPS */}
      {activeTab === 'info' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveShopInfo}
            className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-4"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              📍 Mess Details &amp; Contact Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Mess / Tiffin Name *
                </label>
                <input
                  type="text"
                  required
                  value={infoForm.name}
                  onChange={(e) => setInfoForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Owner / Caterer Name
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={infoForm.phone}
                  onChange={(e) => setInfoForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  WhatsApp for Daily Menu / Bookings
                </label>
                <input
                  type="tel"
                  value={infoForm.whatsapp}
                  onChange={(e) => setInfoForm((f) => ({ ...f, whatsapp: e.target.value }))}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                Full Address &amp; Nearby Landmark *
              </label>
              <input
                type="text"
                required
                value={infoForm.address}
                onChange={(e) => setInfoForm((f) => ({ ...f, address: e.target.value }))}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-bold text-slate-700">About Your Kitchen</label>
                <VoiceMicButton
                  compact
                  ariaLabel="Speak about your mess"
                  onTranscript={(t) =>
                    setInfoForm((f) => ({
                      ...f,
                      description: f.description ? `${f.description} ${t}` : t,
                    }))
                  }
                  onError={(msg) => showToast(msg, 'info')}
                />
              </div>
              <textarea
                rows={3}
                value={infoForm.description}
                onChange={(e) => setInfoForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Ghar-jaisa hygienic khana, RO water, Sunday special sweet..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <LocationPickerMap
              lat={infoForm.latitude}
              lng={infoForm.longitude}
              pinLabel={infoForm.name || 'Mess Location'}
              locationConfirmed={infoForm.locationConfirmed}
              onConfirmSource={() =>
                setInfoForm((f) => ({ ...f, locationConfirmed: true }))
              }
              onChange={(lat, lng) =>
                setInfoForm((f) => ({ ...f, latitude: lat, longitude: lng }))
              }
            />

            <button
              type="submit"
              disabled={savingInfo}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-60"
            >
              {savingInfo ? 'Saving…' : '✓ Save Shop Info & GPS Pin'}
            </button>
          </form>

          {/* Paper Rate Card & Kitchen Photos */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  🖼️ Paper Rate Card &amp; Kitchen Photos
                </h3>
                <p className="text-xs text-slate-500">
                  Upload photos of your dining hall, clean kitchen, or printed monthly rate card.
                </p>
              </div>
              <label className="min-h-[46px] inline-flex items-center px-5 py-2.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-extrabold cursor-pointer">
                {uploadingGallery ? 'Uploading…' : '📷 Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingGallery}
                  onChange={handleUploadGalleryPhoto}
                />
              </label>
            </div>

            {galleryPhotos.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center bg-[#F4FBF7] rounded-xl border border-emerald-100">
                No kitchen or rate-card photos uploaded yet.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {galleryPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 group h-36"
                  >
                    <img
                      src={photo.publicUrl}
                      alt={photo.caption || 'Mess photo'}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteGalleryPhoto(photo.id)}
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-rose-600/90 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                    >
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live Student Preview Modal */}
      <StudentPreviewModal
        open={previewOpen}
        onClose={onClosePreview}
        business={{
          ...business,
          name: infoForm.name || business?.name,
          address: infoForm.address || business?.address,
          description: infoForm.description || business?.description,
          phone: infoForm.phone || business?.phone,
          whatsapp: infoForm.whatsapp || business?.whatsapp,
          openNow: isOpenToday,
        }}
        badges={previewBadges}
        facilities={settings.facilities}
        activeNotice={notices[0] || null}
      >
        {/* Status summary bar */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-indigo-700">📅 {settings.weeklyOff}</span>
          {settings.trialAvailable && (
            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              🍽️ Trial Thali: ₹{settings.trialPrice || '70'} / Plate
            </span>
          )}
        </div>

        {/* Today's Lunch & Dinner Live Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'lunch', title: "☀️ Today's Lunch", data: todayMenu.lunch },
            { key: 'dinner', title: "🌙 Today's Dinner", data: todayMenu.dinner },
          ].map((slot) => (
            <div
              key={slot.key}
              className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-2.5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-extrabold text-sm text-indigo-950">{slot.title}</h4>
                {slot.data.publishedAt && (
                  <span className="text-[11px] font-bold text-indigo-600">
                    Updated {slot.data.publishedAt}
                  </span>
                )}
              </div>

              {slot.data.photoUrl && (
                <div className="relative rounded-xl overflow-hidden h-36 bg-slate-100">
                  <img
                    src={slot.data.photoUrl}
                    alt={slot.title}
                    className="w-full h-full object-cover"
                  />
                  {slot.data.photoTime && (
                    <span className="absolute bottom-2 left-2 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      📷 {slot.data.photoTime}
                    </span>
                  )}
                </div>
              )}

              {slot.data.specialDish && (
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">
                  ★ Special: {slot.data.specialDish}
                </span>
              )}

              <p className="text-xs text-slate-700 leading-relaxed">
                {slot.data.items || 'Menu not updated yet for today.'}
              </p>
            </div>
          ))}
        </div>

        {/* Active Meal Plans */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
          <h4 className="font-extrabold text-sm text-indigo-950">
            💰 Available Meal &amp; Tiffin Plans ({activePlans.length})
          </h4>
          {activePlans.length === 0 ? (
            <p className="text-xs text-slate-500">No active meal plans yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activePlans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-slate-900">{plan.title}</span>
                    <span className="font-extrabold text-sm text-indigo-700">₹{plan.price}</span>
                  </div>
                  <p className="text-[11px] font-bold text-indigo-600">
                    {plan.attributes?.cycle || cycleUnitToLabel(plan.pricingUnit)}
                  </p>
                  {plan.attributes?.included && (
                    <p className="text-xs text-slate-600">{plan.attributes.included}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </StudentPreviewModal>
    </div>
  );
}
