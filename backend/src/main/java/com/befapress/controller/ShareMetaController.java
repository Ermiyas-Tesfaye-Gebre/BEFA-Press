package com.befapress.controller;

import com.befapress.entity.News;
import com.befapress.entity.Opinion;
import com.befapress.exception.ResourceNotFoundException;
import com.befapress.repository.NewsRepository;
import com.befapress.repository.OpinionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.HtmlUtils;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Serves server-side rendered Open Graph and Twitter Card HTML metadata
 * for social media crawlers (Facebook, X/Twitter, Telegram, WhatsApp, LinkedIn)
 * and redirects human visitors seamlessly to the canonical SPA article route.
 */
@RestController
@RequestMapping("/share")
@RequiredArgsConstructor
public class ShareMetaController {

    private static final int MAX_DESCRIPTION_LENGTH = 200;
    private static final Pattern IMG_SRC_PATTERN = Pattern.compile("<img[^>]+src=[\"']([^\"']+)[\"']", Pattern.CASE_INSENSITIVE);
    private static final List<String> CRAWLER_USER_AGENTS = List.of(
            "facebookexternalhit",
            "facebot",
            "twitterbot",
            "telegrambot",
            "whatsapp",
            "linkedinbot",
            "slackbot",
            "discordbot",
            "applebot",
            "googlebot",
            "bingbot",
            "pinterest",
            "vkshare",
            "skypeuripreview",
            "embedly",
            "quora link preview",
            "outbrain",
            "curl",
            "wget",
            "python-requests",
            "httpclient",
            "okhttp"
    );

    private final NewsRepository newsRepository;
    private final OpinionRepository opinionRepository;

    @Value("${app.base-url:https://befapress-api.onrender.com}")
    private String baseUrl;

    @Value("${app.frontend-url:https://befapress.onrender.com}")
    private String frontendUrl;

    @GetMapping("/news/{idOrSlug}")
    public ResponseEntity<String> shareNewsMeta(
            @PathVariable String idOrSlug,
            @RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent,
            @RequestParam(value = "preview", required = false, defaultValue = "false") boolean preview) {
        News news = resolvePublishedNews(idOrSlug);
        String slug = StringUtils.hasText(news.getSlug()) ? news.getSlug() : String.valueOf(news.getId());
        String authorName = news.getAuthor() != null ? news.getAuthor().getFullName() : "BEFA Press";

        return renderShareResponse(
                "news",
                slug,
                news.getTitle(),
                news.getExcerpt(),
                news.getContent(),
                news.getCoverImage(),
                authorName,
                news.getPublishedAt(),
                userAgent,
                preview);
    }

    @GetMapping({ "/opinions/{idOrSlug}", "/opinion/{idOrSlug}" })
    public ResponseEntity<String> shareOpinionMeta(
            @PathVariable String idOrSlug,
            @RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent,
            @RequestParam(value = "preview", required = false, defaultValue = "false") boolean preview) {
        Opinion opinion = resolvePublishedOpinion(idOrSlug);
        String slug = StringUtils.hasText(opinion.getSlug()) ? opinion.getSlug() : String.valueOf(opinion.getId());
        String authorName = opinion.getAuthor() != null ? opinion.getAuthor().getFullName() : "BEFA Press";

        return renderShareResponse(
                "opinions",
                slug,
                opinion.getTitle(),
                opinion.getExcerpt(),
                opinion.getContent(),
                opinion.getCoverImage(),
                authorName,
                opinion.getPublishedAt(),
                userAgent,
                preview);
    }

    private News resolvePublishedNews(String idOrSlug) {
        News news = newsRepository.findBySlug(idOrSlug).orElse(null);
        if (news == null && idOrSlug.matches("\\d+")) {
            news = newsRepository.findById(Long.parseLong(idOrSlug)).orElse(null);
        }
        if (news == null || !"PUBLISHED".equalsIgnoreCase(news.getStatus())) {
            throw new ResourceNotFoundException("News", "slug", idOrSlug);
        }
        return news;
    }

