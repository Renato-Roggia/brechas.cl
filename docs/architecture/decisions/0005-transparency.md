# 0005 — Transparency and editorial history

## Context

A date of occurrence is not a date of publication. Sources can disagree, a
promise is not an outcome, and an inquiry is not a finding. Readers need the
provenance of these distinctions without access to internal review records.
Combining even public dates, roles and places can identify people.

## Decision

Keep four optional, non-empty lists on the incident, in the same reviewed
snapshot as its public copy:

- `timeline`: documented acts with one or more dated, attributed claims. Keep
  competing accounts together. Never infer a day, time, legal deadline or
  order within a day. Derive editorial publication from `publicCopy.publishedOn`.
- `responses`: separately sourced statements and actions by a linked
  organization. Present them alongside events; retain earlier statements
  when a later one updates or contradicts them.
- `proceedings`: actions by authorities, with their own documents and states.
  An appeal references a resolution in the same incident. An information
  request supports only the request, never a sanction.
- `changes`: a public explanation of each correction or update. Record its
  date, reason and scope, never an old snapshot, diff, requester or private
  evidence. This is reviewed copy, not an automatic log or a view of Git.

Use revision format 3 for all incidents. Append first-use citations from
events (in claim order), responses and proceedings after the existing evidence,
figures and risk references. This binds every dependent document version and
publication date to the same three decisions. These references do not count
as evidence or change risk inputs. Editors must separately reassess both.

## Consequences

Previous decisions lapse even for a record with no new fields. Only synthetic
fixtures may be renewed automatically. Publish through the existing explicit
projection, using the same source list for citations and the build checks for
omitted text. Do not export another index or client-side snapshot.

Minimize details across the whole history before review. Withdraw first if
needed. Remove unsafe material even from prior explanations, renew decisions,
rebuild and inspect the actual output. The current snapshot cannot detect a
value that has already been deleted; test that boundary with a synthetic
two-build suppression check. Deployment, old caches and any previously
exposed material require separate operator action.
