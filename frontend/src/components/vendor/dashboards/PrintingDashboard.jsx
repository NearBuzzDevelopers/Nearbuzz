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
  { id: 'rates', icon: '🖨️', label: 'Print Rates & Rush' },
  { id: 'stationery', icon: '✏️', label: 'Stationery & Supplies' },
  { id: 'facilities', icon: '⚙️', label: 'Services & Facilities' },
  { id: 'hours', icon: '🕒', label: 'Opening Hours & Notices' },
  { id: 'info', icon: '📍', label: 'Shop Info, Photos & GPS' },
];

const RUSH_STATUSES = [
  {
    key: 'fast',
    label: 'No Waiting (Fast)',
    shortLabel: 'No Waiting',
    icon: '🟢',
    desc: 'Printers free — walk in & get printouts immediately',
    badgeClass: 'bg-[#ECFDF5] border-[#059669] text-[#065F46]',
    cardActiveClass: 'bg-[#ECFDF5] border-[#059669] ring-2 ring-emerald-200 text-[#065F46]',
  },
  {
    key: 'busy',
    label: 'Busy Right Now (10–15 min)',
    shortLabel: 'Busy (10–15 min)',
    icon: '🟡',
    desc: 'Short queue — send PDF on WhatsApp to save time',
    badgeClass: 'bg-amber-50 border-amber-400 text-amber-900',
    cardActiveClass: 'bg-amber-50 border-amber-500 ring-2 ring-amber-200 text-amber-950',
  },
  {
    key: 'repair',
    label: 'Machine Under Repair',
    shortLabel: 'Machine Repair',
    icon: '🔴',
    desc: 'Temporarily paused — will resume shortly',
    badgeClass: 'bg-red-50 border-red-400 text-red-800',
    cardActiveClass: 'bg-red-50 border-red-500 ring-2 ring-red-200 text-red-900',
  },
];

const PRINT_UNITS = ['Per Page', 'Per Copy', 'Per Sheet', 'Per Set'];

const STARTER_PRINT_RATES = [
  { title: 'B&W Print / Xerox (Single Side)', price: 2, pricingUnit: 'Per Page' },
  { title: 'B&W Print / Xerox (Back-to-Back)', price: 3, pricingUnit: 'Per Page' },
  { title: 'Color Print (A4)', price: 10, pricingUnit: 'Per Page' },
  { title: 'Spiral Binding', price: 35, pricingUnit: 'Per Copy' },
  { title: 'Hard Binding (Thesis / Project Report)', price: 180, pricingUnit: 'Per Copy' },
  { title: 'Lamination (A4)', price: 20, pricingUnit: 'Per Sheet' },
  { title: 'Passport Size Photos (Set of 8)', price: 50, pricingUnit: 'Per Set' },
];

const SELL_AS_OPTIONS = [
  { key: 'Single Item', label: 'Single Item' },
  { key: 'Pack', label: 'Pack (e.g. Pack of 5)' },
  { key: 'Combo Bundle', label: 'Combo Bundle' },
];

const QUICK_ADD_STARTER = [
  { id: 'qa1', name: 'Classmate Register 200pg', sellAs: 'Single Item', packSize: '1 Register', price: 65 },
  { id: 'qa2', name: 'Practical Lab File', sellAs: 'Single Item', packSize: '1 File', price: 40 },
  { id: 'qa3', name: 'Blue Ball Pen Pack', sellAs: 'Pack', packSize: 'Pack of 5', price: 45 },
  { id: 'qa4', name: 'A4 Paper Rim 500 Sheets', sellAs: 'Pack', packSize: '500 Sheets', price: 290 },
  { id: 'qa5', name: 'Stick File Folder', sellAs: 'Pack', packSize: 'Pack of 5', price: 50 },
  { id: 'qa6', name: 'Highlighter Set', sellAs: 'Pack', packSize: 'Pack of 4', price: 80 },
  { id: 'qa7', name: 'Transparent Exam Board', sellAs: 'Single Item', packSize: '1 Board', price: 90 },
  { id: 'qa8', name: 'Graph Book', sellAs: 'Single Item', packSize: '1 Book', price: 30 },
];

const ALL_FEATURES = [
  'WhatsApp Print',
  'Pen Drive Support',
  'College Project Formatting',
  'Online Form Filling',
  'Scan to PDF',
  'UPI Accepted',
  'Open Late for Exams',
  'ID Card Printing',
];

const PRINT_NOTICE_TEMPLATES = [
  'Exam Week: Open till 11 PM tonight for notes & printouts!',
  'B.Tech Project Hard Binding ready in 2 hours — WhatsApp your PDF.',
  'Color printer is working fast with no waiting right now.',
];

const DEFAULT_SETTINGS = {
  whatsappFiles: 'Yes — Show WhatsApp Button',
  bulkDiscount: 'Yes — Discount Available',
  minWhatsappOrder: '₹20',
  features: [
    'WhatsApp Print',
    'Pen Drive Support',
    'College Project Formatting',
    'Online Form Filling',
    'Scan to PDF',
    'UPI Accepted',
    'Open Late for Exams',
  ],
};

