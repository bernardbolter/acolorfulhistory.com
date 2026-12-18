# Addendum: Vendure audit — October 2026

Read-only audit of the Vendure project at `/Users/bescohome/Desktop/bolter/web/vendure` (local checkout). Cross-checked against ACH `docs/build-spec.md` §4.4a–§4.5b and §10b.

**Scope limits**

| Limit | Result |
|---|---|
| Production server filesystem / pm2 process list | Not visible from this machine |
| Local Postgres (`DB_HOST` resolves as local) | **Not reachable** (`ECONNREFUSED`) — no `SELECT`s run |
| Admin API / credentials | Not used |
| Shop-api mutations | Not used |
| Secret values | Names and set yes/no only |

**Live shop-api base:** `https://commerce.art-official.org/shop-api` (queried live).  
**ACH channel token header used:** channel code `a-colorful-history` (token value not printed; GraphQL returned a non-empty `token` field).  
**Default channel:** shop-api with **no** `vendure-token` header.

Where this audit and ACH `docs/build-spec.md` disagree, both are stated in §15 / notes below; no adjudication.

---

## 1. Version and git

| Item | Value | Evidence |
|---|---|---|
| `@vendure/core` | `3.7.1` | `package.json` dependencies |
| Other `@vendure/*` | asset-server, dashboard, email, graphiql, cli all `3.7.1` | `package.json` |
| Branch | `main` | `git branch` |
| Ahead of `origin/main` | 1 commit | `git status -sb` |
| Uncommitted / untracked | none | `git status --porcelain` empty |
| HEAD | `421cf4e` — *Add OrderLine selection fields, signed sale webhook, and verification tooling.* (2026-09-17) | `git log` |
| Prior commit | `2ab4c7b` — *Initial website commit* (2026-07-21) | `git log` |
| Last 10 commits | Only **2** commits on this repo history | `git log -10` |
| Deployed marker | `deploy/README.md` says production app path `~/apps/vendure` on Netcup; no git SHA / release tag recorded in repo | `deploy/README.md` |
| Production visibility | **Cannot see the production server** from this audit | — |

**Agreement with ACH §4.4a:** version **3.7.1** matches.

---

## 2. Channels

| Channel code | Token set | Default currency | Available currencies | pricesIncludeTax | Default shipping zone | Default tax zone | Evidence |
|---|---|---|---|---|---|---|---|
| `__default_channel__` | n/a (no header) | EUR | USD, EUR | `false` | Europe (`id` 1) | Europe (`id` 1) | queried live (no `vendure-token`) |
| `a-colorful-history` | yes | EUR | EUR only | `true` | Europe (`id` 1) | Europe (`id` 1) | queried live (`vendure-token`) |

**Agreement with ACH §4.4a:** ACH EUR-only, `pricesIncludeTax: true`, default EUR + USD / `pricesIncludeTax: false` — matches.

---

## 3. Tax

| Item | Finding | Evidence |
|---|---|---|
| Tax zone (shop-visible) | Zone name `Europe` on both channels | queried live `defaultTaxZone` |
| Tax category on default-channel variants | `Standard Tax` (`id` 1) on all three variants | queried live |
| Zero-rate tax category | **Not observed** on live catalogue variants | queried live |
| Tax rate entity table | Not readable (local DB down; admin not queried) | — |
| Seeded rate (historical) | Seed creates `Standard Tax Rate`, `enabled: true`, `value: 19`, Europe zone, default tax category | `scripts/seed-ach-channel.cjs:97–112` |
| Default-channel price math | `price` 1200000 → `priceWithTax` 1428000 (= ×1.19); 45000 → 53550; 18000 → 21420 | queried live |
| ACH-channel variants | Products listed; **`variants: []` for all three** — no live ACH variant tax category visible | queried live |
| How a €35 (3500 minor) ACH order would be taxed | **Cannot demonstrate on ACH** (no ACH-visible variants). On default channel, with `pricesIncludeTax: false` and observed 19% category, a net 3500 would show `priceWithTax` 4165 if the same rate applies. ACH channel is `pricesIncludeTax: true`; ACH §4.4a/§4.5a state that with live 19% the listed gross is split (example: input 100 → stored/read as 84 net). That demonstration was not re-run in this audit (no mutation; no ACH variant). | queried live + ACH docs |

