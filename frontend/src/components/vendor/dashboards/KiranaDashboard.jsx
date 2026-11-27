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
  { id: 'items', icon: '🛒', label: 'Items & Prices' },
  { id: 'delivery', icon: '🚚', label: 'Delivery & Facilities' },
  { id: 'hours', icon: '⏰', label: 'Hours & Notices' },
  { id: 'info', icon: '📍', label: 'Shop Info & GPS' },
];

const SHELVES = [
  { key: 'Water & Dairy', icon: '💧', label: '💧 Water & Dairy', badgeClass: 'bg-sky-100 text-sky-800' },
  { key: 'Snacks & Maggi', icon: '🍜', label: '🍜 Snacks & Maggi', badgeClass: 'bg-amber-100 text-amber-900' },
  { key: 'Hostel Essentials', icon: '🛏️', label: '🛏️ Hostel Essentials', badgeClass: 'bg-emerald-100 text-emerald-800' },
  { key: 'Toiletries', icon: '🧴', label: '🧴 Toiletries', badgeClass: 'bg-purple-100 text-purple-800' },
];

const SELL_AS_OPTIONS = [
  { key: 'Single Item', label: 'Single Item' },
  { key: 'Pack', label: 'Pack (e.g. Pack of 4)' },
  { key: 'Combo Bundle', label: 'Combo Bundle' },
];

const UNIT_PACK_PILLS = [
  'Per Piece',
  '250g',
  '500g',
  '1 kg',
  '20L Can',
  'Pack of 4',
  'Pack of 6',
  'Combo',
];

const QUICK_ADD_STARTER = [
  { id: 'qa1', name: '20L Water Can', shelf: 'Water & Dairy', sellAs: 'Single Item', unit: '20L Can', price: 35 },
  { id: 'qa2', name: 'Amul Gold Milk 500ml', shelf: 'Water & Dairy', sellAs: 'Single Item', unit: 'Per Piece', price: 33 },
  { id: 'qa3', name: 'Maggi 4-Pack', shelf: 'Snacks & Maggi', sellAs: 'Pack', unit: 'Pack of 4', price: 56 },
  { id: 'qa4', name: 'Bread Loaf', shelf: 'Snacks & Maggi', sellAs: 'Single Item', unit: 'Per Piece', price: 40 },
  { id: 'qa5', name: 'Dettol Soap', shelf: 'Toiletries', sellAs: 'Single Item', unit: 'Per Piece', price: 38 },
  { id: 'qa6', name: 'Colgate Toothpaste', shelf: 'Toiletries', sellAs: 'Single Item', unit: 'Per Piece', price: 65 },
  { id: 'qa7', name: 'Eggs Tray (6)', shelf: 'Water & Dairy', sellAs: 'Pack', unit: 'Pack of 6', price: 48 },
  { id: 'qa8', name: 'Kurkure', shelf: 'Snacks & Maggi', sellAs: 'Single Item', unit: 'Per Piece', price: 20 },
  { id: 'qa9', name: 'Washing Powder 500g', shelf: 'Hostel Essentials', sellAs: 'Single Item', unit: '500g', price: 68 },
  { id: 'qa10', name: 'Bisleri 1L', shelf: 'Water & Dairy', sellAs: 'Single Item', unit: 'Per Piece', price: 20 },
];

const ALL_FEATURES = [
  '20L Water Can Delivery',
  'Late Night Open',
  'Cold Drinks & Ice Cream',
  'Dairy & Fresh Milk',
  'Phone / WhatsApp Order',
  'UPI Accepted',
  'Monthly Khata for Regulars',
  'Hostel Bulk Discounts',
];

const KIRANA_NOTICE_TEMPLATES = [
  'Fresh milk & bread arrived!',
  '20L Water cans back in stock — call for hostel delivery.',
  'Shop open late till 11:30 PM during exams!',
];

