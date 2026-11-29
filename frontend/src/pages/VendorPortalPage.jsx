import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  Compass,
  Eye,
  FlaskConical,
  MapPin,
  Printer,
  ShoppingBag,
  Store,
  Utensils,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import Navbar from '../components/Navbar';
import VendorStudio from '../components/VendorStudio';
import HostelDashboard from '../components/vendor/dashboards/HostelDashboard';
import MessDashboard from '../components/vendor/dashboards/MessDashboard';
import PrintingDashboard from '../components/vendor/dashboards/PrintingDashboard';
import BooksDashboard from '../components/vendor/dashboards/BooksDashboard';
import KiranaDashboard from '../components/vendor/dashboards/KiranaDashboard';
import LibraryDashboard from '../components/vendor/dashboards/LibraryDashboard';
import { LocationPickerMap, StudentPreviewModal } from '../components/vendor';
import {
  CATEGORY_TO_BUSINESS_TYPE,
  VENDOR_CATEGORY_CONFIG,
  getBusinessType,
  vendorDashboardPath,
} from '../utils/constants';

const VENDOR_DASHBOARD_MAP = {
  hostel: HostelDashboard,
  mess: MessDashboard,
  printing: PrintingDashboard,
  books: BooksDashboard,
  kirana: KiranaDashboard,
  library: LibraryDashboard,
};

const CATEGORY_ICON_COMPONENTS = {
  HOSTEL_PG: Building2,
  MESS_TIFFIN: Utensils,
  PRINTING: Printer,
  BOOKS_STATIONERY: BookOpen,
  KIRANA: ShoppingBag,
  LIBRARY: Armchair,
};

const CATEGORY_KEYS = Object.keys(VENDOR_CATEGORY_CONFIG);

/**
 * VendorPortalPage — Copper Noir Shop Owner Cockpit & 3-Step Category-First Onboarding.
 */
