package com.studentseva.businesses;

import com.studentseva.businesses.dto.BusinessResponse;
import com.studentseva.businesses.dto.CreateBusinessRequest;
import com.studentseva.businesses.dto.NearbyBusinessProjection;
import com.studentseva.businesses.dto.NearbyBusinessResponse;
import com.studentseva.common.exceptions.ForbiddenException;
import com.studentseva.common.exceptions.NotFoundException;
import com.studentseva.offerings.Offering;
import com.studentseva.offerings.OfferingRepository;
import com.studentseva.users.User;
import com.studentseva.users.UserRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service managing business lifecycle, spatial queries, and student card enrichment.
 */
@Service
public class BusinessService {

    private static final ZoneId INDIA_ZONE = ZoneId.of("Asia/Kolkata");

    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final OfferingRepository offeringRepository;
    private final BusinessHoursRepository businessHoursRepository;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    public BusinessService(
            BusinessRepository businessRepository,
            UserRepository userRepository,
            OfferingRepository offeringRepository,
            BusinessHoursRepository businessHoursRepository
    ) {
        this.businessRepository = businessRepository;
        this.userRepository = userRepository;
        this.offeringRepository = offeringRepository;
        this.businessHoursRepository = businessHoursRepository;
    }

    @Transactional
    public BusinessResponse createBusiness(CreateBusinessRequest request, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new NotFoundException("Owner user not found with email: " + ownerEmail));

        if (businessRepository.existsByOwnerId(owner.getId())) {
            throw new IllegalStateException("You already have a registered business. Only one business per account is allowed currently.");
        }

        Business.Category resolvedCategory = resolveCategory(request);
        Point location = geometryFactory.createPoint(new Coordinate(request.longitude(), request.latitude()));

        Business business = new Business();
        business.setOwner(owner);
        business.setName(request.name().trim());
        business.setCategory(resolvedCategory);
        business.setDescription(request.description() != null ? request.description().trim() : null);
        business.setAddress(request.address().trim());
        business.setLocation(location);
        business.setPhone(request.phone() != null ? request.phone().trim() : null);
        business.setWhatsapp(request.whatsapp() != null ? request.whatsapp().trim() : null);
        if (request.metadata() != null) {
            business.setMetadata(request.metadata());
        }

        Business saved = businessRepository.save(business);

        if (owner.getRole() == User.Role.STUDENT) {
            owner.setRole(User.Role.VENDOR);
            userRepository.save(owner);
        }

