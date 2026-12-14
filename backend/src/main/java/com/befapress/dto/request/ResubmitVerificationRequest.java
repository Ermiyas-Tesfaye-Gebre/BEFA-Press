package com.befapress.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResubmitVerificationRequest {

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters")
    private String fullName;

    @NotBlank(message = "Phone number is required")
    @Size(max = 20, message = "Phone number must not exceed 20 characters")
    private String phoneNumber;

    private String affiliation;

    private String expertiseField;

    private String bio;

    @NotBlank(message = "National ID document upload is required")
    private String nationalIdPublicId;

    private String nationalIdResourceType;

    private String nationalIdFormat;

    private String nationalIdContentType;

    private String nationalIdOriginalName;

    private String nationalIdStorageType;
}
