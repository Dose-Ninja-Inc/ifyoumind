# Account data: export, account deletion and dataset deletion

**Status:** proposal for founder review. Nothing is implemented.

Implementing it needs:
- separate authorization;
- a Functions deployment;
- a Privacy Policy update.

No destructive operation has been run anywhere, including production.

Prepared 2026-11-28 by Anthropic / Claude Code (local session), from source at `c9f34528`.

## 1. Current state (verified in code)

There is **no export, no account deletion and no dataset deletion** anywhere: not in the app, not in Functions, not in the rules.

The only self-serve delete is `deleteSavedIntelligenceQuestion`.

### Visible gaps
- **Dataset limit message:** `universal-data.ts:48` tells users "Delete one to add another" when they reach the dataset limit, but there's no way to do it.
- **Privacy Policy, "Your choices":** says people "can contact us to request assistance" with access, deletion and portability. No internal process for that is documented.
- **Account page:** PR #137 renames "Manage my data" to "Your saved datasets". Per founder decision, it makes no export or deletion promise.

### Security baseline to keep
- Firestore rules deny every client write to workspace data (`allow write: if false`). All changes go through Functions, which check membership (`owner`, `admin`, `viewer`, `status: active`).
- Workspaces are single-owner today. `createIntelligenceOrganization` makes the caller `owner`, and there is no invite path.
- App Check is not enforced on callables (`app: MISSING` in emulator logs). This proposal doesn't depend on it, but recommends it.

## 2. What we hold about a user

| Data | Location | Export | On account deletion |
|---|---|---|---|
| Sign-in identity (email, display name, provider) | Firebase Auth | Yes | Delete last |
| Workspace and membership | `intelligenceOrganizations/{org}`, `members/{uid}`, `intelligenceWorkspaceOwners/{uid}` | Yes (name, role, dates) | Delete |
| Decisions: question, cities, concept, generated brief and report | `…/marketProjects` | Yes | Delete |
| Saved data | `…/datasets`, `observations`, `periods`, `metricFacts` | Yes (CSV per dataset) | Delete |
| Questions, saved questions, analysis runs | `…/questions`, `savedQuestions`, `analysisRuns` | Yes | Delete |
| Commercial interest requests (email, offer) | `…/commercialLeads` | Yes | Delete |
| Google Analytics connection (encrypted OAuth token) | `…/connections` | Metadata only, never tokens | **Revoke at Google**, then delete |
| Subscription state | `…/subscriptionBilling/current` | Yes (plan, status, dates) | Keep a minimal record if retention requires it (see §4); otherwise delete |
| Product events (workspace ID, uid, event name) | `productEvents` | Yes | Delete by workspace ID |
| Payment receipts (offer, amount, currency, date, Checkout session ID) | `stripePayments`, `subscriptionCustomerLinks`, `subscriptionChargeLinks`, `billingReviews`, `stripeEvents` | Yes (offer, amount, date) | **Retain** (financial records); unlink from identity |
| GA4 purchase deduplication (opaque receipt hash) | `analyticsPurchaseClaims` | No (not personal by itself) | Retain until it expires |
| Usage counters and quotas | `universalUsage`, `internalUsage`, explanation quotas | No | Delete per-user counters; keep global aggregates |
| Legacy Ideas app profile and bookmarks | `users/{uid}`, `users/{uid}/bookmarks` | Yes | Delete. Ideas and comments the user authored need a decision (§6). |
| Stripe customer and payments | Stripe | Summary only | Kept by Stripe under its own obligations. Optionally delete the Stripe customer after retention. |
| Google Analytics | Google | No | Not linked to the account. The policy already says withdrawal doesn't erase data collected. |
| Bill figures | Browser memory only | Nothing to export | Nothing stored |

## 3. Smallest secure solution: three callables, shipped in order

### A. Delete a saved dataset (smallest; fixes the existing broken promise)

- **Callable:** `deleteUniversalDataset({ organizationId, datasetId })`.
- **Who can call it:** a verified-email caller who is an `active` member with role `owner` or `admin`. `datasetId` must match `DATASET_ID` and belong to that workspace.
- **What it does:**
  - `recursiveDelete` on the dataset document and its subcollections;
  - removes the dataset from any saved question or analysis-run references, or marks those runs "source deleted";
  - leaves quota counters unchanged, so deletion can't be used to bypass daily limits;
  - writes an audit entry (actor uid, dataset ID, time; no content).
- **Interface:** a "Delete dataset" action on `/data`, with an in-page confirmation that names the dataset.
- **Effort:** about 1 day, including tests.

### B. Export my data

