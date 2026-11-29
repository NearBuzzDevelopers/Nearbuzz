package com.studentseva.media;

import com.studentseva.businesses.BusinessPhotoService;
import com.studentseva.businesses.BusinessService;
import com.studentseva.businesses.dto.AddBusinessPhotoRequest;
import com.studentseva.businesses.dto.BusinessPhotoResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import software.amazon.awssdk.core.exception.SdkClientException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.ByteArrayInputStream;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MediaUploadServiceTest {

    @Mock
    private StorageService storageService;
    @Mock
    private BusinessService businessService;
    @Mock
    private BusinessPhotoService photoService;
    @Mock
    private S3Client s3Client;

    private MediaUploadService uploadService;

    @BeforeEach
    void setUp() {
        uploadService = new MediaUploadService(storageService, businessService, photoService);
    }

    @Test
    void acceptsMobileOctetStreamWithJpgFilenameFallback() {
        UUID businessId = UUID.randomUUID();
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "IMG_20261129_1234.JPG",
                "application/octet-stream",
                new byte[]{1, 2, 3, 4}
        );

        when(storageService.store(anyString(), any(), anyLong(), eq("image/jpeg")))
                .thenReturn(new StorageService.StoredObject("businesses/" + businessId + "/test.jpg", "https://cdn.example.com/test.jpg"));
        when(photoService.addPhoto(eq(businessId), any(AddBusinessPhotoRequest.class), eq("vendor@test.com")))
                .thenReturn(new BusinessPhotoResponse(UUID.randomUUID(), businessId, "k", "https://cdn.example.com/test.jpg", "Room", 0, Instant.now()));

        BusinessPhotoResponse res = uploadService.uploadBusinessPhoto(businessId, file, "Room", 0, "vendor@test.com");

        assertThat(res.publicUrl()).isEqualTo("https://cdn.example.com/test.jpg");
        verify(storageService).store(anyString(), any(), eq(4L), eq("image/jpeg"));
    }

    @Test
    void acceptsHeicAndParameterizedMimeType() {
        UUID businessId = UUID.randomUUID();
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "room.heic",
                "image/heic; charset=binary",
                new byte[]{9, 8, 7}
        );

        when(storageService.store(anyString(), any(), anyLong(), eq("image/heic")))
                .thenReturn(new StorageService.StoredObject("businesses/" + businessId + "/room.heic", "https://cdn.example.com/room.heic"));
        when(photoService.addPhoto(eq(businessId), any(AddBusinessPhotoRequest.class), eq("vendor@test.com")))
                .thenReturn(new BusinessPhotoResponse(UUID.randomUUID(), businessId, "k", "https://cdn.example.com/room.heic", "Room", 0, Instant.now()));

        BusinessPhotoResponse res = uploadService.uploadBusinessPhoto(businessId, file, "Room", 0, "vendor@test.com");

        assertThat(res.publicUrl()).isEqualTo("https://cdn.example.com/room.heic");
    }

    @Test
    void rejectsUnsupportedFileFormatWithClearError() {
        UUID businessId = UUID.randomUUID();
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "document.pdf",
                "application/pdf",
                new byte[]{1, 2, 3}
        );

        assertThatThrownBy(() -> uploadService.uploadBusinessPhoto(businessId, file, "Doc", 0, "vendor@test.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Unsupported image format");
    }

    @Test
    void r2StorageWrapsSdkExceptionInMediaStorageException() {
        R2Properties props = new R2Properties();
        props.setBucket(" nearbuzz ");
        props.setPublicUrl("https://pub.example.com/");

        CloudflareR2StorageService r2 = new CloudflareR2StorageService(s3Client, props);
        when(s3Client.putObject(any(PutObjectRequest.class), any(RequestBody.class)))
                .thenThrow(SdkClientException.create("R2 timeout"));

        assertThatThrownBy(() -> r2.store("k.jpg", new ByteArrayInputStream(new byte[]{1, 2}), 2L, "image/jpeg"))
                .isInstanceOf(MediaStorageException.class)
                .hasMessageContaining("Could not save photo to media storage");
    }
}