---

## 4. Shipping

| Channel | Methods | Code | Checker / calculator / price | Evidence |
|---|---|---|---|---|
| `a-colorful-history` | none | — | `activeShippingMethods: []`, `eligibleShippingMethods: []` | queried live |
| `__default_channel__` | one | **`""` (empty string)** | Name `standard`; shop `PublicShippingMethod` does not expose checker/calculator/price | queried live |

| Question | Answer | Evidence |
|---|---|---|
| ACH has assigned shipping method? | **No** (shop-api) | queried live |
| Method `code` empty anywhere? | **Yes** — default channel method `code: ""` | queried live |

**Agreement with ACH §4.4a / §4.5a:** ACH has no shipping method; existing method has empty `code` — matches.

---

## 5. Payment

| Item | Finding | Evidence |
|---|---|---|
| Handlers registered in config | Only `dummyPaymentHandler` | `src/vendure-config.ts:104–106` |
| Stripe / Mollie / PayPal / other in `package.json` | **None** | `package.json` |
| Seed creates DB payment method | `code: 'dummy-payment'`, `enabled: true`, handler `dummy-payment-handler`, arg `automaticSettle: 'true'`, assigned to ACH channel | `scripts/seed-ach-channel.cjs:197–220` |
| Handler settle behaviour | If `automaticSettle` arg true → payment created in state `Settled`; else `Authorized` | `@vendure/core` `dummy-payment-method-handler.js:37–78` |
| Handler default for `automaticSettle` | `defaultValue: false` in handler definition; seed overrides to `true` | same file + seed |
| `eligiblePaymentMethods` (empty cart) | `[]` on ACH and on default | queried live |
| Can an order reach `PaymentSettled`? | **With dummy + `automaticSettle: true`:** payment create can enter `Settled`, which is the transition the webhook listens for. **Whether a dummy method is still enabled/assigned on live ACH** cannot be confirmed from shop-api without an in-progress order (mutations disallowed). | config + seed + core handler; shop-api incomplete |
| Real payment handler installed | **No** in `package.json` / config | above |

---

## 6. Catalogue

### `a-colorful-history` channel (queried live)

| Product id | Slug | Name | Enabled | Variants on this channel | Notes |
|---|---|---|---|---|---|
| 1 | `ach-sample-original` | ACH Sample Original Triptych Set | true | **none** | Sample / placeholder naming |
| 2 | `ach-sample-large-print` | ACH Sample Large Print Edition (A3) | true | **none** | Sample |
| 3 | `ach-sample-small-print` | ACH Sample Small Print Edition (A5) | true | **none** | Sample |

`deletedAt` not exposed on shop `Product` type in this schema.

### `__default_channel__` (queried live)

| Slug | SKU | Price (minor) | priceWithTax | Currency | stockLevel | Tax category | Enabled |
|---|---|---:|---:|---|---|---|---|
| `ach-sample-original` | `ach-sample-original` | 1200000 | 1428000 | EUR | `LOW_STOCK` | Standard Tax | true |
| `ach-sample-large-print` | `ach-sample-large-print` | 45000 | 53550 | EUR | `IN_STOCK` | Standard Tax | true |
| `ach-sample-small-print` | `ach-sample-small-print` | 18000 | 21420 | EUR | `IN_STOCK` | Standard Tax | true |