export default function VendorPortalPage() {
  const { user, checkAuth } = useAuth();
  const { coords } = useLocationContext();
  const { businessType: routeType } = useParams();
  const navigate = useNavigate();

  const [myBusiness, setMyBusiness] = useState(null);
  const [loadingBiz, setLoadingBiz] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);

  // 3-step onboarding state
  const [step, setStep] = useState(1);
  const [bizCategory, setBizCategory] = useState('HOSTEL_PG');
  const [bizName, setBizName] = useState('');
  const [bizPhone, setBizPhone] = useState('');
  const [bizNote, setBizNote] = useState('');
  const [categoryAnswers, setCategoryAnswers] = useState({});
  const [bizAddress, setBizAddress] = useState('');
  const [bizLat, setBizLat] = useState(String(coords.lat));
  const [bizLng, setBizLng] = useState(String(coords.lng));
  const [locationSource, setLocationSource] = useState(coords.source === 'gps' ? 'gps' : '');
  const [bizError, setBizError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resettingTestShop, setResettingTestShop] = useState(false);

  const isDevTestAccount = user?.email?.toLowerCase() === 'test@gmail.com';

  async function handleResetDevTestShop() {
    setResettingTestShop(true);
    try {
      await api.delete('/auth/dev-test-business');
      setMyBusiness(null);
      setStep(1);
      setBizName('');
      setBizPhone('');
      setBizNote('');
      setBizAddress('');
      setCategoryAnswers({});
      navigate('/vendor', { replace: true });
    } catch (err) {
      setBizError(err.response?.data?.message || 'Could not reset test shop.');
    } finally {
      setResettingTestShop(false);
    }
  }

  useEffect(() => {
    if (coords.source === 'gps' && !locationSource) {
      setBizLat(String(coords.lat));
      setBizLng(String(coords.lng));
      setLocationSource('gps');
    }
  }, [coords, locationSource]);

  const loadBusiness = useCallback(async () => {
    setLoadingBiz(true);
    try {
      const res = await api.get('/businesses/my');
      setMyBusiness(res.data);
    } catch {
      setMyBusiness(null);
    } finally {
      setLoadingBiz(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadBusiness();
  }, [user, loadBusiness]);

  useEffect(() => {
    if (loadingBiz || !myBusiness) return;
    const actualType = getBusinessType(myBusiness);
    if (routeType !== actualType) {
      navigate(vendorDashboardPath(actualType), { replace: true });
    }
  }, [loadingBiz, myBusiness, routeType, navigate]);

  function selectCategory(catKey) {
    setBizCategory(catKey);
    const cfg = VENDOR_CATEGORY_CONFIG[catKey];
    const defaults = {};
    cfg.fields.forEach((f) => {
      if (f.type === 'select' && f.options?.length) {
        defaults[f.key] = f.options[0];
      } else {
        defaults[f.key] = '';
      }
    });
    setCategoryAnswers(defaults);
    setStep(2);
  }

  function buildCombinedDescription() {
    const cfg = VENDOR_CATEGORY_CONFIG[bizCategory];
    const parts = [];
    cfg.fields.forEach((f) => {
      const val = categoryAnswers[f.key];
      if (val && String(val).trim()) {
        parts.push(`${f.label.replace(/\?$/, '')}: ${String(val).trim()}`);
      }
    });
    if (bizNote.trim()) {
      parts.push(bizNote.trim());
    }
    return parts.join(' | ');
  }

  async function handleCreateBusiness(e) {
    e.preventDefault();
    setBizError('');
    setSubmitting(true);
    const selectedBusinessType = CATEGORY_TO_BUSINESS_TYPE[bizCategory];
    try {
      const res = await api.post('/businesses', {
        name: bizName,
        category: bizCategory,
        businessType: selectedBusinessType,
        description: buildCombinedDescription(),
        address: bizAddress,
        latitude: Number(bizLat),
        longitude: Number(bizLng),
        phone: bizPhone || undefined,
        whatsapp: bizPhone || undefined,
        metadata: {
          ...categoryAnswers,
        },
      });
      setMyBusiness(res.data);
      await checkAuth();
      navigate(vendorDashboardPath(getBusinessType(res.data)), { replace: true });
    } catch (err) {
      setBizError(err.response?.data?.message || 'Could not register your shop. Please check the details.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) return null;

  const activeConfig = VENDOR_CATEGORY_CONFIG[bizCategory];
  const myCategoryConfig = myBusiness ? VENDOR_CATEGORY_CONFIG[myBusiness.category] : null;
  const myBusinessType = getBusinessType(myBusiness);
  const HeroCatIcon = (myBusiness && CATEGORY_ICON_COMPONENTS[myBusiness.category]) || Store;
  const ActiveStepIcon = CATEGORY_ICON_COMPONENTS[bizCategory] || Store;

  return (
    <div className="min-h-screen bg-copper-noir text-[#FAF7F5]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-7 py-7 sm:py-9 space-y-7">
        {/* Copper Noir Vendor Executive Header */}
        <section className="bg-[#181513] rounded-[22px] border border-white/[0.09] shadow-[0_14px_36px_rgba(0,0,0,0.35)] p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F97316]/15 border border-[#F97316]/35 flex items-center justify-center text-[#FB923C] shrink-0">
                <HeroCatIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.08em] uppercase text-[#FB923C] mb-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
                  <span>
                    {myBusiness
                      ? `${myCategoryConfig?.title || myBusinessType} Workspace`
                      : 'New Merchant Setup'}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#FAF7F5]">
                  {myBusiness ? (
                    <>
                      {myBusiness.name}{' '}
                      <em className="font-editorial italic font-normal text-[#FB923C]">
                        Studio
                      </em>
                    </>
                  ) : (
                    user.name || 'Shop Owner'
                  )}
                </h1>
                <p className="text-xs sm:text-sm text-[#A8A29E] mt-1 inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
                  <span>{myBusiness ? myBusiness.address : user.email}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              {myBusiness && (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] text-xs sm:text-sm font-extrabold shadow-[0_6px_20px_rgba(249,115,22,0.28)] inline-flex items-center gap-2 cursor-pointer transition"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview What Students See</span>
                </button>
              )}
              {myBusiness && isDevTestAccount && (
                <button
                  type="button"
                  disabled={resettingTestShop}
                  onClick={handleResetDevTestShop}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>{resettingTestShop ? 'Resetting...' : 'Reset Test Shop'}</span>
                </button>
              )}
              <Link
                to="/"
                className="min-h-[44px] px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs sm:text-sm font-semibold text-[#FAF7F5] inline-flex items-center gap-1.5 transition"
              >
                <Compass className="w-3.5 h-3.5 text-[#FB923C]" />
                <span>Browse Nearby</span>
              </Link>
            </div>
          </div>
        </section>

        {loadingBiz ? (
          <div className="h-52 bg-[#181513] rounded-2xl border border-white/[0.08] animate-pulse" />
        ) : myBusiness ? (
          VENDOR_DASHBOARD_MAP[myBusinessType] ? (
            (() => {
              const ActiveDashboard = VENDOR_DASHBOARD_MAP[myBusinessType];
              return (
                <div className="vendor-copper-theme animate-fade-up">
                  <ActiveDashboard
                    business={myBusiness}
                    onBusinessUpdated={setMyBusiness}
                    previewOpen={previewOpen}
                    onClosePreview={() => setPreviewOpen(false)}
                  />
                </div>
              );
            })()
          ) : (
            <div className="vendor-copper-theme space-y-5 animate-fade-up">
              <div className="bg-[#181513] rounded-2xl border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-bold text-emerald-300 inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>Routed to /vendor/{myBusinessType} — Shop Profile Active</span>
                </span>
                <span className="text-[#A8A29E]">
                  Weekly Hours, Notice Composer (Voice + Templates), GPS Pin &amp; Student Preview.
                </span>
              </div>

              <VendorStudio business={myBusiness} onBusinessUpdated={setMyBusiness} />

              <StudentPreviewModal
                open={previewOpen}
                onClose={() => setPreviewOpen(false)}
                business={myBusiness}
              >
                <div className="bg-[#181513] rounded-2xl border border-white/10 p-5 text-center space-y-2">
                  <p className="text-sm font-bold text-[#FAF7F5]">
                    Live Student Page Preview for {myBusiness.name}
                  </p>
                  <Link
                    to={`/businesses/${myBusiness.id}`}
                    className="inline-block px-4 py-2 rounded-full bg-[#F97316] text-[#110F0E] font-bold text-xs"
                  >
                    Open Full Public Listing →
                  </Link>
                </div>
              </StudentPreviewModal>
            </div>
          )
        ) : (
          /* 3-STEP CATEGORY-FIRST COPPER NOIR ONBOARDING */
          <section className="bg-[#181513] rounded-[24px] shadow-2xl border border-white/10 p-6 sm:p-8 animate-fade-up">
            <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8 text-xs font-bold">
              {[
                { num: 1, label: '1. Business Type' },
                { num: 2, label: '2. Shop Info' },
                { num: 3, label: '3. Address & GPS' },
              ].map((s) => (
                <span
                  key={s.num}
                  className={`px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 ${
                    step === s.num
                      ? 'bg-[#F97316] text-[#110F0E]'
                      : step > s.num
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-white/[0.05] text-[#A8A29E] border border-white/10'
                  }`}
                >
                  {step > s.num && <Check className="w-3.5 h-3.5" />}
                  <span>{step > s.num ? s.label.slice(3) : s.label}</span>
                </span>
              ))}
            </div>

            {/* STEP 1: Pick 1 of the 6 business types */}
            {step === 1 && (
              <div>
                <div className="text-center mb-7">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FAF7F5] mb-1.5">
                    Which type of shop do you{' '}
                    <em className="font-editorial italic font-normal text-[#FB923C]">
                      manage?
                    </em>
                  </h2>
                  <p className="text-sm text-[#A8A29E]">
                    Choose once — every future login opens your dedicated studio automatically.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {CATEGORY_KEYS.map((key) => {
                    const cfg = VENDOR_CATEGORY_CONFIG[key];
                    const slug = CATEGORY_TO_BUSINESS_TYPE[key];
                    const CatIcon = CATEGORY_ICON_COMPONENTS[key] || Store;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => selectCategory(key)}
                        className="p-5 rounded-2xl border border-white/10 bg-[#14110F] hover:border-[#F97316]/60 hover:bg-[#1C1815] text-left transition cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-xl bg-[#F97316]/15 border border-[#F97316]/30 flex items-center justify-center text-[#FB923C]">
                            <CatIcon className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white/[0.06] text-[#A8A29E] group-hover:bg-[#F97316]/20 group-hover:text-[#FB923C]">
                            {slug}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#FAF7F5] group-hover:text-[#FB923C]">
                          {cfg.title}
                        </h3>
                        <p className="text-xs text-[#A8A29E] mt-1">{cfg.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: Category-specific shop profile fields */}
            {step === 2 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(3);
                }}
                className="max-w-2xl mx-auto space-y-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#FB923C] inline-flex items-center gap-1.5">
                      <ActiveStepIcon className="w-3.5 h-3.5" />
                      <span>
                        {activeConfig.title} ({CATEGORY_TO_BUSINESS_TYPE[bizCategory]})
                      </span>
                    </span>
                    <h2 className="text-xl font-bold text-[#FAF7F5] mt-0.5">
                      Tell students about your shop
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold text-[#FB923C] hover:underline cursor-pointer"
                  >
                    Change Business Type
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E] mb-1.5">
                      Shop / Business Name *
                    </label>
                    <input
                      type="text"
                      value={bizName}
                      onChange={(e) => setBizName(e.target.value)}
                      placeholder={activeConfig.namePlaceholder}
                      required
                      className="w-full min-h-[46px] px-3.5 py-2.5 bg-[#14110F] border border-white/15 text-[#FAF7F5] placeholder-[#78716C] rounded-xl text-sm font-medium focus:outline-none focus:border-[#F97316]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E] mb-1.5">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      value={bizPhone}
                      onChange={(e) => setBizPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full min-h-[46px] px-3.5 py-2.5 bg-[#14110F] border border-white/15 text-[#FAF7F5] placeholder-[#78716C] rounded-xl text-sm font-medium focus:outline-none focus:border-[#F97316]"
                    />
                  </div>
                </div>

                <div className="bg-[#14110F] border border-[#F97316]/25 rounded-2xl p-4 sm:p-5 space-y-3.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#FB923C]">
                    {activeConfig.title} Highlights
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {activeConfig.fields.map((field) => (
                      <div key={field.key}>
                        <label className="block text-xs font-semibold text-[#D6D3D1] mb-1">
                          {field.label}
                        </label>
                        {field.type === 'select' ? (
                          <select
                            value={categoryAnswers[field.key] || ''}
                            onChange={(e) =>
                              setCategoryAnswers((prev) => ({ ...prev, [field.key]: e.target.value }))
                            }
                            className="w-full min-h-[42px] px-3 py-2 border border-white/15 rounded-xl text-sm font-medium bg-[#181513] text-[#FAF7F5] focus:outline-none focus:border-[#F97316]"
                          >
                            {field.options.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={categoryAnswers[field.key] || ''}
                            onChange={(e) =>
                              setCategoryAnswers((prev) => ({ ...prev, [field.key]: e.target.value }))
                            }
                            placeholder={field.placeholder || ''}
                            className="w-full min-h-[42px] px-3 py-2 border border-white/15 rounded-xl text-sm font-medium bg-[#181513] text-[#FAF7F5] placeholder-[#78716C] focus:outline-none focus:border-[#F97316]"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E] mb-1.5">
                    Anything else students should know? (optional)
                  </label>
                  <input
                    type="text"
                    value={bizNote}
                    onChange={(e) => setBizNote(e.target.value)}
                    placeholder={activeConfig.notePlaceholder}
                    className="w-full min-h-[46px] px-3.5 py-2.5 bg-[#14110F] border border-white/15 text-[#FAF7F5] placeholder-[#78716C] rounded-xl text-sm font-medium focus:outline-none focus:border-[#F97316]"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[44px] px-4 py-2 text-sm font-semibold text-[#A8A29E] hover:text-[#FAF7F5] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    className="min-h-[46px] px-6 py-2.5 bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] rounded-full text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition"
                  >
                    <span>Next: Set Address &amp; Location</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: Address + Interactive Map Pin Picker */}
            {step === 3 && (
              <form onSubmit={handleCreateBusiness} className="max-w-2xl mx-auto space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#FB923C] inline-flex items-center gap-1.5">
                      <ActiveStepIcon className="w-3.5 h-3.5" />
                      <span>{bizName}</span>
                    </span>
                    <h2 className="text-xl font-bold text-[#FAF7F5] mt-0.5">
                      Where is your shop located?
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-xs font-bold text-[#FB923C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Edit Shop Info</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E] mb-1.5">
                    Full Street Address &amp; Landmark *
                  </label>
                  <input
                    type="text"
                    value={bizAddress}
                    onChange={(e) => setBizAddress(e.target.value)}
                    placeholder={activeConfig.addressPlaceholder}
                    required
                    className="w-full min-h-[46px] px-3.5 py-2.5 bg-[#14110F] border border-white/15 text-[#FAF7F5] placeholder-[#78716C] rounded-xl text-sm font-medium focus:outline-none focus:border-[#F97316]"
                  />
                </div>

                <LocationPickerMap
                  lat={bizLat}
                  lng={bizLng}
                  pinLabel={activeConfig.title}
                  locationConfirmed={locationSource}
                  onConfirmSource={setLocationSource}
                  onChange={(nextLat, nextLng) => {
                    setBizLat(nextLat);
                    setBizLng(nextLng);
                  }}
                />

                {bizError && <p className="text-sm font-semibold text-rose-300">{bizError}</p>}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="min-h-[44px] px-4 py-2 text-sm font-semibold text-[#A8A29E] hover:text-[#FAF7F5] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[48px] px-6 py-3 bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] rounded-full text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 transition"
                  >
                    <span>{submitting ? 'Saving Your Shop...' : 'Save Shop & Open Dashboard'}</span>
                    {!submitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </form>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
