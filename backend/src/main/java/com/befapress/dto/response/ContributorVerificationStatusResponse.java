package com.befapress.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContributorVerificationStatusResponse {
    private Long id;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String affiliation;
    private String expertiseField;
    private String bio;
    private String status;
    private String verificationStatus;
    private String rejectionReason;
    private boolean isVerified;
    private boolean isEmailVerified;
    private boolean hasNationalId;
    private String nationalIdOriginalName;
    private String nationalIdContentType;
    private String nationalIdFormat;
    private LocalDateTime nationalIdUploadedAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime resubmittedAt;
}
