# Exact recipient projection for reviewed text

The desktop sender needs to see the confirmed email of the exact recipient before approving a reviewed-text delivery. An alias alone, a space ID, or the first member of a space is not a destination.

This additive projection reuses the canonical v4 authorization and locking projector. Only service_role can execute it, and HTTP handlers derive the actor from the verified bearer session. It exposes confirmed email/optional alias only for accepted, member-origin turns that the source owner can deliver, while both parties remain Team-eligible and the 24-hour approval remains valid. It does not read text payloads or modify membership, subscriptions, AI funding, keys, or sync.

`delivery_grant` is display metadata, NOT a publish capability. The existing delivery writer must revalidate the live relationship, actor, eligibility, expiry and idempotent operation. Its request contract remains `{content, operationId}`; the client never chooses the recipient ID. Server plaintext storage remains server-readable, not end-to-end encryption. Existing seven-day retention and explicit receiver Open remain unchanged.

## Rollout gates

1. Independently review the exact migration and final source SHA. Verify canonical v4 projector and dependencies exist; do not replay legacy migrations or repair production history from this worktree.
2. Coordinator applies only the reviewed additive migration through the canonical migration process, then deploys the web source. No worker applies production DDL.
3. Without the function, invalid metadata, or an expired/changed approval, GET still lists metadata but `can_deliver` is false and `delivery_grant` is null. Successful acceptance stays successful if this optional projection fails; mutations are never retried automatically.
4. Existing default-off feature/allowlist gates are unchanged. No paid checkout, Google calls or global enablement is authorized here.
5. Install the separately reviewed desktop client, then coordinate a synthetic-text-only smoke on a new disposable A/Mini→B/MBP relation, preserving accounts and sync. Source tests are not installed-build certification.

Local tests use synthetic identities and PGlite dependency tables with the actual v4 projector source. They prove the exercised authorization contract, not production schema parity or cross-session locking under PostgreSQL.
