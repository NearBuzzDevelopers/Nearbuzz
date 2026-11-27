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
  { id: 'books', icon: '📚', label: 'Books Catalog' },
  { id: 'stationery', icon: '✏️', label: 'Stationery & Bundles' },
  { id: 'print', icon: '🖨️', label: 'Print Add-On' },
  { id: 'policies', icon: '⚙️', label: 'Policies & Hours' },
  { id: 'info', icon: '📍', label: 'Shop Info & GPS' },
];

const COURSE_TAGS = [
  'Engineering / B.Tech',
  'Medical',
  'Competitive (GATE/SSC/UPSC)',
  'General College',
];

const BOOK_CONDITIONS = ['New Book', 'Second-Hand (Used)'];
const BOOK_FILTERS = ['All', 'New', 'Second-Hand', 'Out of Stock Only'];

const SELL_AS_OPTIONS = [
  { key: 'Single Item', label: 'Single Item' },
  { key: 'Pack', label: 'Pack (e.g. Pack of 6)' },
  { key: 'Combo Bundle', label: 'Combo Bundle' },
];

const QUICK_ADD_STARTER = [
  { id: 'qa1', name: 'Classmate Register Pack of 6', sellAs: 'Pack', packSize: 'Pack of 6 Notebooks', price: 320 },
  { id: 'qa2', name: 'Blue/Black Pens Pack of 10', sellAs: 'Pack', packSize: 'Pack of 10 Pens', price: 85 },
  { id: 'qa3', name: 'Practical Lab File', sellAs: 'Single Item', packSize: '1 Hardbound File', price: 45 },
  { id: 'qa4', name: 'Scientific Calculator fx-991EX', sellAs: 'Single Item', packSize: 'Original with Warranty', price: 1150 },
  { id: 'qa5', name: 'Mini Drafter + Sheet Tube', sellAs: 'Combo Bundle', packSize: 'Drafter + Plastic Container', price: 420 },
  { id: 'qa6', name: 'Lab Coat / Apron', sellAs: 'Single Item', packSize: 'White Cotton (M/L/XL)', price: 280 },
  { id: 'qa7', name: 'Sticky Notes + Highlighter Combo', sellAs: 'Combo Bundle', packSize: '4 Highlighters + 2 Pads', price: 140 },
  { id: 'qa8', name: 'Exam Writing Pad', sellAs: 'Single Item', packSize: 'Transparent Clip Board', price: 80 },
];

const STARTER_PRINT_RATES = [
  { title: 'B&W Print / Xerox (Single Side)', price: 2, pricingUnit: 'Per Page' },
  { title: 'B&W Print / Xerox (Back-to-Back)', price: 3, pricingUnit: 'Per Page' },
  { title: 'Color Print', price: 10, pricingUnit: 'Per Page' },
  { title: 'Spiral Binding', price: 35, pricingUnit: 'Per Copy' },
  { title: 'A4 Lamination', price: 20, pricingUnit: 'Per Sheet' },
];

const ALL_FACILITIES = [
  'Buyback Guarantee',
  'Exam Guides & Notes',
  'Drafting & Drawing Tools',
  'Lab Coats / Aprons',
  'Home Delivery',
  'WhatsApp Order',
  'UPI Accepted',
];

const BOOKS_NOTICE_TEMPLATES = [
  'New Semester Books Arrived! 50% Buyback on Old Books',
  'We Buy Second-Hand B.Tech & Exam Books Today',
  'Exam Combo: 6 Registers + 5 Pens for ₹299',
];

const DEFAULT_POLICIES = {
  mainFocus: 'Engineering',
  secondHand: 'Buy & Sell Both',
  buybackPolicy: '50% Buyback After Semester',
  facilities: [
    'Buyback Guarantee',
    'Exam Guides & Notes',
    'Drafting & Drawing Tools',
    'Lab Coats / Aprons',
    'WhatsApp Order',
    'UPI Accepted',
  ],
};

const EMPTY_BOOK_FORM = {
  title: '',
  courseTag: 'Engineering / B.Tech',
  condition: 'New Book',
  price: '',
  qty: 1,
  buyback: true,
};

const EMPTY_STATIONERY_FORM = {
  title: '',
  sellAs: 'Single Item',
  packSize: '',
  price: '',
};

