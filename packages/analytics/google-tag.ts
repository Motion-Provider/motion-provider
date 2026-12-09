export interface GoogleTagOptions {
  containerId?: string;
  measurementId?: string;
}

export function googleTag({ containerId, measurementId }: GoogleTagOptions) {
  const dataLayer = "window.dataLayer = window.dataLayer || [];";
  if (containerId) {
    if (!/^GTM-[A-Z0-9]+$/.test(containerId)) return null;
    return {
      src: `https://www.googletagmanager.com/gtm.js?id=${containerId}`,
      setup: `${dataLayer}
        window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
      `,
    };
  }
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return null;
  return {
    src: `https://www.googletagmanager.com/gtag/js?id=${measurementId}`,
    setup: `${dataLayer}
      function gtag(){ dataLayer.push(arguments); }
      gtag('js', new Date());
      gtag('config', '${measurementId}');
    `,
  };
}
