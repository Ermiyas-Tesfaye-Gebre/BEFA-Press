package com.befapress.controller;

import com.befapress.dto.response.MessageResponse;
import com.befapress.entity.News;
import com.befapress.entity.Opinion;
import com.befapress.exception.ResourceNotFoundException;
import com.befapress.repository.NewsRepository;
import com.befapress.repository.OpinionRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/share")
@RequiredArgsConstructor
@Tag(name = "Share", description = "Social sharing APIs")
public class ShareController {

    private final NewsRepository newsRepository;
    private final OpinionRepository opinionRepository;

    @Value("${app.base-url:https://befapress-api.onrender.com}")
    private String baseUrl;

    @Value("${app.frontend-url:https://befapress.onrender.com}")
    private String frontendUrl;

    @GetMapping("/news/{id}")
    @Operation(summary = "Get sharing URLs for a news article")
    public ResponseEntity<Map<String, String>> getNewsShareLinks(@PathVariable Long id) {
        News news = newsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("News", "id", id));

        String slug = news.getSlug() != null && !news.getSlug().isBlank() ? news.getSlug() : String.valueOf(news.getId());
        return ResponseEntity.ok(buildShareLinks("news", slug, news.getTitle(), news.getExcerpt()));
    }

    @GetMapping("/opinion/{id}")
    @Operation(summary = "Get sharing URLs for an opinion article")
    public ResponseEntity<Map<String, String>> getOpinionShareLinks(@PathVariable Long id) {
        Opinion opinion = opinionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Opinion", "id", id));

        String slug = opinion.getSlug() != null && !opinion.getSlug().isBlank() ? opinion.getSlug() : String.valueOf(opinion.getId());
        return ResponseEntity.ok(buildShareLinks("opinions", slug, opinion.getTitle(), opinion.getExcerpt()));
    }

    @PostMapping("/news/{id}/track")
    @Operation(summary = "Track a share action for analytics")
    public ResponseEntity<MessageResponse> trackNewsShare(
            @PathVariable Long id,
            @RequestParam String platform) {
        // In a full implementation, you would log this to a shares table
        // For now, just acknowledge the share
        return ResponseEntity.ok(MessageResponse.success("Share tracked for platform: " + platform));
    }

    private Map<String, String> buildShareLinks(String section, String slug, String rawTitle, String rawExcerpt) {
        Map<String, String> links = new HashMap<>();

        String cleanFrontend = frontendUrl.replaceAll("/+$", "");
        String cleanBase = baseUrl.replaceAll("/+$", "");
        String canonicalUrl = cleanFrontend + "/" + section + "/" + slug;
        String shareUrl = cleanBase + "/share/" + section + "/" + slug;

        String title = rawTitle != null ? rawTitle.trim() : "";
        String cleanExcerpt = rawExcerpt != null
                ? rawExcerpt.replaceAll("<[^>]+>", " ").replaceAll("\\s+", " ").trim()
                : "";
        if (cleanExcerpt.length() > 180) {
            cleanExcerpt = cleanExcerpt.substring(0, 179).trim() + "…";
        }
        String shareText = cleanExcerpt.isEmpty() ? title : title + "\n\n" + cleanExcerpt;
        String copyShareText = shareText.isEmpty() ? canonicalUrl : shareText + "\n\n" + canonicalUrl;

        String encodedShareUrl = URLEncoder.encode(shareUrl, StandardCharsets.UTF_8);
        String encodedCanonicalUrl = URLEncoder.encode(canonicalUrl, StandardCharsets.UTF_8);
        String encodedTitle = URLEncoder.encode(title, StandardCharsets.UTF_8);
        String encodedExcerpt = URLEncoder.encode(cleanExcerpt, StandardCharsets.UTF_8);
        String encodedShareText = URLEncoder.encode(shareText, StandardCharsets.UTF_8);
        String encodedWhatsAppText = URLEncoder.encode(shareText + "\n\n" + shareUrl, StandardCharsets.UTF_8);

        // Facebook (quotes & crawler SSR url)
        links.put("facebook", "https://www.facebook.com/sharer/sharer.php?u=" + encodedShareUrl + "&quote=" + encodedShareText);

        // Twitter/X
        links.put("twitter", "https://twitter.com/intent/tweet?url=" + encodedShareUrl + "&text=" + encodedShareText);

        // LinkedIn
        links.put("linkedin", "https://www.linkedin.com/sharing/share-offsite/?url=" + encodedShareUrl);

        // WhatsApp
        links.put("whatsapp", "https://api.whatsapp.com/send?text=" + encodedWhatsAppText);

        // Telegram
        links.put("telegram", "https://t.me/share/url?url=" + encodedShareUrl + "&text=" + encodedShareText);

        // Email
        links.put("email", "mailto:?subject=" + encodedTitle + "&body=" + encodedExcerpt + "%0A%0A" + encodedCanonicalUrl);

        // Direct canonical link and formatted copy text
        links.put("copyLink", canonicalUrl);
        links.put("shareUrl", shareUrl);
        links.put("shareText", shareText);
        links.put("copyShareText", copyShareText);

        return links;
    }
}
