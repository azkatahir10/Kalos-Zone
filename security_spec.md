# Kalos_Zone Security Specification

## 1. Data Invariants
- `/products/{productId}`: Readable by everyone so shoppers can browse the storefront. Writable (`create`, `update`, `delete`) **only** by verified admins (`isAdmin()`). Every product ID matches `^[a-zA-Z0-9_\-]+$`, `price > 0`, `variants` is a bounded list (1..12), `highlights` is bounded (0..10), and timestamps match `request.time`.
- `/settings/store`: Readable by everyone so checkout displays live Easypaisa, WhatsApp, and shipping values. Writable **only** by verified admins (`isAdmin()`).
- `/orders/{orderId}`: Contains customer PII (`customerName`, `customerPhone`, `customerAddress`, `trxId`).
  - `create`: Allowed for customers placing real storefront orders (signed-in or guest), **only** with `status` set to `'Pending Confirmation'` or `'Verifying Easypaisa'`, matching `ownerId` (`request.auth.uid` if signed in, `'guest'` if not), bounded `items` list (1..25), positive numeric totals (`total == subtotal + shipping`), and `createdAt == request.time && updatedAt == request.time`.
  - `get`, `list`: Strictly restricted to `isAdmin()` OR the authenticated owner (`isSignedIn() && resource.data.ownerId == request.auth.uid`). Unauthenticated guests and other signed-in users receive `PERMISSION_DENIED`.
  - `update`, `delete`: Strictly restricted to `isAdmin()`. Status updates validate enum values and keep `createdAt`, `id`, and `ownerId` immutable.
- `/admins/{adminUid}`: Readable and writable **only** by verified admins (`isAdmin()`). Root owner `azka.tahir.professional@gmail.com` requires `request.auth.token.email_verified == true`.

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified Admin Spoof**: `email == 'azka.tahir.professional@gmail.com'` with `email_verified == false` attempting `list /orders` -> `PERMISSION_DENIED`.
2. **Non-Admin Product Price Tamper**: Regular signed-in user updating `/products/cherry-veil-lip-oil` `price: 1` -> `PERMISSION_DENIED`.
3. **Non-Admin Order List Scrape**: Signed-in non-admin calling `list /orders` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Order Create**: Order payload containing `{ ..., isAdmin: true, discount: 9999 }` -> `PERMISSION_DENIED` (`hasOnly` blocks unknown fields).
5. **Pre-Confirmed Order Status Skip**: Guest creating an order with `status: 'Delivered'` -> `PERMISSION_DENIED`.
6. **Negative Price / Math Tamper**: Order payload with `subtotal: -500, shipping: 0, total: -500` or `total != subtotal + shipping` -> `PERMISSION_DENIED`.
7. **Owner ID Spoof on Order Create**: Signed-in user `alice` creating an order with `ownerId: 'bob'` -> `PERMISSION_DENIED`.
8. **Fake Timestamp on Order Create**: Order payload with client timestamp `createdAt: 2020-01-01` -> `PERMISSION_DENIED` (`createdAt == request.time`).
9. **Path ID Poisoning**: Creating `/products/` with a 500-char ID or invalid characters (`../bad`) -> `PERMISSION_DENIED`.
10. **Unbounded Array Bomb**: Creating an order with `items.size() == 50` or a product with `variants.size() == 30` -> `PERMISSION_DENIED`.
11. **Self-Assigned Admin Escalation**: Non-admin user writing `/admins/{theirUid}` with `role: 'admin'` -> `PERMISSION_DENIED`.
12. **Settings Hijack**: Non-admin updating `/settings/store` `easypaisaNumber` to an attacker number -> `PERMISSION_DENIED`.
