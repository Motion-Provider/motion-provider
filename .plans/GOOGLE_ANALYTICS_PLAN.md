# Google Analytics rollout

## Production configuration

Each Netlify project supplies its own public ID at build time. The shared loader queues denied analytics and advertising consent before requesting Google's script. Next.js uses afterInteractive. Astro uses Partytown with dataLayer.push forwarding. Each page loads one analytics integration.

| Site | Production variable | Google loader ID | Expected GA4 destination |
| --- | --- | --- | --- |
| Docs | `PUBLIC_GTM_ID` | `GTM-NMZRK8MC` | `G-049LH8SG6E` |
| Playground | `NEXT_PUBLIC_GTM_ID` | `GTM-MLV3S4LP` | `G-YTRSNW6TT7` |
| Landing | `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `G-HVJ8DE1PKN` | `G-HVJ8DE1PKN` |

Docs and Playground get their destinations and triggers from their published GTM web containers. Landing uses the supplied Google snippet with its measurement ID, the gtm.js endpoint, and the gtag initialization command. Keep each site's production ID in its netlify.toml. For local testing, use the matching variable in the app's .env.local with a test ID. Removing the ID and rebuilding disables the integration on that site.

## Milestones

1. **Production baseline verified on 9 December 2026.** A fresh Chromium visit to each live site observed a page view request for its intended stream with denied storage and zero cookies.
2. **Migration verified on local production exports.** Chromium loaded the real Google scripts. On each initial visit exactly one page view received HTTP 204 for the intended destination with denied analytics and ad storage. Each browser context had zero cookies after collection.
3. **Hosted migration pending.** After deployment, run the following from the repository root with Playwright Chromium installed. Each command sends a real test visit. Repeat after changing published tags or triggers, which can change collection independently of application code.

```sh
node tests/analytics/check-site.mjs https://docs.motionprovider.dev GTM-NMZRK8MC G-049LH8SG6E
node tests/analytics/check-site.mjs https://playground.motionprovider.dev GTM-MLV3S4LP G-YTRSNW6TT7
node tests/analytics/check-site.mjs https://motionprovider.dev G-HVJ8DE1PKN G-HVJ8DE1PKN
```

4. **Account-side reporting pending.** Check the web stream ID in the selected GA4 property and review active data filters. Collection responses verify browser delivery. GA4 reporting also depends on consent and reporting eligibility. Always-denied traffic from these sites alone cannot satisfy Google's granted-user threshold for behavioral modeling. [Google consent modeling](https://support.google.com/analytics/answer/11161109)

[Next.js GTM integration](https://nextjs.org/docs/app/guides/third-party-libraries#google-tag-manager) · [Astro Partytown forwarding](https://docs.astro.build/en/guides/integrations-guide/partytown/#forwarding-variables) · [Google consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode)
