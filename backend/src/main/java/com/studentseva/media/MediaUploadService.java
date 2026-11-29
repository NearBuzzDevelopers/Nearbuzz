package com.studentseva.media;

import com.studentseva.businesses.BusinessPhotoService;
import com.studentseva.businesses.BusinessService;
import com.studentseva.businesses.dto.AddBusinessPhotoRequest;
import com.studentseva.businesses.dto.BusinessPhotoResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.io.InputStream;
import java.util.Map;
import java.util.UUID;

/**
 * Validates multipart image uploads, persists binary data via StorageService,
 * and saves corresponding BusinessPhoto metadata.
 */
@Service
public class MediaUploadService {

    private static final long MAX_IMAGE_BYTES = 15L * 1024 * 1024; // 15 MB
    private static final Map<String, String> ALLOWED_CONTENT_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/jpg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/heic", ".heic",
            "image/heif", ".heif"
    );
    private static final Map<String, String> ALLOWED_EXTENSIONS = Map.of(
            ".jpg", ".jpg",
            ".jpeg", ".jpg",
            ".png", ".png",
            ".webp", ".webp",
            ".heic", ".heic",
            ".heif", ".heif"
    );

    private final StorageService storageService;
    private final BusinessService businessService;
    private final BusinessPhotoService photoService;

    public MediaUploadService(
            StorageService storageService,
            BusinessService businessService,
            BusinessPhotoService photoService
    ) {
        this.storageService = storageService;
        this.businessService = businessService;
        this.photoService = photoService;
    }

    /**
     * Validates ownership, gallery quota, MIME type, and file size before storing
     * the uploaded image and recording its metadata.
     */
    public BusinessPhotoResponse uploadBusinessPhoto(
            UUID businessId,
            MultipartFile file,
            String caption,
            Integer sortOrder,
            String userEmail
    ) {
        // 1. Verify ownership and gallery quota BEFORE storing any binary data
        businessService.getOwnedBusiness(businessId, userEmail);
        photoService.ensureWithinPhotoLimit(businessId);

        // 2. Validate file presence, size, and MIME type
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file must not be empty.");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new IllegalArgumentException("Image size exceeds the 15 MB limit.");
        }
        String rawType = file.getContentType() != null ? file.getContentType() : "";
        String contentType = rawType.split(";")[0].trim().toLowerCase();
        String extension = ALLOWED_CONTENT_TYPES.get(contentType);
        if (extension == null) {
            extension = inferExtensionFromFilename(file.getOriginalFilename());
            if (extension != null && (contentType.isEmpty() || "application/octet-stream".equals(contentType))) {
                contentType = contentTypeForExtension(extension);
            }
        }
        if (extension == null) {
            throw new IllegalArgumentException("Unsupported image format. Please choose a JPG, PNG, WEBP, or HEIC photo.");
        }

        // 3. Build collision-proof object key without trusting client filename
        String storageKey = "businesses/" + businessId + "/" + UUID.randomUUID() + extension;

        StorageService.StoredObject stored;
        try (InputStream in = file.getInputStream()) {
            stored = storageService.store(storageKey, in, file.getSize(), contentType);
        } catch (IOException ex) {
            throw new MediaStorageException("Could not read uploaded photo stream. Please try again.", ex);
        }

        // 4. Persist metadata; clean up stored object if database write fails
        String publicUrl = resolvePublicUrl(stored.publicUrl());
        try {
            return photoService.addPhoto(
                    businessId,
                    new AddBusinessPhotoRequest(stored.storageKey(), publicUrl, caption, sortOrder),
                    userEmail
            );
        } catch (RuntimeException ex) {
            try {
                storageService.delete(stored.storageKey());
            } catch (RuntimeException ignored) {
                // Best-effort cleanup; surface the primary failure
            }
            throw ex;
        }
    }

    public String getActiveStorageBackend() {
        return storageService.getBackendName();
    }

    private static String resolvePublicUrl(String publicUrl) {
        if (publicUrl == null || !publicUrl.startsWith("/")) {
            return publicUrl;
        }
        try {
            return ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path(publicUrl)
                    .toUriString();
        } catch (IllegalStateException ex) {
            // Non-request context (e.g., unit test)
            return publicUrl;
        }
    }

    private static String inferExtensionFromFilename(String filename) {
        if (filename == null) {
            return null;
        }
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) {
            return null;
        }
        return ALLOWED_EXTENSIONS.get(filename.substring(dot).toLowerCase());
    }

    private static String contentTypeForExtension(String extension) {
        return switch (extension) {
            case ".png" -> "image/png";
            case ".webp" -> "image/webp";
            case ".heic" -> "image/heic";
            case ".heif" -> "image/heif";
            default -> "image/jpeg";
        };
    }
}
