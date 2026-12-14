package com.befapress.service;

import com.befapress.entity.User;
import com.befapress.exception.BadRequestException;
import com.befapress.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Shared service for validating, privately storing, retrieving, and cleaning up
 * sensitive National ID documents (Cloudinary private delivery with local private fallback).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NationalIdStorageService {

    public static final long MAX_FILE_BYTES = 10L * 1024 * 1024; // 10 MB

    private static final Map<String, String[]> ALLOWED_MIME_EXTENSIONS = Map.of(
            "image/jpeg", new String[] { "jpg", "jpeg" },
            "image/png", new String[] { "png" },
            "image/webp", new String[] { "webp" },
            "application/pdf", new String[] { "pdf" });

    private final CloudinaryService cloudinaryService;
    private final FileStorageService fileStorageService;

    public record LoadedDocument(byte[] bytes, String contentType, String originalName) {
        public ResponseEntity<byte[]> toInlineResponseEntity() {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType(contentType));
            headers.setContentDisposition(ContentDisposition.inline().filename(originalName).build());
            headers.setCacheControl(CacheControl.noStore());
            return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
        }
    }

    public Map<String, Object> uploadNationalId(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a National ID file to upload.");
        }

        if (file.getSize() > MAX_FILE_BYTES) {
            throw new BadRequestException("File too large. Maximum allowed size is 10 MB.");
        }

        String contentType = normalizeContentType(file.getContentType());
        if (!ALLOWED_MIME_EXTENSIONS.containsKey(contentType)) {
            throw new BadRequestException("Unsupported file format. Allowed formats: JPG, PNG, WEBP, or PDF.");
        }

        String originalFilename = StringUtils.cleanPath(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "national_id");
        String ext = extractExtension(originalFilename);
        if (!isExtensionCompatible(ext, contentType)) {
            throw new BadRequestException("File extension does not match the file content type.");
        }

        try {
            byte[] fileBytes = file.getBytes();
            if (!matchesMagicBytes(fileBytes, contentType)) {
                throw new BadRequestException(
                        "Invalid or corrupted file. Please upload a valid JPG, PNG, WEBP, or PDF document.");
            }

            String publicId;
            String resourceType;
            String format;
            String storageType;

            if (cloudinaryService.isEnabled()) {
                Map<String, Object> uploaded = cloudinaryService.uploadPrivateDocument(
                        file, "national-ids", contentType);
                publicId = String.valueOf(uploaded.get("publicId"));
                resourceType = String.valueOf(uploaded.get("resourceType"));
                format = uploaded.get("format") != null ? String.valueOf(uploaded.get("format")) : ext;
                storageType = "cloudinary_private";
            } else {
                publicId = fileStorageService.storePrivateFile(fileBytes, originalFilename, "national-ids");
                resourceType = "application/pdf".equals(contentType) ? "raw" : "image";
                format = ext;
                storageType = "local_private";
            }

            Map<String, Object> result = new HashMap<>();
            result.put("publicId", publicId);
            result.put("resourceType", resourceType);
            result.put("format", format);
            result.put("contentType", contentType);
            result.put("originalName", originalFilename);
            result.put("storageType", storageType);
            result.put("size", file.getSize());
            return result;
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to store National ID document", e);
            throw new RuntimeException("Failed to upload National ID document. Please try again.");
        }
    }

    public LoadedDocument loadNationalId(User user) {
        if (user.getNationalIdPublicId() == null || user.getNationalIdPublicId().isBlank()) {
            throw new ResourceNotFoundException("National ID document", "userId", user.getId());
        }

        String contentType = (user.getNationalIdContentType() != null && !user.getNationalIdContentType().isBlank())
                ? user.getNationalIdContentType()
                : "application/octet-stream";
        String originalName = (user.getNationalIdOriginalName() != null && !user.getNationalIdOriginalName().isBlank())
                ? user.getNationalIdOriginalName()
                : "national-id";

        try {
            byte[] bytes;
            if ("local_private".equals(user.getNationalIdStorageType())) {
                bytes = fileStorageService.loadPrivateFile(user.getNationalIdPublicId());
            } else {
                bytes = cloudinaryService.downloadPrivateDocument(
                        user.getNationalIdPublicId(),
                        user.getNationalIdResourceType(),
                        user.getNationalIdFormat());
            }
            return new LoadedDocument(bytes, contentType, originalName);
        } catch (Exception e) {
            log.error("Failed to load National ID document for user {}", user.getId(), e);
            throw new RuntimeException("Unable to load National ID document: " + e.getMessage());
        }
    }

    public void deleteDocumentQuietly(String publicId, String resourceType, String storageType) {
        if (publicId == null || publicId.isBlank()) {
            return;
        }
        try {
            if ("local_private".equals(storageType)) {
                fileStorageService.deletePrivateFile(publicId);
            } else if ("cloudinary_private".equals(storageType) && cloudinaryService.isEnabled()) {
                cloudinaryService.deletePrivateDocument(publicId, resourceType);
            }
        } catch (Exception e) {
            log.warn("Failed to clean up previous National ID document {}", publicId, e);
        }
    }

    private String normalizeContentType(String contentType) {
        if (contentType == null) {
            return "";
        }
        String normalized = contentType.toLowerCase(Locale.ROOT).trim();
        return "image/jpg".equals(normalized) ? "image/jpeg" : normalized;
    }

    private String extractExtension(String filename) {
        int dotIdx = filename.lastIndexOf('.');
        if (dotIdx < 0 || dotIdx == filename.length() - 1) {
            return "";
        }
        return filename.substring(dotIdx + 1).toLowerCase(Locale.ROOT);
    }

    private boolean isExtensionCompatible(String ext, String contentType) {
        if (ext.isEmpty()) {
            return true;
        }
        String[] allowed = ALLOWED_MIME_EXTENSIONS.get(contentType);
        if (allowed == null) {
            return false;
        }
        for (String candidate : allowed) {
            if (candidate.equals(ext)) {
                return true;
            }
        }
        return false;
    }

    private boolean matchesMagicBytes(byte[] bytes, String contentType) {
        if (bytes == null || bytes.length < 4) {
            return false;
        }
        return switch (contentType) {
            case "image/jpeg" -> (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF;
            case "image/png" -> (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47;
            case "image/webp" -> bytes.length >= 12
                    && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                    && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
            case "application/pdf" -> bytes[0] == '%' && bytes[1] == 'P' && bytes[2] == 'D' && bytes[3] == 'F';
            default -> false;
        };
    }
}