        return toBusinessResponse(saved);
    }

    @Transactional
    public BusinessResponse updateMyBusiness(CreateBusinessRequest request, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new NotFoundException("Owner user not found with email: " + ownerEmail));

        Business business = businessRepository.findByOwnerId(owner.getId())
                .orElseThrow(() -> new NotFoundException("No business listing found for your account."));

        Business.Category resolvedCategory = resolveCategory(request);
        Point location = geometryFactory.createPoint(new Coordinate(request.longitude(), request.latitude()));
        business.setName(request.name().trim());
        business.setCategory(resolvedCategory);
        business.setDescription(request.description() != null ? request.description().trim() : null);
        business.setAddress(request.address().trim());
        business.setLocation(location);
        business.setPhone(request.phone() != null ? request.phone().trim() : null);
        business.setWhatsapp(request.whatsapp() != null ? request.whatsapp().trim() : null);
        if (request.metadata() != null) {
            business.setMetadata(request.metadata());
        }

        Business saved = businessRepository.saveAndFlush(business);
        return toBusinessResponse(saved);
    }

    @Transactional
    public BusinessResponse updateMyBusinessMetadata(Map<String, Object> updates, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new NotFoundException("Owner user not found with email: " + ownerEmail));

        Business business = businessRepository.findByOwnerId(owner.getId())
                .orElseThrow(() -> new NotFoundException("No business listing found for your account."));

        Map<String, Object> merged = business.getMetadata() != null
                ? new HashMap<>(business.getMetadata())
                : new HashMap<>();
        if (updates != null) {
            merged.putAll(updates);
        }
        business.setMetadata(merged);

        Business saved = businessRepository.saveAndFlush(business);
        return toBusinessResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<NearbyBusinessResponse> listAllOpenBusinesses(
            Double lat,
            Double lng,
            Business.Category category
    ) {
        double refLat = (lat != null && lat >= -90.0 && lat <= 90.0) ? lat : 28.475;
        double refLng = (lng != null && lng >= -180.0 && lng <= 180.0) ? lng : 77.495;
        String categoryName = category != null ? category.name() : null;

        return enrichNearbyResponses(
                businessRepository.findAllOpenOrderedByDistance(refLat, refLng, categoryName, 100)
        );
    }

    @Transactional(readOnly = true)
    public BusinessResponse getMyBusiness(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new NotFoundException("User not found with email: " + ownerEmail));

        Business business = businessRepository.findByOwnerId(owner.getId())
                .orElseThrow(() -> new NotFoundException("No business listing found for your account."));

        return toBusinessResponse(business);
    }

    @Transactional(readOnly = true)
    public BusinessResponse getBusinessById(UUID id) {
        Business business = businessRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Business not found with ID: " + id));

        return toBusinessResponse(business);
    }

    @Transactional(readOnly = true)
    public Business getOwnedBusiness(UUID businessId, String userEmail) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new NotFoundException("Business not found with ID: " + businessId));

        if (!business.getOwner().getEmail().equalsIgnoreCase(userEmail)) {
            throw new ForbiddenException("You do not have permission to manage this business.");
        }
        return business;
    }

    @Transactional(readOnly = true)
    public List<NearbyBusinessResponse> searchNearby(
            Double lat,
            Double lng,
            Double radiusMeters,
            Business.Category category
    ) {
        if (lat == null || lat < -90.0 || lat > 90.0) {
            throw new IllegalArgumentException("Valid latitude between -90.0 and 90.0 is required.");
        }
        if (lng == null || lng < -180.0 || lng > 180.0) {
            throw new IllegalArgumentException("Valid longitude between -180.0 and 180.0 is required.");
        }

        double radius = (radiusMeters == null || radiusMeters <= 0) ? 2000.0 : Math.min(radiusMeters, 50000.0);
        int limit = 50;

        List<NearbyBusinessProjection> projections = (category != null)
                ? businessRepository.findNearbyByCategory(lat, lng, radius, category.name(), limit)
                : businessRepository.findNearby(lat, lng, radius, limit);

        return enrichNearbyResponses(projections);
    }

    private List<NearbyBusinessResponse> enrichNearbyResponses(List<NearbyBusinessProjection> projections) {
        if (projections.isEmpty()) {
            return List.of();
        }

        List<UUID> ids = projections.stream().map(NearbyBusinessProjection::getId).toList();
        Map<UUID, Business> entityMap = businessRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Business::getId, b -> b));
        Map<UUID, List<Offering>> offeringsByBiz = offeringRepository.findByBusinessIdIn(ids).stream()
                .collect(Collectors.groupingBy(o -> o.getBusiness().getId()));
        Map<UUID, List<BusinessHours>> hoursByBiz = businessHoursRepository.findByBusinessIdIn(ids).stream()
                .collect(Collectors.groupingBy(h -> h.getBusiness().getId()));

        return projections.stream()
                .map(p -> buildNearbyResponse(
                        p,
                        entityMap.get(p.getId()),
                        offeringsByBiz.getOrDefault(p.getId(), List.of()),
                        hoursByBiz.getOrDefault(p.getId(), List.of())
                ))
                .toList();
    }

    private NearbyBusinessResponse buildNearbyResponse(
            NearbyBusinessProjection p,
            Business entity,
            List<Offering> offerings,
            List<BusinessHours> hours
    ) {
        Business.Category cat = Business.Category.valueOf(p.getCategory());
        String businessType = cat.toBusinessType();
        Map<String, Object> metadata = (entity != null && entity.getMetadata() != null)
                ? entity.getMetadata()
                : Map.of();

        boolean openNow = computeOpenNow(p.getStatus(), businessType, metadata, hours);
        BigDecimal startingPrice = computeStartingPrice(businessType, offerings);
        String priceText = formatStartingPrice(businessType, startingPrice);

        StatusSummary statusSummary = summarizeStatusAndTags(businessType, metadata, offerings, openNow);

        return new NearbyBusinessResponse(
                p.getId(),
                p.getOwnerId(),
                p.getOwnerName(),
                p.getName(),
                p.getCategory(),
                businessType,
                p.getDescription(),
                p.getAddress(),
                p.getLatitude(),
                p.getLongitude(),
                p.getPhone(),
                p.getWhatsapp(),
                p.getStatus(),
                p.getVerificationStatus(),
                p.getDistanceMeters(),
                p.getCreatedAt(),
                metadata,
                openNow,
                statusSummary.availableToday(),
                startingPrice,
                priceText,
                statusSummary.liveStatus(),
                statusSummary.liveTone(),
                statusSummary.tags()
        );
    }

    private record StatusSummary(
            boolean availableToday,
            String liveStatus,
            String liveTone,
            List<String> tags
    ) {}

    private StatusSummary summarizeStatusAndTags(
            String businessType,
            Map<String, Object> meta,
            List<Offering> offerings,
            boolean openNow
    ) {
        List<String> tags = new ArrayList<>();
        boolean availableToday = openNow;
        String liveStatus = openNow ? "Open Now" : "Closed";
        String liveTone = openNow ? "green" : "amber";

        switch (businessType) {
            case "hostel" -> {
                int vacantBeds = offerings.stream()
                        .filter(o -> o.getOfferingType() == Offering.OfferingType.HOSTEL_ROOM)
                        .filter(o -> o.getStatus() == Offering.Status.AVAILABLE)
                        .mapToInt(o -> intAttr(o.getAttributes(), "vacantBeds", 1))
                        .sum();
                if (!offerings.isEmpty()) {
                    availableToday = vacantBeds > 0;
                    liveStatus = vacantBeds > 0 ? vacantBeds + " Beds Vacant" : "Rooms Full";
                    liveTone = vacantBeds > 0 ? "green" : "amber";
                } else {
                    liveStatus = "Open for Visits";
                }
                Map<String, Object> rules = mapValue(meta, "hostelRules");
                addIfPresent(tags, stringValue(rules, "forWhom"));
                addListStrings(tags, rules.get("facilities"), 3);
            }
            case "mess" -> {
                Map<String, Object> messStatus = mapValue(meta, "messStatus");
                Map<String, Object> messSettings = mapValue(meta, "messSettings");
                boolean isOpen = boolValue(messStatus, "isOpenToday", openNow);
                String booking = stringValue(messStatus, "bookingStatus");
                availableToday = isOpen && !"Dinner Sold Out".equalsIgnoreCase(booking);
                if (!isOpen) {
                    liveStatus = "Closed Today";
                    liveTone = "red";
                } else if (!booking.isBlank()) {
                    liveStatus = booking;
                    liveTone = booking.contains("Sold Out") ? "amber" : "green";
                } else {
                    liveStatus = "Meals Available";
                }
                addIfPresent(tags, stringValue(messSettings, "foodType"));
                addIfPresent(tags, stringValue(messSettings, "serviceMode"));
                if (boolValue(messSettings, "trialAvailable", false)) {
                    String trialPrice = stringValue(messSettings, "trialPrice");
                    addIfPresent(tags, trialPrice.isBlank() ? "Trial Meal" : "Trial ₹" + trialPrice);
                }
            }
            case "printing" -> {
                Map<String, Object> ps = mapValue(meta, "printingStatus");
                Map<String, Object> pSet = mapValue(meta, "printingSettings");
                String rush = stringValue(ps, "rushStatus");
                switch (rush) {
                    case "busy" -> { liveStatus = "Busy (10–15 min)"; liveTone = "amber"; availableToday = true; }
                    case "repair" -> { liveStatus = "Machine Under Repair"; liveTone = "red"; availableToday = false; }
                    default -> { liveStatus = "No Waiting"; liveTone = "green"; availableToday = true; }
                }
                addListStrings(tags, pSet.get("features"), 3);
            }
            case "books" -> {
                Map<String, Object> bp = mapValue(meta, "booksPolicies");
                String buyback = stringValue(bp, "buybackPolicy");
                long inStock = offerings.stream().filter(o -> o.getStatus() == Offering.Status.AVAILABLE).count();
                availableToday = inStock > 0 || offerings.isEmpty();
                liveStatus = !buyback.isBlank() ? buyback : (inStock > 0 ? inStock + " Items In Stock" : "Browse Store");
                addIfPresent(tags, stringValue(bp, "secondHand"));
                addIfPresent(tags, stringValue(bp, "mainFocus"));
                if (boolValue(mapValue(meta, "printAddon"), "enabled", false)) {
                    tags.add("Print Add-On");
                }
            }
            case "kirana" -> {
                Map<String, Object> kd = mapValue(meta, "kiranaDelivery");
                String mode = stringValue(kd, "mode");
                long inStock = offerings.stream().filter(o -> o.getStatus() == Offering.Status.AVAILABLE).count();
                availableToday = inStock > 0 || offerings.isEmpty();
                liveStatus = !mode.isBlank() ? mode : (openNow ? "Items Available" : "Closed");
                addIfPresent(tags, stringValue(kd, "deliveryTime"));
                addListStrings(tags, kd.get("features"), 2);
            }
            case "library" -> {
                Map<String, Object> ls = mapValue(meta, "libraryStatus");
                Map<String, Object> lr = mapValue(meta, "libraryRules");
                int vacantSeats = offerings.stream()
                        .filter(o -> o.getOfferingType() == Offering.OfferingType.LIBRARY_SEAT)
                        .filter(o -> o.getStatus() == Offering.Status.AVAILABLE)
                        .mapToInt(o -> intAttr(o.getAttributes(), "vacantSeats", 1))
                        .sum();
                String availKey = stringValue(ls, "availability");
                if ("full".equals(availKey)) {
                    availableToday = false;
                    liveStatus = "Library Full";
                    liveTone = "red";
                } else if ("limited".equals(availKey)) {
                    availableToday = true;
                    liveStatus = vacantSeats > 0 ? vacantSeats + " Seats Vacant" : "Limited Seats";
                    liveTone = "amber";
                } else if (vacantSeats > 0) {
                    availableToday = true;
                    liveStatus = vacantSeats + " Seats Vacant";
                    liveTone = "green";
                } else {
                    availableToday = true;
                    liveStatus = "Seats Available";
                }
                if (boolValue(meta, "open24x7AllWeek", false)) tags.add("24x7");
                addIfPresent(tags, stringValue(lr, "freeTrial").startsWith("Yes") ? "Free Demo" : "");
                addListStrings(tags, lr.get("facilities"), 3);
            }
            default -> { }
        }

        if (tags.isEmpty()) {
            addIfPresent(tags, "UPI Accepted");
        }
        return new StatusSummary(availableToday, liveStatus, liveTone, tags.stream().distinct().limit(4).toList());
    }

    private boolean computeOpenNow(
            String status,
            String businessType,
            Map<String, Object> meta,
            List<BusinessHours> hours
    ) {
        if (!"OPEN".equals(status)) return false;
        if (boolValue(meta, "open24x7AllWeek", false)) return true;
        if ("mess".equals(businessType)) {
            Map<String, Object> ms = mapValue(meta, "messStatus");
            if (ms.containsKey("isOpenToday")) {
                return boolValue(ms, "isOpenToday", true);
            }
        }
        if ("printing".equals(businessType)) {
            Map<String, Object> ps = mapValue(meta, "printingStatus");
            if ("repair".equals(stringValue(ps, "rushStatus"))) {
                return false;
            }
        }
        if (hours == null || hours.isEmpty()) {
            return true;
        }
        ZonedDateTime nowIst = ZonedDateTime.now(INDIA_ZONE);
        int todayIdx = nowIst.getDayOfWeek() == DayOfWeek.SUNDAY ? 0 : nowIst.getDayOfWeek().getValue();
        LocalTime now = nowIst.toLocalTime();
        return hours.stream()
                .filter(h -> h.getDayOfWeek() == todayIdx)
                .findFirst()
                .map(today -> {
                    if (today.isClosed() || today.getOpensAt() == null || today.getClosesAt() == null) return false;
                    LocalTime open = today.getOpensAt();
                    LocalTime close = today.getClosesAt();
                    return !close.isBefore(open)
                            ? !now.isBefore(open) && !now.isAfter(close)
                            : !now.isBefore(open) || !now.isAfter(close);
                })
                .orElse(true);
    }

    private BigDecimal computeStartingPrice(String businessType, List<Offering> offerings) {
        if (offerings == null || offerings.isEmpty()) return null;
        return offerings.stream()
                .filter(o -> o.getPrice() != null && o.getPrice().compareTo(BigDecimal.ZERO) > 0)
                .filter(o -> !"library".equals(businessType) || o.getOfferingType() == Offering.OfferingType.LIBRARY_SEAT)
                .map(Offering::getPrice)
                .min(BigDecimal::compareTo)
                .orElse(null);
    }

    private String formatStartingPrice(String businessType, BigDecimal price) {
        if (price == null) return "See Prices";
        String clean = price.stripTrailingZeros().scale() <= 0
                ? String.format("%,d", price.longValue())
                : price.stripTrailingZeros().toPlainString();
        return switch (businessType) {
            case "hostel", "library", "mess" -> "₹" + clean + "/mo";
            case "printing" -> "₹" + clean + "/page";
            default -> "From ₹" + clean;
        };
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> mapValue(Map<String, Object> parent, String key) {
        if (parent == null) return Map.of();
        Object v = parent.get(key);
        return (v instanceof Map<?, ?> m) ? (Map<String, Object>) m : Map.of();
    }

    private String stringValue(Map<String, Object> map, String key) {
        if (map == null) return "";
        Object v = map.get(key);
        return v != null ? String.valueOf(v) : "";
    }

    private boolean boolValue(Map<String, Object> map, String key, boolean fallback) {
        if (map == null || !map.containsKey(key)) return fallback;
        Object v = map.get(key);
        if (v instanceof Boolean b) return b;
        return Boolean.parseBoolean(String.valueOf(v));
    }

    private int intAttr(Map<String, Object> attrs, String key, int fallback) {
        if (attrs == null || !attrs.containsKey(key)) return fallback;
        Object v = attrs.get(key);
        if (v instanceof Number n) return n.intValue();
        try { return Integer.parseInt(String.valueOf(v)); } catch (NumberFormatException e) { return fallback; }
    }

    private void addIfPresent(List<String> list, String value) {
        if (value != null && !value.isBlank()) list.add(value.trim());
    }

    private void addListStrings(List<String> list, Object raw, int max) {
        if (raw instanceof List<?> items) {
            int count = 0;
            for (Object item : items) {
                if (item != null && count < max) {
                    addIfPresent(list, String.valueOf(item));
                    count++;
                }
            }
        }
    }

    public BusinessResponse toBusinessResponse(Business b) {
        Double longitude = b.getLocation() != null ? b.getLocation().getX() : null;
        Double latitude = b.getLocation() != null ? b.getLocation().getY() : null;

        return new BusinessResponse(
                b.getId(),
                b.getOwner().getId(),
                b.getOwner().getName(),
                b.getName(),
                b.getCategory().name(),
                b.getCategory().toBusinessType(),
                b.getDescription(),
                b.getAddress(),
                latitude,
                longitude,
                b.getPhone(),
                b.getWhatsapp(),
                b.getStatus().name(),
                b.getVerificationStatus().name(),
                b.getMetadata() != null ? b.getMetadata() : Map.of(),
                b.getCreatedAt(),
                b.getUpdatedAt()
        );
    }

    private Business.Category resolveCategory(CreateBusinessRequest request) {
        if (request.businessType() != null && !request.businessType().isBlank()) {
            return Business.Category.fromBusinessType(request.businessType());
        }
        if (request.category() != null) {
            return request.category();
        }
        throw new IllegalArgumentException("Either businessType or category is required.");
    }
}