| Field | Shop-api | Evidence |
|---|---|---|
| `trackInventory` | **Not on** shop `ProductVariant` | introspection |
| `stockOnHand` | **Not on** shop `ProductVariant` | introspection |
| Seed intended stocks | original 1, large 15, small 30 | `seed-ach-channel.cjs:223–227` |
| Seed intended prices | 1200000 / 45000 / 18000 | same |
| Price differs between channels | ACH has **no variant prices** to compare; products exist on both channels | queried live |
| €35 / €40 / €150 products | **Not present** as SKUs/prices (3500 / 4000 / 15000) | queried live |

**Agreement with ACH §4.4b:** sample products on default channel; channel-assignment bug leaving variants off ACH — consistent with live empty ACH `variants`.

---

## 7. Order / OrderLine / Customer / Product custom fields

### Defined in `vendure-config.ts`

| Entity | Name | Type | list | public | readonly | nullable (explicit) | validate fn | Evidence |
|---|---|---|---|---|---|---|---|---|
| OrderLine | `selectionIds` | `string` | true | true | not set | not set | yes — exactly 5 non-empty strings | `vendure-config.ts:110–117`, `22–33` |
| OrderLine | `selectionSnapshot` | `text` | false | true | not set | not set | yes — JSON array of exactly 5 `{id,title}` objects | `vendure-config.ts:118–125`, `35–64` |
| Order | — | — | — | — | — | — | none configured | `vendure-config.ts:109–127` |
| Customer | — | — | — | — | — | — | none configured | same |
| Product | — | — | — | — | — | — | none configured | same |
| ProductVariant | — | — | — | — | — | — | none configured | same |

### Shop-api introspection (queried live)

| Type | Fields |
|---|---|
| `OrderLineCustomFields` | `selectionIds: [String!]!` list; `selectionSnapshot: String` |
| `OrderLineCustomFieldsInput` | `selectionIds: [String]`; `selectionSnapshot: String` |
| `Order.customFields` | scalar `JSON` (no dedicated `OrderCustomFields` object type) |
| `Customer.customFields` | scalar `JSON` |
| `CustomerCustomFields` / `ProductCustomFields` / `ProductVariantCustomFields` / `OrderCustomFields` named types | **null** (absent) |

### `addItemToOrder` signature (queried live)

```
addItemToOrder(
  productVariantId: ID!
  quantity: Int!
  customFields: OrderLineCustomFieldsInput
)
```

### Neighborhood storage (ACH §5.3)

| Question | Answer | Evidence |
|---|---|---|
| Field on Order or Customer for “which neighborhood is yours”? | **No** dedicated custom field in config or shop schema | `vendure-config.ts`; introspection |

---

## 8. Migrations

| Item | Finding | Evidence |
|---|---|---|
| Migration files (order) | `src/migrations/1789582135445-orderline-selection-fields.ts` only | filesystem |
| Up SQL | `ALTER TABLE "order_line" ADD "customFieldsSelectionids" text`; add `customFieldsSelectionsnapshot` text | that file |
| Present in DB `migrations` table | **Cannot tell** — local DB refused; production DB not queried | — |
| `runMigrations` on start | **Yes** — `runMigrations(config).then(() => bootstrap(config))` | `src/index.ts:1–8` |
| `synchronize` | `process.env.SYNC_DB === 'true'`; local `.env` has `SYNC_DB` **unset** → effectively **off** | `vendure-config.ts:94`; env probe |
| ACH §10b | Production runs from server `~/apps/vendure/`; local migration applies only after deploy | ACH `docs/build-spec.md` §10b; `deploy/README.md` |

---

## 9. Webhook plugin

