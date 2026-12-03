# Free platform access — December 2026

All verified customers have complimentary access to every currently available public platform feature. No paid membership is required. The owner-only purchasing pilot and all other checkout, fulfilment, finance, and admin safeguards remain unchanged.

The switch is `FREE_PLATFORM_ACCESS` in `lib/membership-policy.ts`. It disables new subscription checkout at the billing layer and route, hides paid membership advertising, makes the membership entitlement free for verified customers, and preserves historical subscription management, webhook audit and Stripe configuration. Changing the switch back requires reviewing UI, Stripe setup, legal disclosures and notice/consent before enabling paid subscriptions. This does not create Stripe subscriptions or modify existing Stripe records. Review previously created live subscriptions and outstanding Stripe checkout sessions separately to prevent unintended charges.

Previous source remains in Git history. No database migration is required.
