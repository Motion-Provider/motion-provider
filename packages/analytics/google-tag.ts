export interface GoogleTagOptions {
  containerId?: string;
  measurementId?: string;
}

// Queue consent before either Google script can process its first event.
const consent = `
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  window.gtag('set', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
`;

export function googleTag({ containerId, measurementId }: GoogleTagOptions) {
  if (containerId) {
    if (!/^GTM-[A-Z0-9]+$/.test(containerId)) return null;
    return {
      src: `https://www.googletagmanager.com/gtm.js?id=${containerId}`,
      setup: `${consent}
        window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
      `,
    };
  }
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return null;
  return {
    src: `https://www.googletagmanager.com/gtm.js?id=${measurementId}`,
    setup: `${consent}
      window.gtag('js', new Date());
    `,
  };
}
