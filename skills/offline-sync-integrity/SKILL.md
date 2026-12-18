---
name: offline-sync-integrity
description: Build or debug offline mutation queues, retry-safe batch synchronization and date grouping in local-first web apps. Use when reconnects lose entries, duplicate effects or shift calendar totals.
disable-model-invocation: true
---

# Offline sync integrity

Trace one mutation from input through durable storage, server commit,
acknowledgment and UI reconciliation. Preserve the existing data model and
business meaning; a cash balance, monthly net flow and savings target are
different quantities.

## Mutation contract

- Assign one stable operation ID before first transmission. Persist the pending
  operation before presenting it as durably saved. Reuse that ID on retries.
- Represent pending, syncing, acknowledged and rejected states explicitly.
  Retain an entry after a timeout: the server may already have committed it.
- Derive optimistic totals from confirmed state plus outstanding operations so
  a refresh or acknowledgment cannot apply the same delta twice.
- Serialize overlapping flushes, acknowledge exact IDs and preserve mutations
  added while a batch is in flight. Use bounded retry/backoff and a manual retry
  control. Connectivity events are hints, not proof the endpoint is reachable.

## Server contract

Apply deduplication and all business effects in one database transaction. Scope
operation identity to the authenticated owner where the application has users.
Reject conflicting payloads that reuse an ID with different meaning.

`ON CONFLICT DO NOTHING` alone is insufficient: update a materialized balance
only for rows actually inserted. Read
[references/replay-and-calendar.md](references/replay-and-calendar.md) for the
concrete replay invariant and timezone cases before changing this path.

## Cache and calendar boundaries

Cache eligible static GET resources with a deliberate update strategy. Keep
mutation responses and private user data outside shared static caches. Clone a
response before either consumer reads its body; keep cache writes alive with
the service worker event lifecycle and handle cache-write failures.

Store instants separately from business calendar dates. Generate grouping keys
in the configured IANA timezone on both sides. Choose that timezone from the
application's requirements rather than the development machine's location.

## Verify the failure path

Exercise offline entry plus reload, commit followed by lost response and replay,
mixed new/duplicate batches, concurrent retries, and reconnect with new entries
arriving during a flush. Verify persisted rows, authoritative balance and UI
totals agree. Test actual day/month boundaries. A passing build does not prove
these invariants; disclose unavailable database or browser verification.