function OptionPillGroup({ label, options, value, onChange }) {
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

function QuickAddChecklistModal({ open, onClose, onConfirm, saving }) {
  const [items, setItems] = useState(() =>
    QUICK_ADD_STARTER.map((i) => ({ ...i, checked: false }))
  );

  if (!open) return null;

  const selectedItems = items.filter((i) => i.checked);

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  };

  const updatePrice = (id, val) => {
    const parsed = parseFloat(val);
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, price: Number.isNaN(parsed) ? 0 : parsed } : i
      )
    );
  };

  const handleConfirm = async () => {
    if (selectedItems.length === 0) return;
    await onConfirm(selectedItems);
    setItems(QUICK_ADD_STARTER.map((i) => ({ ...i, checked: false })));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="bg-[#059669] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              1-Tap Starter Checklist
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold mt-1">
              ⚡ Quick Add Common Stationery
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick add modal"
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-lg flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 bg-slate-50">
          {items.map((qa) => (
            <div
              key={qa.id}
              className={`p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 ${
                qa.checked
                  ? 'border-[#059669] bg-[#ECFDF5]/60'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <label className="flex items-center gap-3 flex-1 cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={qa.checked}
                  onChange={() => toggleItem(qa.id)}
                  className="w-5 h-5 accent-[#059669] rounded cursor-pointer shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#0F172A] truncate">
                    {qa.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {qa.sellAs} • {qa.packSize}
                  </div>
                </div>
              </label>
              <div className="flex items-center shrink-0">
                <span className="min-h-[40px] px-2.5 flex items-center rounded-l-xl bg-slate-100 border border-r-0 border-slate-300 font-bold text-xs text-slate-700">
                  ₹
                </span>
                <input
                  type="number"
                  min="1"
                  value={qa.price}
                  onChange={(e) => updatePrice(qa.id, e.target.value)}
                  aria-label={`Price for ${qa.name}`}
                  className="w-20 min-h-[40px] px-2.5 py-1 rounded-r-xl bg-white border border-slate-300 font-extrabold text-sm text-[#065F46]"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-bold text-slate-600">
            {selectedItems.length} item{selectedItems.length === 1 ? '' : 's'} selected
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
              disabled={saving || selectedItems.length === 0}
              onClick={handleConfirm}
              className="flex-1 sm:flex-none min-h-[46px] px-6 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Adding…' : '+ Add Selected Items'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Books & Stationery Vendor Dashboard (4/6) matching the Emerald Green reference UI.
 * All books, stationery bundles, optional Print Add-On rates, policies, hours,
 * notices, photos, and GPS coordinates persist to backend/DB across reloads.
 */
export default function BooksDashboard({
  business,
  onBusinessUpdated,
  previewOpen,
  onClosePreview,
}) {
  const [activeTab, setActiveTab] = useState('books');
  const [toast, setToast] = useState(null);

  const meta = business?.metadata || {};

  // Persisted Policies & Optional Print Add-On metadata
  const [policies, setPolicies] = useState(() => ({
    ...DEFAULT_POLICIES,
    ...(meta.booksPolicies || {}),
    facilities: meta.booksPolicies?.facilities || DEFAULT_POLICIES.facilities,
  }));

  const [printAddon, setPrintAddon] = useState(() => ({
    enabled: meta.printAddon?.enabled ?? false,
    whatsappPdfAccepted: meta.printAddon?.whatsappPdfAccepted ?? true,
  }));

  // Offerings split cleanly into Books, Stationery, and Print Add-On rates
  const [books, setBooks] = useState([]);
  const [stationery, setStationery] = useState([]);
  const [printRates, setPrintRates] = useState([]);
  const [editedPrintPrices, setEditedPrintPrices] = useState({});
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Filters & Form states
  const [bookSearch, setBookSearch] = useState('');
  const [bookFilter, setBookFilter] = useState('All');
  const [addBookExpanded, setAddBookExpanded] = useState(false);
  const [newBook, setNewBook] = useState(EMPTY_BOOK_FORM);

  const [stationerySearch, setStationerySearch] = useState('');
  const [stationeryOutOfStockOnly, setStationeryOutOfStockOnly] = useState(false);
  const [addStationeryExpanded, setAddStationeryExpanded] = useState(false);
  const [newStationery, setNewStationery] = useState(EMPTY_STATIONERY_FORM);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const [previewSearch, setPreviewSearch] = useState('');

  // Photos, Notices, Schedule
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [notices, setNotices] = useState([]);
  const [weeklySchedule, setWeeklySchedule] = useState([]);

  // Saving flags
  const [savingBook, setSavingBook] = useState(false);
  const [savingStationery, setSavingStationery] = useState(false);
  const [savingPrint, setSavingPrint] = useState(false);
  const [savingPolicies, setSavingPolicies] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);

  // Shop Info form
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
    window.clearTimeout(window.__booksToastTimer);
    window.__booksToastTimer = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const businessId = business?.id;

  const loadBusinessData = useCallback(async () => {
    if (!businessId) return;
    setLoadingCatalog(true);
    try {
      const [offeringsRes, photosRes, updatesRes, hoursRes] = await Promise.all([
        api.get(`/businesses/${businessId}/offerings`),
        api.get(`/businesses/${businessId}/photos`),
        api.get(`/businesses/${businessId}/updates`),
        api.get(`/businesses/${businessId}/hours`),
      ]);
      const allOfferings = offeringsRes.data || [];
      const bookRows = allOfferings.filter(
        (o) =>
          o.offeringType === 'PRODUCT_STOCK' &&
          (o.attributes?.itemKind === 'BOOK' || Boolean(o.attributes?.condition))
      );
      const statRows = allOfferings.filter(
        (o) =>
          o.offeringType === 'PRODUCT_STOCK' &&
          o.attributes?.itemKind !== 'BOOK' &&
          !o.attributes?.condition
      );
      const printRows = allOfferings.filter(
        (o) => o.offeringType === 'PRINT_SERVICE'
      );

      setBooks(bookRows);
      setStationery(statRows);
      setPrintRates(printRows);
      setEditedPrintPrices(
        Object.fromEntries(printRows.map((r) => [r.id, String(r.price ?? '')]))
      );

      const shopPhotos = (photosRes.data || []).filter(
        (p) =>
          !p.caption?.startsWith('Menu:') &&
          !p.caption?.startsWith('Room:') &&
          !p.caption?.startsWith('RateCard:')
      );
      setGalleryPhotos(shopPhotos);
      setNotices(updatesRes.data || []);
      setWeeklySchedule(hoursRes.data?.schedule || []);
    } catch {
      showToast('Could not load catalog or shop photos.', 'error');
    } finally {
      setLoadingCatalog(false);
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

  // ================= BOOKS CATALOG CRUD =================
  const handleAddBook = async (e) => {
    e.preventDefault();
    const priceNum = parseFloat(newBook.price);
    if (!newBook.title.trim()) {
      showToast('Please enter the Book Title & Author.', 'error');
      return;
    }
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      showToast('Please enter a valid Price in ₹.', 'error');
      return;
    }
    setSavingBook(true);
    try {
      const res = await api.post(`/businesses/${businessId}/offerings`, {
        offeringType: 'PRODUCT_STOCK',
        title: newBook.title.trim(),
        price: priceNum,
        pricingUnit: newBook.condition,
        status: newBook.qty > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK',
        attributes: {
          itemKind: 'BOOK',
          courseTag: newBook.courseTag,
          condition: newBook.condition,
          qty: newBook.qty,
          buyback: newBook.buyback,
        },
      });
      setBooks((prev) => [res.data, ...prev]);
      setNewBook(EMPTY_BOOK_FORM);
      setAddBookExpanded(false);
      showToast('Book added to your catalog!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add book.', 'error');
    } finally {
      setSavingBook(false);
    }
  };

  const handleAdjustBookQty = async (book, delta) => {
    const currentQty = Number(book.attributes?.qty ?? (book.status === 'AVAILABLE' ? 1 : 0));
    const nextQty = Math.max(0, currentQty + delta);
    const nextStatus = nextQty > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK';
    try {
      const res = await api.put(`/offerings/${book.id}`, {
        status: nextStatus,
        attributes: { ...(book.attributes || {}), itemKind: 'BOOK', qty: nextQty },
        expectedVersion: book.version,
      });
      setBooks((prev) => prev.map((b) => (b.id === book.id ? res.data : b)));
    } catch {
      showToast('Could not update stock copies.', 'error');
      loadBusinessData();
    }
  };

  const handleToggleBookStock = async (book) => {
    const isCurrentlyAvailable =
      book.status === 'AVAILABLE' && Number(book.attributes?.qty ?? 1) > 0;
    const nextInStock = !isCurrentlyAvailable;
    const prevQty = Number(book.attributes?.qty ?? 0);
    const nextQty = nextInStock ? Math.max(1, prevQty) : 0;

    try {
      const res = await api.put(`/offerings/${book.id}`, {
        status: nextInStock ? 'AVAILABLE' : 'OUT_OF_STOCK',
        attributes: { ...(book.attributes || {}), itemKind: 'BOOK', qty: nextQty },
        expectedVersion: book.version,
      });
      setBooks((prev) => prev.map((b) => (b.id === book.id ? res.data : b)));
      showToast(
        nextInStock ? `"${book.title}" marked In Stock` : `"${book.title}" marked Out of Stock`,
        'info'
      );
    } catch {
      showToast('Could not toggle stock status.', 'error');
      loadBusinessData();
    }
  };

  const handleCopyBook = async (book) => {
    try {
      const res = await api.post(`/businesses/${businessId}/offerings`, {
        offeringType: 'PRODUCT_STOCK',
        title: `${book.title} (Copy)`,
        price: book.price,
        pricingUnit: book.pricingUnit || 'New Book',
        status: book.status,
        attributes: { ...(book.attributes || {}), itemKind: 'BOOK' },
      });
      setBooks((prev) => [res.data, ...prev]);
      showToast('Book copied for fast editing!');
    } catch {
      showToast('Failed to copy book.', 'error');
    }
  };

  const handleDeleteBook = async (bookId) => {
    try {
      await api.delete(`/offerings/${bookId}`);
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      showToast('Book removed from catalog.', 'info');
    } catch {
      showToast('Could not remove book.', 'error');
    }
  };

  // ================= STATIONERY & BUNDLES CRUD =================
  const createStationeryRow = async (payload) => {
    const res = await api.post(`/businesses/${businessId}/offerings`, {
      offeringType: 'PRODUCT_STOCK',
      title: payload.title,
      price: Number(payload.price),
      pricingUnit: payload.sellAs,
      status: 'AVAILABLE',
      attributes: {
        itemKind: 'STATIONERY',
        sellAs: payload.sellAs,
        packSize: payload.packSize || payload.sellAs,
      },
    });
    return res.data;
  };

  const handleAddStationery = async (e) => {
    e.preventDefault();
    const priceNum = parseFloat(newStationery.price);
    if (!newStationery.title.trim()) {
      showToast('Please enter the Item Name.', 'error');
      return;
    }
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      showToast('Please enter a valid Price in ₹.', 'error');
      return;
    }
    setSavingStationery(true);
    try {
      const created = await createStationeryRow({
        title: newStationery.title.trim(),
        sellAs: newStationery.sellAs,
        packSize: newStationery.packSize.trim(),
        price: priceNum,
      });
      setStationery((prev) => [created, ...prev]);
      setNewStationery(EMPTY_STATIONERY_FORM);
      setAddStationeryExpanded(false);
      showToast('Stationery item added!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add item.', 'error');
    } finally {
      setSavingStationery(false);
    }
  };

  const handleConfirmQuickAdd = async (selectedItems) => {
    setSavingStationery(true);
    try {
      const created = await Promise.all(
        selectedItems.map((item) =>
          createStationeryRow({
            title: item.name,
            sellAs: item.sellAs,
            packSize: item.packSize,
            price: item.price || 10,
          })
        )
      );
      setStationery((prev) => [...created, ...prev]);
      setQuickAddOpen(false);
      showToast(
        `Added ${created.length} stationery item${created.length === 1 ? '' : 's'}!`
      );
    } catch {
      showToast('Could not add selected items.', 'error');
    } finally {
      setSavingStationery(false);
    }
  };

  const handleToggleStationeryStock = async (item) => {
    const nextStatus = item.status === 'AVAILABLE' ? 'OUT_OF_STOCK' : 'AVAILABLE';
    try {
      const res = await api.put(`/offerings/${item.id}`, {
        status: nextStatus,
        expectedVersion: item.version,
      });
      setStationery((prev) => prev.map((s) => (s.id === item.id ? res.data : s)));
      showToast(
        nextStatus === 'AVAILABLE' ? 'Marked In Stock' : 'Marked Out of Stock',
        'info'
      );
    } catch {
      showToast('Could not update stock.', 'error');
      loadBusinessData();
    }
  };

  const handleCopyStationery = async (item) => {
    try {
      const res = await api.post(`/businesses/${businessId}/offerings`, {
        offeringType: 'PRODUCT_STOCK',
        title: `${item.title} (Copy)`,
        price: item.price,
        pricingUnit: item.pricingUnit || 'Single Item',
        status: item.status || 'AVAILABLE',
        attributes: { ...(item.attributes || {}), itemKind: 'STATIONERY' },
      });
      setStationery((prev) => [res.data, ...prev]);
      showToast('Stationery item copied!');
    } catch {
      showToast('Could not copy item.', 'error');
    }
  };

  const handleDeleteStationery = async (id) => {
    try {
      await api.delete(`/offerings/${id}`);
      setStationery((prev) => prev.filter((s) => s.id !== id));
      showToast('Stationery item deleted.', 'info');
    } catch {
      showToast('Could not delete item.', 'error');
    }
  };

  // ================= OPTIONAL PRINT ADD-ON =================
  const handleTogglePrintAddon = async () => {
    const next = { ...printAddon, enabled: !printAddon.enabled };
    setPrintAddon(next);
    try {
      await patchMetadata(
        { printAddon: next },
        next.enabled
          ? 'Print Add-On turned ON — students can now see your print rates!'
          : 'Print Add-On turned OFF — hidden from students.'
      );
    } catch {
      setPrintAddon(printAddon);
      showToast('Could not save Print Add-On toggle.', 'error');
    }
  };

  const handleToggleWhatsappPdf = async () => {
    const next = {
      ...printAddon,
      whatsappPdfAccepted: !printAddon.whatsappPdfAccepted,
    };
    setPrintAddon(next);
    try {
      await patchMetadata(
        { printAddon: next },
        next.whatsappPdfAccepted
          ? 'WhatsApp PDF Print badge enabled!'
          : 'WhatsApp PDF Print badge turned off.'
      );
    } catch {
      setPrintAddon(printAddon);
      showToast('Could not update setting.', 'error');
    }
  };

  const handleLoadStarterPrintRates = async () => {
    setSavingPrint(true);
    try {
      const created = await Promise.all(
        STARTER_PRINT_RATES.map((r) =>
          api
            .post(`/businesses/${businessId}/offerings`, {
              offeringType: 'PRINT_SERVICE',
              title: r.title,
              price: r.price,
              pricingUnit: r.pricingUnit,
              status: 'AVAILABLE',
              attributes: { custom: false },
            })
            .then((res) => res.data)
        )
      );
      setPrintRates(created);
      setEditedPrintPrices(
        Object.fromEntries(created.map((r) => [r.id, String(r.price ?? '')]))
      );
      showToast('Standard print & binding rates loaded!');
    } catch {
      showToast('Could not load starter print rates.', 'error');
    } finally {
      setSavingPrint(false);
    }
  };

  const persistPrintRate = async (rate, rawVal, silent = false) => {
    const parsed = parseFloat(rawVal);
    if (Number.isNaN(parsed) || parsed < 0 || parsed === Number(rate.price)) {
      return rate;
    }
    const res = await api.put(`/offerings/${rate.id}`, {
      price: parsed,
      expectedVersion: rate.version,
    });
    setPrintRates((prev) => prev.map((r) => (r.id === rate.id ? res.data : r)));
    setEditedPrintPrices((prev) => ({
      ...prev,
      [rate.id]: String(res.data.price),
    }));
    if (!silent) showToast(`Updated "${rate.title}" to ₹${parsed}`);
    return res.data;
  };

  const handleSavePrintRates = async () => {
    setSavingPrint(true);
    try {
      let changed = 0;
      for (const rate of printRates) {
        const draft = editedPrintPrices[rate.id];
        const parsed = parseFloat(draft);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed !== Number(rate.price)) {
          await persistPrintRate(rate, draft, true);
          changed += 1;
        }
      }
      showToast(
        changed > 0
          ? `Saved ${changed} print rate update${changed === 1 ? '' : 's'}!`
          : 'Print Add-On rates saved!'
      );
    } catch {
      showToast('Some print rates failed to save.', 'error');
      loadBusinessData();
    } finally {
      setSavingPrint(false);
    }
  };

  // ================= POLICIES & FACILITIES =================
  const toggleFacility = (fac) => {
    setPolicies((prev) => {
      const exists = prev.facilities.includes(fac);
      return {
        ...prev,
        facilities: exists
          ? prev.facilities.filter((f) => f !== fac)
          : [...prev.facilities, fac],
      };
    });
  };

  const handleSavePolicies = async () => {
    setSavingPolicies(true);
    try {
      await patchMetadata(
        { booksPolicies: policies },
        'Bookstore policies & facilities saved!'
      );
    } catch {
      showToast('Failed to save policies.', 'error');
    } finally {
      setSavingPolicies(false);
    }
  };

  // ================= SHOP INFO & PHOTOS =================
  const handleUploadShopPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append(
        'caption',
        file.name.replace(/\.[^/.]+$/, '').slice(0, 32) || 'Store & Price List'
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

  const handleDeleteShopPhoto = async (photoId) => {
    try {
      await api.delete(`/businesses/${businessId}/photos/${photoId}`);
      setGalleryPhotos((prev) => prev.filter((p) => p.id !== photoId));
      showToast('Photo deleted.', 'info');
    } catch {
      showToast('Could not delete photo.', 'error');
    }
  };

  const handleSaveShopInfo = async (e) => {
    e.preventDefault();
    setSavingInfo(true);
    try {
      const res = await api.put('/businesses/my', {
        name: infoForm.name.trim(),
        category: business.category,
        businessType: 'books',
        description: infoForm.description.trim(),
        address: infoForm.address.trim(),
        latitude: infoForm.latitude,
        longitude: infoForm.longitude,
        phone: infoForm.phone.trim(),
        whatsapp: infoForm.whatsapp.trim(),
        metadata: business.metadata,
      });
      if (onBusinessUpdated) onBusinessUpdated(res.data);
      showToast('Shop Info & GPS Location saved!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save shop info.', 'error');
    } finally {
      setSavingInfo(false);
    }
  };

  // ================= DERIVED STATS & FILTERS =================
  const bookStats = useMemo(() => {
    const total = books.length;
    const inStock = books.filter(
      (b) => b.status === 'AVAILABLE' && Number(b.attributes?.qty ?? 1) > 0
    ).length;
    const secondHand = books.filter((b) =>
      String(b.attributes?.condition || b.pricingUnit || '').startsWith('Second-Hand')
    ).length;
    return { total, inStock, secondHand };
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    return books.filter((b) => {
      const courseTag = b.attributes?.courseTag || '';
      const condition = b.attributes?.condition || b.pricingUnit || 'New Book';
      const qty = Number(b.attributes?.qty ?? (b.status === 'AVAILABLE' ? 1 : 0));
      const isAvail = b.status === 'AVAILABLE' && qty > 0;

      const matchesSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        courseTag.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (bookFilter === 'New') return condition === 'New Book';
      if (bookFilter === 'Second-Hand') return condition.startsWith('Second-Hand');
      if (bookFilter === 'Out of Stock Only') return !isAvail;
      return true;
    });
  }, [books, bookSearch, bookFilter]);

  const filteredStationery = useMemo(() => {
    const q = stationerySearch.trim().toLowerCase();
    return stationery.filter((item) => {
      const packSize = item.attributes?.packSize || '';
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        packSize.toLowerCase().includes(q);
      const matchesStock =
        !stationeryOutOfStockOnly || item.status !== 'AVAILABLE';
      return matchesSearch && matchesStock;
    });
  }, [stationery, stationerySearch, stationeryOutOfStockOnly]);

  const previewFilteredBooks = useMemo(() => {
    const q = previewSearch.trim().toLowerCase();
    return books.filter((b) => {
      const courseTag = b.attributes?.courseTag || '';
      return (
        !q ||
        b.title.toLowerCase().includes(q) ||
        courseTag.toLowerCase().includes(q)
      );
    });
  }, [books, previewSearch]);

  const previewFilteredStationery = useMemo(() => {
    const q = previewSearch.trim().toLowerCase();
    return stationery.filter((item) => {
      const packSize = item.attributes?.packSize || '';
      return (
        !q ||
        item.title.toLowerCase().includes(q) ||
        packSize.toLowerCase().includes(q)
      );
    });
  }, [stationery, previewSearch]);

  const mondayHours = useMemo(() => {
    const mon = weeklySchedule.find((d) => d.dayOfWeek === 1);
    if (!mon) return null;
    if (mon.isClosed) return 'Closed on Monday';
    return `${mon.opensAt?.slice(0, 5) || '09:00'} – ${mon.closesAt?.slice(0, 5) || '21:00'}`;
  }, [weeklySchedule]);

  const previewBadges = useMemo(
    () => [
      `♻️ ${policies.secondHand}`,
      `✓ ${policies.buybackPolicy}`,
      `🎓 Focus: ${policies.mainFocus}`,
    ],
    [policies.secondHand, policies.buybackPolicy, policies.mainFocus]
  );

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
              : 'bg-[#065F46]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Store Header Identity Strip */}
      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-2xl shrink-0">
            📚
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                {infoForm.name || business?.name}
              </h2>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#ECFDF5] text-[#065F46] border border-emerald-200">
                📚 4/6 Books &amp; Stationery
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {policies.mainFocus} • {policies.secondHand} •{' '}
              {infoForm.address || business?.address || 'Set address in Shop Info tab'}
            </p>
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-xs font-extrabold text-[#065F46]">
          ♻️ {policies.buybackPolicy}
        </span>
      </div>

      {/* Horizontal Scrollable 5-Tab Bar */}
      <nav
        aria-label="Books and stationery dashboard tabs"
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
                    : 'bg-white text-slate-700 hover:bg-[#ECFDF5] hover:text-[#065F46]'
                }`}
              >
                <span className="text-base">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* TAB 1: BOOKS CATALOG */}
      {activeTab === 'books' && (
        <div className="space-y-6">
          {/* Top Summary Strip */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-emerald-100 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {bookStats.total}
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
                Total Books
              </div>
            </div>
            <div className="bg-[#ECFDF5] rounded-2xl border border-emerald-200 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#065F46]">
                {bookStats.inStock}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#065F46] mt-0.5">
                In Stock
              </div>
            </div>
            <div className="bg-amber-50 rounded-2xl border border-amber-200 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-900">
                {bookStats.secondHand}
              </div>
              <div className="text-xs sm:text-sm font-bold text-amber-800 mt-0.5">
                Second-Hand
              </div>
            </div>
          </div>

          {/* Search Bar + Quick Filter Pills */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 space-y-3.5">
            <input
              type="text"
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              placeholder="🔍 Search book title or course (e.g. Maths, Java, GATE)..."
              className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base font-medium focus:outline-none focus:border-[#059669]"
            />
            <div className="flex flex-wrap gap-2">
              {BOOK_FILTERS.map((fp) => {
                const active = bookFilter === fp;
                return (
                  <button
                    key={fp}
                    type="button"
                    onClick={() => setBookFilter(fp)}
                    className={`min-h-[44px] px-4 py-2 rounded-full border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                      active
                        ? fp === 'Out of Stock Only'
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'bg-[#059669] border-[#059669] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {active ? `✓ ${fp}` : fp}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expandable + Add a New Book Card */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setAddBookExpanded((v) => !v)}
              className="w-full px-5 sm:px-6 py-4 bg-[#ECFDF5]/80 hover:bg-[#ECFDF5] flex items-center justify-between gap-3 text-left cursor-pointer border-b border-emerald-100"
            >
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  ➕ Add a New Book
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Add new or second-hand college textbooks &amp; exam guides
                </p>
              </div>
              <span className="min-h-[40px] px-3.5 rounded-xl bg-white border border-emerald-200 text-[#065F46] font-bold text-sm flex items-center">
                {addBookExpanded ? 'Hide ▲' : 'Open ▼'}
              </span>
            </button>

            {addBookExpanded && (
              <form onSubmit={handleAddBook} className="p-5 sm:p-6 space-y-5">
                {/* 1. Book Title + Voice Mic */}
                <div className="space-y-2">
                  <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                    1. Book Title &amp; Author
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={newBook.title}
                      onChange={(e) =>
                        setNewBook((b) => ({ ...b, title: e.target.value }))
                      }
                      placeholder="e.g. Engineering Mathematics Vol. 1 (H.K. Dass)"
                      className="flex-1 min-h-[52px] px-4 py-3 rounded-xl bg-white border-2 border-slate-200 font-bold text-sm sm:text-base focus:outline-none focus:border-[#059669]"
                    />
                    <VoiceMicButton
                      ariaLabel="Speak book title"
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

                {/* 2. Course / Exam Tag Pills */}
                <div className="space-y-2">
                  <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                    2. Course / Exam Tag
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COURSE_TAGS.map((tag) => {
                      const active = newBook.courseTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setNewBook((b) => ({ ...b, courseTag: tag }))
                          }
                          className={`min-h-[46px] px-4 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                            active
                              ? 'bg-[#059669] border-[#059669] text-white shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:bg-[#ECFDF5]/60'
                          }`}
                        >
                          {active ? `✓ ${tag}` : tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Book Condition */}
                <div className="space-y-2">
                  <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                    3. Book Condition
                  </label>
                  <div className="grid grid-cols-2 gap-3 sm:max-w-md">
                    {BOOK_CONDITIONS.map((cond) => {
                      const active = newBook.condition === cond;
                      return (
                        <button
                          key={cond}
                          type="button"
                          onClick={() =>
                            setNewBook((b) => ({ ...b, condition: cond }))
                          }
                          className={`min-h-[52px] px-4 py-3 rounded-xl border-2 font-extrabold text-sm transition cursor-pointer ${
                            active
                              ? 'bg-[#059669] border-[#059669] text-white shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {active ? `✓ ${cond}` : cond}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Price + 5. Stock Qty Stepper */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                      4. Price (₹)
                    </label>
                    <div className="flex items-center">
                      <span className="min-h-[52px] px-4 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-extrabold text-lg text-slate-700">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={newBook.price}
                        onChange={(e) =>
                          setNewBook((b) => ({ ...b, price: e.target.value }))
                        }
                        placeholder="e.g. 250"
                        className="w-full min-h-[52px] px-4 py-3 rounded-r-xl bg-white border-2 border-slate-200 text-lg font-extrabold focus:outline-none focus:border-[#059669]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                      5. Stock Quantity
                    </label>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setNewBook((b) => ({ ...b, qty: Math.max(0, b.qty - 1) }))
                        }
                        className="w-14 h-[52px] rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-200 text-2xl font-extrabold cursor-pointer"
                      >
                        −
                      </button>
                      <div className="flex-1 h-[52px] rounded-xl bg-[#ECFDF5] border-2 border-emerald-200 flex items-center justify-center text-xl font-extrabold text-[#065F46]">
                        {newBook.qty}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setNewBook((b) => ({ ...b, qty: b.qty + 1 }))
                        }
                        className="w-14 h-[52px] rounded-xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-300 text-2xl font-extrabold text-[#065F46] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Buyback Pill + Submit */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setNewBook((b) => ({ ...b, buyback: !b.buyback }))
                    }
                    className={`min-h-[48px] px-4 py-2.5 rounded-full border-2 font-bold text-sm transition cursor-pointer flex items-center gap-2 ${
                      newBook.buyback
                        ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>{newBook.buyback ? '✓' : '+'}</span>
                    <span>♻️ 50% Buyback Available</span>
                  </button>

                  <button
                    type="submit"
                    disabled={savingBook}
                    className="min-h-[52px] px-8 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {savingBook ? 'Adding…' : '+ Add Book to Catalog'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Books List */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-lg font-extrabold text-[#0F172A]">
                Your Books ({filteredBooks.length})
              </h3>
              <span className="text-xs text-slate-500">
                Use − / + to update copies live
              </span>
            </div>

            {loadingCatalog ? (
              <div className="h-36 rounded-2xl bg-white border border-emerald-100 animate-pulse" />
            ) : filteredBooks.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-emerald-300 p-10 text-center">
                <p className="text-3xl mb-2">📚</p>
                <p className="font-bold text-slate-800">No books match your filter</p>
                <p className="text-sm text-slate-500 mt-1">
                  Add books above or tap &ldquo;All&rdquo; to view your full catalog.
                </p>
              </div>
            ) : (
              filteredBooks.map((b) => {
                const condition = b.attributes?.condition || b.pricingUnit || 'New Book';
                const isSecondHand = condition.startsWith('Second-Hand');
                const courseTag = b.attributes?.courseTag || 'General College';
                const qty = Number(
                  b.attributes?.qty ?? (b.status === 'AVAILABLE' ? 1 : 0)
                );
                const buyback = Boolean(b.attributes?.buyback);
                const isAvailable = b.status === 'AVAILABLE' && qty > 0;

                return (
                  <div
                    key={b.id}
                    className={`bg-white rounded-2xl border-2 shadow-xs p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                      isAvailable
                        ? 'border-emerald-100'
                        : 'border-red-200 bg-red-50/20'
                    }`}
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            isSecondHand
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {isSecondHand ? '♻️ Second-Hand' : '✨ New Book'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                          {courseTag}
                        </span>
                        {buyback && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-emerald-200 text-xs font-bold">
                            50% Buyback
                          </span>
                        )}
                      </div>

                      <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                        {b.title}
                      </h4>
                      <div className="text-xl font-extrabold text-[#065F46]">
                        ₹{b.price}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {/* Live Qty Stepper */}
                      <div className="flex items-center gap-1.5 bg-slate-50 border-2 border-slate-200 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => handleAdjustBookQty(b, -1)}
                          aria-label="Decrease quantity"
                          className="w-10 h-10 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xl font-extrabold cursor-pointer"
                        >
                          −
                        </button>
                        <div className="px-2 text-center min-w-[54px]">
                          <div className="text-base font-extrabold text-[#0F172A] leading-none">
                            {qty}
                          </div>
                          <div className="text-[10px] font-bold text-slate-500 mt-0.5">
                            Copies
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAdjustBookQty(b, 1)}
                          aria-label="Increase quantity"
                          className="w-10 h-10 rounded-lg bg-[#ECFDF5] hover:bg-emerald-200 border border-emerald-300 text-xl font-extrabold text-[#065F46] cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleBookStock(b)}
                        className={`min-h-[46px] px-4 py-2 rounded-xl border-2 font-bold text-sm transition cursor-pointer ${
                          isAvailable
                            ? 'bg-[#059669] hover:bg-[#047857] border-[#059669] text-white'
                            : 'bg-red-100 hover:bg-red-200 border-red-400 text-red-800'
                        }`}
                      >
                        {isAvailable ? '✓ In Stock' : '✕ Out of Stock'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyBook(b)}
                        className="min-h-[46px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-[#065F46] text-slate-700 font-bold text-sm cursor-pointer"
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

      {/* TAB 2: STATIONERY & BUNDLES */}
      {activeTab === 'stationery' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            <input
              type="text"
              value={stationerySearch}
              onChange={(e) => setStationerySearch(e.target.value)}
              placeholder="🔍 Search stationery, calculators, drafters, packs..."
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base font-medium focus:outline-none focus:border-[#059669]"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setStationeryOutOfStockOnly((v) => !v)}
                className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                  stationeryOutOfStockOnly
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-red-300'
                }`}
              >
                {stationeryOutOfStockOnly
                  ? '✓ Out of Stock Only'
                  : 'Out of Stock Only'}
              </button>

              <button
                type="button"
                onClick={() => setQuickAddOpen(true)}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs sm:text-sm shadow-sm cursor-pointer flex items-center gap-1.5"
              >
                <span>⚡</span>
                <span>Quick Add Common Stationery</span>
              </button>
            </div>
          </div>

          {/* Expandable + Add Stationery Item */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setAddStationeryExpanded((v) => !v)}
              className="w-full px-5 sm:px-6 py-4 bg-[#ECFDF5]/80 hover:bg-[#ECFDF5] flex items-center justify-between gap-3 text-left cursor-pointer border-b border-emerald-100"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  ➕ Add Stationery Item
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  List single items, packs (e.g. Pack of 6), or student combo bundles
                </p>
              </div>
              <span className="min-h-[40px] px-3.5 rounded-xl bg-white border border-emerald-200 text-[#065F46] font-bold text-sm flex items-center">
                {addStationeryExpanded ? 'Hide ▲' : 'Open ▼'}
              </span>
            </button>

            {addStationeryExpanded && (
              <form
                onSubmit={handleAddStationery}
                className="p-5 sm:p-6 space-y-5"
              >
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-[#0F172A]">
                    1. Item Name
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={newStationery.title}
                      onChange={(e) =>
                        setNewStationery((s) => ({ ...s, title: e.target.value }))
                      }
                      placeholder="e.g. Classmate Register Pack, Scientific Calculator"
                      className="flex-1 min-h-[50px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-sm sm:text-base focus:outline-none focus:border-[#059669]"
                    />
                    <VoiceMicButton
                      ariaLabel="Speak stationery item name"
                      onTranscript={(spoken) =>
                        setNewStationery((s) => ({
                          ...s,
                          title: s.title ? `${s.title} ${spoken}` : spoken,
                        }))
                      }
                      onError={(msg) => showToast(msg, 'info')}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-[#0F172A]">
                    2. Sell As
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {SELL_AS_OPTIONS.map((opt) => {
                      const active = newStationery.sellAs === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setNewStationery((s) => ({ ...s, sellAs: opt.key }))
                          }
                          className={`min-h-[50px] px-4 py-2.5 rounded-xl border-2 font-bold text-sm transition cursor-pointer ${
                            active
                              ? 'bg-[#059669] border-[#059669] text-white shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {active ? `✓ ${opt.label}` : opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-[#0F172A]">
                      3. Pack Size / Details
                    </label>
                    <input
                      type="text"
                      value={newStationery.packSize}
                      onChange={(e) =>
                        setNewStationery((s) => ({
                          ...s,
                          packSize: e.target.value,
                        }))
                      }
                      placeholder="e.g. Pack of 6 Notebooks"
                      className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 font-semibold text-sm sm:text-base focus:outline-none focus:border-[#059669]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-[#0F172A]">
                      4. Price (₹)
                    </label>
                    <div className="flex items-center">
                      <span className="min-h-[50px] px-4 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-extrabold text-slate-700">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={newStationery.price}
                        onChange={(e) =>
                          setNewStationery((s) => ({ ...s, price: e.target.value }))
                        }
                        placeholder="e.g. 320"
                        className="w-full min-h-[50px] px-4 py-2.5 rounded-r-xl bg-white border-2 border-slate-200 font-extrabold text-base focus:outline-none focus:border-[#059669]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingStationery}
                  className="w-full sm:w-auto min-h-[52px] px-8 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {savingStationery ? 'Adding…' : '+ Add Stationery Item'}
                </button>
              </form>
            )}
          </div>

          <div className="space-y-3.5">
            <h3 className="text-lg font-extrabold text-[#0F172A] px-1">
              Your Stationery &amp; Bundles ({filteredStationery.length})
            </h3>
            {loadingCatalog ? (
              <div className="h-32 rounded-2xl bg-white border border-emerald-100 animate-pulse" />
            ) : filteredStationery.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-emerald-300 p-10 text-center text-sm text-slate-500">
                No matching stationery items found.
              </div>
            ) : (
              filteredStationery.map((item) => {
                const inStock = item.status === 'AVAILABLE';
                const sellAs =
                  item.attributes?.sellAs || item.pricingUnit || 'Single Item';
                const packSize = item.attributes?.packSize || '';

                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border-2 shadow-xs p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      inStock
                        ? 'border-emerald-100'
                        : 'border-red-200 bg-red-50/20'
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            sellAs === 'Combo Bundle'
                              ? 'bg-purple-100 text-purple-800'
                              : sellAs === 'Pack'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {sellAs}
                        </span>
                        {packSize && (
                          <span className="text-xs font-semibold text-slate-500">
                            {packSize}
                          </span>
                        )}
                      </div>
                      <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                        {item.title}
                      </h4>
                      <div className="text-xl font-extrabold text-[#065F46]">
                        ₹{item.price}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleStationeryStock(item)}
                        className={`min-h-[46px] px-4 py-2 rounded-xl border-2 font-bold text-sm transition cursor-pointer ${
                          inStock
                            ? 'bg-[#059669] hover:bg-[#047857] border-[#059669] text-white'
                            : 'bg-red-100 hover:bg-red-200 border-red-400 text-red-800'
                        }`}
                      >
                        {inStock ? '✓ In Stock' : '✕ Out of Stock'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyStationery(item)}
                        className="min-h-[46px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-[#065F46] text-slate-700 font-bold text-sm cursor-pointer"
                      >
                        📋 Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStationery(item.id)}
                        aria-label={`Delete ${item.title}`}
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

      {/* TAB 3: PRINT ADD-ON */}
      {activeTab === 'print' && (
        <div className="space-y-6">
          {/* Large Friendly Toggle Card */}
          <div
            className={`bg-white rounded-2xl border-2 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              printAddon.enabled ? 'border-[#059669]' : 'border-slate-200'
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${
                  printAddon.enabled ? 'bg-[#ECFDF5]' : 'bg-slate-100'
                }`}
              >
                🖨️
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  Do you also do Printing &amp; Xerox?
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Turn ON if your bookshop also offers photocopy, color print, or spiral binding.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTogglePrintAddon}
              className={`min-h-[52px] px-6 py-3 rounded-2xl font-extrabold text-sm sm:text-base transition cursor-pointer shrink-0 ${
                printAddon.enabled
                  ? 'bg-[#059669] hover:bg-[#047857] text-white shadow-sm'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
              }`}
            >
              {printAddon.enabled
                ? '✓ ON — Shown to Students'
                : 'OFF — Tap to Turn ON'}
            </button>
          </div>

          {printAddon.enabled ? (
            <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-[#0F172A]">
                    Quick Print &amp; Binding Rate Card
                  </h3>
                  <p className="text-sm text-slate-600">
                    Tap any ₹ box to edit your price.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleWhatsappPdf}
                  className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                    printAddon.whatsappPdfAccepted
                      ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  {printAddon.whatsappPdfAccepted
                    ? '✓ 💬 WhatsApp PDF Print Accepted'
                    : '+ 💬 WhatsApp PDF Print Accepted'}
                </button>
              </div>

              {printRates.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-emerald-200 bg-[#F4FBF7] p-6 text-center space-y-3">
                  <p className="text-sm font-bold text-slate-700">
                    No print rates added yet for your bookstore.
                  </p>
                  <button
                    type="button"
                    disabled={savingPrint}
                    onClick={handleLoadStarterPrintRates}
                    className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm cursor-pointer disabled:opacity-60"
                  >
                    {savingPrint
                      ? 'Loading…'
                      : '⚡ Load 5 Standard Print & Binding Rates'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                    {printRates.map((r) => (
                      <div
                        key={r.id}
                        className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-bold text-sm sm:text-base text-[#0F172A]">
                            {r.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {r.pricingUnit || 'Per Page'}
                          </div>
                        </div>
                        <div className="flex items-center shrink-0">
                          <span className="min-h-[46px] px-3.5 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-extrabold text-slate-700">
                            ₹
                          </span>
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={editedPrintPrices[r.id] ?? String(r.price ?? '')}
                            onChange={(e) =>
                              setEditedPrintPrices((prev) => ({
                                ...prev,
                                [r.id]: e.target.value,
                              }))
                            }
                            onBlur={(e) => persistPrintRate(r, e.target.value)}
                            aria-label={`Price for ${r.title}`}
                            className="w-24 min-h-[46px] px-3 py-2 rounded-r-xl bg-white border-2 border-slate-200 font-extrabold text-base text-[#065F46] focus:outline-none focus:border-[#059669]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={savingPrint}
                    onClick={handleSavePrintRates}
                    className="w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm sm:text-base shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {savingPrint ? 'Saving…' : '✓ Save Print Rates'}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
              <div className="text-4xl">🖨️</div>
              <h3 className="text-lg font-extrabold text-slate-800">
                Printing &amp; Xerox is currently hidden from students
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Students will only see your Books &amp; Stationery catalog. You can turn Printing ON anytime above.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: POLICIES & HOURS */}
      {activeTab === 'policies' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-6">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                ⚙️ Bookstore Policies &amp; Facilities
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Tap what applies to your store so students know your buyback &amp; book options.
              </p>
            </div>

            <OptionPillGroup
              label="1. Main Focus"
              options={['Engineering', 'Medical', 'Competitive Exams', 'All']}
              value={policies.mainFocus}
              onChange={(mainFocus) =>
                setPolicies((p) => ({ ...p, mainFocus }))
              }
            />

            <OptionPillGroup
              label="2. Second-Hand Books"
              options={['Buy & Sell Both', 'Sell Only', 'New Books Only']}
              value={policies.secondHand}
              onChange={(secondHand) =>
                setPolicies((p) => ({ ...p, secondHand }))
              }
            />

            <OptionPillGroup
              label="3. Buyback / Return Policy"
              options={[
                '50% Buyback After Semester',
                'Book Rental Available',
                'No Return',
              ]}
              value={policies.buybackPolicy}
              onChange={(buybackPolicy) =>
                setPolicies((p) => ({ ...p, buybackPolicy }))
              }
            />

            <div className="space-y-3 pt-3 border-t border-slate-100">
              <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                4. Tap Facilities Available
              </label>
              <div className="flex flex-wrap gap-2.5">
                {ALL_FACILITIES.map((fac) => {
                  const selected = policies.facilities.includes(fac);
                  return (
                    <button
                      key={fac}
                      type="button"
                      onClick={() => toggleFacility(fac)}
                      className={`min-h-[48px] px-4 py-2.5 rounded-full border-2 font-bold text-sm transition cursor-pointer flex items-center gap-2 ${
                        selected
                          ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                      }`}
                    >
                      <span className="text-base leading-none">
                        {selected ? '✓' : '+'}
                      </span>
                      <span>{fac}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={savingPolicies}
              onClick={handleSavePolicies}
              className="w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm sm:text-base shadow-sm cursor-pointer disabled:opacity-60"
            >
              {savingPolicies ? 'Saving…' : '✓ Save Policies & Facilities'}
            </button>
          </div>

          <WeeklyOpeningHoursEditor
            businessId={businessId}
            onSaved={(resData) => {
              if (resData?.schedule) setWeeklySchedule(resData.schedule);
              showToast('Weekly opening hours saved!');
            }}
          />

          <NoticeComposer
            businessId={businessId}
            templates={BOOKS_NOTICE_TEMPLATES}
            offerings={[...books, ...stationery, ...printRates]}
            onUpdatesChanged={setNotices}
          />
        </div>
      )}

      {/* TAB 5: SHOP INFO & GPS */}
      {activeTab === 'info' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveShopInfo}
            className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-5"
          >
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Shop Information &amp; Contact
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Keep your phone/WhatsApp and address accurate for campus students.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#0F172A]">
                  Shop Name *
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#0F172A]">
                  WhatsApp for Book Inquiries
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

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#0F172A]">
                  Full Address &amp; Landmark *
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
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-[#0F172A]">
                  About Your Bookstore
                </label>
                <VoiceMicButton
                  compact
                  ariaLabel="Speak store description"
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
                placeholder="New & used college textbooks, 50% semester buyback, drafters & exam guides..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-sm focus:outline-none focus:border-[#059669]"
              />
            </div>

            <LocationPickerMap
              lat={infoForm.latitude}
              lng={infoForm.longitude}
              pinLabel={infoForm.name || 'Bookstore'}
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

          {/* Paper Price List & Shop Photos */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  📸 Snap Photo of Paper Price List / Shop Photos
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Upload your shop front, book shelves, or printed price list.
                </p>
              </div>
              <label className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-sm cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                <span>{uploadingPhoto ? 'Uploading…' : '+ Upload Photos'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingPhoto}
                  onChange={handleUploadShopPhoto}
                  className="hidden"
                />
              </label>
            </div>

            {galleryPhotos.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center bg-[#F4FBF7] rounded-xl border border-emerald-100">
                No store front or shelf photos uploaded yet.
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
                      alt={p.caption || 'Bookstore photo'}
                      className="w-full h-44 object-cover bg-emerald-50"
                    />
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-800 truncate">
                        {p.caption || 'Shop Photo'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteShopPhoto(p.id)}
                        className="min-h-[38px] px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick-Add Common Stationery Modal */}
      <QuickAddChecklistModal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onConfirm={handleConfirmQuickAdd}
        saving={savingStationery}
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
          openNow: business?.openNow ?? true,
        }}
        badges={previewBadges}
        facilities={policies.facilities}
        activeNotice={notices[0] || null}
      >
        {/* Student Search Inside Store */}
        <input
          type="text"
          value={previewSearch}
          onChange={(e) => setPreviewSearch(e.target.value)}
          placeholder="🔍 Search books or stationery in this shop..."
          className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-white border-2 border-indigo-100 text-sm font-medium focus:outline-none focus:border-[#4F46E5]"
        />

        {/* Books Available */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
          <h4 className="font-extrabold text-slate-900 text-base">
            📚 Books Available ({previewFilteredBooks.length})
          </h4>
          {previewFilteredBooks.length === 0 ? (
            <p className="text-xs text-slate-500">No matching books.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {previewFilteredBooks.map((b) => {
                const condition =
                  b.attributes?.condition || b.pricingUnit || 'New Book';
                const qty = Number(
                  b.attributes?.qty ?? (b.status === 'AVAILABLE' ? 1 : 0)
                );
                const avail = b.status === 'AVAILABLE' && qty > 0;
                const buyback = Boolean(b.attributes?.buyback);

                return (
                  <div
                    key={b.id}
                    className={`py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3 ${
                      avail ? '' : 'opacity-60'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{b.title}</p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            condition.startsWith('Second-Hand')
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {condition}
                        </span>
                        {buyback && (
                          <span className="text-[11px] font-bold text-emerald-700">
                            • 50% Buyback
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-base font-extrabold text-[#4F46E5]">
                        ₹{b.price}
                      </span>
                      <span
                        className={`block text-[10px] font-extrabold ${
                          avail ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {avail ? `In Stock (${qty})` : 'Out of Stock'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Stationery & Bundles */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
          <h4 className="font-extrabold text-slate-900 text-base">
            ✏️ Stationery &amp; Bundles ({previewFilteredStationery.length})
          </h4>
          {previewFilteredStationery.length === 0 ? (
            <p className="text-xs text-slate-500">No matching stationery items.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {previewFilteredStationery.map((item) => {
                const inStock = item.status === 'AVAILABLE';
                const sellAs =
                  item.attributes?.sellAs || item.pricingUnit || 'Single Item';
                const packSize = item.attributes?.packSize || '';
                return (
                  <div
                    key={item.id}
                    className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${
                      inStock ? '' : 'opacity-60'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        {sellAs}
                        {packSize ? ` • ${packSize}` : ''}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-base font-extrabold text-[#4F46E5]">
                        ₹{item.price}
                      </span>
                      <span
                        className={`block text-[10px] font-extrabold ${
                          inStock ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Print Add-On Rate Card (only if ON) */}
        {printAddon.enabled && (
          <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-extrabold text-slate-900 text-base">
                🖨️ Printing &amp; Xerox Rates
              </h4>
              {printAddon.whatsappPdfAccepted && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  💬 WhatsApp PDF Accepted
                </span>
              )}
            </div>
            {printRates.length === 0 ? (
              <p className="text-xs text-slate-500">No print rates listed yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {printRates.map((r) => (
                  <div
                    key={r.id}
                    className="py-2 first:pt-0 last:pb-0 flex items-center justify-between text-sm"
                  >
                    <span className="font-semibold text-slate-800">
                      {r.title}{' '}
                      <span className="text-xs text-slate-500">
                        ({r.pricingUnit || 'Per Page'})
                      </span>
                    </span>
                    <span className="font-extrabold text-[#4F46E5]">₹{r.price}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Opening Hours */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 flex items-center justify-between text-xs sm:text-sm">
          <span className="font-bold text-slate-700">🕒 Monday Hours</span>
          <span className="font-bold text-slate-900">
            {mondayHours || 'See Policies & Hours tab'}
          </span>
        </div>
      </StudentPreviewModal>
    </div>
  );
}
