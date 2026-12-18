# Replay and calendar checks

## Count effects from accepted rows

In PostgreSQL, one useful shape is an insertion with `RETURNING`, followed by a
delta calculated from those returned rows within the same transaction. In an
existing per-entry function, inspect the insertion result before adding its
amount to `net_change`. Preserve transaction rollback and concurrency semantics.
Also reject an operation ID reused with a different payload; silently ignoring
such a conflict can conceal a client defect.

Example invariant using synthetic money values:

| Request | Starting balance | Newly accepted expense | Ending balance |
| --- | --- | --- | --- |
| Operation A, amount 10 | 100 | 10 | 90 |
| Replay A after lost acknowledgment | 90 | 0 | 90 |
| Batch A plus new B, amount 5 | 90 | 5 | 85 |

Concurrent copies of A must also have one business effect. Verify duplicate IDs
inside one batch, transaction rollback on an invalid entry, ownership boundaries
and acknowledgment content. For money, use the project's decimal or integer
minor-unit convention consistently, including rounding.

## Calendar facts

An ISO timestamp encodes an instant; slicing its UTC date is not a conversion to
the user's date. In a synthetic UTC+8 example, `2026-10-31T16:30:00Z` is November 1
at 00:30, while `2026-10-31T15:30:00Z` is October 31 at 23:30. The local date and
UTC date differ only on the relevant side of the timezone boundary.

Use explicit timezone-aware components for stable `YYYY-MM-DD` keys, such as
`Intl.DateTimeFormat(...).formatToParts()`, rather than assuming a locale's
display string always has a machine-readable layout. Treat an existing date-only
field as a calendar date, without parsing it through an implicit timezone.

Verify month/year turnover, rolling windows across months, historical dates,
different server timezone settings and DST transitions when supported zones
observe them. Retain the difference between monthly flow and lifetime balance.
