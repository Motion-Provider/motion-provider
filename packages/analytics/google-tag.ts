/** Both script bodies are embedded in static HTML. Only interpolate a validated ID. */
export function googleTag(measurementId: string | undefined) {
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return null;

  return {
    src: `https://www.googletagmanager.com/gtag/js?id=${measurementId}`,
    setup: `
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      window.gtag('js', new Date());
      window.gtag('config', '${measurementId}', {
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
    `,
  };
}
