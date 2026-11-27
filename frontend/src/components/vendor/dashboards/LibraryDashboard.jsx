import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../../api/axios';
import {
  LocationPickerMap,
  NoticeComposer,
  StudentPreviewModal,
  VoiceMicButton,
  WeeklyOpeningHoursEditor,
} from '../index';

const TABS = [
  { id: 'seats', icon: '🪑', label: 'Seats & Shift Plans' },
  { id: 'books', icon: '📚', label: 'Available Books & Magazines' },
  { id: 'facilities', icon: '✨', label: 'Facilities & Rules' },
  { id: 'hours', icon: '🕒', label: 'Hours & Notices' },
  { id: 'info', icon: '📍', label: 'Shop Info, Photos & GPS' },
];

const AVAILABILITY_MODES = [
  {
    key: 'available',
    label: 'Still Seats Available Today',
    shortNav: 'Seats Open',
    icon: '🟢',
    desc: 'Students see green badge & can walk in for admission',
    pillClass: 'bg-[#ECFDF5] border-[#059669] text-[#047857]',
    cardActiveClass:
      'bg-[#ECFDF5] border-[#059669] ring-2 ring-emerald-200 text-[#047857]',
  },
  {
    key: 'limited',
    label: 'Limited Seats Left',
    shortNav: 'Limited Seats',
    icon: '🟡',
    desc: 'Alerts students to book quickly before seats fill up',
    pillClass: 'bg-amber-50 border-amber-400 text-amber-900',
    cardActiveClass:
      'bg-amber-50 border-amber-500 ring-2 ring-amber-200 text-amber-950',
  },
  {
    key: 'full',
    label: 'Library Full Right Now',
    shortNav: 'Full',
    icon: '🔴',
    desc: 'Students know shifts are currently full (waitlist only)',
    pillClass: 'bg-red-50 border-red-400 text-red-800',
    cardActiveClass:
      'bg-red-50 border-red-500 ring-2 ring-red-200 text-red-900',
  },
];

const SEAT_TYPES = ['Reserved (Fixed Desk)', 'Unreserved (Any Seat)'];

const BOOK_CATEGORIES = [
  'GATE / Engineering',
  'UPSC / SSC / CAT',
  'B.Tech Reference',
  'Magazines & Newspapers',
];

const QUICK_ADD_BOOKS = [
  { id: 'qb1', title: 'GATE CS Made Easy Notes (Complete Set)', category: 'GATE / Engineering', copies: 3 },
  { id: 'qb2', title: 'R.S. Aggarwal Quantitative Aptitude', category: 'UPSC / SSC / CAT', copies: 4 },
  { id: 'qb3', title: 'CLRS Introduction to Algorithms', category: 'B.Tech Reference', copies: 2 },
  { id: 'qb4', title: 'The Hindu Daily Newspaper', category: 'Magazines & Newspapers', copies: 3 },
  { id: 'qb5', title: 'Pratiyogita Darpan Monthly Magazine', category: 'Magazines & Newspapers', copies: 2 },
  { id: 'qb6', title: 'Lucent General Knowledge (Latest Edition)', category: 'UPSC / SSC / CAT', copies: 5 },
  { id: 'qb7', title: 'SSC CGL Previous Year Solved Papers', category: 'UPSC / SSC / CAT', copies: 3 },
  { id: 'qb8', title: 'B.Tech Engineering Mathematics (B.S. Grewal)', category: 'B.Tech Reference', copies: 4 },
];

const ALL_FACILITIES = [
  { name: 'Full AC', icon: '❄️' },
  { name: 'High-Speed Wi-Fi', icon: '📶' },
  { name: 'Individual Charging Socket', icon: '🔌' },
  { name: 'Personal Locker', icon: '🔐' },
  { name: 'RO Cold Water', icon: '💧' },
  { name: 'Newspapers & Magazines', icon: '📰' },
  { name: 'Separate Girls Section', icon: '👩' },
  { name: 'CCTV Security', icon: '📹' },
  { name: 'Two-Wheeler Parking', icon: '🛵' },
  { name: 'Silent Study Zone', icon: '🤫' },
];

const LIBRARY_NOTICE_TEMPLATES = [
  '5 new AC reserved seats opened for Exam Season!',
  'Library open 24x7 with power backup during Semester Exams.',
  'New GATE 2027, SSC & B.Tech reference books added to shelf.',
];

const DEFAULT_RULES = {
  timingType: 'Open 24x7',
  freeTrial: 'Yes (1 Day Free)',
  regFeeType: 'No Fee (₹0)',
  regFeeCustom: '',
  lockerFacility: 'Free Included',
  facilities: ALL_FACILITIES.map((f) => f.name),
};

const EMPTY_SHIFT_FORM = {
  title: '',
  timing: '',
  fee: '',
  seatType: 'Reserved (Fixed Desk)',
  vacantSeats: 2,
  note: '',
};

const EMPTY_BOOK_FORM = {
  title: '',
  category: 'GATE / Engineering',
  copies: 2,
  status: 'Available',
};

