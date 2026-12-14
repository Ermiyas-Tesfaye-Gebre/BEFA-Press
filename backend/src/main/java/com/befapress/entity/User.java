package com.befapress.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * User entity - represents registered users in the system
 */
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long id;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "profile_pic", length = 500)
    private String profilePic;

    @Column(length = 255)
    private String affiliation;

    @Column(name = "expertise_field", length = 255)
    private String expertiseField;

    @Column(name = "is_verified")
    @Builder.Default
    private boolean isVerified = false;

    @Column(name = "is_email_verified")
    @Builder.Default
    private boolean isEmailVerified = false;

    @Column(length = 20)
    @Builder.Default
    private String status = "PENDING";

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Column(name = "phone_number", length = 20)
    private String phoneNumber;

    @Column(name = "face_image", length = 500)
    private String faceImage;

    @Column(name = "face_descriptor", columnDefinition = "TEXT")
    private String faceDescriptor;

    @Column(name = "national_id_public_id", length = 500)
    private String nationalIdPublicId;

    @Column(name = "national_id_resource_type", length = 30)
    private String nationalIdResourceType; // image or raw

    @Column(name = "national_id_format", length = 20)
    private String nationalIdFormat; // jpg, png, webp, pdf

    @Column(name = "national_id_content_type", length = 100)
    private String nationalIdContentType;

    @Column(name = "national_id_original_name", length = 255)
    private String nationalIdOriginalName;

    @Column(name = "national_id_storage_type", length = 30)
    private String nationalIdStorageType; // cloudinary_private or local_private

    @Column(name = "national_id_uploaded_at")
    private LocalDateTime nationalIdUploadedAt;

    @Column(name = "verification_status", length = 30)
    private String verificationStatus; // PENDING_REVIEW, APPROVED, REJECTED

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "reviewed_by")
    private Long reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "resubmitted_at")
    private LocalDateTime resubmittedAt;

    @Column(name = "otp_method", length = 10)
    private String otpMethod; // SMS or EMAIL

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @Column(name = "failed_login_attempts")
    @Builder.Default
    private Integer failedLoginAttempts = 0;

    @Column(name = "locked_at")
    private LocalDateTime lockedAt;

    @Column(name = "created_by")
    private Long createdBy; // Admin who created this user

    @Column(name = "last_login")
    private LocalDateTime lastLogin;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Soft delete check
    public boolean isDeleted() {
        return deletedAt != null;
    }
}