| Item | Finding | Evidence |
|---|---|---|
| Plugin | `PayloadSaleWebhookPlugin` | `src/plugins/payload-sale-webhook/payload-sale-webhook.plugin.ts` |
| Event | `OrderStateTransitionEvent`, only when `toState === 'PaymentSettled'` | lines 72–73 |
| Payload shape | `{ event:'sale', orderId, orderCode, occurredAt, channel, lines[] }` with per-line `vendureProductId`, `vendureVariantId`, `quantitySold`, `selectionIds`, `selectionSnapshot` | lines 32–39, 98–105, 136–142 |
| Signing | HMAC-SHA256 over `"<timestamp>.<rawBody>"`; header `x-vendure-signature: sha256=<hex>`; `x-vendure-timestamp` | `webhook-signature.ts`; plugin `158–170` |
| Secret in headers? | **No** — not sent | plugin headers block |
| Other endpoint protection (sender side) | Timestamp + signature only | plugin |
| Retries | 3 attempts; backoff 1s then 2s; retry network + 5xx; **no** retry on 4xx | plugin `16–17`, `148–207` |
| Env: `PAYLOAD_WEBHOOK_URL` | set **yes** (local `.env`) | env probe |
| Env: `VENDURE_WEBHOOK_SECRET` | set **yes** (local `.env`) | env probe |
| Idempotency | Payload includes `orderCode`; docs state consumer must dedupe on `orderCode`. Sender retries do not add a separate idempotency header | plugin + `docs/addendum-payload-sale-webhook.md` |

**Agreement with ACH §4.5b:** signed one-POST-per-order shape, retries, `orderCode` as consumer idempotency key — matches code/docs.

---

## 10. Environment

| Name | Referenced in | Set in local `.env` | Fallback in code | In `.env.example` |
|---|---|---|---|---|
| `APP_ENV` | `vendure-config.ts` | yes | compared to `'dev'` | yes |
| `PORT` | `vendure-config.ts` | yes | `3001` | yes |
| `COOKIE_SECRET` | `vendure-config.ts` | yes | none | yes |
| `SUPERADMIN_USERNAME` | `vendure-config.ts`, `seed-ach-channel.cjs` | yes | seed: `'superadmin'` | yes |
| `SUPERADMIN_PASSWORD` | same | yes | seed: `'superadmin'` | yes |
| `DB_HOST` | `vendure-config.ts`, `backup-db.cjs` | yes | none (required for backup) | yes |
| `DB_PORT` | same | yes | none | yes |
| `DB_NAME` | same | yes | none | yes |
| `DB_USERNAME` | same | yes | none | yes |
| `DB_PASSWORD` | same | yes | none | yes |
| `DB_SCHEMA` | `vendure-config.ts`, `backup-db.cjs` | yes | optional for dump | yes |
| `SYNC_DB` | `vendure-config.ts` | **no** | only true if `=== 'true'` | **no** |
| `ASSET_URL_PREFIX` | `vendure-config.ts` | yes | prod fallback URL string in config if unset and not dev | yes |
| `PAYLOAD_WEBHOOK_URL` | webhook plugin | yes | skip webhook if unset | yes |
| `VENDURE_WEBHOOK_SECRET` | webhook plugin | yes | skip webhook if unset | yes |
| `BACKUP_DIR` | `backup-db.cjs` | (not probed as required) | `./backups` | **no** |
| `VENDURE_HOST` | seed / verify / disposable scripts | not in `.env` probe list as set | `http://127.0.0.1:3001` or script-specific | **no** |
| `VENDURE_CHANNEL_TOKEN` | `verify-selection-chain.cjs` | unset | `'a-colorful-history'` | **no** |
| `VENDURE_VARIANT_ID` | `verify-selection-chain.cjs` | unset | optional | **no** |
| `NODE_ENV` | `ecosystem.config.cjs` | set to `production` in pm2 env block | — | **no** |

`.env.production.secrets` key **names** present: `COOKIE_SECRET`, `DB_PASSWORD`, `SUPERADMIN_PASSWORD`, `VENDURE_WEBHOOK_SECRET` (values not read into the report).

---

## 11. Security and exposure