- **Callable:** `exportMyAccountData()`.
- **Who can call it:** verified email only.
- **Rate limit:** 1 per hour per uid, using the existing `universal-limits` pattern.
- **What it returns:** one JSON document built server-side from the table above, covering only the caller's workspace and their own Auth record. Never included: other users' data, OAuth tokens, Stripe IDs beyond the receipt summary, internal counters, security state.
- **Size:** current limits are small (400 rows per dataset, a few datasets), so the JSON is returned directly. If it ever exceeds about 5 MB, switch to a short-lived signed Storage URL.
- **Download:** the browser saves it as `ifyoumind-export-YYYY-MM-DD.json`. The file is built from a Blob in the page and never stored in the browser.
- **Effort:** 1–2 days, including tests.

### C. Delete my account

- **Callable:** `deleteMyAccount({ confirm: 'DELETE MY ACCOUNT' })`.
- **Who can call it:** verified email, plus a **recent sign-in**. The ID token's `auth_time` must be within 5 minutes; the client reauthenticates with password or Google before calling.
- **Blocked unless:**
  - there is no active, past-due or pending subscription (otherwise: "Cancel your plan in Account first");
  - no Checkout is in progress;
  - the caller is the only active member of the workspace (true today).
- **Steps** (idempotent, server-side only):
  1. Create `accountDeletions/{uid}` with status `started`. It holds no content and makes the job safe to retry.
  2. Revoke refresh tokens, so other sessions sign out.
  3. Revoke the Google Analytics OAuth token at Google, then delete `connections`.
  4. Delete workspace data with `recursiveDelete` on the organization, then `intelligenceWorkspaceOwners/{uid}`, `productEvents` for the organization, per-user counters, and legacy `users/{uid}` and its bookmarks.
  5. Retained financial records (§4): unlink the account by replacing uid and email fields with the deletion record ID. Keep amount, date and offer.
  6. Delete the Firebase Auth user last.
  7. Mark the record `completed`, with a timestamp and no content.
- **Interface:** an Account "Delete account" section that explains what is deleted, what is kept and why, and that the deletion can't be undone. It has an in-page typed confirmation, then reauthentication.
- **Effort:** 3–4 days, including tests.

## 4. Retention obligations (founder or legal decision before C)

- **Payment records:** decide the retention period for tax, accounting and chargebacks. A common practice is several years; this proposal doesn't pick a number. Records are kept unlinked from the deleted identity.
- **Stripe:** Stripe keeps its own records under its obligations. Decide whether to delete the Stripe customer object after the retention period.
- **Backups:** if Firestore point-in-time recovery or exports are enabled, deleted data persists until those copies expire. The Privacy Policy should state that window.
- **Google Analytics:** not linked to the account. The policy already explains this.
- **Legacy public ideas and comments:** decide between deleting them and anonymizing them as "Former member".

## 5. Testing (all in the Firebase emulator, with synthetic `qa.ifyoumind.test` accounts)

- **Integration tests** (`test/account-data.integration.test.mjs`, same harness as `commerce.integration.test.mjs`):
  - **Authorization:** a non-member, a viewer, another tenant, an unverified user and a stale `auth_time` are all refused.
  - **Preconditions:** an active subscription or open Checkout refuses deletion.
  - **Idempotency:** a crash after any step resumes and completes.
  - **Completeness:** after deletion, a sweep for the uid and organization ID finds nothing outside the retained, unlinked financial records. Those records contain no uid or email.
  - **Export** contains every category in §2 and nothing from another tenant; tokens and secrets are absent.
  - **Dataset deletion** removes subcollections, keeps quotas, and is refused across tenants.
  - **Stripe and Google revocation** are intercepted, as the commerce tests already do.
- **Rules tests:** client writes are still denied, so the new collections can't be written from a browser.
- **Playwright (emulator):** the Account and `/data` interfaces with keyboard, screen-reader names, confirmation, reauthentication and axe.
- **Production verification** (after separate authorization): one fixture-domain account, run through create, export, delete and sweep. No real customer accounts.

## 6. Decisions needed

1. Approve shipping order A → B → C, and whether A can ship alone first.
2. Set the payment-record retention period and whether to delete the Stripe customer afterwards.
3. Choose deletion or anonymization for legacy ideas and comments.
4. Accept immediate deletion, or prefer a grace period (for example 7 days, cancellable). Immediate deletion is simpler; a grace period protects against mistakes but needs a scheduled job.
5. Approve the Privacy Policy wording for "Your choices", retention and backups when B and C ship.
6. Decide whether to enforce App Check on the three new callables.

## 7. Until then

- Account makes no export or deletion promise.
- If a request arrives, it can be handled manually from the Firebase console, following §3C's order on an emulator rehearsal first. That's an operational decision for the founder; no tooling for it has been built.