const EMPTY_CUSTOM_PRINT = { title: '', price: '', pricingUnit: 'Per Page' };

const EMPTY_STATIONERY_FORM = {
  title: '',
  sellAs: 'Single Item',
  packSize: '',
  price: '',
  stockQty: 10,
};

function formatTimeLabel(date = new Date()) {
  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function PillOptionGroup({ label, options, value, onChange }) {
  return (
    <div className="space-y-2.5">
      <label className="block text-sm sm:text-base font-bold text-[#0F172A]">{label}</label>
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

function QuickAddStationeryModal({ open, onClose, onConfirm, saving }) {
  const [items, setItems] = useState(() =>
    QUICK_ADD_STARTER.map((item) => ({ ...item, checked: false }))
  );

  if (!open) return null;

  const selectedItems = items.filter((i) => i.checked);

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  };

  const updatePrice = (id, nextPrice) => {
    const parsed = parseFloat(nextPrice);
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, price: Number.isNaN(parsed) ? 0 : parsed } : i
      )
    );
  };

  const handleConfirm = async () => {
    if (selectedItems.length === 0) return;
    await onConfirm(selectedItems);
    setItems(QUICK_ADD_STARTER.map((item) => ({ ...item, checked: false })));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="bg-[#059669] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              1-Tap Starter List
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
 * Printing & Xerox Vendor Dashboard (3/6) matching the Emerald Green reference UI.
 * All rush status pills, print rates, paper rate card photo, stationery inventory,
 * facilities, weekly hours, notices, and GPS coordinates persist to backend/DB.
 */
export default function PrintingDashboard({
  business,
  onBusinessUpdated,
  previewOpen,
  onClosePreview,
}) {
  const [activeTab, setActiveTab] = useState('rates');
  const [toast, setToast] = useState(null);

  const meta = business?.metadata || {};

  // Live rush + owner metadata
  const [rushStatus, setRushStatus] = useState(meta.printingStatus?.rushStatus || 'fast');
  const [ownerName, setOwnerName] = useState(meta.printingStatus?.ownerName || '');

  // Paper rate card photo metadata
  const [rateCardPhoto, setRateCardPhoto] = useState(() => ({
    url: meta.rateCardPhoto?.url || '',
    photoId: meta.rateCardPhoto?.photoId || null,
    uploadedAt: meta.rateCardPhoto?.uploadedAt || '',
  }));

  // Services & facilities settings
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...(meta.printingSettings || {}),
    features: meta.printingSettings?.features || DEFAULT_SETTINGS.features,
  }));

  // Offerings split cleanly into Print Rates (`PRINT_SERVICE`) & Stationery (`PRODUCT_STOCK`)
  const [printRates, setPrintRates] = useState([]);
  const [editedPrices, setEditedPrices] = useState({});
  const [stationery, setStationery] = useState([]);
  const [loadingOfferings, setLoadingOfferings] = useState(true);

  // Forms & UI toggles
  const [customPrintExpanded, setCustomPrintExpanded] = useState(false);
  const [newCustomPrint, setNewCustomPrint] = useState(EMPTY_CUSTOM_PRINT);
  const [savingRates, setSavingRates] = useState(false);

  const [addStationeryExpanded, setAddStationeryExpanded] = useState(false);
  const [newStationery, setNewStationery] = useState(EMPTY_STATIONERY_FORM);
  const [stationerySearch, setStationerySearch] = useState('');
  const [outOfStockOnly, setOutOfStockOnly] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [savingStationery, setSavingStationery] = useState(false);

  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingRateCard, setUploadingRateCard] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);

  // Photos gallery, Notices & Weekly hours summary for Preview
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [notices, setNotices] = useState([]);
  const [weeklySchedule, setWeeklySchedule] = useState([]);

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
    window.clearTimeout(window.__printToastTimer);
    window.__printToastTimer = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const businessId = business?.id;

  const loadBusinessData = useCallback(async () => {
    if (!businessId) return;
    setLoadingOfferings(true);
    try {
      const [offeringsRes, photosRes, updatesRes, hoursRes] = await Promise.all([
        api.get(`/businesses/${businessId}/offerings`),
        api.get(`/businesses/${businessId}/photos`),
        api.get(`/businesses/${businessId}/updates`),
        api.get(`/businesses/${businessId}/hours`),
      ]);
      const allOfferings = offeringsRes.data || [];
      const rates = allOfferings.filter((o) => o.offeringType === 'PRINT_SERVICE');
      const items = allOfferings.filter((o) => o.offeringType === 'PRODUCT_STOCK');
      setPrintRates(rates);
      setEditedPrices(
        Object.fromEntries(rates.map((r) => [r.id, String(r.price ?? '')]))
      );
      setStationery(items);

      const nonInternal = (photosRes.data || []).filter(
        (p) =>
          !p.caption?.startsWith('RateCard:') &&
          !p.caption?.startsWith('Menu:') &&
          !p.caption?.startsWith('Room:')
      );
      setGalleryPhotos(nonInternal);
      setNotices(updatesRes.data || []);
      setWeeklySchedule(hoursRes.data?.schedule || []);
    } catch {
      showToast('Could not load print rates or stationery.', 'error');
    } finally {
      setLoadingOfferings(false);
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

  // Rush Status Bar handler
  const handleSelectRush = async (nextRushKey) => {
    const prev = rushStatus;
    setRushStatus(nextRushKey);
    const selected = RUSH_STATUSES.find((r) => r.key === nextRushKey);
    try {
      await patchMetadata(
        { printingStatus: { rushStatus: nextRushKey, ownerName } },
        `Rush status updated: ${selected?.label || nextRushKey}`
      );
    } catch {
      setRushStatus(prev);
      showToast('Could not save rush status.', 'error');
    }
  };

  // Seed 7 standard rates directly into backend DB when empty
  const handleLoadStarterRates = async () => {
    setSavingRates(true);
    try {
      const created = await Promise.all(
        STARTER_PRINT_RATES.map((sr) =>
          api
            .post(`/businesses/${businessId}/offerings`, {
              offeringType: 'PRINT_SERVICE',
              title: sr.title,
              price: sr.price,
              pricingUnit: sr.pricingUnit,
              status: 'AVAILABLE',
              attributes: { custom: false },
            })
            .then((r) => r.data)
        )
      );
      setPrintRates(created);
      setEditedPrices(
        Object.fromEntries(created.map((r) => [r.id, String(r.price ?? '')]))
      );
      showToast('7 standard print & binding rates loaded!');
    } catch {
      showToast('Failed to load starter rates.', 'error');
    } finally {
      setSavingRates(false);
    }
  };

  // Save single edited print rate or batch Save Rate Card
  const persistSingleRate = async (rate, rawValue, silent = false) => {
    const parsed = parseFloat(rawValue);
    if (Number.isNaN(parsed) || parsed < 0 || parsed === Number(rate.price)) {
      return rate;
    }
    const res = await api.put(`/offerings/${rate.id}`, {
      price: parsed,
      expectedVersion: rate.version,
    });
    setPrintRates((prev) => prev.map((r) => (r.id === rate.id ? res.data : r)));
    setEditedPrices((prev) => ({ ...prev, [rate.id]: String(res.data.price) }));
    if (!silent) showToast(`Updated "${rate.title}" to ₹${parsed}`);
    return res.data;
  };

  const handleSaveAllRates = async () => {
    setSavingRates(true);
    try {
      let updatedCount = 0;
      for (const rate of printRates) {
        const draft = editedPrices[rate.id];
        const parsed = parseFloat(draft);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed !== Number(rate.price)) {
          await persistSingleRate(rate, draft, true);
          updatedCount += 1;
        }
      }
      showToast(
        updatedCount > 0
          ? `Saved ${updatedCount} updated print rate${updatedCount === 1 ? '' : 's'}!`
          : 'All print rates are saved & live for students!'
      );
    } catch {
      showToast('Some rates failed to save — refreshing…', 'error');
      loadBusinessData();
    } finally {
      setSavingRates(false);
    }
  };

  const handleAddCustomPrintService = async (e) => {
    e.preventDefault();
    const priceNum = parseFloat(newCustomPrint.price);
    if (!newCustomPrint.title.trim()) {
      showToast('Please enter a Service Name.', 'error');
      return;
    }
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      showToast('Please enter a valid Price in ₹.', 'error');
      return;
    }
    setSavingRates(true);
    try {
      const res = await api.post(`/businesses/${businessId}/offerings`, {
        offeringType: 'PRINT_SERVICE',
        title: newCustomPrint.title.trim(),
        price: priceNum,
        pricingUnit: newCustomPrint.pricingUnit,
        status: 'AVAILABLE',
        attributes: { custom: true },
      });
      setPrintRates((prev) => [...prev, res.data]);
      setEditedPrices((prev) => ({
        ...prev,
        [res.data.id]: String(res.data.price),
      }));
      setNewCustomPrint(EMPTY_CUSTOM_PRINT);
      setCustomPrintExpanded(false);
      showToast('Custom print service added!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add service.', 'error');
    } finally {
      setSavingRates(false);
    }
  };

  const handleDeletePrintRate = async (rateId) => {
    try {
      await api.delete(`/offerings/${rateId}`);
      setPrintRates((prev) => prev.filter((r) => r.id !== rateId));
      showToast('Print service removed.', 'info');
    } catch {
      showToast('Could not remove print service.', 'error');
    }
  };

  // Paper Rate Card Photo handlers
  const handleUploadRateCardPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingRateCard(true);
    try {
      const prevPhotoId = rateCardPhoto.photoId;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('caption', 'RateCard: Paper Rate Card');
      const uploadRes = await api.post(
        `/businesses/${businessId}/photos/upload`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      const uploaded = uploadRes.data;
      const nextRateCard = {
        url: uploaded.publicUrl,
        photoId: uploaded.id,
        uploadedAt: `Uploaded Today, ${formatTimeLabel()}`,
      };
      setRateCardPhoto(nextRateCard);
      await patchMetadata(
        { rateCardPhoto: nextRateCard },
        'Paper Rate Card photo uploaded!'
      );
      if (prevPhotoId) {
        api.delete(`/businesses/${businessId}/photos/${prevPhotoId}`).catch(() => {});
      }
    } catch {
      showToast('Rate card upload failed. Use JPG/PNG under 5MB.', 'error');
    } finally {
      setUploadingRateCard(false);
    }
  };

  const handleRemoveRateCardPhoto = async () => {
    const photoId = rateCardPhoto.photoId;
    const cleared = { url: '', photoId: null, uploadedAt: '' };
    setRateCardPhoto(cleared);
    try {
      if (photoId) {
        await api.delete(`/businesses/${businessId}/photos/${photoId}`);
      }
      await patchMetadata({ rateCardPhoto: cleared }, 'Rate card photo removed.');
    } catch {
      showToast('Could not remove photo cleanly.', 'error');
    }
  };

  // Stationery CRUD handlers
  const createStationeryItem = async (payload) => {
    const res = await api.post(`/businesses/${businessId}/offerings`, {
      offeringType: 'PRODUCT_STOCK',
      title: payload.title,
      price: Number(payload.price),
      pricingUnit: payload.sellAs,
      status: 'AVAILABLE',
      attributes: {
        sellAs: payload.sellAs,
        packSize:
          payload.packSize ||
          (payload.sellAs === 'Single Item' ? '1 Piece' : payload.sellAs),
        stockQty: payload.stockQty ?? 10,
      },
    });
    return res.data;
  };

  const handleAddStationerySubmit = async (e) => {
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
      const created = await createStationeryItem({
        title: newStationery.title.trim(),
        sellAs: newStationery.sellAs,
        packSize: newStationery.packSize.trim(),
        price: priceNum,
        stockQty: newStationery.stockQty,
      });
      setStationery((prev) => [created, ...prev]);
      setNewStationery(EMPTY_STATIONERY_FORM);
      setAddStationeryExpanded(false);
      showToast('Stationery item added!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add stationery.', 'error');
    } finally {
      setSavingStationery(false);
    }
  };

  const handleConfirmQuickAdd = async (selectedItems) => {
    setSavingStationery(true);
    try {
      const created = await Promise.all(
        selectedItems.map((item) =>
          createStationeryItem({
            title: item.name,
            sellAs: item.sellAs,
            packSize: item.packSize,
            price: item.price || 10,
            stockQty: 15,
          })
        )
      );
      setStationery((prev) => [...created, ...prev]);
      setQuickAddOpen(false);
      showToast(
        `Added ${created.length} stationery item${created.length === 1 ? '' : 's'}!`
      );
    } catch {
      showToast('Could not add selected stationery items.', 'error');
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
        nextStatus === 'AVAILABLE'
          ? `"${item.title}" marked In Stock`
          : `"${item.title}" marked Out of Stock`,
        'info'
      );
    } catch {
      showToast('Could not update stock status.', 'error');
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
        attributes: { ...(item.attributes || {}) },
      });
      setStationery((prev) => [res.data, ...prev]);
      showToast('Item copied!');
    } catch {
      showToast('Could not copy stationery item.', 'error');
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

  // Services & Facilities
  const toggleFeature = (feat) => {
    setSettings((prev) => {
      const exists = prev.features.includes(feat);
      return {
        ...prev,
        features: exists
          ? prev.features.filter((f) => f !== feat)
          : [...prev.features, feat],
      };
    });
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await patchMetadata(
        { printingSettings: settings },
        'Services & Facilities saved!'
      );
    } catch {
      showToast('Failed to save facility preferences.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  // Shop Photos & Info
  const handleUploadGalleryPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingGallery(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('caption', 'Print Shop & Machines');
      const res = await api.post(`/businesses/${businessId}/photos/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setGalleryPhotos((prev) => [...prev, res.data]);
      showToast('Shop photo uploaded!');
    } catch {
      showToast('Photo upload failed.', 'error');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleDeleteGalleryPhoto = async (photoId) => {
    try {
      await api.delete(`/businesses/${businessId}/photos/${photoId}`);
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
        printingStatus: { rushStatus, ownerName: ownerName.trim() },
      };
      const res = await api.put('/businesses/my', {
        name: infoForm.name.trim(),
        category: business.category,
        businessType: 'printing',
        description: infoForm.description.trim(),
        address: infoForm.address.trim(),
        latitude: infoForm.latitude,
        longitude: infoForm.longitude,
        phone: infoForm.phone.trim(),
        whatsapp: infoForm.whatsapp.trim(),
        metadata: nextMetadata,
      });
      if (onBusinessUpdated) onBusinessUpdated(res.data);
      showToast('Shop Info & GPS Location saved!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save shop info.', 'error');
    } finally {
      setSavingInfo(false);
    }
  };

  // Derived UI values
  const currentRush = useMemo(
    () => RUSH_STATUSES.find((r) => r.key === rushStatus) || RUSH_STATUSES.fast,
    [rushStatus]
  );

  const inStockCount = useMemo(
    () => stationery.filter((item) => item.status === 'AVAILABLE').length,
    [stationery]
  );

  const filteredStationery = useMemo(() => {
    const q = stationerySearch.trim().toLowerCase();
    return stationery.filter((item) => {
      const packSize = item.attributes?.packSize || '';
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        packSize.toLowerCase().includes(q);
      const matchesStock = !outOfStockOnly || item.status !== 'AVAILABLE';
      return matchesSearch && matchesStock;
    });
  }, [stationery, stationerySearch, outOfStockOnly]);

  const mondayHours = useMemo(() => {
    const mon = weeklySchedule.find((d) => d.dayOfWeek === 1);
    if (!mon) return null;
    if (mon.isClosed) return 'Closed on Monday';
    return `${mon.opensAt?.slice(0, 5) || '08:30'} – ${mon.closesAt?.slice(0, 5) || '21:30'}`;
  }, [weeklySchedule]);

  const previewBadges = useMemo(() => {
    const badges = [`${currentRush.icon} ${currentRush.label}`];
    if (settings.whatsappFiles.startsWith('Yes')) badges.push('💬 WhatsApp Print On');
    if (settings.bulkDiscount.startsWith('Yes')) badges.push('🎓 Bulk / Project Discount');
    return badges;
  }, [currentRush, settings.whatsappFiles, settings.bulkDiscount]);

  return (
    <div className="space-y-5">
      {/* Floating Toast */}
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

      {/* Shop Summary Strip + Top Rush Pill */}
      <section className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-3xl shrink-0">
              🖨️
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 ${currentRush.badgeClass}`}
                >
                  {currentRush.icon} {currentRush.label}
                </span>
                {settings.whatsappFiles.startsWith('Yes') && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/10 text-[#065F46] text-xs font-bold">
                    💬 WhatsApp Print On
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1.5 break-words">
                {infoForm.name || business?.name}
              </h1>
              <p className="text-sm text-slate-600 mt-0.5 flex items-center gap-1.5">
                <span>📍</span>
                <span>{infoForm.address || business?.address || 'Set address in Shop Info tab'}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-2xl bg-[#ECFDF5] border border-emerald-200 px-4 py-3 text-center min-w-[132px]">
              <div className="text-xl font-extrabold text-[#065F46]">{printRates.length}</div>
              <div className="text-xs font-bold text-[#065F46] mt-0.5">Print Services</div>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-center min-w-[132px]">
              <div className="text-xl font-extrabold text-[#0F172A]">
                {inStockCount}/{stationery.length}
              </div>
              <div className="text-xs font-bold text-slate-600 mt-0.5">
                Stationery In Stock
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Touch-Friendly Tabs */}
      <nav
        aria-label="Printing shop dashboard tabs"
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

      {/* TAB 1: PRINT RATES & RUSH */}
      {activeTab === 'rates' && (
        <div className="space-y-6">
          {/* 1-Tap Live Shop Rush & Machine Status Bar */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                ⚡ Live Shop Rush &amp; Machine Status
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Tap one button so students know waiting time before walking over.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {RUSH_STATUSES.map((rs) => {
                const active = rushStatus === rs.key;
                return (
                  <button
                    key={rs.key}
                    type="button"
                    onClick={() => handleSelectRush(rs.key)}
                    className={`text-left p-4 rounded-2xl border-2 transition cursor-pointer min-h-[82px] flex flex-col justify-center ${
                      active
                        ? `${rs.cardActiveClass} shadow-sm`
                        : 'bg-white border-slate-200 hover:border-emerald-300 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm sm:text-base">
                        {rs.icon} {rs.label}
                      </span>
                      {active && (
                        <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-white/80">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs opacity-85 mt-1">{rs.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Print & Binding Rate Card */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  🖨️ Quick Print &amp; Binding Rate Card
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Tap any ₹ box to change the rate — edits save automatically or via Save Rate Card.
                </p>
              </div>
              <button
                type="button"
                disabled={savingRates || printRates.length === 0}
                onClick={handleSaveAllRates}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-sm cursor-pointer disabled:opacity-50"
              >
                {savingRates ? 'Saving…' : '✓ Save Rate Card'}
              </button>
            </div>

            {loadingOfferings ? (
              <div className="h-36 rounded-2xl bg-slate-50 animate-pulse" />
            ) : printRates.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-emerald-200 bg-[#F4FBF7] p-6 text-center space-y-3">
                <p className="text-base font-extrabold text-slate-900">
                  No print &amp; binding rates added yet
                </p>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  Start with 7 standard campus services (B&amp;W Xerox, Color Print, Spiral Binding, Hard Binding, Lamination, Passport Photos) or add a custom service below.
                </p>
                <button
                  type="button"
                  disabled={savingRates}
                  onClick={handleLoadStarterRates}
                  className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {savingRates
                    ? 'Loading Rates…'
                    : '⚡ Load 7 Standard Print & Binding Rates'}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {printRates.map((rate) => {
                  const isCustom = Boolean(rate.attributes?.custom);
                  return (
                    <div
                      key={rate.id}
                      className="p-4 bg-white hover:bg-[#ECFDF5]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm sm:text-base text-[#0F172A]">
                            {rate.title}
                          </span>
                          {isCustom && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#065F46] text-[10px] font-extrabold border border-emerald-200">
                              Custom
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {rate.pricingUnit || 'Per Page'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="flex items-center">
                          <span className="min-h-[46px] px-3.5 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-extrabold text-slate-700">
                            ₹
                          </span>
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={editedPrices[rate.id] ?? String(rate.price ?? '')}
                            onChange={(e) =>
                              setEditedPrices((prev) => ({
                                ...prev,
                                [rate.id]: e.target.value,
                              }))
                            }
                            onBlur={(e) => persistSingleRate(rate, e.target.value)}
                            aria-label={`Price for ${rate.title}`}
                            className="w-24 min-h-[46px] px-3 py-2 rounded-r-xl bg-white border-2 border-slate-200 font-extrabold text-base text-[#065F46] focus:outline-none focus:border-[#059669]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePrintRate(rate.id)}
                          aria-label={`Delete ${rate.title}`}
                          className="w-11 h-[46px] rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm flex items-center justify-center cursor-pointer"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Expandable + Add Custom Print Service */}
            <div className="rounded-2xl border-2 border-emerald-100 overflow-hidden">
              <button
                type="button"
                onClick={() => setCustomPrintExpanded((v) => !v)}
                className="w-full px-4 sm:px-5 py-3.5 bg-[#ECFDF5]/70 hover:bg-[#ECFDF5] flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <span className="font-extrabold text-sm sm:text-base text-[#065F46]">
                  ➕ Add Custom Print Service
                </span>
                <span className="text-xs font-bold text-[#065F46] bg-white px-3 py-1 rounded-lg border border-emerald-200">
                  {customPrintExpanded ? 'Hide ▲' : 'Open ▼'}
                </span>
              </button>

              {customPrintExpanded && (
                <form
                  onSubmit={handleAddCustomPrintService}
                  className="p-4 sm:p-5 bg-white grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                >
                  <div className="sm:col-span-2 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700">
                        Service Name
                      </label>
                      <VoiceMicButton
                        compact
                        ariaLabel="Speak custom service name"
                        onTranscript={(spoken) =>
                          setNewCustomPrint((prev) => ({ ...prev, title: spoken }))
                        }
                        onError={(msg) => showToast(msg, 'info')}
                      />
                    </div>
                    <input
                      type="text"
                      value={newCustomPrint.title}
                      onChange={(e) =>
                        setNewCustomPrint((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="e.g. A3 Drawing Sheet Print"
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border-2 border-slate-200 font-semibold text-sm focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={newCustomPrint.price}
                      onChange={(e) =>
                        setNewCustomPrint((prev) => ({ ...prev, price: e.target.value }))
                      }
                      placeholder="e.g. 25"
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border-2 border-slate-200 font-bold text-sm focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Unit
                    </label>
                    <select
                      value={newCustomPrint.pricingUnit}
                      onChange={(e) =>
                        setNewCustomPrint((prev) => ({
                          ...prev,
                          pricingUnit: e.target.value,
                        }))
                      }
                      className="w-full min-h-[48px] px-3 py-2 rounded-xl border-2 border-slate-200 bg-slate-50 font-semibold text-sm focus:outline-none focus:border-[#059669]"
                    >
                      {PRINT_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-4 pt-1">
                    <button
                      type="submit"
                      disabled={savingRates}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm cursor-pointer disabled:opacity-60"
                    >
                      {savingRates ? 'Adding…' : '+ Add Service to Rate Card'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Snap Photo of Paper Rate Card */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  📸 Snap Photo of Paper Rate Card
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Have a printed rate board on your wall? Upload a clear photo here so students can read all rates.
                </p>
              </div>
              <label className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-sm cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                <span>
                  {uploadingRateCard ? 'Uploading…' : '📷 Upload Rate Card Photo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingRateCard}
                  onChange={handleUploadRateCardPhoto}
                  className="hidden"
                />
              </label>
            </div>

            {rateCardPhoto.url ? (
              <div className="rounded-2xl border-2 border-emerald-200 overflow-hidden bg-slate-50 max-w-lg">
                <img
                  src={rateCardPhoto.url}
                  alt="Shop paper rate card"
                  className="w-full h-52 object-cover"
                />
                <div className="px-4 py-2.5 bg-white flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#065F46]">
                    ✓ {rateCardPhoto.uploadedAt || 'Uploaded'}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveRateCardPhoto}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No paper rate card uploaded yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STATIONERY & SUPPLIES */}
      {activeTab === 'stationery' && (
        <div className="space-y-6">
          {/* Top Utility Bar: Search + Filter + Quick Add */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={stationerySearch}
                onChange={(e) => setStationerySearch(e.target.value)}
                placeholder="🔍 Search your stationery items (e.g. Register, Pen, A4)..."
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base font-medium focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setOutOfStockOnly((v) => !v)}
                className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                  outOfStockOnly
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-red-300'
                }`}
              >
                {outOfStockOnly ? '✓ Out of Stock Only' : 'Filter: Out of Stock Only'}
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
                  Add single items, packs (e.g. Pack of 5), or exam combo bundles
                </p>
              </div>
              <span className="min-h-[40px] px-3.5 rounded-xl bg-white border border-emerald-200 text-[#065F46] font-bold text-sm flex items-center">
                {addStationeryExpanded ? 'Hide ▲' : 'Open ▼'}
              </span>
            </button>

            {addStationeryExpanded && (
              <form
                onSubmit={handleAddStationerySubmit}
                className="p-5 sm:p-6 space-y-5"
              >
                {/* Item Name + Voice Mic */}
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
                      placeholder="e.g. Classmate Register, Blue Pen Pack, Lab File"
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

                {/* Sell As 3 Big Pills */}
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
                              : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:bg-[#ECFDF5]/60'
                          }`}
                        >
                          {active ? `✓ ${opt.label}` : opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pack Size + Price + Stock Qty Stepper */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-[#0F172A]">
                      3. Pack Size / Quantity
                    </label>
                    <input
                      type="text"
                      value={newStationery.packSize}
                      onChange={(e) =>
                        setNewStationery((s) => ({ ...s, packSize: e.target.value }))
                      }
                      placeholder="e.g. Pack of 5, 10 Pens"
                      className="w-full min-h-[50px] px-3.5 py-2.5 rounded-xl bg-white border-2 border-slate-200 font-semibold text-sm sm:text-base focus:outline-none focus:border-[#059669]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-[#0F172A]">
                      4. Price (₹)
                    </label>
                    <div className="flex items-center">
                      <span className="min-h-[50px] px-3.5 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-extrabold text-slate-700">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={newStationery.price}
                        onChange={(e) =>
                          setNewStationery((s) => ({ ...s, price: e.target.value }))
                        }
                        placeholder="e.g. 60"
                        className="w-full min-h-[50px] px-3.5 py-2.5 rounded-r-xl bg-white border-2 border-slate-200 font-extrabold text-base focus:outline-none focus:border-[#059669]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-[#0F172A]">
                      5. Stock Qty (Optional)
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setNewStationery((s) => ({
                            ...s,
                            stockQty: Math.max(0, s.stockQty - 1),
                          }))
                        }
                        className="w-12 h-[50px] rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-200 text-xl font-extrabold cursor-pointer"
                      >
                        −
                      </button>
                      <div className="flex-1 h-[50px] rounded-xl bg-[#ECFDF5] border-2 border-emerald-200 flex items-center justify-center text-lg font-extrabold text-[#065F46]">
                        {newStationery.stockQty}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setNewStationery((s) => ({
                            ...s,
                            stockQty: s.stockQty + 1,
                          }))
                        }
                        className="w-12 h-[50px] rounded-xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-300 text-xl font-extrabold text-[#065F46] cursor-pointer"
                      >
                        +
                      </button>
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

          {/* Stationery Items List */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-lg font-extrabold text-[#0F172A]">
                Your Stationery Items ({filteredStationery.length})
              </h3>
              <span className="text-xs text-slate-500">
                Tap green button to mark In Stock / Out of Stock
              </span>
            </div>

            {loadingOfferings ? (
              <div className="h-32 rounded-2xl bg-white border border-emerald-100 animate-pulse" />
            ) : filteredStationery.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-emerald-300 p-10 text-center">
                <p className="text-3xl mb-2">✏️</p>
                <p className="font-bold text-slate-800">
                  No matching stationery items
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Clear your search filter or tap &ldquo;Quick Add Common Stationery&rdquo;.
                </p>
              </div>
            ) : (
              filteredStationery.map((item) => {
                const inStock = item.status === 'AVAILABLE';
                const sellAs =
                  item.attributes?.sellAs || item.pricingUnit || 'Single Item';
                const packSize = item.attributes?.packSize || '';
                const stockQty = item.attributes?.stockQty ?? 0;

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
                        {stockQty > 0 && (
                          <span className="text-xs font-semibold text-slate-500">
                            • Qty: {stockQty}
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

      {/* TAB 3: SERVICES & FACILITIES */}
      {activeTab === 'facilities' && (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-7">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
              ⚙️ Services &amp; Shop Facilities
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Tap the options that apply to your print &amp; xerox shop.
            </p>
          </div>

          <PillOptionGroup
            label="1. Accept Files on WhatsApp?"
            options={['Yes — Show WhatsApp Button', 'No']}
            value={settings.whatsappFiles}
            onChange={(whatsappFiles) =>
              setSettings((s) => ({ ...s, whatsappFiles }))
            }
          />

          <PillOptionGroup
            label="2. Bulk / Project Report Discount?"
            options={['Yes — Discount Available', 'No']}
            value={settings.bulkDiscount}
            onChange={(bulkDiscount) =>
              setSettings((s) => ({ ...s, bulkDiscount }))
            }
          />

          <PillOptionGroup
            label="3. Minimum Order for WhatsApp Print?"
            options={['No Minimum', '₹20', '₹50']}
            value={settings.minWhatsappOrder}
            onChange={(minWhatsappOrder) =>
              setSettings((s) => ({ ...s, minWhatsappOrder }))
            }
          />

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
              4. Tap Facilities Available at Your Shop
            </label>
            <div className="flex flex-wrap gap-2.5">
              {ALL_FEATURES.map((feat) => {
                const selected = settings.features.includes(feat);
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => toggleFeature(feat)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-full border-2 font-bold text-sm transition cursor-pointer flex items-center gap-2 ${
                      selected
                        ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                    }`}
                  >
                    <span className="text-base leading-none">
                      {selected ? '✓' : '+'}
                    </span>
                    <span>{feat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <button
              type="button"
              disabled={savingSettings}
              onClick={handleSaveSettings}
              className="w-full sm:w-auto min-h-[52px] px-8 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer disabled:opacity-60"
            >
              {savingSettings ? 'Saving…' : '✓ Save Settings'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: OPENING HOURS & NOTICES */}
      {activeTab === 'hours' && (
        <div className="space-y-6">
          <WeeklyOpeningHoursEditor
            businessId={businessId}
            onSaved={(resData) => {
              if (resData?.schedule) setWeeklySchedule(resData.schedule);
              showToast('Weekly opening hours saved!');
            }}
          />

          <NoticeComposer
            businessId={businessId}
            templates={PRINT_NOTICE_TEMPLATES}
            offerings={[...printRates, ...stationery]}
            onUpdatesChanged={setNotices}
          />
        </div>
      )}

      {/* TAB 5: SHOP INFO, PHOTOS & GPS */}
      {activeTab === 'info' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveShopInfo}
            className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-5"
          >
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Shop Details &amp; Contact
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Students use this phone number to WhatsApp PDFs for printing.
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
                  Owner Name
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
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
                  WhatsApp for PDF Printouts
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
                Landmark &amp; Full Address *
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
                  Shop Description
                </label>
                <VoiceMicButton
                  compact
                  ariaLabel="Speak shop description"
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
                placeholder="High-speed duplex xerox, laser color prints, project binding & college stationery..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-sm focus:outline-none focus:border-[#059669]"
              />
            </div>

            <LocationPickerMap
              lat={infoForm.latitude}
              lng={infoForm.longitude}
              pinLabel={infoForm.name || 'Your Print Shop'}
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

          {/* Shop Exterior & Machine Photos */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  📷 Shop Exterior &amp; Machine Photos
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Clear photos of your shop board help students spot you quickly.
                </p>
              </div>
              <label className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-sm cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                <span>
                  {uploadingGallery ? 'Uploading…' : '+ Upload Shop Photos'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingGallery}
                  onChange={handleUploadGalleryPhoto}
                  className="hidden"
                />
              </label>
            </div>

            {galleryPhotos.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center bg-[#F4FBF7] rounded-xl border border-emerald-100">
                No shop exterior or printer machine photos uploaded yet.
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
                      alt={p.caption || 'Print shop photo'}
                      className="w-full h-44 object-cover bg-emerald-50"
                    />
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-800 truncate">
                        {p.caption || 'Shop Photo'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteGalleryPhoto(p.id)}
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

      {/* Quick-Add Stationery Checklist Modal */}
      <QuickAddStationeryModal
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
          whatsapp: settings.whatsappFiles.startsWith('Yes')
            ? infoForm.whatsapp || business?.whatsapp
            : '',
          openNow: rushStatus !== 'repair',
        }}
        badges={previewBadges}
        facilities={settings.features}
        activeNotice={notices[0] || null}
      >
        {/* Paper Rate Card Photo if uploaded */}
        {rateCardPhoto.url && (
          <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-2">
            <h4 className="font-extrabold text-slate-900 text-sm">
              📸 Wall Paper Rate Card
            </h4>
            <img
              src={rateCardPhoto.url}
              alt="Paper rate card"
              className="w-full max-h-56 object-cover rounded-xl border border-slate-100"
            />
          </div>
        )}

        {/* Print & Binding Rate Card Table */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
          <h4 className="font-extrabold text-slate-900 text-base">
            🖨️ Print &amp; Binding Rates ({printRates.length})
          </h4>
          {printRates.length === 0 ? (
            <p className="text-xs text-slate-500">No print rates listed yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {printRates.map((r) => (
                <div
                  key={r.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{r.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {r.pricingUnit || 'Per Page'}
                    </p>
                  </div>
                  <span className="text-base font-extrabold text-[#4F46E5] shrink-0">
                    ₹{r.price}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stationery & Supplies */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
          <h4 className="font-extrabold text-slate-900 text-base">
            ✏️ Stationery &amp; Supplies ({stationery.length})
          </h4>
          {stationery.length === 0 ? (
            <p className="text-xs text-slate-500">No stationery items added yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stationery.map((item) => {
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

        {/* Opening Hours Summary */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 flex items-center justify-between text-xs sm:text-sm">
          <span className="font-bold text-slate-700">🕒 Monday Hours</span>
          <span className="font-bold text-slate-900">
            {mondayHours || 'See Opening Hours tab'}
          </span>
        </div>
      </StudentPreviewModal>
    </div>
  );
}