| Item | Finding | Evidence |
|---|---|---|
| shop-api path | `shop-api` | `vendure-config.ts:70` |
| admin-api path | `admin-api` | `vendure-config.ts:69` |
| Same public host | Yes — `commerce.art-official.org` reverse-proxies to app; shop + admin + dashboard on that host | `deploy/Caddyfile.snippet`; live HTTP 200 on `/shop-api`, `/admin-api`, `/dashboard` |
| GraphiQL | `GraphiqlPlugin.init()` **unconditional** (not gated on `IS_DEV`) | `vendure-config.ts:129` |
| GraphiQL HTTP | `/graphiql/shop` 200, `/graphiql/admin` 200 on public host | queried live |
| API debug flags | `adminApiDebug` / `shopApiDebug` only when `APP_ENV === 'dev'` | `vendure-config.ts:75–78` |
| Local `APP_ENV` | `dev` | env probe |
| CORS origins | **Not set** in project config | `vendure-config.ts` |
| Cookie options in project | only `secret: COOKIE_SECRET`; no `secure` / `sameSite` / duration in project file | `vendure-config.ts:86–88` |
| Superadmin identifier equals Vendure default `superadmin` | **yes** | env probe (comparison only) |
| Superadmin password equals Vendure default `superadmin` | **yes** | env probe (comparison only) |
| Rate limiting / request-size limits | **Not configured** in project `apiOptions` | `vendure-config.ts` |
| Asset upload limits | **Not configured** beyond AssetServerPlugin route/dir/prefix | `vendure-config.ts:131–138` |
| Auth strategies | `tokenMethod: ['bearer', 'cookie']`; no additional strategies registered | `vendure-config.ts:80–88` |
| Email mailbox route | `route: 'mailbox'`; `devMode: true` **always** in config | `vendure-config.ts:142–146` |
| Mailbox HTTP on public host | `/mailbox` 200 | queried live |

---

## 12. Email, invoices, tax wording

| Item | Finding | Evidence |
|---|---|---|
| `@vendure/email-plugin` | Installed `3.7.1` and configured | `package.json`; `vendure-config.ts:142–156` |
| Handlers | `defaultEmailHandlers`: `order-confirmation`, `email-verification`, `password-reset`, `email-address-change` | `@vendure/email-plugin` default handlers |
| Shipping / refund email handlers | **Not** in `defaultEmailHandlers` | same |
| Invoice / PDF plugin | **Not** in `package.json` / `src` | search |
| Templates on disk | `order-confirmation`, `email-verification`, `password-reset`, `email-address-change` | `static/email/templates/` |
| §19 UStG / Kleinunternehmer / MwSt / VAT note in repo templates | **No matches** | ripgrep over project excl. `node_modules` |
| Order confirmation tax wording (customer-facing) | Lines use `discountedLinePriceWithTax`, `subTotalWithTax`, shipping `priceWithTax`, `totalWithTax`. Labels: “Sub-total:”, “Shipping (…)”, “Total:”. **No** §19 / Kleinunternehmer / VAT-exempt sentence | `static/email/templates/order-confirmation/body.hbs:104–128` |
| `devMode` | `true` (writes to `static/email/test-emails`, mailbox route) | `vendure-config.ts:143–145` |

---

## 13. Assets

| Item | Finding | Evidence |
|---|---|---|
| Storage strategy | Local disk via `AssetServerPlugin` | `vendure-config.ts:131–138` |
| Upload dir | `static/assets` (relative to project) | same |
| Route | `assets` | same |
| URL prefix (non-dev) | `ASSET_URL_PREFIX` or fallback `https://commerce.art-official.org/assets/` | same |
| Size / format limits in project config | **None set** | same |

---

## 14. Deploy and operations

