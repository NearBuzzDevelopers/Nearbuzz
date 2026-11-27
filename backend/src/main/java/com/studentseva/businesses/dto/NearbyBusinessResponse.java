package com.studentseva.businesses.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Enriched response DTO for student Discover cards, Interactive Map pins, and AI Search hits.
 * Combines PostGIS distance with category-specific metadata, live availability, and price summary.
 */
public record NearbyBusinessResponse(
        UUID id,
        UUID ownerId,
        String ownerName,
        String name,
        String category,
        String businessType,
        String description,
        String address,
        Double latitude,
        Double longitude,
        String phone,
        String whatsapp,
        String status,
        String verificationStatus,
        Double distanceMeters,
        Instant createdAt,
        Map<String, Object> metadata,
        Boolean openNow,
        Boolean availableToday,
        BigDecimal startingPrice,
        String priceText,
        String liveStatus,
        String liveTone,
        List<String> tags
) {
}
