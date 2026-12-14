# WCMHCO overhaul roadmap

## Current Project monitoring fixes
- [x] Restore home reviews after donations, leaving Mental Health reviews under Free Resources.
- [x] Save unscheduled requests without a date; retain them in accounts and prevent premature rescheduling.
- [x] Run booking regression tests and verify both pages and the signed-in booking flow.

- [x] Add uploaded previous-donor logos in an animated “Trusted by” strip above the homepage closing invitation.
- [x] Add the three supplied YouTube Shorts to Portfolio and Programmes & Impact.
- [x] Blue-and-white palette, two new videos, phone layout fixes, hero/footer globe
- [x] Complete missing translations across pages, forms, donation controls, professional biographies and shared navigation.
- [x] Verify language switching across the site without changing form values or payment behavior.

- [ ] Phase 1: Donation navigation and same-page checkout foundation
- [x] Phase 1: Remove unsupported public impact figures and false document listings (figures dated as cumulative, South Africa, 2017–2026 — confirmed by owner 2026-09-28)
- [ ] Phase 1: Publish substantial Privacy Policy and Terms & Conditions
- [ ] Phase 1: Verify desktop/mobile donation and key journeys
- [ ] Phase 2: Mission-first homepage, Get Help, services, impact, and governance content
- [ ] Phase 3: Whole-site forms, SEO, accessibility, performance, and final readiness report

Blocked inputs:
- Official WCMHCO PayFast payment link
- Official Donorbox campaign embed code/slug if the current URL is not embeddable
- Verified reports or dated impact records for any future public statistics

## Next build (queued 2026-10-16, start 2026-10-17)
- [x] 24/7 crisis helpline bar (SADAG, Lifeline, GBV, Childline, 112) on Get Help + Contact, plus Quick Exit button
- [x] Booking form: non-emergency / consent checkbox before submitting
- [ ] Professional cards: council registration badges (only where owner confirms numbers)
- [x] Section 18A tax-deductible notice + certificate request on Donation and Partnerships
- [ ] B-BBEE SED note for companies on Partnerships
- [ ] Governance & transparency section (annual reports when supplied)
- [x] Corporate wellness packages on Partnerships
- [ ] Beneficiary stories section (needs real, consented stories from owner)
- [x] Free self-help guides section (anxiety, burnout, grief)
- [x] Translate all new text into all site languages; check phone/tablet/desktop

Inputs needed from owner:
- Confirm Section 18A certificates are issued and who handles requests
- B-BBEE / SED letter if available
- Practitioner registration numbers
- Annual report / financial summary files
- 2–4 real beneficiary stories with consent

## Current request: event refresh and back-to-top
- [x] Replace outdated events with 2027 editions and dates to be confirmed; remove old registration details.
- [x] Add a localized site-wide back-to-top arrow.
- [x] Verify events and arrow on desktop and mobile.

## Donation tracking setup
- [x] Create observation-only Google Ads donation action, leaving campaigns unchanged and paused donation campaign paused.
- [x] Add private payment records, authenticated payment notifications and consent-gated receipt tracking.
- [x] Verify receipt handling, consent gates, duplicates and build (16 tests, browser simulations and deployed receipt checks).
- [ ] Connect Yoco payment notifications (provider-issued signing secret entry was skipped).
- [ ] Confirm Donorbox completed-gift measurement (requires Donorbox account setup).

- [ ] Verify a real provider-confirmed donation and Google Ads receipt after publication; no real payments were made in tests.
