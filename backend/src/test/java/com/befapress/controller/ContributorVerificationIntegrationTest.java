package com.befapress.controller;

import com.befapress.dto.request.CreateOpinionRequest;
import com.befapress.dto.request.LoginRequest;
import com.befapress.dto.request.RegisterRequest;
import com.befapress.dto.request.ResubmitVerificationRequest;
import com.befapress.dto.request.ReviewContributorRequest;
import com.befapress.dto.request.VerifyOtpRequest;
import com.befapress.entity.OtpVerification;
import com.befapress.entity.Role;
import com.befapress.entity.User;
import com.befapress.repository.OtpRepository;
import com.befapress.repository.RoleRepository;
import com.befapress.repository.UserRepository;
import com.befapress.service.CloudinaryService;
import com.befapress.service.EmailService;
import com.befapress.service.NationalIdStorageService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ContributorVerificationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private OtpRepository otpRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private NationalIdStorageService nationalIdStorageService;

    @MockitoBean
    private EmailService emailService;

    @MockitoBean
    private CloudinaryService cloudinaryService;

    private Role intellectualRole;
    private Role adminRole;
    private User adminUser;

    private static final byte[] VALID_PNG_BYTES = new byte[] {
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D
    };

    private static final byte[] VALID_PDF_BYTES = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF"
            .getBytes(StandardCharsets.US_ASCII);

    @BeforeEach
    void setUp() {
        intellectualRole = roleRepository.findByName("ROLE_INTELLECTUAL")
                .orElseGet(() -> {
                    Role r = new Role();
                    r.setName("ROLE_INTELLECTUAL");
                    r.setDescription("Contributor");
                    return roleRepository.save(r);
                });

        adminRole = roleRepository.findByName("ROLE_ADMIN")
                .orElseGet(() -> {
                    Role r = new Role();
                    r.setName("ROLE_ADMIN");
                    r.setDescription("Admin");
                    return roleRepository.save(r);
                });

        when(cloudinaryService.isEnabled()).thenReturn(false);

        adminUser = userRepository.findByEmail("verify-admin@befapress.com")
                .orElseGet(() -> userRepository.save(User.builder()
                        .fullName("Review Admin")
                        .email("verify-admin@befapress.com")
                        .passwordHash(passwordEncoder.encode("Admin@12345"))
                        .role(adminRole)
                        .status("ACTIVE")
                        .isEmailVerified(true)
                        .isVerified(true)
                        .build()));
    }

    @Test
    void uploadNationalId_RejectsSpoofedOrOversizedAndAcceptsPdfAndPng() throws Exception {
        MockMultipartFile spoofed = new MockMultipartFile(
                "file", "fake.jpg", "image/jpeg", "NOT_A_JPEG".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/v1/upload/national-id").file(spoofed))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());

        MockMultipartFile unsupported = new MockMultipartFile(
                "file", "malware.exe", "application/octet-stream", new byte[] { 0x4D, 0x5A, 0x00, 0x00 });
        mockMvc.perform(multipart("/api/v1/upload/national-id").file(unsupported))
                .andExpect(status().isBadRequest());

        MockMultipartFile oversized = new MockMultipartFile(
                "file", "huge.pdf", "application/pdf", new byte[(10 * 1024 * 1024) + 1]);
        mockMvc.perform(multipart("/api/v1/upload/national-id").file(oversized))
                .andExpect(status().isBadRequest());

        MockMultipartFile validPdf = new MockMultipartFile(
                "file", "national_id.pdf", "application/pdf", VALID_PDF_BYTES);
        MvcResult pdfRes = mockMvc.perform(multipart("/api/v1/upload/national-id").file(validPdf))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.publicId").isNotEmpty())
                .andExpect(jsonPath("$.contentType").value("application/pdf"))
                .andExpect(jsonPath("$.url").doesNotExist())
                .andReturn();

        JsonNode pdfJson = objectMapper.readTree(pdfRes.getResponse().getContentAsString());
        nationalIdStorageService.deleteDocumentQuietly(
                pdfJson.get("publicId").asText(),
                pdfJson.get("resourceType").asText(),
                pdfJson.get("storageType").asText());
    }

    @Test
    void uploadAndLoadNationalId_WhenCloudinaryEnabled_UsesPrivateCloudinaryStorage() throws Exception {
        when(cloudinaryService.isEnabled()).thenReturn(true);
        when(cloudinaryService.uploadPrivateDocument(any(), eq("national-ids"), eq("application/pdf")))
                .thenReturn(Map.of(
                        "publicId", "befa-press/national-ids/private_doc_123",
                        "resourceType", "raw",
                        "format", "pdf",
                        "bytes", VALID_PDF_BYTES.length));
        when(cloudinaryService.downloadPrivateDocument(
                "befa-press/national-ids/private_doc_123", "raw", "pdf"))
                .thenReturn(VALID_PDF_BYTES);

        MockMultipartFile validPdf = new MockMultipartFile(
                "file", "id.pdf", "application/pdf", VALID_PDF_BYTES);
        mockMvc.perform(multipart("/api/v1/upload/national-id").file(validPdf))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.publicId").value("befa-press/national-ids/private_doc_123"))
                .andExpect(jsonPath("$.resourceType").value("raw"))
                .andExpect(jsonPath("$.storageType").value("cloudinary_private"))
                .andExpect(jsonPath("$.url").doesNotExist());

        User user = User.builder()
                .id(999L)
                .nationalIdPublicId("befa-press/national-ids/private_doc_123")
                .nationalIdResourceType("raw")
                .nationalIdFormat("pdf")
                .nationalIdContentType("application/pdf")
                .nationalIdOriginalName("id.pdf")
                .nationalIdStorageType("cloudinary_private")
                .build();

        NationalIdStorageService.LoadedDocument loaded = nationalIdStorageService.loadNationalId(user);
        assertThat(loaded.bytes()).isEqualTo(VALID_PDF_BYTES);
        assertThat(loaded.contentType()).isEqualTo("application/pdf");
    }

    @Test
    void registerIntellectual_WithoutNationalId_FailsValidation() throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Dr. Missing Id");
        req.setEmail("missingid@example.com");
        req.setPassword("Pass@12345");
        req.setPhoneNumber("+251911000001");
        req.setRole("INTELLECTUAL");

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void fullContributorLifecycle_RegisterVerifyRejectResubmitApprove() throws Exception {
        // 1. Upload initial PNG National ID
        MockMultipartFile initialId = new MockMultipartFile(
                "file", "id_front.png", "image/png", VALID_PNG_BYTES);
        MvcResult uploadRes = mockMvc.perform(multipart("/api/v1/upload/national-id").file(initialId))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode uploadJson = objectMapper.readTree(uploadRes.getResponse().getContentAsString());
        String firstPublicId = uploadJson.get("publicId").asText();
        String firstStorageType = uploadJson.get("storageType").asText();
        String firstResourceType = uploadJson.get("resourceType").asText();

        String secondPublicId = null;
        String secondStorageType = null;
        String secondResourceType = null;

        try {
            // 2. Register Intellectual
            String applicantEmail = "contributor.flow@example.com";
            RegisterRequest reg = new RegisterRequest();
            reg.setFullName("Abebe Kebede");
            reg.setEmail(applicantEmail);
            reg.setPassword("Pass@12345");
            reg.setPhoneNumber("+251911223344");
            reg.setAffiliation("Addis Ababa University");
            reg.setExpertiseField("Economics");
            reg.setBio("Economic researcher");
            reg.setOtpMethod("EMAIL");
            reg.setRole("INTELLECTUAL");
            reg.setNationalIdPublicId(firstPublicId);
            reg.setNationalIdResourceType(firstResourceType);
            reg.setNationalIdFormat(uploadJson.get("format").asText());
            reg.setNationalIdContentType(uploadJson.get("contentType").asText());
            reg.setNationalIdOriginalName(uploadJson.get("originalName").asText());
            reg.setNationalIdStorageType(firstStorageType);

            mockMvc.perform(post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(reg)))
                    .andExpect(status().isOk());

            verify(emailService).sendContributorSubmissionEmail(eq(applicantEmail), eq("Abebe Kebede"), eq(false));

            User savedApplicant = userRepository.findByEmail(applicantEmail).orElseThrow();
            assertThat(savedApplicant.getStatus()).isEqualTo("PENDING");
            assertThat(savedApplicant.getVerificationStatus()).isEqualTo("PENDING_REVIEW");
            assertThat(savedApplicant.isVerified()).isFalse();

            // 3. Verify OTP -> should stay PENDING / PENDING_REVIEW
            List<OtpVerification> otps = otpRepository.findAll().stream()
                    .filter(o -> o.getUser() != null && o.getUser().getId().equals(savedApplicant.getId()))
                    .toList();
            assertThat(otps).isNotEmpty();
            VerifyOtpRequest otpReq = new VerifyOtpRequest();
            otpReq.setEmail(applicantEmail);
            otpReq.setOtpCode(otps.get(0).getOtpCode());

            MvcResult otpResult = mockMvc.perform(post("/api/v1/auth/verify-otp")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(otpReq)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.user.status").value("PENDING"))
                    .andExpect(jsonPath("$.user.verificationStatus").value("PENDING_REVIEW"))
                    .andExpect(jsonPath("$.user.verified").value(false))
                    .andReturn();

            String applicantToken = objectMapper.readTree(otpResult.getResponse().getContentAsString())
                    .get("accessToken").asText();

            // 4. Pending contributor can view own National ID, CANNOT create opinions, CANNOT access admin ID endpoint
            mockMvc.perform(get("/api/v1/auth/national-id"))
                    .andExpect(status().is4xxClientError());

            mockMvc.perform(get("/api/v1/auth/national-id")
                    .header("Authorization", "Bearer " + applicantToken))
                    .andExpect(status().isOk())
                    .andExpect(content().bytes(VALID_PNG_BYTES));

            mockMvc.perform(get("/api/v1/admin/users/" + savedApplicant.getId() + "/national-id")
                    .header("Authorization", "Bearer " + applicantToken))
                    .andExpect(status().isForbidden());

            CreateOpinionRequest opinionReq = new CreateOpinionRequest();
            opinionReq.setTitle("Blocked Pending Opinion");
            opinionReq.setContent("Content should be blocked while unverified.");
            mockMvc.perform(post("/api/v1/intellectual/opinions")
                    .header("Authorization", "Bearer " + applicantToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(opinionReq)))
                    .andExpect(status().isBadRequest());

            // 5. Admin logs in, previews National ID, and rejects without reason -> 400
            LoginRequest adminLogin = new LoginRequest();
            adminLogin.setEmail(adminUser.getEmail());
            adminLogin.setPassword("Admin@12345");
            MvcResult adminLoginRes = mockMvc.perform(post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(adminLogin)))
                    .andExpect(status().isOk())
                    .andReturn();
            String adminToken = objectMapper.readTree(adminLoginRes.getResponse().getContentAsString())
                    .get("accessToken").asText();

            mockMvc.perform(get("/api/v1/admin/users/" + savedApplicant.getId() + "/national-id")
                    .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(content().bytes(VALID_PNG_BYTES));

            ReviewContributorRequest blankReject = new ReviewContributorRequest("REJECT", "   ");
            mockMvc.perform(post("/api/v1/admin/users/" + savedApplicant.getId() + "/review")
                    .header("Authorization", "Bearer " + adminToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(blankReject)))
                    .andExpect(status().isBadRequest());

            // 6. Admin rejects with clear reason -> email triggered & status REJECTED
            String rejectionReason = "The uploaded National ID photo is blurry. Please upload a clear PDF or photo.";
            ReviewContributorRequest validReject = new ReviewContributorRequest("REJECT", rejectionReason);
            mockMvc.perform(post("/api/v1/admin/users/" + savedApplicant.getId() + "/review")
                    .header("Authorization", "Bearer " + adminToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(validReject)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("REJECTED"))
                    .andExpect(jsonPath("$.verificationStatus").value("REJECTED"))
                    .andExpect(jsonPath("$.rejectionReason").value(rejectionReason));

            verify(emailService).sendContributorRejectionEmail(
                    eq(applicantEmail), eq("Abebe Kebede"), eq(rejectionReason));

            // 7. Rejected applicant logs in, sees rejection reason, uploads new PDF ID, and resubmits
            LoginRequest applicantLogin = new LoginRequest();
            applicantLogin.setEmail(applicantEmail);
            applicantLogin.setPassword("Pass@12345");
            mockMvc.perform(post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(applicantLogin)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.user.verificationStatus").value("REJECTED"))
                    .andExpect(jsonPath("$.user.rejectionReason").value(rejectionReason));

            MockMultipartFile replacementPdf = new MockMultipartFile(
                    "file", "id_clear.pdf", "application/pdf", VALID_PDF_BYTES);
            MvcResult secondUpload = mockMvc.perform(multipart("/api/v1/upload/national-id").file(replacementPdf))
                    .andExpect(status().isOk())
                    .andReturn();
            JsonNode secondJson = objectMapper.readTree(secondUpload.getResponse().getContentAsString());
            secondPublicId = secondJson.get("publicId").asText();
            secondStorageType = secondJson.get("storageType").asText();
            secondResourceType = secondJson.get("resourceType").asText();

            ResubmitVerificationRequest resubmitReq = new ResubmitVerificationRequest();
            resubmitReq.setFullName("Dr. Abebe Kebede");
            resubmitReq.setPhoneNumber("+251911223344");
            resubmitReq.setAffiliation("Addis Ababa University");
            resubmitReq.setExpertiseField("Macroeconomics");
            resubmitReq.setBio("Updated bio");
            resubmitReq.setNationalIdPublicId(secondPublicId);
            resubmitReq.setNationalIdResourceType(secondResourceType);
            resubmitReq.setNationalIdFormat(secondJson.get("format").asText());
            resubmitReq.setNationalIdContentType(secondJson.get("contentType").asText());
            resubmitReq.setNationalIdOriginalName(secondJson.get("originalName").asText());
            resubmitReq.setNationalIdStorageType(secondStorageType);

            mockMvc.perform(put("/api/v1/auth/resubmit-verification")
                    .header("Authorization", "Bearer " + applicantToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(resubmitReq)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("PENDING"))
                    .andExpect(jsonPath("$.verificationStatus").value("PENDING_REVIEW"))
                    .andExpect(jsonPath("$.rejectionReason").doesNotExist());

            verify(emailService).sendContributorSubmissionEmail(
                    eq(applicantEmail), eq("Dr. Abebe Kebede"), eq(true));

            // 8. Admin approves -> status ACTIVE, verificationStatus APPROVED, can create opinion
            ReviewContributorRequest approveReq = new ReviewContributorRequest("APPROVE", null);
            mockMvc.perform(post("/api/v1/admin/users/" + savedApplicant.getId() + "/review")
                    .header("Authorization", "Bearer " + adminToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(approveReq)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("ACTIVE"))
                    .andExpect(jsonPath("$.verificationStatus").value("APPROVED"))
                    .andExpect(jsonPath("$.verified").value(true));

            verify(emailService).sendContributorApprovalEmail(eq(applicantEmail), eq("Dr. Abebe Kebede"));

            mockMvc.perform(post("/api/v1/intellectual/opinions")
                    .header("Authorization", "Bearer " + applicantToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(opinionReq)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.title").value("Blocked Pending Opinion"));
        } finally {
            nationalIdStorageService.deleteDocumentQuietly(firstPublicId, firstResourceType, firstStorageType);
            nationalIdStorageService.deleteDocumentQuietly(secondPublicId, secondResourceType, secondStorageType);
        }
    }
}