| Item | Finding | Evidence |
|---|---|---|
| Build | `npm run build` → `vendure build all` | `package.json` |
| Start | `start:server` / `start:worker` / `start` | `package.json` |
| Process manager | `ecosystem.config.cjs` — `vendure-server` (`dist/index.js`), `vendure-worker` (`dist/index-worker.js`), fork, `max_memory_restart: 512M`, `NODE_ENV=production` | `ecosystem.config.cjs` |
| Docker | `Dockerfile`, `docker-compose.yml` present | repo root |
| Deploy docs | `deploy/README.md` — Netcup `~/apps/vendure`, pm2 names, Postgres docker note, Caddy snippet | `deploy/README.md` |
| Auto-restart on deploy | **Not specified** as a script in repo; ACH §10b warns to check whether deploy auto-restarts | ACH §10b; no `deploy.sh` found that pulls+restarts |
| Backup | `npm run backup:db` → `scripts/backup-db.cjs` (`pg_dump`); optional `BACKUP_DIR` | `package.json`; `docs/addendum-backup.md` |
| Cron backup in repo | **None found** | search |
| Local `./backups` dumps | directory not present / empty in checkout | filesystem |
| Log locations | **Not specified** in repo beyond pm2 defaults | — |
| Health check | **No** dedicated health route in project config; shop-api responds 200 to `{ __typename }` | queried live |

---

## 15. Gap list vs ACH launch blockers

| Blocker | Status | Evidence |
|---|---|---|
| Zero-rate tax category exists and is assigned to ACH variants | **NOT DONE** (observed) | Live variants use `Standard Tax`; ACH has no variants; seed creates 19% rate |
| ACH channel has a coded shipping method | **NOT DONE** | queried live `activeShippingMethods: []` |
| Dummy payment removed/disabled on ACH; real handler configured | **NOT DONE** | config only `dummyPaymentHandler`; no Stripe/Mollie/PayPal in `package.json`; seed enables dummy with `automaticSettle: true` |
| Sample products removed from default channel | **NOT DONE** | queried live — three `ach-sample-*` products still listed |
| OrderLine `selectionIds` + `selectionSnapshot` with exact-five validation | **DONE** (code + live schema) | `vendure-config.ts`; shop introspection; migration file present (DB apply **CANNOT TELL** locally) |
| `trackInventory` false on print packet, true with real counts on MoP editions | **CANNOT TELL FROM REPO** / shop-api | fields not on shop `ProductVariant`; no real €35/€40/€150 products; seed sets `stockOnHand` only |
| Webhook signing and retries as ACH §4.5b | **DONE** (code) | plugin + `webhook-signature.ts`; matches §4.5b description |
| Neighborhood answer storable on the order | **NOT DONE** | no Order/Customer custom fields for neighborhood |
| §19 UStG note on customer-facing documents | **NOT DONE** | order-confirmation template has WithTax totals only; no §19 text in repo |
| Database backup exists | **CANNOT TELL FROM REPO** | backup **script** exists; no dump artefacts or cron in repo; production backups not visible |
| Print packet (€35), MoP small (€40), MoP A3 (€150) products exist | **NOT DONE** | live catalogue is sample SKUs at 1200000 / 45000 / 18000 minor units only |

---

## Disagreements / ambiguities (stated, not adjudicated)

| Topic | ACH `docs/build-spec.md` | This audit |
|---|---|---|
| ACH shipping | No method assigned | Confirmed live |
| Tax 19% rewriting prices | Demonstrated (100 → 84) on 17 Sep 2026 | Default-channel ×1.19 confirmed live; ACH variant rewrite **not** re-demonstrated (no ACH variants; no mutations) |
| Sample products | To be deleted from default channel | Still present live |
| Selection custom fields | Added as OrderLine text/list | Present in config, migration file, and live shop schema |
| Webhook contract | Rewritten signed per-order POST | Matches current plugin source |
| Local DB | (assumes readable for some prior notes) | Local Postgres **down** during this audit |
| Production checkout SHA | Not tied to a marker | Cannot confirm whether public `commerce.art-official.org` runs `421cf4e` or an older deploy |

---

*Audit date: 9 October 2026. Single write: this file only.*
