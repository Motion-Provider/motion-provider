# Google Analytics rollout

## Production configuration

Each Netlify project supplies its own public ID at build time. The shared loader uses standard Google tag initialization so GA4 can store its first-party client ID in the browser. Next.js uses afterInteractive. Astro uses Partytown with dataLayer.push forwarding. Each page loads one analytics integration.

| Site | Production variable | Google loader ID | Expected GA4 destination |
| --- | --- | --- | --- |
| Docs | `PUBLIC_GTM_ID` | `GTM-NMZRK8MC` | `G-049LH8SG6E` |
| Playground | `NEXT_PUBLIC_GTM_ID` | `GTM-MLV3S4LP` | `G-YTRSNW6TT7` |
| Landing | `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `G-HVJ8DE1PKN` | `G-HVJ8DE1PKN` |

Docs and Playground get their destinations and triggers from their published GTM web containers. Landing loads gtag/js and calls gtag('config') with its measurement ID. Keep each site's production ID in its netlify.toml. For local testing, use the matching variable in the app's .env.local with a test ID. Removing the ID and rebuilding disables the integration on that site.

## Milestones

1. **Production exports verified.** Each app built with its production ID. Chromium loaded the published Google tag, received a successful page view response from the intended stream, and found a persistent first-party _ga cookie. A second browser context given only that cookie sent another page view with the same GA4 client ID.
2. **Hosted migration pending.** After deployment, run the following from the repository root with Playwright Chromium installed. Each command sends two real test visits. Repeat after changing published tags or triggers, which can change collection independently of application code.

```sh
node tests/analytics/check-site.mjs https://docs.motionprovider.dev GTM-NMZRK8MC G-049LH8SG6E
node tests/analytics/check-site.mjs https://playground.motionprovider.dev GTM-MLV3S4LP G-YTRSNW6TT7
node tests/analytics/check-site.mjs https://motionprovider.dev G-HVJ8DE1PKN G-HVJ8DE1PKN
```

3. **Account-side reporting pending.** Check the selected GA4 property's Realtime report after visiting the deployed app. Verify its stream ID and active data filters if events are missing.

[Next.js GTM integration](https://nextjs.org/docs/app/guides/third-party-libraries#google-tag-manager) · [Astro Partytown forwarding](https://docs.astro.build/en/guides/integrations-guide/partytown/#forwarding-variables) · [Google tag cookies](https://developers.google.com/tag-platform/security/concepts/cookies)