const DEFAULT_DELIVERY = {
  mode: 'Free Delivery',
  paidCharge: '15',
  minOrderPreset: '₹50',
  minOrderCustom: '',
  deliveryTime: 'Within 15–30 mins',
  whatsappOrders: 'Yes — Show WhatsApp Order Button',
  features: [
    '20L Water Can Delivery',
    'Late Night Open',
    'Cold Drinks & Ice Cream',
    'Dairy & Fresh Milk',
    'Phone / WhatsApp Order',
    'UPI Accepted',
    'Monthly Khata for Regulars',
  ],
};

const EMPTY_ITEM_FORM = {
  title: '',
  shelf: 'Water & Dairy',
  sellAs: 'Single Item',
  unit: 'Per Piece',
  price: '',
  qty: '',
};

function getShelfMeta(shelfKey) {
  return SHELVES.find((s) => s.key === shelfKey) || SHELVES[0];
}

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

function QuickAddKiranaModal({ open, onClose, onConfirm, saving }) {
  const [starter, setStarter] = useState(() =>
    QUICK_ADD_STARTER.map((i) => ({ ...i, checked: false }))
  );

  if (!open) return null;

  const selectedItems = starter.filter((i) => i.checked);

  const toggleItem = (id) => {
    setStarter((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  };

  const updatePrice = (id, val) => {
    const parsed = parseFloat(val);
    setStarter((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, price: Number.isNaN(parsed) ? 0 : parsed } : i
      )
    );
  };

  const handleConfirm = async () => {
    if (selectedItems.length === 0) return;
    await onConfirm(selectedItems);
    setStarter(QUICK_ADD_STARTER.map((i) => ({ ...i, checked: false })));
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
              ⚡ Quick Add Common Items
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
          {starter.map((qa) => (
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
                    {qa.shelf} • {qa.unit}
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
              className="flex-1 sm:flex-none min-h-[48px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || selectedItems.length === 0}
              onClick={handleConfirm}
              className="flex-1 sm:flex-none min-h-[48px] px-6 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Adding…' : 'Add Selected to My Shop'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Kirana & Essentials Vendor Dashboard (5/6) matching the Emerald Green reference UI.
 * All shelf-organized items, delivery/WhatsApp preferences, price-list photos,
 * weekly hours, notices, and GPS coordinates persist to backend/DB across reloads.
 */
export default function KiranaDashboard({
  business,
  onBusinessUpdated,
  previewOpen,
  onClosePreview,
}) {
  const [activeTab, setActiveTab] = useState('items');
  const [toast, setToast] = useState(null);

  const meta = business?.metadata || {};

  // Delivery & WhatsApp metadata
  const [delivery, setDelivery] = useState(() => ({
    ...DEFAULT_DELIVERY,
    ...(meta.kiranaDelivery || {}),
    features: meta.kiranaDelivery?.features || DEFAULT_DELIVERY.features,
  }));
  const [ownerName, setOwnerName] = useState(meta.kiranaOwnerName || '');

  // Catalog items (`PRODUCT_STOCK`)
  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [savingItem, setSavingItem] = useState(false);

  // Filters & Add form
  const [itemSearch, setItemSearch] = useState('');
  const [shelfFilter, setShelfFilter] = useState('All Shelves');
  const [outOfStockOnly, setOutOfStockOnly] = useState(false);
  const [addItemExpanded, setAddItemExpanded] = useState(false);
  const [newItem, setNewItem] = useState(EMPTY_ITEM_FORM);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  // Student Preview search/shelf filters
  const [previewSearch, setPreviewSearch] = useState('');
  const [previewShelf, setPreviewShelf] = useState('All Shelves');

  // Photos, Notices, Schedule
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [notices, setNotices] = useState([]);
  const [weeklySchedule, setWeeklySchedule] = useState([]);

  // Saving flags
  const [savingDelivery, setSavingDelivery] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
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
    window.clearTimeout(window.__kiranaToastTimer);
    window.__kiranaToastTimer = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const businessId = business?.id;

  const loadBusinessData = useCallback(async () => {
    if (!businessId) return;
    setLoadingItems(true);
    try {
      const [offeringsRes, photosRes, updatesRes, hoursRes] = await Promise.all([
        api.get(`/businesses/${businessId}/offerings`),
        api.get(`/businesses/${businessId}/photos`),
        api.get(`/businesses/${businessId}/updates`),
        api.get(`/businesses/${businessId}/hours`),
      ]);
      const kiranaRows = (offeringsRes.data || []).filter(
        (o) => o.offeringType === 'PRODUCT_STOCK'
      );
      setItems(kiranaRows);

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
      showToast('Could not load store items or photos.', 'error');
    } finally {
      setLoadingItems(false);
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

  // ================= ITEM CATALOG CRUD =================
  const createKiranaItem = async (payload) => {
    const res = await api.post(`/businesses/${businessId}/offerings`, {
      offeringType: 'PRODUCT_STOCK',
      title: payload.title,
      price: Number(payload.price),
      pricingUnit: payload.unit,
      status: 'AVAILABLE',
      attributes: {
        shelf: payload.shelf,
        sellAs: payload.sellAs,
        unit: payload.unit,
        qty: payload.qty ? parseInt(payload.qty, 10) : null,
      },
    });
    return res.data;
  };

  const handleSaveNewItem = async (e) => {
    e.preventDefault();
    const priceNum = parseFloat(newItem.price);
    if (!newItem.title.trim()) {
      showToast('Please enter the Item Name.', 'error');
      return;
    }
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      showToast('Please enter a valid Price in ₹.', 'error');
      return;
    }
    setSavingItem(true);
    try {
      const created = await createKiranaItem({
        title: newItem.title.trim(),
        shelf: newItem.shelf,
        sellAs: newItem.sellAs,
        unit: newItem.unit,
        price: priceNum,
        qty: newItem.qty,
      });
      setItems((prev) => [created, ...prev]);
      setNewItem(EMPTY_ITEM_FORM);
      setAddItemExpanded(false);
      showToast('Item saved to your shop!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save item.', 'error');
    } finally {
      setSavingItem(false);
    }
  };

  const handleConfirmQuickAdd = async (selectedItems) => {
    setSavingItem(true);
    try {
      const created = await Promise.all(
        selectedItems.map((c) =>
          createKiranaItem({
            title: c.name,
            shelf: c.shelf,
            sellAs: c.sellAs,
            unit: c.unit,
            price: c.price || 10,
            qty: 10,
          })
        )
      );
      setItems((prev) => [...created, ...prev]);
      setQuickAddOpen(false);
      showToast(
        `Added ${created.length} item${created.length === 1 ? '' : 's'} to your shop!`
      );
    } catch {
      showToast('Could not add selected items.', 'error');
    } finally {
      setSavingItem(false);
    }
  };

  const handleToggleItemStock = async (item) => {
    const nextStatus = item.status === 'AVAILABLE' ? 'OUT_OF_STOCK' : 'AVAILABLE';
    try {
      const res = await api.put(`/offerings/${item.id}`, {
        status: nextStatus,
        expectedVersion: item.version,
      });
      setItems((prev) => prev.map((i) => (i.id === item.id ? res.data : i)));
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

  const handleCopyItem = async (item) => {
    try {
      const res = await api.post(`/businesses/${businessId}/offerings`, {
        offeringType: 'PRODUCT_STOCK',
        title: `${item.title} (Copy)`,
        price: item.price,
        pricingUnit: item.pricingUnit || 'Per Piece',
        status: item.status || 'AVAILABLE',
        attributes: { ...(item.attributes || {}) },
      });
      setItems((prev) => [res.data, ...prev]);
      showToast('Item copied!');
    } catch {
      showToast('Failed to copy item.', 'error');
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await api.delete(`/offerings/${id}`);
      setItems((prev) => prev.filter((i) => i.id !== id));
      showToast('Item removed from shop.', 'info');
    } catch {
      showToast('Could not delete item.', 'error');
    }
  };

  // ================= DELIVERY & FACILITIES =================
  const toggleFeature = (feat) => {
    setDelivery((prev) => {
      const exists = prev.features.includes(feat);
      return {
        ...prev,
        features: exists
          ? prev.features.filter((f) => f !== feat)
          : [...prev.features, feat],
      };
    });
  };

  const handleSaveDelivery = async () => {
    setSavingDelivery(true);
    try {
      await patchMetadata(
        { kiranaDelivery: delivery },
        'Delivery & Facility settings saved!'
      );
    } catch {
      showToast('Could not save delivery settings.', 'error');
    } finally {
      setSavingDelivery(false);
    }
  };

  // ================= SHOP PHOTOS & INFO =================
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
        file.name.replace(/\.[^/.]+$/, '').slice(0, 32) || 'Price List & Store'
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
      const nextMetadata = {
        ...(business.metadata || {}),
        kiranaOwnerName: ownerName.trim(),
      };
      const res = await api.put('/businesses/my', {
        name: infoForm.name.trim(),
        category: business.category,
        businessType: 'kirana',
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

  // ================= DERIVED STATS & FILTERS =================
  const itemStats = useMemo(() => {
    const total = items.length;
    const inStock = items.filter((i) => i.status === 'AVAILABLE').length;
    return { total, inStock, outOfStock: total - inStock };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return items.filter((item) => {
      const shelf = item.attributes?.shelf || 'Water & Dairy';
      const unit = item.attributes?.unit || item.pricingUnit || '';
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        shelf.toLowerCase().includes(q) ||
        unit.toLowerCase().includes(q);
      const matchesShelf =
        shelfFilter === 'All Shelves' || shelf === shelfFilter;
      const matchesStock = !outOfStockOnly || item.status !== 'AVAILABLE';
      return matchesSearch && matchesShelf && matchesStock;
    });
  }, [items, itemSearch, shelfFilter, outOfStockOnly]);

  const previewFilteredItems = useMemo(() => {
    const q = previewSearch.trim().toLowerCase();
    return items.filter((item) => {
      const shelf = item.attributes?.shelf || 'Water & Dairy';
      const unit = item.attributes?.unit || item.pricingUnit || '';
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        unit.toLowerCase().includes(q);
      const matchesShelf =
        previewShelf === 'All Shelves' || shelf === previewShelf;
      return matchesQ && matchesShelf;
    });
  }, [items, previewSearch, previewShelf]);

  const mondayHours = useMemo(() => {
    const mon = weeklySchedule.find((d) => d.dayOfWeek === 1);
    if (!mon) return null;
    if (mon.isClosed) return 'Closed on Monday';
    return `${mon.opensAt?.slice(0, 5) || '06:30'} – ${mon.closesAt?.slice(0, 5) || '23:30'}`;
  }, [weeklySchedule]);

  const previewBadges = useMemo(() => {
    const deliveryBadge =
      delivery.mode === 'Free Delivery'
        ? `🚚 Free Delivery (${delivery.deliveryTime})`
        : delivery.mode === 'Paid Delivery'
        ? `🚚 Delivery ₹${delivery.paidCharge || '15'} (${delivery.deliveryTime})`
        : '🏪 Pickup Only';

    const badges = [deliveryBadge];
    if (delivery.mode !== 'Pickup Only') {
      const minText =
        delivery.minOrderPreset === 'Custom' && delivery.minOrderCustom
          ? `Min Order ₹${delivery.minOrderCustom}`
          : delivery.minOrderPreset === 'No Minimum'
          ? 'No Min Order'
          : `Min Order ${delivery.minOrderPreset}`;
      badges.push(minText);
    }
    return badges;
  }, [delivery]);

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

      {/* Store Identity Bar */}
      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-2xl shrink-0">
            🛒
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                {infoForm.name || business?.name}
              </h2>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#ECFDF5] text-[#065F46] border border-emerald-200">
                🛒 Kirana &amp; Essentials (5/6)
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {delivery.mode} • {delivery.deliveryTime} •{' '}
              {infoForm.address || business?.address || 'Set address in Shop Info tab'}
            </p>
          </div>
        </div>
        {delivery.whatsappOrders.startsWith('Yes') && (
          <span className="px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-xs font-extrabold text-[#065F46]">
            💬 WhatsApp Orders Active
          </span>
        )}
      </div>

      {/* 4 Large Horizontal Tabs */}
      <nav
        aria-label="Kirana dashboard tabs"
        className="bg-white rounded-2xl border border-emerald-100 shadow-xs p-2 overflow-x-auto"
      >
        <div className="flex items-center gap-2 min-w-max sm:min-w-0 sm:grid sm:grid-cols-4">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[52px] px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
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

      {/* TAB 1: ITEMS & PRICES */}
      {activeTab === 'items' && (
        <div className="space-y-6">
          {/* Top 3 Summary Stat Cards */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-emerald-100 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {itemStats.total}
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
                Total Items
              </div>
            </div>
            <div className="bg-[#ECFDF5] rounded-2xl border border-emerald-200 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#065F46]">
                {itemStats.inStock}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#065F46] mt-0.5">
                In Stock
              </div>
            </div>
            <div className="bg-red-50 rounded-2xl border border-red-200 shadow-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-red-700">
                {itemStats.outOfStock}
              </div>
              <div className="text-xs sm:text-sm font-bold text-red-700 mt-0.5">
                Out of Stock
              </div>
            </div>
          </div>

          {/* Search Bar + Shelf Filter Pills + Out of Stock Toggle */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4 sm:p-5 space-y-3.5">
            <input
              type="text"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="🔍 Search item name, e.g. Maggi, Water Can..."
              className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base font-medium focus:outline-none focus:border-[#059669]"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShelfFilter('All Shelves')}
                className={`min-h-[44px] px-4 py-2 rounded-full border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                  shelfFilter === 'All Shelves'
                    ? 'bg-[#059669] border-[#059669] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                }`}
              >
                All Shelves
              </button>

              {SHELVES.map((sh) => {
                const active = shelfFilter === sh.key;
                return (
                  <button
                    key={sh.key}
                    type="button"
                    onClick={() => setShelfFilter(sh.key)}
                    className={`min-h-[44px] px-4 py-2 rounded-full border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                      active
                        ? 'bg-[#059669] border-[#059669] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {sh.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOutOfStockOnly((v) => !v)}
                className={`min-h-[44px] px-4 py-2 rounded-full border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                  outOfStockOnly
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-red-50/70 border-red-200 text-red-700 hover:border-red-400'
                }`}
              >
                {outOfStockOnly ? '✓ Out of Stock Only' : 'Out of Stock Only'}
              </button>
            </div>
          </div>

          {/* 2 Large Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setAddItemExpanded((v) => !v)}
              className="min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{addItemExpanded ? '▲' : '➕'}</span>
              <span>
                {addItemExpanded ? 'Hide Add Item Form' : '+ Add New Item'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              className="min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#ECFDF5] hover:bg-emerald-100 border-2 border-[#059669] text-[#065F46] font-extrabold text-base shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>⚡</span>
              <span>Quick Add Common Items</span>
            </button>
          </div>

          {/* Expandable + Add New Kirana Item Card */}
          {addItemExpanded && (
            <form
              onSubmit={handleSaveNewItem}
              className="bg-white rounded-2xl border-2 border-[#059669]/40 shadow-sm p-5 sm:p-6 space-y-5"
            >
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  ➕ Add New Kirana Item
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Speak or type the item name, tap the shelf &amp; pack size, and enter ₹ price.
                </p>
              </div>

              {/* 1. Item Name + Voice Mic */}
              <div className="space-y-2">
                <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                  1. Item Name
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    type="text"
                    value={newItem.title}
                    onChange={(e) =>
                      setNewItem((i) => ({ ...i, title: e.target.value }))
                    }
                    placeholder="e.g. 20L RO Water Can, Amul Milk, Maggi 4-Pack"
                    className="flex-1 min-h-[52px] px-4 py-3 rounded-xl bg-white border-2 border-slate-200 font-bold text-sm sm:text-base focus:outline-none focus:border-[#059669]"
                  />
                  <VoiceMicButton
                    ariaLabel="Speak kirana item name"
                    onTranscript={(spoken) =>
                      setNewItem((i) => ({
                        ...i,
                        title: i.title ? `${i.title} ${spoken}` : spoken,
                      }))
                    }
                    onError={(msg) => showToast(msg, 'info')}
                  />
                </div>
              </div>

              {/* 2. Shelf / Category */}
              <div className="space-y-2">
                <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                  2. Shelf / Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {SHELVES.map((sh) => {
                    const active = newItem.shelf === sh.key;
                    return (
                      <button
                        key={sh.key}
                        type="button"
                        onClick={() =>
                          setNewItem((i) => ({ ...i, shelf: sh.key }))
                        }
                        className={`min-h-[48px] px-3 py-2.5 rounded-xl border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                          active
                            ? 'bg-[#059669] border-[#059669] text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        {sh.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Sell As */}
              <div className="space-y-2">
                <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                  3. Sell As
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SELL_AS_OPTIONS.map((opt) => {
                    const active = newItem.sellAs === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          setNewItem((i) => ({ ...i, sellAs: opt.key }))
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

              {/* 4. Unit / Pack Size */}
              <div className="space-y-2">
                <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                  4. Unit / Pack Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {UNIT_PACK_PILLS.map((u) => {
                    const active = newItem.unit === u;
                    return (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setNewItem((i) => ({ ...i, unit: u }))}
                        className={`min-h-[44px] px-3.5 py-2 rounded-full border-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
                          active
                            ? 'bg-[#059669] border-[#059669] text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        {u}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Price + 6. Qty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                    5. Price (₹)
                  </label>
                  <div className="flex items-center">
                    <span className="min-h-[52px] px-4 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-extrabold text-lg text-slate-700">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={newItem.price}
                      onChange={(e) =>
                        setNewItem((i) => ({ ...i, price: e.target.value }))
                      }
                      placeholder="e.g. 35"
                      className="w-full min-h-[52px] px-4 py-3 rounded-r-xl bg-white border-2 border-slate-200 text-lg font-extrabold focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
                    6. Available Qty (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newItem.qty}
                    onChange={(e) =>
                      setNewItem((i) => ({ ...i, qty: e.target.value }))
                    }
                    placeholder="e.g. 20"
                    className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white border-2 border-slate-200 text-base font-bold focus:outline-none focus:border-[#059669]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingItem}
                className="w-full sm:w-auto min-h-[54px] px-9 py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer disabled:opacity-60"
              >
                {savingItem ? 'Saving…' : '✓ Save Item'}
              </button>
            </form>
          )}

          {/* Items List */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-lg font-extrabold text-[#0F172A]">
                Your Store Items ({filteredItems.length})
              </h3>
              <span className="text-xs text-slate-500">
                Tap green/red button to update stock live
              </span>
            </div>

            {loadingItems ? (
              <div className="h-36 rounded-2xl bg-white border border-emerald-100 animate-pulse" />
            ) : filteredItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-emerald-300 p-10 text-center">
                <p className="text-3xl mb-2">🛒</p>
                <p className="font-bold text-slate-800">No items match your filter</p>
                <p className="text-sm text-slate-500 mt-1">
                  Add items above or tap &ldquo;Quick Add Common Items&rdquo;.
                </p>
              </div>
            ) : (
              filteredItems.map((item) => {
                const inStock = item.status === 'AVAILABLE';
                const shelf = item.attributes?.shelf || 'Water & Dairy';
                const shelfMeta = getShelfMeta(shelf);
                const sellAs = item.attributes?.sellAs || 'Single Item';
                const unit = item.attributes?.unit || item.pricingUnit || 'Per Piece';
                const qty = item.attributes?.qty;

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
                          className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${shelfMeta.badgeClass}`}
                        >
                          {shelfMeta.label}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            sellAs === 'Combo Bundle'
                              ? 'bg-pink-100 text-pink-800'
                              : sellAs === 'Pack'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {sellAs}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {unit}
                        </span>
                        {qty !== null && qty !== undefined && Number(qty) > 0 && (
                          <span className="text-xs font-semibold text-slate-500">
                            • Qty: {qty}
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

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleItemStock(item)}
                        className={`min-h-[48px] px-4 py-2 rounded-xl border-2 font-extrabold text-sm transition cursor-pointer ${
                          inStock
                            ? 'bg-[#059669] hover:bg-[#047857] border-[#059669] text-white'
                            : 'bg-red-100 hover:bg-red-200 border-red-400 text-red-800'
                        }`}
                      >
                        {inStock ? '✓ In Stock' : '✕ Out of Stock'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyItem(item)}
                        className="min-h-[48px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-[#065F46] text-slate-700 font-bold text-sm cursor-pointer"
                      >
                        📋 Copy
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        aria-label={`Delete ${item.title}`}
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

      {/* TAB 2: DELIVERY & FACILITIES */}
      {activeTab === 'delivery' && (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-7">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
              🚚 Delivery &amp; Store Facilities
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Tap the options that apply to your Kirana store.
            </p>
          </div>

          <div className="space-y-3">
            <OptionGroup
              label="1. Home / Hostel Delivery"
              options={['Free Delivery', 'Paid Delivery', 'Pickup Only']}
              value={delivery.mode}
              onChange={(mode) => setDelivery((d) => ({ ...d, mode }))}
            />
            {delivery.mode === 'Paid Delivery' && (
              <div className="sm:max-w-xs space-y-1.5 pt-1">
                <label className="block text-xs font-bold text-slate-600">
                  Delivery Charge (₹)
                </label>
                <div className="flex items-center">
                  <span className="min-h-[48px] px-4 flex items-center rounded-l-xl bg-slate-100 border-2 border-r-0 border-slate-200 font-bold text-slate-700">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={delivery.paidCharge}
                    onChange={(e) =>
                      setDelivery((d) => ({ ...d, paidCharge: e.target.value }))
                    }
                    placeholder="e.g. 15"
                    className="w-full min-h-[48px] px-4 py-2 rounded-r-xl bg-white border-2 border-slate-200 font-bold text-base focus:outline-none focus:border-[#059669]"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <OptionGroup
              label="2. Minimum Order for Delivery (₹)"
              options={['No Minimum', '₹50', '₹100', '₹150']}
              value={delivery.minOrderPreset}
              onChange={(minOrderPreset) =>
                setDelivery((d) => ({ ...d, minOrderPreset, minOrderCustom: '' }))
              }
            />
            <div className="sm:max-w-xs flex items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                Or custom ₹:
              </span>
              <input
                type="number"
                min="0"
                value={delivery.minOrderCustom}
                onChange={(e) =>
                  setDelivery((d) => ({
                    ...d,
                    minOrderCustom: e.target.value,
                    minOrderPreset: e.target.value ? 'Custom' : d.minOrderPreset,
                  }))
                }
                placeholder="e.g. 200"
                className="w-32 min-h-[44px] px-3 py-1.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-sm focus:outline-none focus:border-[#059669]"
              />
            </div>
          </div>

          <OptionGroup
            label="3. Delivery Time"
            options={['Within 15–30 mins', 'Within 1 Hour', 'Same Day']}
            value={delivery.deliveryTime}
            onChange={(deliveryTime) =>
              setDelivery((d) => ({ ...d, deliveryTime }))
            }
          />

          <OptionGroup
            label="4. Accept Orders on WhatsApp?"
            options={['Yes — Show WhatsApp Order Button', 'No']}
            value={delivery.whatsappOrders}
            onChange={(whatsappOrders) =>
              setDelivery((d) => ({ ...d, whatsappOrders }))
            }
          />

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <label className="block text-sm sm:text-base font-bold text-[#0F172A]">
              5. Tap Facilities You Offer
            </label>
            <div className="flex flex-wrap gap-2.5">
              {ALL_FEATURES.map((feat) => {
                const selected = delivery.features.includes(feat);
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
              disabled={savingDelivery}
              onClick={handleSaveDelivery}
              className="w-full sm:w-auto min-h-[52px] px-8 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-base shadow-sm cursor-pointer disabled:opacity-60"
            >
              {savingDelivery ? 'Saving…' : '✓ Save Delivery & Facilities'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: HOURS & NOTICES */}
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
            templates={KIRANA_NOTICE_TEMPLATES}
            offerings={items}
            onUpdatesChanged={setNotices}
          />
        </div>
      )}

      {/* TAB 4: SHOP INFO & GPS */}
      {activeTab === 'info' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveShopInfo}
            className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-5"
          >
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Store Details &amp; Contact
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Students use this number for water can &amp; hostel grocery orders.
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
                  placeholder="e.g. Suresh Gupta"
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
                  WhatsApp for Grocery / Water Orders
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

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-[#0F172A]">
                  About Store
                </label>
                <VoiceMicButton
                  compact
                  ariaLabel="Speak about kirana store"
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
                placeholder="20L water can delivery, fresh dairy, hostel snacks, late-night snacks & UPI accepted..."
                className="w-full px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-sm focus:outline-none focus:border-[#059669]"
              />
            </div>

            <LocationPickerMap
              lat={infoForm.latitude}
              lng={infoForm.longitude}
              pinLabel={infoForm.name || 'Kirana Store'}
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

          {/* Snap Photo of Paper Price List / Shop Exterior */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  📸 Snap Photo of Paper Price List / Shop Exterior
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Upload a photo of your shop front or rate board so students recognize your store.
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
                No store front or paper price list photos uploaded yet.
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
                      alt={p.caption || 'Kirana photo'}
                      className="w-full h-44 object-cover bg-emerald-50"
                    />
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-800 truncate">
                        {p.caption || 'Store Photo'}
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

      {/* Quick Add Common Items Modal */}
      <QuickAddKiranaModal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onConfirm={handleConfirmQuickAdd}
        saving={savingItem}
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
          whatsapp: delivery.whatsappOrders.startsWith('Yes')
            ? infoForm.whatsapp || business?.whatsapp
            : '',
          openNow: business?.openNow ?? true,
        }}
        badges={previewBadges}
        facilities={delivery.features}
        activeNotice={notices[0] || null}
      >
        <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-3">
          <h4 className="font-extrabold text-slate-900 text-base">
            🛒 Daily Essentials &amp; Prices ({previewFilteredItems.length})
          </h4>

          <input
            type="text"
            value={previewSearch}
            onChange={(e) => setPreviewSearch(e.target.value)}
            placeholder="🔍 Search Maggi, water can, milk..."
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border-2 border-indigo-100 text-sm font-medium focus:outline-none focus:border-[#4F46E5]"
          />

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setPreviewShelf('All Shelves')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                previewShelf === 'All Shelves'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              All
            </button>
            {SHELVES.map((sh) => (
              <button
                key={sh.key}
                type="button"
                onClick={() => setPreviewShelf(sh.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  previewShelf === sh.key
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {sh.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100 pt-1">
            {previewFilteredItems.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No matching items found.
              </p>
            ) : (
              previewFilteredItems.map((item) => {
                const inStock = item.status === 'AVAILABLE';
                const sellAs = item.attributes?.sellAs || 'Single Item';
                const unit = item.attributes?.unit || item.pricingUnit || 'Per Piece';
                return (
                  <div
                    key={item.id}
                    className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${
                      inStock ? '' : 'opacity-60'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">
                        {item.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800">
                          {sellAs}
                        </span>
                        <span className="text-xs text-slate-500">{unit}</span>
                      </div>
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
              })
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-indigo-100 p-4 flex items-center justify-between text-xs sm:text-sm">
          <span className="font-bold text-slate-700">🕒 Monday Hours</span>
          <span className="font-bold text-slate-900">
            {mondayHours || 'See Hours & Notices tab'}
          </span>
        </div>
      </StudentPreviewModal>
    </div>
  );
}
