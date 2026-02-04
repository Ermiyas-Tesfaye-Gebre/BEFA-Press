import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { analyticsApi } from "../../api/analyticsApi";

const GlobalTracker = () => {
  const location = useLocation();

  const getSessionId = () => {
    let sessionId = localStorage.getItem("analytics_session_id");
    if (!sessionId) {
      if (typeof crypto !== "undefined" && crypto.randomUUID) {
        try {
          sessionId = crypto.randomUUID();
        } catch (e) {
          // Fallback if crypto.randomUUID fails
          sessionId =
            "sess-" +
            Date.now() +
            "-" +
            Math.random().toString(36).substr(2, 9);
        }
      } else {
        // Fallback for older browsers / insecure context
        sessionId =
          "sess-" + Date.now() + "-" + Math.random().toString(36).substr(2, 9);
      }
      localStorage.setItem("analytics_session_id", sessionId);
    }
    return sessionId;
  };

  useEffect(() => {
    const trackPage = async () => {
      try {
        await analyticsApi.trackPageHit({
          entityType: "HOME", // Generic type for site-wide tracking
          entityId: null,
          sessionId: getSessionId(),
          referrer: document.referrer,
          language: "en",
        });
      } catch (err) {
        // Silent fail for analytics
        console.error("Analytics tracking failed", err);
      }
    };

    trackPage();
  }, [location.pathname]); // Track on path change

  return null;
};

export default GlobalTracker;
