# Architecture rules

- Represent professional-arranged bookings with a null session date; account queries must retain legacy pending markers and suppress date formatting/rescheduling until scheduled, so requests never expire on their submission date.

- Use react-i18next resources for all static presentation text; useSiteCopy maps legacy English copy to stable locale keys without translating submitted values, identities, prices or payment payloads.
- Keep translation resources bundled locally; visitors must not depend on an external translation service to read the site.
- Reuse OutreachVideos for owner-supplied outreach clips on Portfolio and Programmes & Impact so the video IDs stay synchronized.- The MCP server requires OAuth sign-in (managed Cloud Auth issuer); /login must honour a validated `next` path so the consent page at /.lovable/oauth/consent can complete.
- Keep TV shows and episodes in src/data/tvShows.ts; the TV Shows page renders every show from it, so new published episodes need only a data entry.

- Keep the site-wide back-to-top control in ScrollToTop alongside route scrolling, with localized labels and reduced-motion support.

- Donation conversions must use private provider-confirmed payment records and real amount/currency/transaction ID; never trust return URL status. Receipt capabilities are stripped before tracking loads, and an atomic measurement claim prevents duplicate reporting.
- Donation measurement requires both checkout-time and current category consent; blocked outcomes are not replayed after later acceptance. Keep enhanced conversions and health-based remarketing disabled.
