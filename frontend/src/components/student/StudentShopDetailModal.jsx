import { useState, useEffect, useRef, useMemo } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  DAY_NAMES,
  formatDistance,
  formatPrice,
  getBusinessType,
  getGoogleMapsDirectionsUrl,
  getOsmEmbedUrl,
  getWhatsAppUrl,
} from '../../utils/constants';

function HostelDetailSection({ business, offerings, phoneForWhatsapp }) {
  const rooms = offerings.filter((o) => o.offeringType === 'HOSTEL_ROOM');
  const rules = business.metadata?.hostelRules || {};
  const facilities = Array.isArray(rules.facilities) ? rules.facilities : [];

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <h3 className="text-[15px] font-extrabold text-[#0F172A]">
          🛏️ Available Rooms &amp; Monthly Rent
        </h3>
        {rooms.length === 0 ? (
          <p className="text-xs text-slate-500">No room types listed yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {rooms.map((r) => {
              const roomPhotos = Array.isArray(r.attributes?.photos) ? r.attributes.photos : [];
              const cooling = r.attributes?.cooling || 'Standard';
              const vacant = Number(r.attributes?.vacantBeds ?? (r.status === 'AVAILABLE' ? 1 : 0));
              const isAvail = r.status === 'AVAILABLE' && vacant > 0;
              const waUrl = getWhatsAppUrl(phoneForWhatsapp, business.name, r.title);

              return (
                <div key={r.id} className="rounded-xl border border-slate-200 overflow-hidden bg-white">
                  {roomPhotos.length > 0 ? (
                    <img
                      src={roomPhotos[0]}
                      alt={r.title}
                      className="w-full h-32 object-cover bg-slate-100"
                    />
                  ) : (
                    <div className="h-24 bg-gradient-to-br from-[#EEF2FF] to-[#EFF6FF] flex items-center justify-center text-xs font-bold text-[#4F46E5]">
                      🛏️ {r.title}
                    </div>
                  )}
                  <div className="p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm text-slate-900">{r.title}</strong>
                      <span className="text-[11px] font-semibold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md text-slate-600">
                        {cooling}
                      </span>
                    </div>
                    <div className="text-base font-extrabold text-[#4F46E5]">
                      {formatPrice(r.price, r.pricingUnit || 'PER_MONTH')}
                    </div>
                    {r.attributes?.note && (
                      <p className="text-xs text-slate-600">{r.attributes.note}</p>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${
                          isAvail
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {isAvail ? `● ${vacant} Vacant` : 'Full'}
                      </span>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-[#EEF2FF] text-xs font-bold text-slate-700"
                        >
                          💬 Ask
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
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            📋 Hostel Rules &amp; Facilities
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              <div className="text-[11px] font-semibold text-slate-500">For Whom</div>
              <div className="text-xs font-extrabold text-slate-900 mt-0.5">{rules.forWhom || 'Students'}</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              <div className="text-[11px] font-semibold text-slate-500">Security Deposit</div>
              <div className="text-xs font-extrabold text-slate-900 mt-0.5">{rules.deposit || '1 Month Rent'}</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              <div className="text-[11px] font-semibold text-slate-500">Electricity</div>
              <div className="text-xs font-extrabold text-slate-900 mt-0.5">{rules.electricity || 'As per meter'}</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              <div className="text-[11px] font-semibold text-slate-500">Gate Curfew</div>
              <div className="text-xs font-extrabold text-slate-900 mt-0.5">{rules.curfew || 'Flexible'}</div>
            </div>
          </div>
          {facilities.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {facilities.map((f) => (
                <span key={f} className="text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                  ✓ {f}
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
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            🍲 Today&apos;s Fresh Menu &amp; Food Photos
          </h3>
          {settings.foodType && (
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              🌿 {settings.foodType}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { key: 'lunch', title: "☀️ Today's Lunch", data: todayMenu.lunch || {} },
            { key: 'dinner', title: "🌙 Today's Dinner", data: todayMenu.dinner || {} },
          ].map((slot) => (
            <div key={slot.key} className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              {slot.data.photoUrl ? (
                <div className="relative h-32 bg-slate-100">
                  <img src={slot.data.photoUrl} alt={slot.title} className="w-full h-full object-cover" />
                  {slot.data.photoTime && (
                    <span className="absolute bottom-2 left-2 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      📷 {slot.data.photoTime}
                    </span>
                  )}
                </div>
              ) : (
                <div className="h-20 bg-gradient-to-r from-amber-50 to-emerald-50 flex items-center justify-center text-xs font-bold text-slate-600">
                  {slot.title}
                </div>
              )}
              <div className="p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{slot.title}</span>
                  {slot.data.publishedAt && (
                    <span className="text-[11px] font-bold text-emerald-700">🕒 {slot.data.publishedAt}</span>
                  )}
                </div>
                {slot.data.specialDish && (
                  <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                    ★ Special: {slot.data.specialDish}
                  </span>
                )}
                <p className="text-xs text-slate-700 leading-relaxed">
                  {slot.data.items || 'Menu not updated yet for today.'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            🍽️ Meal Plans &amp; Tiffin Rates
          </h3>
          {settings.trialAvailable && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-xs font-bold">
              Single Trial Thali ₹{settings.trialPrice || '70'}
            </span>
          )}
        </div>

        {plans.length === 0 ? (
          <p className="text-xs text-slate-500">No meal plans listed yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {plans.map((p) => (
              <div key={p.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div>
                  <strong className="text-sm text-slate-900">{p.title}</strong>
                  {p.attributes?.included && (
                    <p className="text-xs text-slate-500">{p.attributes.included}</p>
                  )}
                </div>
                <strong className="text-sm font-extrabold text-[#4F46E5] shrink-0">
                  {formatPrice(p.price, p.pricingUnit)}
                </strong>
              </div>
            ))}
          </div>
        )}

        {facilities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {facilities.map((f) => (
              <span key={f} className="text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                ✓ {f}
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
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            🖨️ Print &amp; Binding Rate Card
          </h3>
          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
            ● {rushLabel}
          </span>
        </div>

        {rateCardUrl && (
          <img
            src={rateCardUrl}
            alt="Paper rate card"
            className="w-full max-h-48 object-cover rounded-xl border border-slate-200"
          />
        )}

        {rates.length === 0 ? (
          <p className="text-xs text-slate-500">No print rates listed yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {rates.map((r) => (
              <div key={r.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-800">{r.title}</span>
                <strong className="text-sm font-extrabold text-[#4F46E5]">
                  ₹{r.price} {r.pricingUnit ? `/ ${r.pricingUnit.replace(/^Per\s+/i, '').toLowerCase()}` : ''}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>

      {stationery.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            ✏️ Stationery &amp; Supplies Available
          </h3>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Search register, pen pack, lab file, A4 rim..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#4F46E5]"
          />
          <div className="divide-y divide-slate-100">
            {filteredStat.map((i) => {
              const inStock = i.status === 'AVAILABLE';
              return (
                <div key={i.id} className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${inStock ? '' : 'opacity-60'}`}>
                  <div>
                    <strong className="text-sm text-slate-900">{i.title}</strong>
                    {i.attributes?.packSize && (
                      <div className="text-xs text-slate-500">{i.attributes.packSize}</div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="text-sm font-extrabold text-[#4F46E5]">₹{i.price}</strong>
                    <div className={`text-[11px] font-bold ${inStock ? 'text-emerald-700' : 'text-red-600'}`}>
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
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">📚 Books Catalog</h3>
          {buybackPolicy && (
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              ♻️ {buybackPolicy}
            </span>
          )}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search Maths, Java, GATE, Second-Hand..."
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#4F46E5]"
        />

        {filteredBooks.length === 0 ? (
          <p className="text-xs text-slate-500">No matching books listed.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredBooks.map((b) => {
              const cond = b.attributes?.condition || 'New Book';
              const buyback = Boolean(b.attributes?.buyback);
              const qty = Number(b.attributes?.qty ?? (b.status === 'AVAILABLE' ? 1 : 0));
              const inStock = b.status === 'AVAILABLE' && qty > 0;
              return (
                <div key={b.id} className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${inStock ? '' : 'opacity-60'}`}>
                  <div>
                    <strong className="text-sm text-slate-900">{b.title}</strong>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          cond.startsWith('Second-Hand')
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {cond}
                      </span>
                      {buyback && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                          50% Buyback
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="text-sm font-extrabold text-[#4F46E5]">₹{b.price}</strong>
                    <div className={`text-[11px] font-bold ${inStock ? 'text-emerald-700' : 'text-red-600'}`}>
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
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            ✏️ Stationery &amp; Student Bundles
          </h3>
          <div className="divide-y divide-slate-100">
            {stationery.map((s) => (
              <div key={s.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div>
                  <strong className="text-sm text-slate-900">{s.title}</strong>
                  {s.attributes?.packSize && (
                    <div className="text-xs text-slate-500">{s.attributes.packSize}</div>
                  )}
                </div>
                <strong className="text-sm font-extrabold text-[#4F46E5]">₹{s.price}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {printEnabled && printRates.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            🖨️ In-Store Print &amp; Xerox Rates
          </h3>
          <div className="divide-y divide-slate-100">
            {printRates.map((r) => (
              <div key={r.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-800">{r.title}</span>
                <strong className="text-sm font-extrabold text-[#4F46E5]">₹{r.price}</strong>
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
      <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold">
        🚚 {bannerText}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <h3 className="text-[15px] font-extrabold text-[#0F172A]">🛒 Daily Items &amp; Prices</h3>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search 20L water can, milk, Maggi, detergent..."
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#4F46E5]"
        />

        <div className="flex flex-wrap gap-1.5">
          {shelves.map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => setShelf(sh)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                shelf === sh
                  ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              {sh}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-xs text-slate-500">No matching items listed.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((i) => {
              const inStock = i.status === 'AVAILABLE';
              return (
                <div key={i.id} className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${inStock ? '' : 'opacity-60'}`}>
                  <div>
                    <strong className="text-sm text-slate-900">{i.title}</strong>
                    <div className="text-xs text-slate-500">
                      {i.attributes?.shelf || 'Essentials'} • {i.attributes?.unit || i.pricingUnit || 'Per Piece'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="text-sm font-extrabold text-[#4F46E5]">₹{i.price}</strong>
                    <div className={`text-[11px] font-bold ${inStock ? 'text-emerald-700' : 'text-red-600'}`}>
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
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            🪑 Shift Plans &amp; Live Seat Availability
          </h3>
          {lr.freeTrial?.startsWith('Yes') && (
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              🎁 {lr.freeTrial}
            </span>
          )}
        </div>

        {shifts.length === 0 ? (
          <p className="text-xs text-slate-500">No shift plans listed yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {shifts.map((sh) => {
              const vacant = Number(sh.attributes?.vacantSeats ?? 0);
              return (
                <div key={sh.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <strong className="text-sm text-slate-900">{sh.title}</strong>
                    <div className="text-xs text-slate-500">
                      🕒 {sh.attributes?.timing || 'Daily'} • {sh.attributes?.seatType || 'Seat'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="text-sm font-extrabold text-[#4F46E5]">
                      {formatPrice(sh.price, sh.pricingUnit || 'PER_MONTH')}
                    </strong>
                    <div className={`text-[11px] font-bold ${vacant > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                      {vacant > 0 ? `● ${vacant} Seats Vacant` : 'Full'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {facilities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {facilities.map((f) => (
              <span key={f} className="text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                ✓ {f}
              </span>
            ))}
          </div>
        )}
      </div>

      {books.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <h3 className="text-[15px] font-extrabold text-[#0F172A]">
            📚 Available Library Books &amp; Newspapers
          </h3>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Search GATE, Laxmikanth, The Hindu, Algorithms..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#4F46E5]"
          />
          <div className="divide-y divide-slate-100">
            {filteredBooks.map((b) => {
              const copies = Number(b.attributes?.copies ?? 0);
              const avail = b.status === 'AVAILABLE' && copies > 0;
              return (
                <div key={b.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <strong className="text-sm text-slate-900">{b.title}</strong>
                    <div className="text-xs text-slate-500">{b.attributes?.category || 'General'}</div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                      avail
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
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
 * Full Indigo & Blue Student Shop Detail Modal tailored by `businessType`.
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

  const emoji = CATEGORY_EMOJI[business.category] || '📍';
  const catLabel = CATEGORY_LABELS[business.category] || business.category;
  const phoneNumber = business.whatsapp || business.phone;
  const waUrl = getWhatsAppUrl(phoneNumber, business.name);
  const dirUrl = getGoogleMapsDirectionsUrl(business.latitude, business.longitude);
  const osmUrl = getOsmEmbedUrl(business.latitude, business.longitude);

  const publicPhotos = photos.filter(
    (p) => !p.caption?.startsWith('Room:') && !p.caption?.startsWith('Menu:')
  );

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white w-full max-w-3xl max-h-[92vh] rounded-2xl shadow-2xl border border-indigo-100 flex flex-col overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EEF2FF] text-[#4F46E5]">
                {emoji} {catLabel}
              </span>
              {shopSummary.distanceMeters != null && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                  {formatDistance(shopSummary.distanceMeters)}
                </span>
              )}
              {shopSummary.liveStatus && (
                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ● {shopSummary.liveStatus}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] truncate">
              {business.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">📍 {business.address}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto bg-slate-50 space-y-4">
          {/* Universal Action Bar */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onToggleFollow(business)}
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                isFollowing
                  ? 'bg-[#059669] border-[#059669] text-white'
                  : 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
              }`}
            >
              {isFollowing ? '✓ Following' : '🔔 Follow for Updates'}
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(business)}
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                isSaved
                  ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
              }`}
            >
              {isSaved ? '🔖 Saved' : '🔖 Save'}
            </button>

            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="px-3.5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-bold"
              >
                📞 Call
              </a>
            )}

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold"
              >
                💬 WhatsApp
              </a>
            )}

            <button
              type="button"
              onClick={() =>
                directionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 text-xs sm:text-sm font-bold cursor-pointer"
            >
              🗺️ Get Directions
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              <div className="h-36 rounded-2xl bg-white border border-slate-200 animate-pulse" />
              <div className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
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
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                  <h3 className="text-[15px] font-extrabold text-[#0F172A]">📷 Photos</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {publicPhotos.map((p) => (
                      <img
                        key={p.id}
                        src={p.publicUrl}
                        alt={p.caption || business.name}
                        className="w-full h-28 object-cover rounded-xl border border-slate-200"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Opening Hours */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-extrabold text-[#0F172A]">⏰ Opening Hours</h3>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      scheduleData.openNow || business.metadata?.open24x7AllWeek
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {business.metadata?.open24x7AllWeek
                      ? '🌙 Open 24x7'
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
                            className={`border-b last:border-b-0 border-slate-100 ${
                              isToday ? 'bg-[#EEF2FF] text-[#4338CA] font-extrabold' : ''
                            }`}
                          >
                            <td className="py-1.5 px-2 rounded-l-lg">
                              {DAY_NAMES[row.dayOfWeek]} {isToday ? '(Today)' : ''}
                            </td>
                            <td className="py-1.5 px-2 text-right rounded-r-lg">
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
                  <p className="text-xs text-slate-500">
                    {business.metadata?.open24x7AllWeek
                      ? 'Open 24 Hours, All 7 Days'
                      : 'Daily timings available on request.'}
                  </p>
                )}
              </div>

              {/* Location & Embedded Map */}
              <div
                ref={directionsRef}
                className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                    📍 Location &amp; Walking Route
                  </h3>
                  {shopSummary.distanceMeters != null && (
                    <span className="text-xs font-bold text-[#4F46E5]">
                      {Math.round(shopSummary.distanceMeters)} m (~
                      {Math.max(1, Math.round(shopSummary.distanceMeters / 80))} min walk)
                    </span>
                  )}
                </div>

                {osmUrl && (
                  <iframe
                    title={`Map for ${business.name}`}
                    src={osmUrl}
                    className="w-full h-44 rounded-xl border border-indigo-100"
                    loading="lazy"
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-slate-600">{business.address}</span>
                  {dirUrl && (
                    <a
                      href={dirUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-[#EEF2FF] text-[#4F46E5] text-xs font-bold hover:bg-indigo-100"
                    >
                      🧭 Open in Google Maps
                    </a>
                  )}
                </div>
              </div>

              {/* Discreet Report Issue Footer */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => onOpenReport(business)}
                  className="text-xs font-semibold text-slate-500 underline hover:text-red-600 cursor-pointer"
                >
                  Something wrong or outdated? Report an issue
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
