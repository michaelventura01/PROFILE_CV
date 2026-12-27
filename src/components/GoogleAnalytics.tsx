import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();

export function GoogleAnalytics() {
  const location = useLocation();
  const lastPagePath = useRef('');

  useEffect(() => {
    if (!measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) return;

    const analyticsWindow = window as AnalyticsWindow;
    if (!analyticsWindow.gtag) {
      analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
      const gtag: (...args: unknown[]) => void = function gtag() {
        analyticsWindow.dataLayer?.push(arguments);
      };
      analyticsWindow.gtag = gtag;

      gtag('js', new Date());
      gtag('config', measurementId, { send_page_view: false });

      if (!document.getElementById('google-analytics-tag')) {
        const script = document.createElement('script');
        script.id = 'google-analytics-tag';
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
        document.head.appendChild(script);
      }
    }

    const pagePath = `${location.pathname}${location.search}`;
    if (lastPagePath.current === pagePath) return;
    lastPagePath.current = pagePath;

    analyticsWindow.gtag?.('event', 'page_view', {
      page_title: document.title,
      page_location: window.location.href,
      page_path: pagePath,
    });
  }, [location.pathname, location.search]);

  return null;
}