    private Opinion resolvePublishedOpinion(String idOrSlug) {
        Opinion opinion = opinionRepository.findBySlug(idOrSlug).orElse(null);
        if (opinion == null && idOrSlug.matches("\\d+")) {
            opinion = opinionRepository.findById(Long.parseLong(idOrSlug)).orElse(null);
        }
        if (opinion == null || opinion.isDeleted() || !"PUBLISHED".equalsIgnoreCase(opinion.getStatus())) {
            throw new ResourceNotFoundException("Opinion", "slug", idOrSlug);
        }
        return opinion;
    }

    private ResponseEntity<String> renderShareResponse(
            String section,
            String slug,
            String rawTitle,
            String rawExcerpt,
            String rawContent,
            String rawCoverImage,
            String rawAuthorName,
            LocalDateTime publishedAt,
            String userAgent,
            boolean preview) {
        String cleanFrontend = stripTrailingSlashes(frontendUrl);
        String cleanBase = stripTrailingSlashes(baseUrl);
        String canonicalUrl = cleanFrontend + "/" + section + "/" + slug;
        String shareUrl = cleanBase + "/share/" + section + "/" + slug;

        if (!preview && !isCrawler(userAgent)) {
            return ResponseEntity.status(302)
                    .header(HttpHeaders.LOCATION, canonicalUrl)
                    .cacheControl(CacheControl.noStore())
                    .build();
        }

        String title = StringUtils.hasText(rawTitle) ? rawTitle.trim() : "BEFA Press";
        String description = resolveDescription(rawExcerpt, rawContent);
        String imageUrl = resolvePublicImageUrl(rawCoverImage, rawContent, cleanBase);
        String authorName = StringUtils.hasText(rawAuthorName) ? rawAuthorName.trim() : "BEFA Press";

        String escTitle = escapeHtml(title);
        String escFullTitle = escapeHtml(title + " | BEFA Press");
        String escDesc = escapeHtml(description);
        String escImage = StringUtils.hasText(imageUrl) ? escapeHtml(imageUrl) : "";
        String escShareUrl = escapeHtml(shareUrl);
        String escCanonicalUrl = escapeHtml(canonicalUrl);
        String escAuthor = escapeHtml(authorName);
        String publishedIso = publishedAt != null ? publishedAt.atOffset(ZoneOffset.UTC).toString() : "";

        StringBuilder html = new StringBuilder();
        html.append("<!doctype html>\n")
                .append("<html lang=\"en\">\n<head>\n")
                .append("  <meta charset=\"UTF-8\" />\n")
                .append("  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n")
                .append("  <title>").append(escFullTitle).append("</title>\n")
                .append("  <meta name=\"description\" content=\"").append(escDesc).append("\" />\n")
                .append("  <meta name=\"author\" content=\"").append(escAuthor).append("\" />\n")
                .append("  <link rel=\"canonical\" href=\"").append(escCanonicalUrl).append("\" />\n")
                .append("  <meta property=\"og:type\" content=\"article\" />\n")
                .append("  <meta property=\"og:site_name\" content=\"BEFA Press\" />\n")
                .append("  <meta property=\"og:url\" content=\"").append(escShareUrl).append("\" />\n")
                .append("  <meta property=\"og:title\" content=\"").append(escTitle).append("\" />\n")
                .append("  <meta property=\"og:description\" content=\"").append(escDesc).append("\" />\n");

        if (StringUtils.hasText(escImage)) {
            html.append("  <meta property=\"og:image\" content=\"").append(escImage).append("\" />\n")
                    .append("  <meta property=\"og:image:secure_url\" content=\"").append(escImage).append("\" />\n")
                    .append("  <meta property=\"og:image:alt\" content=\"").append(escTitle).append("\" />\n");
        }

        if (StringUtils.hasText(publishedIso)) {
            html.append("  <meta property=\"article:published_time\" content=\"")
                    .append(escapeHtml(publishedIso))
                    .append("\" />\n");
        }

        html.append("  <meta name=\"twitter:card\" content=\"")
                .append(StringUtils.hasText(escImage) ? "summary_large_image" : "summary")
                .append("\" />\n")
                .append("  <meta name=\"twitter:url\" content=\"").append(escShareUrl).append("\" />\n")
                .append("  <meta name=\"twitter:title\" content=\"").append(escTitle).append("\" />\n")
                .append("  <meta name=\"twitter:description\" content=\"").append(escDesc).append("\" />\n");

        if (StringUtils.hasText(escImage)) {
            html.append("  <meta name=\"twitter:image\" content=\"").append(escImage).append("\" />\n");
        }

        html.append("</head>\n")
                .append("<body>\n")
                .append("  <main style=\"font-family:system-ui,sans-serif;max-width:720px;margin:2rem auto;padding:0 1rem\">\n")
                .append("    <h1>").append(escTitle).append("</h1>\n")
                .append("    <p>").append(escDesc).append("</p>\n")
                .append("    <p><a href=\"").append(escCanonicalUrl).append("\">Read full article on BEFA Press</a></p>\n")
                .append("  </main>\n")
                .append("</body>\n</html>\n");

        return ResponseEntity.ok()
                .contentType(new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8))
                .cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES).cachePublic())
                .body(html.toString());
    }

    private boolean isCrawler(String userAgent) {
        if (!StringUtils.hasText(userAgent)) {
            return true;
        }
        String ua = userAgent.toLowerCase(Locale.ROOT);
        for (String crawler : CRAWLER_USER_AGENTS) {
            if (ua.contains(crawler)) {
                return true;
            }
        }
        return false;
    }

    private String resolveDescription(String excerpt, String content) {
        String source = StringUtils.hasText(excerpt) ? excerpt : content;
        if (!StringUtils.hasText(source)) {
            return "Read full coverage and analysis on BEFA Press.";
        }
        String plain = HtmlUtils.htmlUnescape(source.replaceAll("<[^>]+>", " "))
                .replaceAll("\\s+", " ")
                .trim();
        if (plain.isEmpty()) {
            return "Read full coverage and analysis on BEFA Press.";
        }
        if (plain.length() <= MAX_DESCRIPTION_LENGTH) {
            return plain;
        }
        return plain.substring(0, MAX_DESCRIPTION_LENGTH - 1).trim() + "…";
    }

    private String resolvePublicImageUrl(String coverImage, String rawContent, String cleanBase) {
        String normalized = normalizeImageUrl(coverImage, cleanBase);
        if (StringUtils.hasText(normalized)) {
            return normalized;
        }
        if (StringUtils.hasText(rawContent)) {
            Matcher matcher = IMG_SRC_PATTERN.matcher(rawContent);
            while (matcher.find()) {
                String candidate = normalizeImageUrl(matcher.group(1), cleanBase);
                if (StringUtils.hasText(candidate)) {
                    return candidate;
                }
            }
        }
        return null;
    }

    private String normalizeImageUrl(String rawUrl, String cleanBase) {
        if (!StringUtils.hasText(rawUrl)) {
            return null;
        }
        String trimmed = rawUrl.trim();
        if (trimmed.startsWith("data:") || trimmed.contains("og-brand-card.png")) {
            return null;
        }
        if (trimmed.startsWith("https://")) {
            return trimmed;
        }
        if (trimmed.startsWith("http://") && !trimmed.contains("localhost") && !trimmed.contains("127.0.0.1")) {
            return "https://" + trimmed.substring("http://".length());
        }
        if (trimmed.startsWith("/")) {
            return cleanBase + trimmed;
        }
        return null;
    }

    private String stripTrailingSlashes(String value) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        return value.replaceAll("/+$", "");
    }

    private String escapeHtml(String text) {
        return HtmlUtils.htmlEscape(text == null ? "" : text, "UTF-8");
    }
}
