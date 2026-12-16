package com.befapress.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.util.concurrent.atomic.AtomicLong;

/**
 * Optionally triggers a Render Static Site rebuild via Deploy Hook whenever
 * new articles or opinions are published or edited, refreshing pre-rendered
 * Open Graph meta pages and sitemap.xml automatically.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class RenderDeployHookService {

    private static final long MIN_INTERVAL_MS = 30_000L;

    private final RestTemplate restTemplate;
    private final AtomicLong lastTriggeredAt = new AtomicLong(0L);

    @Value("${app.render-frontend-deploy-hook-url:}")
    private String frontendDeployHookUrl;

    @Async
    public void triggerFrontendRebuild() {
        if (!StringUtils.hasText(frontendDeployHookUrl)) {
            return;
        }

        long now = System.currentTimeMillis();
        long previous = lastTriggeredAt.get();
        if (now - previous < MIN_INTERVAL_MS || !lastTriggeredAt.compareAndSet(previous, now)) {
            return;
        }

        try {
            restTemplate.postForEntity(frontendDeployHookUrl.trim(), null, String.class);
            log.info("Triggered Render frontend rebuild deploy hook for updated article metadata.");
        } catch (Exception ex) {
            log.warn("Failed to invoke Render frontend deploy hook: {}", ex.getMessage());
        }
    }
}
