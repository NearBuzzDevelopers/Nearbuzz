import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Armchair,
  BadgeCheck,
  BedDouble,
  Bell,
  Bookmark,
  BookOpen,
  Camera,
  Check,
  Clock,
  ExternalLink,
  Flag,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Printer,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Moon,
  Truck,
  Utensils,
  X,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  CATEGORY_LABELS,
  DAY_NAMES,
  formatDistance,
  formatPrice,
  getBusinessType,
  getGoogleMapsDirectionsUrl,
  getOsmEmbedUrl,
  getWhatsAppUrl,
  resolveShopCoverUrl,
} from '../../utils/constants';

function HostelDetailSection({ business, offerings, phoneForWhatsapp }) {
  const rooms = offerings.filter((o) => o.offeringType === 'HOSTEL_ROOM');
  const rules = business.metadata?.hostelRules || {};
  const facilities = Array.isArray(rules.facilities) ? rules.facilities : [];

  return (
    <>
      <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
          <BedDouble className="w-4 h-4 text-[#FB923C]" />
          <span>Available Rooms &amp; Monthly Rent</span>
        </h3>
        {rooms.length === 0 ? (
          <p className="text-xs text-[#A8A29E]">No room types listed yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {rooms.map((r) => {
              const roomPhotos = Array.isArray(r.attributes?.photos) ? r.attributes.photos : [];
              const firstPhotoUrl =
                typeof roomPhotos[0] === 'string' ? roomPhotos[0] : roomPhotos[0]?.url;
              const cooling = r.attributes?.cooling || 'Standard';
              const vacant = Number(r.attributes?.vacantBeds ?? (r.status === 'AVAILABLE' ? 1 : 0));
              const isAvail = r.status === 'AVAILABLE' && vacant > 0;
              const waUrl = getWhatsAppUrl(phoneForWhatsapp, business.name, r.title);

              return (
                <div key={r.id} className="rounded-xl border border-white/10 overflow-hidden bg-[#14110F]">
                  {firstPhotoUrl ? (
                    <img
                      src={firstPhotoUrl}
                      alt={r.title}
                      className="w-full h-32 object-cover bg-[#1C1917]"
                    />
                  ) : (
                    <div className="h-20 bg-gradient-to-br from-[#231D19] to-[#181513] flex items-center justify-center text-xs font-bold text-[#FB923C] gap-1.5">
                      <BedDouble className="w-4 h-4" />
                      <span>{r.title}</span>
                    </div>
                  )}
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm text-[#FAF7F5]">{r.title}</strong>
                      <span className="text-[11px] font-semibold bg-white/[0.06] border border-white/10 px-2 py-0.5 rounded-md text-[#D6D3D1]">
                        {cooling}
                      </span>
                    </div>
                    <div className="text-base font-extrabold text-[#FB923C] tabular-nums">
                      {formatPrice(r.price, r.pricingUnit || 'PER_MONTH')}
                    </div>
                    {r.attributes?.note && (
                      <p className="text-xs text-[#A8A29E]">{r.attributes.note}</p>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${
                          isAvail
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isAvail ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                        <span>{isAvail ? `${vacant} Vacant` : 'Full'}</span>
                      </span>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-[#FAF7F5] inline-flex items-center gap-1 transition"
                        >
                          <MessageCircle className="w-3 h-3 text-emerald-400" />
                          <span>Ask</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {(Object.keys(rules).length > 0 || facilities.length > 0) && (
        <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5">
          <h3 className="text-[15px] font-bold text-[#FAF7F5]">
            Hostel Rules &amp; Facilities
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-[#14110F] border border-white/[0.08] rounded-xl p-3">
              <div className="text-[11px] font-medium text-[#A8A29E]">For Whom</div>
              <div className="text-xs font-bold text-[#FAF7F5] mt-0.5">{rules.forWhom || 'Students'}</div>
            </div>
            <div className="bg-[#14110F] border border-white/[0.08] rounded-xl p-3">
              <div className="text-[11px] font-medium text-[#A8A29E]">Security Deposit</div>
              <div className="text-xs font-bold text-[#FAF7F5] mt-0.5">{rules.deposit || '1 Month Rent'}</div>
            </div>
            <div className="bg-[#14110F] border border-white/[0.08] rounded-xl p-3">
              <div className="text-[11px] font-medium text-[#A8A29E]">Electricity</div>
              <div className="text-xs font-bold text-[#FAF7F5] mt-0.5">{rules.electricity || 'As per meter'}</div>
            </div>
            <div className="bg-[#14110F] border border-white/[0.08] rounded-xl p-3">
              <div className="text-[11px] font-medium text-[#A8A29E]">Gate Curfew</div>
              <div className="text-xs font-bold text-[#FAF7F5] mt-0.5">{rules.curfew || 'Flexible'}</div>
            </div>
          </div>
          {facilities.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {facilities.map((f) => (
                <span key={f} className="text-[11px] font-semibold text-[#D6D3D1] bg-white/[0.05] border border-white/10 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                  <Check className="w-3 h-3 text-[#FB923C]" />
                  <span>{f}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function MessDetailSection({ business, offerings }) {
  const todayMenu = business.metadata?.todayMenu || {};
  const settings = business.metadata?.messSettings || {};
  const facilities = Array.isArray(settings.facilities) ? settings.facilities : [];
  const plans = offerings.filter((o) => o.offeringType === 'MESS_MENU');

  return (
    <>
      <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#FB923C]" />
            <span>Today&apos;s Fresh Menu &amp; Food Photos</span>
          </h3>
          {settings.foodType && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
              {settings.foodType}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {[
            { key: 'lunch', title: "Today's Lunch", Icon: Sun, data: todayMenu.lunch || {} },
            { key: 'dinner', title: "Today's Dinner", Icon: Moon, data: todayMenu.dinner || {} },
          ].map((slot) => {
            const SlotIcon = slot.Icon;
            return (
              <div key={slot.key} className="rounded-xl border border-white/10 overflow-hidden bg-[#14110F]">
                {slot.data.photoUrl ? (
                  <div className="relative h-32 bg-[#1C1917]">
                    <img src={slot.data.photoUrl} alt={slot.title} className="w-full h-full object-cover" />
                    {slot.data.photoTime && (
                      <span className="absolute bottom-2 left-2 bg-black/80 text-white text-[10px] font-bold px-2 py-0.5 rounded inline-flex items-center gap-1">
                        <Camera className="w-3 h-3" />
                        <span>{slot.data.photoTime}</span>
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="h-20 bg-gradient-to-r from-[#231C16] to-[#1A1614] flex items-center justify-center text-xs font-bold text-[#FB923C] gap-1.5">
                    <SlotIcon className="w-4 h-4" />
                    <span>{slot.title}</span>
                  </div>
                )}
                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#FAF7F5]">{slot.title}</span>
                    {slot.data.publishedAt && (
                      <span className="text-[11px] font-semibold text-emerald-300">{slot.data.publishedAt}</span>
                    )}
                  </div>
                  {slot.data.specialDish && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F97316]/20 text-[#FB923C] text-[10px] font-bold">
                      <Sparkles className="w-3 h-3" />
                      <span>Special: {slot.data.specialDish}</span>
                    </span>
                  )}
                  <p className="text-xs text-[#D6D3D1] leading-relaxed">
                    {slot.data.items || 'Menu not updated yet for today.'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[#FAF7F5]">
            Meal Plans &amp; Tiffin Rates
          </h3>
          {settings.trialAvailable && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#F97316]/15 text-[#FB923C] border border-[#F97316]/30 text-xs font-bold">
              Single Trial Thali ₹{settings.trialPrice || '70'}
            </span>
          )}
        </div>

        {plans.length === 0 ? (
          <p className="text-xs text-[#A8A29E]">No meal plans listed yet.</p>
        ) : (
          <div className="divide-y divide-white/[0.08]">
            {plans.map((p) => (
              <div key={p.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div>
                  <strong className="text-sm text-[#FAF7F5]">{p.title}</strong>
                  {p.attributes?.included && (
                    <p className="text-xs text-[#A8A29E]">{p.attributes.included}</p>
                  )}
                </div>
                <strong className="text-sm font-extrabold text-[#FB923C] shrink-0 tabular-nums">
                  {formatPrice(p.price, p.pricingUnit)}
                </strong>
              </div>
            ))}
          </div>
        )}

        {facilities.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {facilities.map((f) => (
              <span key={f} className="text-[11px] font-semibold text-[#D6D3D1] bg-white/[0.05] border border-white/10 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                <Check className="w-3 h-3 text-[#FB923C]" />
                <span>{f}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function PrintingDetailSection({ business, offerings }) {
  const [search, setSearch] = useState('');
  const rates = offerings.filter((o) => o.offeringType === 'PRINT_SERVICE');
  const stationery = offerings.filter((o) => o.offeringType === 'PRODUCT_STOCK');
  const rushKey = business.metadata?.printingStatus?.rushStatus || 'fast';
  const rushLabel =
    rushKey === 'busy'
      ? 'Busy Right Now (10–15 min)'
      : rushKey === 'repair'
      ? 'Machine Under Repair'
      : 'No Waiting (Fast)';
  const rateCardUrl = business.metadata?.rateCardPhoto?.url;

  const q = search.trim().toLowerCase();
  const filteredStat = stationery.filter((i) => !q || i.title.toLowerCase().includes(q));

  return (
    <>
      <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
            <Printer className="w-4 h-4 text-[#FB923C]" />
            <span>Print &amp; Binding Rate Card</span>
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
            {rushLabel}
          </span>
        </div>

        {rateCardUrl && (
          <img
            src={rateCardUrl}
            alt="Paper rate card"
            className="w-full max-h-48 object-cover rounded-xl border border-white/10"
          />
        )}

        {rates.length === 0 ? (
          <p className="text-xs text-[#A8A29E]">No print rates listed yet.</p>
        ) : (
          <div className="divide-y divide-white/[0.08]">
            {rates.map((r) => (
              <div key={r.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-[#E7E5E4]">{r.title}</span>
                <strong className="text-sm font-extrabold text-[#FB923C] tabular-nums">
                  ₹{r.price} {r.pricingUnit ? `/ ${r.pricingUnit.replace(/^Per\s+/i, '').toLowerCase()}` : ''}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>

      {stationery.length > 0 && (
        <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="text-[15px] font-bold text-[#FAF7F5]">
            Stationery &amp; Supplies Available
          </h3>
          <div className="relative">
            <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search register, pen pack, lab file, A4 rim..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-white/10 bg-[#14110F] text-sm text-[#FAF7F5] placeholder-[#78716C] focus:outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="divide-y divide-white/[0.08]">
            {filteredStat.map((i) => {
              const inStock = i.status === 'AVAILABLE';
              return (
                <div key={i.id} className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${inStock ? '' : 'opacity-50'}`}>
                  <div>
                    <strong className="text-sm text-[#FAF7F5]">{i.title}</strong>
                    {i.attributes?.packSize && (
                      <div className="text-xs text-[#A8A29E]">{i.attributes.packSize}</div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="text-sm font-extrabold text-[#FB923C] tabular-nums">₹{i.price}</strong>
                    <div className={`text-[11px] font-bold ${inStock ? 'text-emerald-300' : 'text-rose-400'}`}>
                      {inStock ? 'In Stock' : 'Out of Stock'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

function BooksDetailSection({ business, offerings }) {
  const [search, setSearch] = useState('');
  const books = offerings.filter(
    (o) =>
      o.offeringType === 'PRODUCT_STOCK' &&
      (o.attributes?.itemKind === 'BOOK' || Boolean(o.attributes?.condition))
  );
  const stationery = offerings.filter(
    (o) =>
      o.offeringType === 'PRODUCT_STOCK' &&
      o.attributes?.itemKind !== 'BOOK' &&
      !o.attributes?.condition
  );
  const printRates = offerings.filter((o) => o.offeringType === 'PRINT_SERVICE');
  const printEnabled = business.metadata?.printAddon?.enabled;
  const buybackPolicy = business.metadata?.booksPolicies?.buybackPolicy;

  const q = search.trim().toLowerCase();
  const filteredBooks = books.filter((b) => {
    const cond = b.attributes?.condition || '';
    return !q || b.title.toLowerCase().includes(q) || cond.toLowerCase().includes(q);
  });

  return (
    <>
      <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#FB923C]" />
            <span>Books Catalog</span>
          </h3>
          {buybackPolicy && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
              {buybackPolicy}
            </span>
          )}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Maths, Java, GATE, Second-Hand..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-white/10 bg-[#14110F] text-sm text-[#FAF7F5] placeholder-[#78716C] focus:outline-none focus:border-[#F97316]"
          />
        </div>

        {filteredBooks.length === 0 ? (
          <p className="text-xs text-[#A8A29E]">No matching books listed.</p>
        ) : (
          <div className="divide-y divide-white/[0.08]">
            {filteredBooks.map((b) => {
              const cond = b.attributes?.condition || 'New Book';
              const buyback = Boolean(b.attributes?.buyback);
              const qty = Number(b.attributes?.qty ?? (b.status === 'AVAILABLE' ? 1 : 0));
              const inStock = b.status === 'AVAILABLE' && qty > 0;
              return (
                <div key={b.id} className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${inStock ? '' : 'opacity-50'}`}>
                  <div>
                    <strong className="text-sm text-[#FAF7F5]">{b.title}</strong>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          cond.startsWith('Second-Hand')
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-white/[0.06] text-[#D6D3D1] border-white/10'
                        }`}
                      >
                        {cond}
                      </span>
                      {buyback && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          50% Buyback
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="text-sm font-extrabold text-[#FB923C] tabular-nums">₹{b.price}</strong>
                    <div className={`text-[11px] font-bold ${inStock ? 'text-emerald-300' : 'text-rose-400'}`}>
                      {inStock ? `In Stock (${qty})` : 'Out of Stock'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {stationery.length > 0 && (
        <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-2.5">
          <h3 className="text-[15px] font-bold text-[#FAF7F5]">
            Stationery &amp; Student Bundles
          </h3>
          <div className="divide-y divide-white/[0.08]">
            {stationery.map((s) => (
              <div key={s.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div>
                  <strong className="text-sm text-[#FAF7F5]">{s.title}</strong>
                  {s.attributes?.packSize && (
                    <div className="text-xs text-[#A8A29E]">{s.attributes.packSize}</div>
                  )}
                </div>
                <strong className="text-sm font-extrabold text-[#FB923C] tabular-nums">₹{s.price}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {printEnabled && printRates.length > 0 && (
        <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-2.5">
          <h3 className="text-[15px] font-bold text-[#FAF7F5]">
            In-Store Print &amp; Xerox Rates
          </h3>
          <div className="divide-y divide-white/[0.08]">
            {printRates.map((r) => (
              <div key={r.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-[#E7E5E4]">{r.title}</span>
                <strong className="text-sm font-extrabold text-[#FB923C] tabular-nums">₹{r.price}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function KiranaDetailSection({ business, offerings }) {
  const [search, setSearch] = useState('');
  const [shelf, setShelf] = useState('All');
  const kd = business.metadata?.kiranaDelivery || {};
  const shelves = ['All', 'Water & Dairy', 'Snacks & Maggi', 'Hostel Essentials', 'Toiletries'];
  const items = offerings.filter((o) => o.offeringType === 'PRODUCT_STOCK');

  const q = search.trim().toLowerCase();
  const filtered = items.filter((i) => {
    const itemShelf = i.attributes?.shelf || 'Water & Dairy';
    const unit = i.attributes?.unit || i.pricingUnit || '';
    const matchShelf = shelf === 'All' || itemShelf === shelf;
    const matchQ = !q || i.title.toLowerCase().includes(q) || unit.toLowerCase().includes(q);
    return matchShelf && matchQ;
  });

  const bannerText = kd.mode
    ? `${kd.mode}${kd.deliveryTime ? ` (${kd.deliveryTime})` : ''}${kd.minOrderPreset ? ` • Min Order ${kd.minOrderPreset}` : ''}`
    : 'Call or WhatsApp for quick hostel essentials';

  return (
    <>
      <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold flex items-center gap-2">
        <Truck className="w-4 h-4 text-emerald-300 shrink-0" />
        <span>{bannerText}</span>
      </div>

      <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-[#FB923C]" />
          <span>Daily Items &amp; Prices</span>
        </h3>
        <div className="relative">
          <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 20L water can, milk, Maggi, detergent..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-white/10 bg-[#14110F] text-sm text-[#FAF7F5] placeholder-[#78716C] focus:outline-none focus:border-[#F97316]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {shelves.map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => setShelf(sh)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                shelf === sh
                  ? 'bg-[#F97316]/20 border-[#F97316] text-[#FB923C]'
                  : 'bg-white/[0.04] border-white/10 text-[#A8A29E] hover:text-[#FAF7F5]'
              }`}
            >
              {sh}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-xs text-[#A8A29E]">No matching items listed.</p>
        ) : (
          <div className="divide-y divide-white/[0.08]">
            {filtered.map((i) => {
              const inStock = i.status === 'AVAILABLE';
              return (
                <div key={i.id} className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${inStock ? '' : 'opacity-50'}`}>
                  <div>
                    <strong className="text-sm text-[#FAF7F5]">{i.title}</strong>
                    <div className="text-xs text-[#A8A29E]">
                      {i.attributes?.shelf || 'Essentials'} • {i.attributes?.unit || i.pricingUnit || 'Per Piece'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="text-sm font-extrabold text-[#FB923C] tabular-nums">₹{i.price}</strong>
                    <div className={`text-[11px] font-bold ${inStock ? 'text-emerald-300' : 'text-rose-400'}`}>
                      {inStock ? 'In Stock' : 'Out of Stock'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

function LibraryDetailSection({ business, offerings }) {
  const [search, setSearch] = useState('');
  const shifts = offerings.filter((o) => o.offeringType === 'LIBRARY_SEAT');
  const books = offerings.filter((o) => o.offeringType === 'PRODUCT_STOCK');
  const lr = business.metadata?.libraryRules || {};
  const facilities = Array.isArray(lr.facilities) ? lr.facilities : [];

  const q = search.trim().toLowerCase();
  const filteredBooks = books.filter((b) => {
    const cat = b.attributes?.category || '';
    return !q || b.title.toLowerCase().includes(q) || cat.toLowerCase().includes(q);
  });

  return (
    <>
      <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
            <Armchair className="w-4 h-4 text-[#FB923C]" />
            <span>Shift Plans &amp; Live Seat Availability</span>
          </h3>
          {lr.freeTrial?.startsWith('Yes') && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
              {lr.freeTrial}
            </span>
          )}
        </div>

        {shifts.length === 0 ? (
          <p className="text-xs text-[#A8A29E]">No shift plans listed yet.</p>
        ) : (
          <div className="divide-y divide-white/[0.08]">
            {shifts.map((sh) => {
              const vacant = Number(sh.attributes?.vacantSeats ?? 0);
              return (
                <div key={sh.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <strong className="text-sm text-[#FAF7F5]">{sh.title}</strong>
                    <div className="text-xs text-[#A8A29E]">
                      {sh.attributes?.timing || 'Daily'} • {sh.attributes?.seatType || 'Seat'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="text-sm font-extrabold text-[#FB923C] tabular-nums">
                      {formatPrice(sh.price, sh.pricingUnit || 'PER_MONTH')}
                    </strong>
                    <div className={`text-[11px] font-bold ${vacant > 0 ? 'text-emerald-300' : 'text-rose-400'}`}>
                      {vacant > 0 ? `${vacant} Seats Vacant` : 'Full'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {facilities.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {facilities.map((f) => (
              <span key={f} className="text-[11px] font-semibold text-[#D6D3D1] bg-white/[0.05] border border-white/10 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                <Check className="w-3 h-3 text-[#FB923C]" />
                <span>{f}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {books.length > 0 && (
        <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="text-[15px] font-bold text-[#FAF7F5]">
            Available Library Books &amp; Newspapers
          </h3>
          <div className="relative">
            <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search GATE, Laxmikanth, The Hindu, Algorithms..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-white/10 bg-[#14110F] text-sm text-[#FAF7F5] placeholder-[#78716C] focus:outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="divide-y divide-white/[0.08]">
            {filteredBooks.map((b) => {
              const copies = Number(b.attributes?.copies ?? 0);
              const avail = b.status === 'AVAILABLE' && copies > 0;
              return (
                <div key={b.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <strong className="text-sm text-[#FAF7F5]">{b.title}</strong>
                    <div className="text-xs text-[#A8A29E]">{b.attributes?.category || 'General'}</div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      avail
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {avail ? `Available (${copies})` : 'All Issued'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Full Dark Luxury Student Shop Detail Modal tailored by `businessType`.
 */
export default function StudentShopDetailModal({
  shopSummary,
  open,
  onClose,
  isSaved,
  isFollowing,
  onToggleSave,
  onToggleFollow,
  onOpenReport,
}) {
  const { user } = useAuth();
  const directionsRef = useRef(null);

  const [detail, setDetail] = useState(null);
  const [offerings, setOfferings] = useState([]);
  const [scheduleData, setScheduleData] = useState({ openNow: false, schedule: [] });
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open || !shopSummary?.id) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([
      api.get(`/businesses/${shopSummary.id}`),
      api.get(`/businesses/${shopSummary.id}/offerings`),
      api.get(`/businesses/${shopSummary.id}/hours`),
      api.get(`/businesses/${shopSummary.id}/photos`),
    ])
      .then(([bRes, oRes, hRes, pRes]) => {
        if (cancelled) return;
        setDetail(bRes.data);
        setOfferings(oRes.data || []);
        setScheduleData(hRes.data || { openNow: false, schedule: [] });
        setPhotos(pRes.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, shopSummary?.id, user]);

  const business = detail || shopSummary;
  const bType = useMemo(() => getBusinessType(business), [business]);

  if (!open || !shopSummary) return null;

  const catLabel = CATEGORY_LABELS[business.category] || business.category;
  const phoneNumber = business.whatsapp || business.phone;
  const waUrl = getWhatsAppUrl(phoneNumber, business.name);
  const dirUrl = getGoogleMapsDirectionsUrl(business.latitude, business.longitude);
  const osmUrl = getOsmEmbedUrl(business.latitude, business.longitude);

  const publicPhotos = photos.filter(
    (p) => !p.caption?.startsWith('Room:') && !p.caption?.startsWith('Menu:')
  );
  const heroCoverUrl = publicPhotos[0]?.publicUrl || resolveShopCoverUrl(business);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-[#181513] w-full max-w-3xl max-h-[92vh] rounded-[24px] shadow-2xl border border-white/15 flex flex-col overflow-hidden my-auto text-[#FAF7F5]"
      >
        {/* Top Cover Header */}
        <div className="relative h-36 sm:h-44 bg-[#14110F] shrink-0 overflow-hidden">
          <img
            src={heroCoverUrl}
            alt={business.name}
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14110F] via-[#14110F]/60 to-black/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute inset-x-5 bottom-4 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F97316] text-[#110F0E]">
                {catLabel}
              </span>
              {shopSummary.distanceMeters != null && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/65 text-[#FAF7F5] border border-white/15 tabular-nums">
                  {formatDistance(shopSummary.distanceMeters)}
                </span>
              )}
              {shopSummary.liveStatus && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{shopSummary.liveStatus}</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white truncate">
                {business.name}
              </h2>
              {business.verificationStatus === 'VERIFIED' && (
                <BadgeCheck className="w-5 h-5 text-[#FB923C] shrink-0" />
              )}
            </div>
            <p className="text-xs text-[#D6D3D1] inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
              <span className="truncate">{business.address}</span>
            </p>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-[#0F0D0C] space-y-4">
          {/* Universal Action Rail */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onToggleFollow(business)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border inline-flex items-center gap-1.5 transition cursor-pointer ${
                isFollowing
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-[#F97316]/15 border-[#F97316]/40 text-[#FB923C] hover:bg-[#F97316]/25'
              }`}
            >
              {isFollowing ? <Check className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
              <span>{isFollowing ? 'Following' : 'Follow Updates'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(business)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border inline-flex items-center gap-1.5 transition cursor-pointer ${
                isSaved
                  ? 'bg-[#F97316] border-[#F97316] text-[#110F0E]'
                  : 'bg-white/[0.05] border-white/15 text-[#FAF7F5] hover:bg-white/10'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="px-4 py-2 rounded-xl bg-[#FAF7F5] hover:bg-white text-[#110F0E] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition"
              >
                <Phone className="w-4 h-4" />
                <span>Call</span>
              </a>
            )}

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            )}

            <button
              type="button"
              onClick={() =>
                directionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
              className="px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/15 hover:bg-white/10 text-[#FAF7F5] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Navigation className="w-4 h-4 text-[#FB923C]" />
              <span>Directions</span>
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              <div className="h-36 rounded-2xl bg-[#181513] border border-white/10 animate-pulse" />
              <div className="h-28 rounded-2xl bg-[#181513] border border-white/10 animate-pulse" />
            </div>
          ) : (
            <>
              {/* Business-Type Specific Section */}
              {bType === 'hostel' && (
                <HostelDetailSection
                  business={business}
                  offerings={offerings}
                  phoneForWhatsapp={phoneNumber}
                />
              )}
              {bType === 'mess' && (
                <MessDetailSection business={business} offerings={offerings} />
              )}
              {bType === 'printing' && (
                <PrintingDetailSection business={business} offerings={offerings} />
              )}
              {bType === 'books' && (
                <BooksDetailSection business={business} offerings={offerings} />
              )}
              {bType === 'kirana' && (
                <KiranaDetailSection business={business} offerings={offerings} />
              )}
              {bType === 'library' && (
                <LibraryDetailSection business={business} offerings={offerings} />
              )}

              {/* Shop Photos Gallery if any */}
              {publicPhotos.length > 0 && (
                <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
                  <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
                    <Camera className="w-4 h-4 text-[#FB923C]" />
                    <span>Gallery Photos</span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {publicPhotos.map((p) => (
                      <img
                        key={p.id}
                        src={p.publicUrl}
                        alt={p.caption || business.name}
                        className="w-full h-28 object-cover rounded-xl border border-white/10"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Opening Hours */}
              <div className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#FB923C]" />
                    <span>Opening Hours</span>
                  </h3>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      scheduleData.openNow || business.metadata?.open24x7AllWeek
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-white/[0.06] text-[#A8A29E]'
                    }`}
                  >
                    {business.metadata?.open24x7AllWeek
                      ? 'Open 24x7'
                      : scheduleData.openNow
                      ? 'Open Now'
                      : 'Check Hours'}
                  </span>
                </div>

                {scheduleData.schedule?.length > 0 ? (
                  <table className="w-full text-xs sm:text-sm">
                    <tbody>
                      {scheduleData.schedule.map((row) => {
                        const todayIdx = new Date().getDay();
                        const isToday = row.dayOfWeek === todayIdx;
                        return (
                          <tr
                            key={row.dayOfWeek}
                            className={`border-b last:border-b-0 border-white/[0.06] ${
                              isToday ? 'bg-[#F97316]/15 text-[#FB923C] font-bold' : 'text-[#D6D3D1]'
                            }`}
                          >
                            <td className="py-1.5 px-2.5 rounded-l-lg">
                              {DAY_NAMES[row.dayOfWeek]} {isToday ? '(Today)' : ''}
                            </td>
                            <td className="py-1.5 px-2.5 text-right rounded-r-lg tabular-nums">
                              {row.isClosed
                                ? 'Closed'
                                : `${row.opensAt?.slice(0, 5) || ''} – ${row.closesAt?.slice(0, 5) || ''}`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-[#A8A29E]">
                    {business.metadata?.open24x7AllWeek
                      ? 'Open 24 Hours, All 7 Days'
                      : 'Daily timings available on request.'}
                  </p>
                )}
              </div>

              {/* Location & Embedded Map */}
              <div
                ref={directionsRef}
                className="bg-[#181513] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[15px] font-bold text-[#FAF7F5] inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#FB923C]" />
                    <span>Location &amp; Walking Route</span>
                  </h3>
                  {shopSummary.distanceMeters != null && (
                    <span className="text-xs font-bold text-[#FB923C] tabular-nums">
                      {Math.round(shopSummary.distanceMeters)} m (~
                      {Math.max(1, Math.round(shopSummary.distanceMeters / 80))} min walk)
                    </span>
                  )}
                </div>

                {osmUrl && (
                  <iframe
                    title={`Map for ${business.name}`}
                    src={osmUrl}
                    className="w-full h-44 rounded-xl border border-white/10"
                    loading="lazy"
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-[#A8A29E]">{business.address}</span>
                  {dirUrl && (
                    <a
                      href={dirUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl border border-[#F97316]/40 bg-[#F97316]/15 text-[#FB923C] text-xs font-bold hover:bg-[#F97316]/25 inline-flex items-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in Google Maps</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Discreet Report Issue Footer */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => onOpenReport(business)}
                  className="text-xs font-semibold text-[#A8A29E] hover:text-rose-400 inline-flex items-center gap-1.5 underline cursor-pointer transition"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Something wrong or outdated? Report an issue</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
