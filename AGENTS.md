<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Creator data endpoints require a verified account with an immutable database role and a user-bound signed pass; browser roles only control presentation.
- Public demo AI and quotes use durable request quotas; AI also has a global spend budget, bounded JSON inputs, output tokens, and tool steps.
- Chat and coach share isolated durable demo-network and demo-global AI buckets; verified account IDs use separate account buckets so anonymous trials cannot drain account allowances.
- Security dependency overrides keep patched transitive libraries without replacing the framework bootstrap.
- Chat accepts only bounded text history; chart tool parts remain local to prevent arbitrary downloads and forged tool-result replay.
- Private query caches are cleared on identity transitions and scoped by user ID; alert storage separates real identities from demo data.
- Security tables grant users only the exact privileges needed; RLS does not protect TRUNCATE.
- Signed Creator passes also require a live service-only registry entry so locking revokes retained cookie copies.
- Live quote reads use public chart metadata with bounded concurrency and per-symbol failure isolation; missing quotes must not display synthetic market prices.
- Demo wallet limits are enforced in the wallet module; daily portfolio changes use previous-close arithmetic rather than current-value percentages.
- Investment activity uses idempotent events and atomic UTC-day aggregates; real holding inserts are counted by a database trigger, anonymous demo buys are quota-limited and live-quote-validated, and history reads require the verified Creator role and revocable pass so counts persist without exposing customer data.
