# Herocon Lab: design and release workflow

Lab is the design/staging branch, not a replacement application.

- Repository: `aminabdul339-byte/herocon`.
- Design branch: `herocon-lab`.
- Lab Vercel project: `herocon-lab` (protected staging preview).
- Live Vercel project: `herocon-app`; customer domain: `herocon.store`.

## Design rules
Keep Noir Rose presentation changes in small, reviewable commits. Reuse the existing product data, links, components and navigation; preserve cart, checkout, account, membership and fulfilment behavior. Prefer semantic color/type tokens and scoped CSS over duplicating application logic. Check desktop, mobile, keyboard focus, contrast and reduced motion. Never enable real orders, payments or fulfillment for design testing; verify that Lab has isolated non-production credentials and data before interacting with these services.

## Publishing an approved design
Only on explicit owner approval to publish to the main website:

1. Identify the exact currently deployed production commit and the exact approved Lab commit. Do not assume the default branch is the deployed source. On 2026-12-02 production was `bd47bd2d94d32b17220e5c6b8afb76897b5a1708` and the inspected Lab base was `5d590be82d40338e9208f7da803fc7e1d9de42b6`; Lab was 26 commits ahead of production, while GitHub main had diverged. Recheck rather than relying on these historical SHAs.
2. Branch from current deployed production source and selectively integrate the approved visual commits/diffs. Review the full diff against current production, including shared styles, dependencies and any conflicts. Do not merge Lab wholesale, transfer Lab deployment settings, or copy secrets. In particular preserve production `vercel.json`, server integrations, data, migrations, and payment/account behavior unless a separate reviewed release explicitly calls for changes.
3. Run typecheck, production build and relevant tests; review a protected preview in both viewport sizes. Smoke-test search, product detail, cart, account, membership and checkout using non-live transactions. Confirm no Lab-only artifacts or test settings are in the release.
4. Stage and verify the candidate using the live project's production configuration without assigning customer domains, where supported. Publish the reviewed candidate only when checks pass and approval covers the release. Verify the live domain, record the previous and released deployment IDs and keep the prior deployment available for rollback.
5. Reconcile subsequent Lab work with the new production baseline without losing approved designs or production fixes.

Lab previews do not constitute publication approval. Do not change live domains or production configuration during a design iteration.
