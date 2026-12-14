package com.befapress.controller;

import com.befapress.service.CloudinaryService;
import com.befapress.service.FileStorageService;
import com.befapress.service.NationalIdStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/upload")
@RequiredArgsConstructor
@Tag(name = "File Upload", description = "File upload APIs — uses Cloudinary when enabled, local storage as fallback")
@Slf4j
public class FileUploadController {

    private final FileStorageService fileStorageService;
    private final CloudinaryService cloudinaryService;
    private final NationalIdStorageService nationalIdStorageService;

    // Allowed MIME types for images and videos
    private static final String[] ALLOWED_IMAGE_TYPES = {
            "image/jpeg", "image/jpg", "image/png", "image/gif", "image/bmp",
            "image/webp", "image/heic", "image/heif", "image/tiff", "image/svg+xml",
            "image/apng", "image/x-icon"
    };

    private static final String[] ALLOWED_VIDEO_TYPES = {
            "video/mp4", "video/webm", "video/ogg", "video/avi", "video/quicktime",
            "video/x-msvideo", "video/x-matroska", "video/x-flv", "video/3gpp"
    };

    @PostMapping("/ad-media")
    @Operation(summary = "Upload ad media (image or video)")
    public ResponseEntity<?> uploadAdMedia(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
        }

        String contentType = file.getContentType();
        boolean isImage = isAllowedType(contentType, ALLOWED_IMAGE_TYPES);
        boolean isVideo = isAllowedType(contentType, ALLOWED_VIDEO_TYPES);

        if (!isImage && !isVideo) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error",
                    "File type not supported. Allowed: images (JPEG, PNG, GIF, WEBP, etc.) and videos (MP4, WEBM, etc.)"));
        }

        // Max file size check (50MB for videos, 10MB for images)
        long maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
        if (file.getSize() > maxSize) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", String.format("File too large. Max size: %dMB", maxSize / (1024 * 1024))));
        }

        try {
            String filePath;
            String storageType;

            if (cloudinaryService.isEnabled()) {
                // Upload to Cloudinary
                filePath = cloudinaryService.uploadFile(file, "ads");
                storageType = "cloudinary";
                log.info("Ad media uploaded to Cloudinary: {}", filePath);
            } else {
                // Fallback to local storage
                filePath = fileStorageService.storeFile(file, "ads");
                storageType = "local";
                log.info("Ad media uploaded locally: {}", filePath);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("url", filePath);
            response.put("type", isImage ? "image" : "video");
            response.put("originalName", file.getOriginalFilename());
            response.put("size", file.getSize());
            response.put("storageType", storageType);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Failed to upload ad media", e);
            return ResponseEntity.internalServerError().body(Map.of(
                    "error", "Upload failed: " + e.getMessage()));
        }
    }

    @PostMapping("/news-media")
    @Operation(summary = "Upload news article media (image or video)")
    public ResponseEntity<?> uploadNewsMedia(@RequestParam("file") MultipartFile file) {
        return uploadMedia(file, "news", ALLOWED_IMAGE_TYPES, ALLOWED_VIDEO_TYPES);
    }

    @PostMapping("/national-id")
    @Operation(summary = "Upload National ID document privately (JPG, PNG, WEBP, or PDF up to 10MB)")
    public ResponseEntity<?> uploadNationalId(@RequestParam("file") MultipartFile file) {
        try {
            return ResponseEntity.ok(nationalIdStorageService.uploadNationalId(file));
        } catch (com.befapress.exception.BadRequestException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to upload National ID document", e);
            return ResponseEntity.internalServerError().body(Map.of(
                    "error", "Failed to upload National ID document. Please try again."));
        }
    }

    /**
     * Generic media upload handler for any subfolder.
     */
    private ResponseEntity<?> uploadMedia(MultipartFile file, String subfolder,
            String[] allowedImageTypes, String[] allowedVideoTypes) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
        }

        String contentType = file.getContentType();
        boolean isImage = isAllowedType(contentType, allowedImageTypes);
        boolean isVideo = isAllowedType(contentType, allowedVideoTypes);

        if (!isImage && !isVideo) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "File type not supported"));
        }

        long maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
        if (file.getSize() > maxSize) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", String.format("File too large. Max size: %dMB", maxSize / (1024 * 1024))));
        }

        try {
            String filePath;
            String storageType;

            if (cloudinaryService.isEnabled()) {
                filePath = cloudinaryService.uploadFile(file, subfolder);
                storageType = "cloudinary";
            } else {
                filePath = fileStorageService.storeFile(file, subfolder);
                storageType = "local";
            }

            Map<String, Object> response = new HashMap<>();
            response.put("url", filePath);
            response.put("type", isImage ? "image" : "video");
            response.put("originalName", file.getOriginalFilename());
            response.put("size", file.getSize());
            response.put("storageType", storageType);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Failed to upload media to {}", subfolder, e);
            return ResponseEntity.internalServerError().body(Map.of(
                    "error", "Upload failed: " + e.getMessage()));
        }
    }

    private boolean isAllowedType(String contentType, String[] allowedTypes) {
        if (contentType == null)
            return false;
        for (String type : allowedTypes) {
            if (contentType.equalsIgnoreCase(type))
                return true;
        }
        return false;
    }
}