function OptionGroup({ label, options, value, onChange }) {
  return (
    <div className="space-y-2.5">
      <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
        {label}
      </label>
      <div className="flex flex-wrap gap-2.5">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl border-2 font-bold text-sm sm:text-base transition cursor-pointer ${
                active
                  ? 'bg-[#059669] border-[#059669] text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:bg-[#ECFDF5]/60'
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

function QuickAddBooksModal({ open, onClose, onConfirm, saving }) {
  const [starter, setStarter] = useState(() =>
    QUICK_ADD_BOOKS.map((b) => ({ ...b, checked: false }))
  );

  if (!open) return null;

  const selected = starter.filter((b) => b.checked);

  const toggleBook = (id) => {
    setStarter((prev) =>
      prev.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b))
    );
  };

  const adjustCopies = (id, delta) => {
    setStarter((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, copies: Math.max(1, b.copies + delta) } : b
      )
    );
  };

  const handleConfirm = async () => {
    if (selected.length === 0) return;
    await onConfirm(selected);
    setStarter(QUICK_ADD_BOOKS.map((b) => ({ ...b, checked: false })));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="bg-[#059669] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              1-Tap Starter Shelf
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold mt-1">
              ⚡ Quick Add Common Books
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick add books modal"
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-lg flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 bg-slate-50">
          {starter.map((qb) => (
            <div
              key={qb.id}
              className={`p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 ${
                qb.checked
                  ? 'border-[#059669] bg-[#ECFDF5]/60'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <label className="flex items-center gap-3 flex-1 cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={qb.checked}
                  onChange={() => toggleBook(qb.id)}
                  className="w-5 h-5 accent-[#059669] rounded cursor-pointer shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#0F172A] truncate">
                    {qb.title}
                  </div>
                  <div className="text-xs text-slate-500">{qb.category}</div>
                </div>
              </label>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => adjustCopies(qb.id, -1)}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 font-extrabold text-sm cursor-pointer"
                >
                  −
                </button>
                <span className="w-8 text-center font-extrabold text-sm text-[#047857]">
                  {qb.copies}
                </span>
                <button
                  type="button"
                  onClick={() => adjustCopies(qb.id, 1)}
                  className="w-8 h-8 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-[#047857] font-extrabold text-sm cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-bold text-slate-600">
            {selected.length} book{selected.length === 1 ? '' : 's'} selected
          </span>
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none min-h-[46px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || selected.length === 0}
              onClick={handleConfirm}
              className="flex-1 sm:flex-none min-h-[46px] px-6 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Adding…' : '+ Add Selected Books'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Study Libraries Vendor Dashboard (6/6) matching the Emerald Green reference UI.
 * All shift plans & vacant seats, available books/magazines, 24x7/weekly timings,
 * facilities/rules, notices, photos, and GPS coordinates persist to backend/DB.
 */
export default function LibraryDashboard({
  business,
  onBusinessUpdated,
  previewOpen,
  onClosePreview,
}) {
  const [activeTab, setActiveTab] = useState('seats');
  const [toast, setToast] = useState(null);

  const meta = business?.metadata || {};

  // Live availability & rules metadata
  const [availability, setAvailability] = useState(
    meta.libraryStatus?.availability || 'available'
  );
  const [ownerName, setOwnerName] = useState(meta.libraryStatus?.ownerName || '');
  const [rules, setRules] = useState(() => ({
    ...DEFAULT_RULES,
    ...(meta.libraryRules || {}),
    facilities: meta.libraryRules?.facilities || DEFAULT_RULES.facilities,
  }));
  const [open24x7AllWeek, setOpen24x7AllWeek] = useState(
    meta.open24x7AllWeek ?? true
  );

  // Offerings split cleanly into Shifts (`LIBRARY_SEAT`) & Books (`PRODUCT_STOCK`)
  const [shifts, setShifts] = useState([]);
  const [books, setBooks] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Forms & Filters
  const [addShiftExpanded, setAddShiftExpanded] = useState(false);
  const [newShift, setNewShift] = useState(EMPTY_SHIFT_FORM);
  const [savingShift, setSavingShift] = useState(false);

  const [addBookExpanded, setAddBookExpanded] = useState(false);
  const [newBook, setNewBook] = useState(EMPTY_BOOK_FORM);
  const [bookSearch, setBookSearch] = useState('');
  const [bookCategoryFilter, setBookCategoryFilter] = useState('All');
  const [allIssuedOnly, setAllIssuedOnly] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [savingBook, setSavingBook] = useState(false);

  const [previewBookSearch, setPreviewBookSearch] = useState('');

  // Photos & Notices
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [notices, setNotices] = useState([]);

  // Saving flags
  const [savingRules, setSavingRules] = useState(false);
  const [toggling24x7, setToggling24x7] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);

  // Info form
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
    window.clearTimeout(window.__libToastTimer);
    window.__libToastTimer = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const businessId = business?.id;

  const loadBusinessData = useCallback(async () => {
    if (!businessId) return;
    setLoadingData(true);
    try {
      const [offeringsRes, photosRes, updatesRes] = await Promise.all([
        api.get(`/businesses/${businessId}/offerings`),
        api.get(`/businesses/${businessId}/photos`),
        api.get(`/businesses/${businessId}/updates`),
      ]);
      const allOfferings = offeringsRes.data || [];
      setShifts(allOfferings.filter((o) => o.offeringType === 'LIBRARY_SEAT'));
      setBooks(allOfferings.filter((o) => o.offeringType === 'PRODUCT_STOCK'));

      const shopPhotos = (photosRes.data || []).filter(
        (p) =>
          !p.caption?.startsWith('Menu:') &&
          !p.caption?.startsWith('Room:') &&
          !p.caption?.startsWith('RateCard:')
      );
      setGalleryPhotos(shopPhotos);
      setNotices(updatesRes.data || []);
    } catch {
      showToast('Could not load library shifts or books.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [businessId, showToast]);

  useEffect(() => {
    loadBusinessData();
  }, [loadBusinessData]);

  const patchMetadata = async (partialMetadata, successMsg) => {
    const res = await api.patch('/businesses/my/metadata', {
      metadata: partialMetadata,
    });
    if (onBusinessUpdated) onBusinessUpdated(res.data);
    if (successMsg) showToast(successMsg);
    return res.data;
  };

  // ================= LIVE SEAT AVAILABILITY BAR =================
  const handleSelectAvailability = async (modeKey) => {
    const prev = availability;
    setAvailability(modeKey);
    const chosen = AVAILABILITY_MODES.find((m) => m.key === modeKey);
    try {
      await patchMetadata(
        { libraryStatus: { availability: modeKey, ownerName } },
        `Status updated: ${chosen?.label || modeKey}`
      );
    } catch {
      setAvailability(prev);
      showToast('Failed to update availability status.', 'error');
    }
  };

  // ================= SHIFT PLANS (`LIBRARY_SEAT`) CRUD =================
  const handleAddShift = async (e) => {
    e.preventDefault();
    const feeNum = parseFloat(newShift.fee);
    if (!newShift.title.trim()) {
      showToast('Please enter a Shift / Plan Name.', 'error');
      return;
    }
    if (!newShift.timing.trim()) {
      showToast('Please enter Shift Timing (e.g. 6:00 AM – 2:00 PM).', 'error');
      return;
    }
    if (Number.isNaN(feeNum) || feeNum <= 0) {
      showToast('Please enter a valid Monthly Fee in ₹.', 'error');
      return;
    }
    setSavingShift(true);
    try {
      const res = await api.post(`/businesses/${businessId}/offerings`, {
        offeringType: 'LIBRARY_SEAT',
        title: newShift.title.trim(),
        price: feeNum,
        pricingUnit: 'PER_MONTH',
        status: 'AVAILABLE',
        attributes: {
          timing: newShift.timing.trim(),
          seatType: newShift.seatType,
          vacantSeats: newShift.vacantSeats,
          note: newShift.note.trim(),
        },
      });
      setShifts((prev) => [res.data, ...prev]);
      setNewShift(EMPTY_SHIFT_FORM);
      setAddShiftExpanded(false);
      showToast('New shift plan added!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add shift plan.', 'error');
    } finally {
      setSavingShift(false);
    }
  };

  const handleAdjustShiftSeats = async (shift, delta) => {
    const currentSeats = Number(shift.attributes?.vacantSeats ?? 0);
    const nextSeats = Math.max(0, currentSeats + delta);
    try {
      const res = await api.put(`/offerings/${shift.id}`, {
        attributes: { ...(shift.attributes || {}), vacantSeats: nextSeats },
        expectedVersion: shift.version,
      });
      setShifts((prev) => prev.map((s) => (s.id === shift.id ? res.data : s)));
    } catch {
      showToast('Could not update vacant seats.', 'error');
      loadBusinessData();
    }
  };

  const handleToggleShiftActive = async (shift) => {
    const nextStatus =
      shift.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    try {
      const res = await api.put(`/offerings/${shift.id}`, {
        status: nextStatus,
        expectedVersion: shift.version,
      });
      setShifts((prev) => prev.map((s) => (s.id === shift.id ? res.data : s)));
      showToast(
        nextStatus === 'AVAILABLE' ? 'Shift Plan Active' : 'Shift Plan Paused',
        'info'
      );
    } catch {
      showToast('Could not update shift status.', 'error');
      loadBusinessData();
    }
  };

  const handleCopyShift = async (shift) => {
    try {
      const res = await api.post(`/businesses/${businessId}/offerings`, {
        offeringType: 'LIBRARY_SEAT',
        title: `${shift.title} (Copy)`,
        price: shift.price,
        pricingUnit: shift.pricingUnit || 'PER_MONTH',
        status: shift.status || 'AVAILABLE',
        attributes: { ...(shift.attributes || {}) },
      });
      setShifts((prev) => [res.data, ...prev]);
      showToast('Shift plan copied!');
    } catch {
      showToast('Could not copy shift plan.', 'error');
    }
  };

  const handleDeleteShift = async (shiftId) => {
    try {
      await api.delete(`/offerings/${shiftId}`);
      setShifts((prev) => prev.filter((s) => s.id !== shiftId));
      showToast('Shift plan deleted.', 'info');
    } catch {
      showToast('Could not delete shift plan.', 'error');
    }
  };

  // ================= BOOKS & MAGAZINES (`PRODUCT_STOCK`) CRUD =================
  const createLibraryBook = async (payload) => {
    const copies =
      payload.status === 'All Issued' ? 0 : Math.max(1, Number(payload.copies || 1));
    const res = await api.post(`/businesses/${businessId}/offerings`, {
      offeringType: 'PRODUCT_STOCK',
      title: payload.title,
      price: 0,
      pricingUnit: 'Free Reading',
      status: copies > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK',
      attributes: {
        itemKind: 'LIBRARY_BOOK',
        category: payload.category,
        copies,
      },
    });
    return res.data;
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!newBook.title.trim()) {
      showToast('Please enter the Book or Magazine Title.', 'error');
      return;
    }
    setSavingBook(true);
    try {
      const created = await createLibraryBook({
        title: newBook.title.trim(),
        category: newBook.category,
        copies: newBook.copies,
        status: newBook.status,
      });
      setBooks((prev) => [created, ...prev]);
      setNewBook(EMPTY_BOOK_FORM);
      setAddBookExpanded(false);
      showToast('Book added to your library shelf!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add book.', 'error');
    } finally {
      setSavingBook(false);
    }
  };

  const handleConfirmQuickAddBooks = async (chosenBooks) => {
    setSavingBook(true);
    try {
      const created = await Promise.all(
        chosenBooks.map((c) =>
          createLibraryBook({
            title: c.title,
            category: c.category,
            copies: c.copies,
            status: 'Available',
          })
        )
      );
      setBooks((prev) => [...created, ...prev]);
      setQuickAddOpen(false);
      showToast(
        `Added ${created.length} book${created.length === 1 ? '' : 's'} to your shelf!`
      );
    } catch {
      showToast('Could not add selected books.', 'error');
    } finally {
      setSavingBook(false);
    }
  };

  const handleAdjustBookCopies = async (book, delta) => {
    const cur = Number(book.attributes?.copies ?? 0);
    const nextCopies = Math.max(0, cur + delta);
    try {
      const res = await api.put(`/offerings/${book.id}`, {
        status: nextCopies > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK',
        attributes: { ...(book.attributes || {}), copies: nextCopies },
        expectedVersion: book.version,
      });
      setBooks((prev) => prev.map((b) => (b.id === book.id ? res.data : b)));
    } catch {
      showToast('Could not update book copies.', 'error');
      loadBusinessData();
    }
  };

  const handleToggleBookStatus = async (book) => {
    const curCopies = Number(book.attributes?.copies ?? 0);
    const isCurrentlyAvailable = book.status === 'AVAILABLE' && curCopies > 0;
    const nextAvailable = !isCurrentlyAvailable;
    const nextCopies = nextAvailable ? Math.max(1, curCopies) : 0;

    try {
      const res = await api.put(`/offerings/${book.id}`, {
        status: nextAvailable ? 'AVAILABLE' : 'OUT_OF_STOCK',
        attributes: { ...(book.attributes || {}), copies: nextCopies },
        expectedVersion: book.version,
      });
      setBooks((prev) => prev.map((b) => (b.id === book.id ? res.data : b)));
      showToast(
        `"${book.title}" marked ${nextAvailable ? 'Available' : 'All Issued'}`,
        'info'
      );
    } catch {
      showToast('Could not toggle book status.', 'error');
      loadBusinessData();
    }
  };

  const handleCopyBook = async (book) => {
    try {
      const res = await api.post(`/businesses/${businessId}/offerings`, {
        offeringType: 'PRODUCT_STOCK',
        title: `${book.title} (Copy)`,
        price: 0,
        pricingUnit: 'Free Reading',
        status: book.status,
        attributes: { ...(book.attributes || {}) },
      });
      setBooks((prev) => [res.data, ...prev]);
      showToast('Book copied!');
    } catch {
      showToast('Failed to copy book.', 'error');
    }
  };

  const handleDeleteBook = async (bookId) => {
    try {
      await api.delete(`/offerings/${bookId}`);
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      showToast('Book removed from shelf.', 'info');
    } catch {
      showToast('Could not delete book.', 'error');
    }
  };

  // ================= FACILITIES & RULES =================
  const toggleFacility = (facName) => {
    setRules((prev) => {
      const exists = prev.facilities.includes(facName);
      return {
        ...prev,
        facilities: exists
          ? prev.facilities.filter((f) => f !== facName)
          : [...prev.facilities, facName],
      };
    });
  };

  const handleSaveRules = async () => {
    setSavingRules(true);
    try {
      await patchMetadata({ libraryRules: rules }, 'Facilities & Rules saved!');
    } catch {
      showToast('Failed to save facilities & rules.', 'error');
    } finally {
      setSavingRules(false);
    }
  };

  // ================= 24x7 HOURS TOGGLE =================
  const handleToggle24x7 = async () => {
    const nextVal = !open24x7AllWeek;
    setOpen24x7AllWeek(nextVal);
    setToggling24x7(true);
    try {
      await patchMetadata({ open24x7AllWeek: nextVal });
      if (nextVal) {
        const schedule24x7 = [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
          dayOfWeek,
          opensAt: '00:00:00',
          closesAt: '23:59:00',
          isClosed: false,
        }));
        await api.put(`/businesses/${businessId}/hours`, {
          schedule: schedule24x7,
        });
      }
      showToast(
        nextVal
          ? 'Set to Open 24x7 All Week!'
          : 'Custom daily hours unlocked — set schedule below.',
        'info'
      );
    } catch {
      setOpen24x7AllWeek(!nextVal);
      showToast('Could not save 24x7 hours toggle.', 'error');
    } finally {
      setToggling24x7(false);
    }
  };

  // ================= SHOP INFO & PHOTOS =================
  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append(
        'caption',
        file.name.replace(/\.[^/.]+$/, '').slice(0, 32) || 'Study Hall Photo'
      );
      const res = await api.post(`/businesses/${businessId}/photos/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setGalleryPhotos((prev) => [res.data, ...prev]);
      showToast('Photo uploaded!');
    } catch {
      showToast('Photo upload failed. Use JPG/PNG under 5MB.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = async (photoId) => {
    try {
      await api.delete(`/businesses/${businessId}/photos/${photoId}`);
      setGalleryPhotos((prev) => prev.filter((p) => p.id !== photoId));
      showToast('Photo removed.', 'info');
    } catch {
      showToast('Could not remove photo.', 'error');
    }
  };

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setSavingInfo(true);
    try {
      const nextMetadata = {
        ...(business.metadata || {}),
        libraryStatus: { availability, ownerName: ownerName.trim() },
      };
      const res = await api.put('/businesses/my', {
        name: infoForm.name.trim(),
        category: business.category,
        businessType: 'library',
        description: infoForm.description.trim(),
        address: infoForm.address.trim(),
        latitude: infoForm.latitude,
        longitude: infoForm.longitude,
        phone: infoForm.phone.trim(),
        whatsapp: infoForm.whatsapp.trim(),
        metadata: nextMetadata,
      });
      if (onBusinessUpdated) onBusinessUpdated(res.data);
      showToast('Library Info & GPS Pin saved!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save library info.', 'error');
    } finally {
      setSavingInfo(false);
    }
  };

  // ================= DERIVED VALUES =================
  const currentAvail = useMemo(
    () =>
      AVAILABILITY_MODES.find((m) => m.key === availability) ||
      AVAILABILITY_MODES[0],
    [availability]
  );

  const shiftStats = useMemo(() => {
    const active = shifts.filter((s) => s.status === 'AVAILABLE');
    const totalVacant = active.reduce(
      (sum, s) => sum + (Number(s.attributes?.vacantSeats) || 0),
      0
    );
    return { activeCount: active.length, totalVacant };
  }, [shifts]);

  const bookStats = useMemo(() => {
    const total = books.length;
    const avail = books.filter(
      (b) => b.status === 'AVAILABLE' && Number(b.attributes?.copies ?? 1) > 0
    ).length;
    return { total, avail, issued: total - avail };
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    return books.filter((b) => {
      const cat = b.attributes?.category || 'GATE / Engineering';
      const copies = Number(b.attributes?.copies ?? 0);
      const isAvail = b.status === 'AVAILABLE' && copies > 0;
      const matchesQ =
        !q || b.title.toLowerCase().includes(q) || cat.toLowerCase().includes(q);
      const matchesCat =
        bookCategoryFilter === 'All' || cat === bookCategoryFilter;
      const matchesIssued = !allIssuedOnly || !isAvail;
      return matchesQ && matchesCat && matchesIssued;
    });
  }, [books, bookSearch, bookCategoryFilter, allIssuedOnly]);

  const previewFilteredBooks = useMemo(() => {
    const q = previewBookSearch.trim().toLowerCase();
    return books.filter((b) => {
      const cat = b.attributes?.category || '';
      return (
        !q || b.title.toLowerCase().includes(q) || cat.toLowerCase().includes(q)
      );
    });
  }, [books, previewBookSearch]);

  const activeShifts = useMemo(
    () => shifts.filter((s) => s.status === 'AVAILABLE'),
    [shifts]
  );

  const previewBadges = useMemo(() => {
    const regFeeDisplay =
      rules.regFeeType === 'Custom ₹' && rules.regFeeCustom
        ? `₹${rules.regFeeCustom} Registration`
        : rules.regFeeType === 'No Fee (₹0)'
        ? 'Zero Registration Fee'
        : `${rules.regFeeType} Reg. Fee`;

    const badges = [`${currentAvail.icon} ${currentAvail.label}`];
    if (rules.timingType === 'Open 24x7' || open24x7AllWeek) {
      badges.push('🌙 Open 24x7');
    }
    if (rules.freeTrial.startsWith('Yes')) {
      badges.push('🎁 1-Day Free Trial');
    }
    badges.push(`${regFeeDisplay} • Locker: ${rules.lockerFacility}`);
    return badges;
  }, [currentAvail, rules, open24x7AllWeek]);

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg text-sm font-bold text-white ${
            toast.type === 'error'
              ? 'bg-rose-600'
              : toast.type === 'info'
              ? 'bg-slate-900'
              : 'bg-[#047857]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Library Header Identity & Live Status Pill */}
      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-2xl shrink-0">
            📖
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                {infoForm.name || business?.name}
              </h2>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#ECFDF5] text-[#047857] border border-emerald-200">
                📖 Study Library Portal (6/6)
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {open24x7AllWeek ? 'Open 24x7 All Week' : rules.timingType} •{' '}
              {infoForm.address || business?.address || 'Set address in Info tab'}
            </p>
          </div>
        </div>

        <span
          className={`min-h-[42px] px-4 py-1.5 rounded-2xl text-xs sm:text-sm font-extrabold border-2 flex items-center gap-2 ${currentAvail.pillClass}`}
        >
          <span>{currentAvail.icon}</span>
          <span>{currentAvail.shortNav}</span>
        </span>
      </div>

      {/* 5 Big Icon-Labeled Tabs */}
      <nav
        aria-label="Study library dashboard tabs"
        className="bg-white rounded-2xl border border-emerald-100 shadow-xs p-2 overflow-x-auto"
      >
        <div className="flex items-center gap-2 min-w-max lg:min-w-0 lg:grid lg:grid-cols-5">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[52px] px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#059669] text-white shadow-sm'
                    : 'bg-white text-slate-700 hover:bg-[#ECFDF5] hover:text-[#047857]'
                }`}
              >
                <span className="text-base">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* TAB 1: SEATS & SHIFT PLANS */}
      {activeTab === 'seats' && (
        <div className="space-y-6">
          {/* Top 3 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-[#ECFDF5] rounded-2xl border border-emerald-200 shadow-xs p-4 text-center">
              <div className="text-3xl font-extrabold text-[#047857]">
                {shiftStats.totalVacant}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#047857] mt-0.5">
                Total Vacant Seats (Live)
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-100 shadow-xs p-4 text-center">
              <div className="text-3xl font-extrabold text-[#0F172A]">
                {shiftStats.activeCount}
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
                Active Shift Plans
              </div>
            </div>
            <div
              className={`rounded-2xl border-2 shadow-xs p-4 text-center flex flex-col justify-center ${currentAvail.pillClass}`}
            >
              <div className="text-lg font-extrabold">
                {currentAvail.icon} {currentAvail.shortNav}
              </div>
              <div className="text-xs font-bold opacity-85 mt-0.5">
                Today&apos;s Seat Status
              </div>
            </div>
          </div>

          {/* 1-Tap Seat Availability Bar */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                ⚡ 1-Tap Today&apos;s Seat Availability
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Tap one button to tell students whether seats are available right now.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {AVAILABILITY_MODES.map((m) => {
                const active = availability === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => handleSelectAvailability(m.key)}
                    className={`text-left p-4 rounded-2xl border-2 transition cursor-pointer min-h-[82px] flex flex-col justify-center ${
                      active
                        ? `${m.cardActiveClass} shadow-sm`
                        : 'bg-white border-slate-200 hover:border-emerald-300 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm sm:text-base">
                        {m.icon} {m.label}
                      </span>
                      {active && (
                        <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-white/80">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs opacity-85 mt-1">{m.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expandable + Add New Shift / Seat Plan */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setAddShiftExpanded((v) => !v)}
              className="w-full px-5 sm:px-6 py-4 bg-[#ECFDF5]/80 hover:bg-[#ECFDF5] flex items-center justify-between gap-3 text-left cursor-pointer border-b border-emerald-100"
            >
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  ➕ Add New Shift / Seat Plan
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Add a morning, evening, night, or 24x7 reserved desk plan
                </p>
              </div>
              <span className="min-h-[42px] px-3.5 rounded-xl bg-white border border-emerald-200 text-[#047857] font-bold text-sm flex items-center">
                {addShiftExpanded ? 'Hide ▲' : 'Open ▼'}
              </span>
            </button>

            {addShiftExpanded && (
              <form onSubmit={handleAddShift} className="p-5 sm:p-6 space-y-5">
                {/* 1. Shift / Plan Name + Voice Mic */}
                <div className="space-y-2">
                  <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                    1. Shift / Plan Name
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={newShift.title}
                      onChange={(e) =>
                        setNewShift((s) => ({ ...s, title: e.target.value }))
                      }
                      placeholder="e.g. Afternoon Shift or Exam Special 24x7"
                      className="flex-1 min-h-[52px] px-4 py-3 rounded-xl bg-white border-2 border-slate-200 font-bold text-sm sm:text-base focus:outline-none focus:border-[#059669]"
                    />
                    <VoiceMicButton
                      ariaLabel="Speak shift plan name"
                      onTranscript={(spoken) =>
                        setNewShift((s) => ({
                          ...s,
                          title: s.title ? `${s.title} ${spoken}` : spoken,
                        }))
                      }
                      onError={(msg) => showToast(msg, 'info')}
                    />
                  </div>
                </div>

                {/* 2. Timing + 3. Monthly Fee */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                      2. Shift Timing
                    </label>
                    <input
                      type="text"
                      value={newShift.timing}
                      onChange={(e) =>
                        setNewShift((s) => ({ ...s, timing: e.target.value }))
                      }
                      placeholder="e.g. 6:00 AM – 2:00 PM or 24x7 Access"
                      className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white border-2 border-slate-200 font-semibold text-sm sm:text-base focus:outline-none focus:border-[#059669]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                      3. Monthly Fee (₹)
                    </label>
                    <div className="flex items-center">
                      <span className="min-h-[52px] px-4 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-extrabold text-lg text-slate-700">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={newShift.fee}
                        onChange={(e) =>
                          setNewShift((s) => ({ ...s, fee: e.target.value }))
                        }
                        placeholder="e.g. 900"
                        className="w-full min-h-[52px] px-4 py-3 rounded-r-xl bg-white border-2 border-slate-200 text-lg font-extrabold focus:outline-none focus:border-[#059669]"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Seat Type + 5. Vacant Seats Stepper */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                      4. Seat Type
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SEAT_TYPES.map((st) => {
                        const active = newShift.seatType === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setNewShift((s) => ({ ...s, seatType: st }))
                            }
                            className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                              active
                                ? 'bg-[#059669] border-[#059669] text-white shadow-xs'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                            }`}
                          >
                            {active ? `✓ ${st}` : st}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                      5. Vacant Seats Right Now
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setNewShift((s) => ({
                            ...s,
                            vacantSeats: Math.max(0, s.vacantSeats - 1),
                          }))
                        }
                        aria-label="Decrease vacant seats"
                        className="w-14 h-[52px] rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-200 text-2xl font-extrabold cursor-pointer"
                      >
                        −
                      </button>
                      <div className="flex-1 h-[52px] rounded-xl bg-[#ECFDF5] border-2 border-emerald-200 flex items-center justify-center text-2xl font-extrabold text-[#047857]">
                        {newShift.vacantSeats}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setNewShift((s) => ({
                            ...s,
                            vacantSeats: s.vacantSeats + 1,
                          }))
                        }
                        aria-label="Increase vacant seats"
                        className="w-14 h-[52px] rounded-xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-300 text-2xl font-extrabold text-[#047857] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* 6. Optional Note */}
                <div className="space-y-1.5">
                  <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                    6. Optional Short Note
                  </label>
                  <input
                    type="text"
                    value={newShift.note}
                    onChange={(e) =>
                      setNewShift((s) => ({ ...s, note: e.target.value }))
                    }
                    placeholder="e.g. Includes personal locker & charging point"
                    className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-sm sm:text-base font-medium focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingShift}
                  className="w-full sm:w-auto min-h-[54px] px-8 py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {savingShift ? 'Adding…' : '+ Add Shift Plan'}
                </button>
              </form>
            )}
          </div>

          {/* Shift Plans List */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Your Shift Plans ({shifts.length})
              </h3>
              <span className="text-xs sm:text-sm text-slate-500">
                Tap − / + anytime to update vacant seats live
              </span>
            </div>

            {loadingData ? (
              <div className="h-36 rounded-2xl bg-white border border-emerald-100 animate-pulse" />
            ) : shifts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-emerald-300 p-10 text-center">
                <p className="text-3xl mb-2">🪑</p>
                <p className="font-bold text-slate-800">No shift plans added yet</p>
                <p className="text-sm text-slate-500 mt-1">
                  Open &ldquo;Add New Shift / Seat Plan&rdquo; above to add Morning, Evening, Night, or 24x7 plans.
                </p>
              </div>
            ) : (
              shifts.map((sh) => {
                const isActive = sh.status === 'AVAILABLE';
                const seatType =
                  sh.attributes?.seatType || 'Reserved (Fixed Desk)';
                const isReserved = seatType.startsWith('Reserved');
                const timing = sh.attributes?.timing || '24x7 Access';
                const vacantSeats = Number(sh.attributes?.vacantSeats ?? 0);
                const note = sh.attributes?.note || '';

                return (
                  <div
                    key={sh.id}
                    className={`bg-white rounded-2xl border-2 shadow-sm p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                      !isActive
                        ? 'border-slate-200 bg-slate-50/70'
                        : vacantSeats <= 0
                        ? 'border-amber-200'
                        : 'border-emerald-100'
                    }`}
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-lg font-extrabold text-[#0F172A]">
                          {sh.title}
                        </h4>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            isReserved
                              ? 'bg-emerald-100 text-[#047857]'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {isReserved ? '🔒 Reserved Desk' : '🪑 Unreserved'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                          🕒 {timing}
                        </span>
                        {!isActive && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                            ⏸ Paused
                          </span>
                        )}
                      </div>

                      <div className="text-2xl font-extrabold text-[#047857]">
                        ₹{Number(sh.price).toLocaleString('en-IN')}
                        <span className="text-xs font-semibold text-slate-500">
                          {' '}
                          / month
                        </span>
                      </div>

                      {note && <p className="text-sm text-slate-600">{note}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <div className="flex items-center gap-1.5 bg-slate-50 border-2 border-slate-200 rounded-2xl p-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdjustShiftSeats(sh, -1)}
                          aria-label="Decrease vacant seats"
                          className="w-11 h-11 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xl font-extrabold cursor-pointer"
                        >
                          −
                        </button>
                        <div className="px-2 text-center min-w-[74px]">
                          <div
                            className={`text-lg font-extrabold leading-none ${
                              vacantSeats <= 0 ? 'text-red-600' : 'text-[#047857]'
                            }`}
                          >
                            {vacantSeats}
                          </div>
                          <div className="text-[10px] font-bold text-slate-500 mt-0.5">
                            Vacant Seats
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAdjustShiftSeats(sh, 1)}
                          aria-label="Increase vacant seats"
                          className="w-11 h-11 rounded-xl bg-[#ECFDF5] hover:bg-emerald-200 border border-emerald-300 text-xl font-extrabold text-[#047857] cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleShiftActive(sh)}
                        className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-bold text-sm transition cursor-pointer ${
                          isActive
                            ? 'bg-[#059669] hover:bg-[#047857] border-[#059669] text-white'
                            : 'bg-amber-100 hover:bg-amber-200 border-amber-400 text-amber-900'
                        }`}
                      >
                        {isActive ? '✓ Active' : '⏸ Paused'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyShift(sh)}
                        className="min-h-[48px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-[#047857] text-slate-700 font-bold text-sm cursor-pointer"
                      >
                        📋 Copy
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteShift(sh.id)}
                        aria-label={`Delete ${sh.title}`}
                        className="min-h-[48px] px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm cursor-pointer"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AVAILABLE BOOKS & MAGAZINES */}
      {activeTab === 'books' && (
        <div className="space-y-6">
          {/* Top 3 Stat Cards */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-emerald-100 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {bookStats.total}
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
                Total Books Listed
              </div>
            </div>
            <div className="bg-[#ECFDF5] rounded-2xl border border-emerald-200 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#047857]">
                {bookStats.avail}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#047857] mt-0.5">
                Available to Read
              </div>
            </div>
            <div className="bg-amber-50 rounded-2xl border border-amber-200 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-900">
                {bookStats.issued}
              </div>
              <div className="text-xs sm:text-sm font-bold text-amber-800 mt-0.5">
                All Issued
              </div>
            </div>
          </div>

          {/* Search Bar + Category Pills + All Issued Only */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 space-y-3.5">
            <input
              type="text"
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              placeholder="🔍 Search book title, exam guide, or newspaper..."
              className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base font-medium focus:outline-none focus:border-[#059669]"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBookCategoryFilter('All')}
                className={`min-h-[44px] px-4 py-2 rounded-full border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                  bookCategoryFilter === 'All'
                    ? 'bg-[#059669] border-[#059669] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                }`}
              >
                All
              </button>

              {BOOK_CATEGORIES.map((cat) => {
                const active = bookCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBookCategoryFilter(cat)}
                    className={`min-h-[44px] px-4 py-2 rounded-full border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                      active
                        ? 'bg-[#059669] border-[#059669] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setAllIssuedOnly((v) => !v)}
                className={`min-h-[44px] px-4 py-2 rounded-full border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                  allIssuedOnly
                    ? 'bg-amber-600 border-amber-600 text-white'
                    : 'bg-amber-50 border-amber-200 text-amber-900 hover:border-amber-400'
                }`}
              >
                {allIssuedOnly ? '✓ All Issued Only' : 'All Issued Only'}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setAddBookExpanded((v) => !v)}
              className="min-h-[54px] px-6 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{addBookExpanded ? '▲' : '➕'}</span>
              <span>
                {addBookExpanded
                  ? 'Hide Add Book Form'
                  : '+ Add Book or Magazine'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              className="min-h-[54px] px-6 py-3 rounded-2xl bg-[#ECFDF5] hover:bg-emerald-100 border-2 border-[#059669] text-[#047857] font-extrabold text-base shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <span>⚡</span>
              <span>Quick Add Common Books</span>
            </button>
          </div>

          {/* Expandable + Add Book or Magazine Card */}
          {addBookExpanded && (
            <form
              onSubmit={handleAddBook}
              className="bg-white rounded-2xl border-2 border-[#059669]/40 shadow-sm p-5 sm:p-6 space-y-5"
            >
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  ➕ Add Book or Magazine to Shelf
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Let students see which exam books and newspapers are free to read in your library.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-[#0F172A]">
                  1. Book / Magazine Title
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    type="text"
                    value={newBook.title}
                    onChange={(e) =>
                      setNewBook((b) => ({ ...b, title: e.target.value }))
                    }
                    placeholder="e.g. GATE CS Made Easy Notes or The Hindu Newspaper"
                    className="flex-1 min-h-[52px] px-4 py-3 rounded-xl bg-white border-2 border-slate-200 font-bold text-sm sm:text-base focus:outline-none focus:border-[#059669]"
                  />
                  <VoiceMicButton
                    ariaLabel="Speak book or magazine title"
                    onTranscript={(spoken) =>
                      setNewBook((b) => ({
                        ...b,
                        title: b.title ? `${b.title} ${spoken}` : spoken,
                      }))
                    }
                    onError={(msg) => showToast(msg, 'info')}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-[#0F172A]">
                  2. Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {BOOK_CATEGORIES.map((cat) => {
                    const active = newBook.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setNewBook((b) => ({ ...b, category: cat }))
                        }
                        className={`min-h-[46px] px-4 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                          active
                            ? 'bg-[#059669] border-[#059669] text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        {active ? `✓ ${cat}` : cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-[#0F172A]">
                    3. Copies Available
                  </label>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setNewBook((b) => ({
                          ...b,
                          copies: Math.max(0, b.copies - 1),
                        }))
                      }
                      className="w-14 h-[50px] rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-200 text-2xl font-extrabold cursor-pointer"
                    >
                      −
                    </button>
                    <div className="flex-1 h-[50px] rounded-xl bg-[#ECFDF5] border-2 border-emerald-200 flex items-center justify-center text-xl font-extrabold text-[#047857]">
                      {newBook.copies}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setNewBook((b) => ({ ...b, copies: b.copies + 1 }))
                      }
                      className="w-14 h-[50px] rounded-xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-300 text-2xl font-extrabold text-[#047857] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-[#0F172A]">
                    4. Reading Status
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {['Available', 'All Issued'].map((st) => {
                      const active = newBook.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            setNewBook((b) => ({ ...b, status: st }))
                          }
                          className={`min-h-[50px] px-3 py-2 rounded-xl border-2 font-bold text-sm transition cursor-pointer ${
                            active
                              ? st === 'Available'
                                ? 'bg-[#059669] border-[#059669] text-white'
                                : 'bg-amber-600 border-amber-600 text-white'
                              : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          {active ? `✓ ${st}` : st}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingBook}
                className="w-full sm:w-auto min-h-[52px] px-8 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer disabled:opacity-60"
              >
                {savingBook ? 'Adding…' : '+ Add to Library Shelf'}
              </button>
            </form>
          )}

          {/* Books & Magazines List */}
          <div className="space-y-3.5">
            <h3 className="text-lg font-extrabold text-[#0F172A] px-1">
              Shelf Books &amp; Magazines ({filteredBooks.length})
            </h3>

            {loadingData ? (
              <div className="h-32 rounded-2xl bg-white border border-emerald-100 animate-pulse" />
            ) : filteredBooks.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-emerald-300 p-10 text-center">
                <p className="text-3xl mb-2">📚</p>
                <p className="font-bold text-slate-800">
                  No books match your filter
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Add books above or tap &ldquo;Quick Add Common Books&rdquo;.
                </p>
              </div>
            ) : (
              filteredBooks.map((b) => {
                const copies = Number(b.attributes?.copies ?? 0);
                const category =
                  b.attributes?.category || 'GATE / Engineering';
                const isAvail = b.status === 'AVAILABLE' && copies > 0;

                return (
                  <div
                    key={b.id}
                    className={`bg-white rounded-2xl border-2 shadow-xs p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                      isAvail
                        ? 'border-emerald-100'
                        : 'border-amber-200 bg-amber-50/20'
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold">
                        {category}
                      </span>
                      <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                        {b.title}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <div className="flex items-center gap-1.5 bg-slate-50 border-2 border-slate-200 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => handleAdjustBookCopies(b, -1)}
                          aria-label="Decrease copies"
                          className="w-10 h-10 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xl font-extrabold cursor-pointer"
                        >
                          −
                        </button>
                        <div className="px-2 text-center min-w-[56px]">
                          <div className="text-base font-extrabold text-[#0F172A] leading-none">
                            {copies}
                          </div>
                          <div className="text-[10px] font-bold text-slate-500 mt-0.5">
                            Copies
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAdjustBookCopies(b, 1)}
                          aria-label="Increase copies"
                          className="w-10 h-10 rounded-lg bg-[#ECFDF5] hover:bg-emerald-200 border border-emerald-300 text-xl font-extrabold text-[#047857] cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleBookStatus(b)}
                        className={`min-h-[46px] px-4 py-2 rounded-xl border-2 font-bold text-sm transition cursor-pointer ${
                          isAvail
                            ? 'bg-[#059669] hover:bg-[#047857] border-[#059669] text-white'
                            : 'bg-amber-100 hover:bg-amber-200 border-amber-400 text-amber-900'
                        }`}
                      >
                        {isAvail ? '✓ Available' : '⏳ All Issued'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyBook(b)}
                        className="min-h-[46px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-[#047857] text-slate-700 font-bold text-sm cursor-pointer"
                      >
                        📋 Copy
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteBook(b.id)}
                        aria-label={`Delete ${b.title}`}
                        className="min-h-[46px] px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm cursor-pointer"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FACILITIES & RULES */}
      {activeTab === 'facilities' && (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-7">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
              ✨ Library Facilities &amp; Rules
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Tap the options that match your reading room. Zero technical forms.
            </p>
          </div>

          <OptionGroup
            label="1. Timing Type"
            options={['Open 24x7', 'Fixed Shifts Only']}
            value={rules.timingType}
            onChange={(timingType) =>
              setRules((r) => ({ ...r, timingType }))
            }
          />

          <OptionGroup
            label="2. Free Demo / Trial Day?"
            options={['Yes (1 Day Free)', 'No']}
            value={rules.freeTrial}
            onChange={(freeTrial) => setRules((r) => ({ ...r, freeTrial }))}
          />

          <div className="space-y-3">
            <OptionGroup
              label="3. Registration Fee"
              options={[
                'No Fee (₹0)',
                '₹100 One-Time',
                '₹200 One-Time',
                'Custom ₹',
              ]}
              value={rules.regFeeType}
              onChange={(regFeeType) =>
                setRules((r) => ({ ...r, regFeeType }))
              }
            />
            {rules.regFeeType === 'Custom ₹' && (
              <div className="sm:max-w-xs flex items-center pt-1">
                <span className="min-h-[48px] px-4 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-bold text-slate-700">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  value={rules.regFeeCustom}
                  onChange={(e) =>
                    setRules((r) => ({ ...r, regFeeCustom: e.target.value }))
                  }
                  placeholder="e.g. 150"
                  className="w-full min-h-[48px] px-4 py-2 rounded-r-xl bg-white border-2 border-slate-200 font-bold text-base focus:outline-none focus:border-[#059669]"
                />
              </div>
            )}
          </div>

          <OptionGroup
            label="4. Locker Facility"
            options={['Free Included', 'Extra ₹100/mo', 'Not Available']}
            value={rules.lockerFacility}
            onChange={(lockerFacility) =>
              setRules((r) => ({ ...r, lockerFacility }))
            }
          />

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
              5. Tap Study Facilities Available in Your Library
            </label>
            <div className="flex flex-wrap gap-2.5">
              {ALL_FACILITIES.map((f) => {
                const selected = rules.facilities.includes(f.name);
                return (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => toggleFacility(f.name)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-full border-2 font-bold text-sm transition cursor-pointer flex items-center gap-2 ${
                      selected
                        ? 'bg-[#ECFDF5] border-[#059669] text-[#047857]'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                    }`}
                  >
                    <span>{f.icon}</span>
                    <span>{f.name}</span>
                    <span className="text-xs font-extrabold">
                      {selected ? '✓' : '+'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <button
              type="button"
              disabled={savingRules}
              onClick={handleSaveRules}
              className="w-full sm:w-auto min-h-[52px] px-8 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer disabled:opacity-60"
            >
              {savingRules ? 'Saving…' : '✓ Save Facilities & Rules'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: HOURS & NOTICES */}
      {activeTab === 'hours' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  🕒 Weekly Opening Hours
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Turn on 24x7 All Week or set custom timings per day.
                </p>
              </div>
              <button
                type="button"
                disabled={toggling24x7}
                onClick={handleToggle24x7}
                className={`min-h-[46px] px-4 py-2 rounded-xl border-2 font-extrabold text-sm transition cursor-pointer disabled:opacity-60 ${
                  open24x7AllWeek
                    ? 'bg-[#059669] border-[#059669] text-white shadow-sm'
                    : 'bg-white border-emerald-300 text-[#047857] hover:bg-[#ECFDF5]'
                }`}
              >
                {open24x7AllWeek
                  ? '✓ Open 24x7 All Week (ON)'
                  : 'Open 24x7 All Week (OFF)'}
              </button>
            </div>

            {open24x7AllWeek && (
              <div className="p-5 rounded-2xl bg-[#ECFDF5] border-2 border-emerald-200 flex items-center gap-3.5">
                <span className="text-3xl">🌙</span>
                <div>
                  <p className="font-extrabold text-[#047857] text-base">
                    Open 24 Hours, All 7 Days (Mon – Sun)
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    Students see a &ldquo;24x7 Open&rdquo; badge on your library page. Tap the button above if you want to set specific daily open/close times.
                  </p>
                </div>
              </div>
            )}
          </div>

          {!open24x7AllWeek && (
            <WeeklyOpeningHoursEditor
              businessId={businessId}
              onSaved={() => showToast('Weekly opening hours saved!')}
            />
          )}

          <NoticeComposer
            businessId={businessId}
            templates={LIBRARY_NOTICE_TEMPLATES}
            offerings={[...shifts, ...books]}
            onUpdatesChanged={setNotices}
          />
        </div>
      )}

      {/* TAB 5: SHOP INFO, PHOTOS & GPS */}
      {activeTab === 'info' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveInfo}
            className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-5"
          >
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Library Details &amp; Contact
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Keep your phone/WhatsApp and address accurate for campus students.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#0F172A]">
                  Library Name *
                </label>
                <input
                  type="text"
                  required
                  value={infoForm.name}
                  onChange={(e) =>
                    setInfoForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-base focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#0F172A]">
                  Owner Name
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Vinod Tiwari"
                  className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-base focus:outline-none focus:border-[#059669]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#0F172A]">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={infoForm.phone}
                  onChange={(e) =>
                    setInfoForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-base focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#0F172A]">
                  WhatsApp Number for Seat Inquiries
                </label>
                <input
                  type="tel"
                  value={infoForm.whatsapp}
                  onChange={(e) =>
                    setInfoForm((f) => ({ ...f, whatsapp: e.target.value }))
                  }
                  className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-base focus:outline-none focus:border-[#059669]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-[#0F172A]">
                Address &amp; Landmark *
              </label>
              <input
                type="text"
                required
                value={infoForm.address}
                onChange={(e) =>
                  setInfoForm((f) => ({ ...f, address: e.target.value }))
                }
                className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-base focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-[#0F172A]">
                  About Study Hall
                </label>
                <VoiceMicButton
                  compact
                  ariaLabel="Speak about your study library"
                  onTranscript={(spoken) =>
                    setInfoForm((f) => ({
                      ...f,
                      description: f.description
                        ? `${f.description} ${spoken}`
                        : spoken,
                    }))
                  }
                  onError={(msg) => showToast(msg, 'info')}
                />
              </div>
              <textarea
                rows={3}
                value={infoForm.description}
                onChange={(e) =>
                  setInfoForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Quiet AC reading room, reserved desks with charging sockets, high-speed Wi-Fi..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-sm focus:outline-none focus:border-[#059669]"
              />
            </div>

            <LocationPickerMap
              lat={infoForm.latitude}
              lng={infoForm.longitude}
              pinLabel={infoForm.name || 'Study Library'}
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
              className="w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-60"
            >
              {savingInfo ? 'Saving…' : '✓ Save Info & GPS'}
            </button>
          </form>

          {/* Study Hall, AC Cabin & Paper Fee Chart Photos */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  📷 Study Hall, AC Cabin &amp; Paper Fee Chart Photos
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Clear photos of your desks, chairs, lockers, and printed fee board bring more student visits.
                </p>
              </div>
              <label className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-sm cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                <span>{uploadingPhoto ? 'Uploading…' : '+ Upload Photos'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingPhoto}
                  onChange={handleUploadPhoto}
                  className="hidden"
                />
              </label>
            </div>

            {galleryPhotos.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center bg-[#F4FBF7] rounded-xl border border-emerald-100">
                No study hall or cabin photos uploaded yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {galleryPhotos.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs"
                  >
                    <img
                      src={p.publicUrl}
                      alt={p.caption || 'Study library photo'}
                      className="w-full h-44 object-cover bg-emerald-50"
                    />
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-800 truncate">
                        {p.caption || 'Library Photo'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(p.id)}
                        className="min-h-[38px] px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Add Common Books Modal */}
      <QuickAddBooksModal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onConfirm={handleConfirmQuickAddBooks}
        saving={savingBook}
      />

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
          openNow: availability !== 'full',
        }}
        badges={previewBadges}
        facilities={rules.facilities}
        activeNotice={notices[0] || null}
      >
        {/* Shift Plans & Live Seat Availability */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
          <h4 className="font-extrabold text-slate-900 text-base">
            🪑 Shift Plans &amp; Live Seat Availability ({activeShifts.length})
          </h4>
          {activeShifts.length === 0 ? (
            <p className="text-xs text-slate-500">No active shift plans yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeShifts.map((sh) => {
                const seatType =
                  sh.attributes?.seatType || 'Reserved (Fixed Desk)';
                const timing = sh.attributes?.timing || '24x7 Access';
                const vacantSeats = Number(sh.attributes?.vacantSeats ?? 0);
                const note = sh.attributes?.note || '';

                return (
                  <div
                    key={sh.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-slate-900 text-sm">
                          {sh.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] text-[10px] font-extrabold">
                          {seatType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">🕒 {timing}</p>
                      {note && (
                        <p className="text-xs text-slate-600 mt-0.5">{note}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-base font-extrabold text-[#4F46E5]">
                        ₹{Number(sh.price).toLocaleString('en-IN')}
                        <span className="text-[11px] font-normal text-slate-500">
                          /mo
                        </span>
                      </span>
                      <span
                        className={`block text-[11px] font-extrabold mt-0.5 ${
                          vacantSeats > 0 ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {vacantSeats > 0
                          ? `🟢 ${vacantSeats} Seats Vacant`
                          : '🔴 Shift Full'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Searchable Books & Magazines Available Here */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
          <h4 className="font-extrabold text-slate-900 text-base">
            📚 Books &amp; Magazines Available Here ({previewFilteredBooks.length})
          </h4>
          <input
            type="text"
            value={previewBookSearch}
            onChange={(e) => setPreviewBookSearch(e.target.value)}
            placeholder="🔍 Search GATE, UPSC, B.Tech books or newspapers..."
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border-2 border-indigo-100 text-sm font-medium focus:outline-none focus:border-[#4F46E5]"
          />
          {previewFilteredBooks.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              No matching books found on shelf.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {previewFilteredBooks.map((b) => {
                const copies = Number(b.attributes?.copies ?? 0);
                const category = b.attributes?.category || 'General';
                const avail = b.status === 'AVAILABLE' && copies > 0;

                return (
                  <div
                    key={b.id}
                    className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${
                      avail ? '' : 'opacity-65'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{b.title}</p>
                      <p className="text-xs text-slate-500">{category}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold shrink-0 ${
                        avail
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {avail ? `Available (${copies})` : 'All Issued'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Uploaded Photos Strip */}
        {galleryPhotos.length > 0 && (
          <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-2.5">
            <h4 className="font-extrabold text-slate-900 text-sm">
              📷 Study Hall Photos
            </h4>
            <div className="grid grid-cols-3 gap-2.5">
              {galleryPhotos.map((p) => (
                <img
                  key={p.id}
                  src={p.publicUrl}
                  alt={p.caption || 'Study hall'}
                  className="w-full h-24 object-cover rounded-xl border border-slate-200"
                />
              ))}
            </div>
          </div>
        )}
      </StudentPreviewModal>
    </div>
  );
}
