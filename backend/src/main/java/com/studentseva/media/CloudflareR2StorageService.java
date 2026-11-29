package com.studentseva.media;

import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.io.InputStream;

/**
 * Production object storage implementation backed by Cloudflare R2 (via AWS SDK v2 S3 API).
 */
public class CloudflareR2StorageService implements StorageService {

    private final S3Client s3Client;
    private final R2Properties properties;

    public CloudflareR2StorageService(S3Client s3Client, R2Properties properties) {
        this.s3Client = s3Client;
        this.properties = properties;
    }

    @Override
    public StoredObject store(String storageKey, InputStream data, long contentLength, String contentType) {
        try {
            // Buffer into byte[] so AWS SDK v2 can reliably sign checksums and retry transient R2 errors
            byte[] bytes = data.readAllBytes();
            String bucket = properties.getBucket().trim();
            PutObjectRequest putRequest = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(storageKey)
                    .contentType(contentType)
                    .contentLength((long) bytes.length)
                    .build();

            s3Client.putObject(putRequest, RequestBody.fromBytes(bytes));

            String baseUrl = properties.getPublicUrl() != null
                    ? properties.getPublicUrl().trim().replaceAll("/+$", "")
                    : "";
            return new StoredObject(storageKey, baseUrl + "/" + storageKey);
        } catch (IOException | SdkException ex) {
            throw new MediaStorageException("Could not save photo to media storage right now. Please try again.", ex);
        }
    }

    @Override
    public void delete(String storageKey) {
        if (storageKey == null || storageKey.isBlank()) {
            return;
        }
        DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder()
                .bucket(properties.getBucket().trim())
                .key(storageKey)
                .build();
        s3Client.deleteObject(deleteRequest);
    }

    @Override
    public String getBackendName() {
        return "CLOUDFLARE_R2";
    }
}
