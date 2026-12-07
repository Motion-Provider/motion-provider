# Google Analytics rollout

## Decision

Use one direct GA4 Google tag per app. Each site already has a web stream, and the requirement is general page measurement. GTM would add a separately published container whose tags and consent settings would also need review. The Docs and Playground container IDs stay unused. Landing's supplied `G-HVJ8DE1PKN` is a measurement ID. The trailing 7 outside the backticks was interpreted as a typo.

| Netlify site | Framework | Production build variable | Measurement ID |
| --- | --- | --- | --- |
| Docs | Astro | `PUBLIC_GA_MEASUREMENT_ID` | `G-049LH8SG6E` |
| Playground | Next.js App Router | `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `G-YTRSNW6TT7` |
| Landing | Next.js Pages Router | `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `G-HVJ8DE1PKN` |

## Configuration ownership

Use each site's `netlify.toml` production context as the source of truth. These IDs are visible in the static site and identify a collection destination. Keeping the mapping in version control makes a change reviewable. Netlify builds the exports, so GitHub Actions needs no secret or forwarding step. A root environment file would make the two Next apps compete for the same variable. Netlify dashboard variables would work, but would place this public mapping outside the repository. [Netlify deploy contexts](https://docs.netlify.com/build/configure-builds/file-based-configuration/#deploy-contexts)

For local testing, put the site's variable in `apps/<app>/.env.local` with a test stream ID and restart the app. Preview and branch builds omit the ID by default. An absent or invalid value disables the tag. Turbo includes the variable and local environment files in each app's build cache key. Rebuild and redeploy after changing an ID.

## Milestones

1. **Property isolation implemented.** Each production build receives only its site's configured measurement ID. The shared analytics package contains the consent policy and loader logic.
2. **Cookieless initialization implemented.** Both Next roots load the Google tag with `next/script` and `afterInteractive`. A single bootstrap orders consent, initialization, and configuration before requesting the external script. The standard Next GA helper supplies its own initialization, so the explicit loader gives this application control of command order. Docs runs the setup and tag in order through Partytown after DOM readiness and forwards `dataLayer.push`. [Next GA guide](https://nextjs.org/docs/app/guides/third-party-libraries#google-analytics) · [Next GTM guide](https://nextjs.org/docs/app/guides/third-party-libraries#google-tag-manager) · [Astro Partytown forwarding](https://docs.astro.build/en/guides/integrations-guide/partytown/#forwarding-variables)
3. **Local verification complete.** All three static exports built with test IDs. Node and Chromium smoke checks intercepted the external tag, observed one load per initial visit, confirmed all four consent defaults preceded configuration, and found an empty cookie jar. A separate Node check covered missing and invalid IDs. These checks exercise app initialization. Live Google collection is a separate acceptance step.
4. **Production acceptance pending.** After deployment, open each published site in a fresh browser profile. Check the first GA collection request for the matching destination and denied storage consent. Follow an internal link and use Back. Check for one page view per actual page change. For client-side routes, enable history-based page views in the stream's Enhanced Measurement settings. Inspect browser storage again after navigation for GA or advertising cookies. Verify previews omit the Google tag. Use network requests as the primary receipt check because denied consent limits user-level reporting. [Next page-view guidance](https://nextjs.org/docs/app/guides/third-party-libraries#tracking-pageviews)

## Measurement limits and rollback

Analytics storage, ad storage, ad user data, and ad personalization default to denied for every visit. Google signals and ad personalization signals are disabled. GA can send cookieless pings, including page information, but returning-user and cross-session metrics are limited. Keep any future GTM, advertising, or cookie-based integration subject to a separate decision. [Google consent mode behavior](https://developers.google.com/tag-platform/security/concepts/consent-mode)

To disable collection on one app, remove its production measurement ID and rebuild that site. Verify the fresh export makes no Google tag request.
