# Illustrative monthly runner costs

Assume 20 active days per learner, six local formative runs and 0.5 verified submissions per active day. Budget 10% extra trusted jobs for retry and failure. A trusted job uses two CPU seconds and occupies a 1 GiB slot for five seconds including initialization and teardown. Queue waiting happens before allocation. Assume 20% of average daily traffic arrives in a ten-minute window and retain 2 KB of result metadata per job, with no snapshot reuse.

| Active learners | Local runs | Trusted jobs | Estimated busy slots in peak window | Metadata / month | E2B variable compute | Vercel variable compute and creations |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 12,000 | 1,100 | 1 | 2.2 MB | $0.10 | $0.11 |
| 1,000 | 120,000 | 11,000 | 1 | 22 MB | $1.02 | $1.11 |
| 10,000 | 1,200,000 | 110,000 | 10 | 220 MB | $10.18 | $11.13 |

E2B uses the listed 1-vCPU and 1-GiB second rates, contingent on availability of that allocation. Vercel uses the listed default-region CPU and provisioned memory rates and creation charges. The model excludes credits, subscriptions, minimum billing, capacity commitments, taxes, data transfer, broker/database operations, monitoring and staff time. Quote commercial prices and model cold-start delays and real burst traffic before choosing a provider. Hours of queueing or idle allocated sessions would materially change the totals.

Browser compute uses learner devices. First-load assets, cache misses and mobile resource budgets still matter. Self-hosting adds Linux capacity, monitoring, isolation hardening, upgrades and incident coverage. A browser-only local pilot has the fewest infrastructure dependencies if isolation passes. Managed trusted capacity becomes a comparison only after the privacy and isolation requirements are met.

[E2B published pricing](https://e2b.dev/pricing) · [Vercel published pricing and quotas](https://vercel.com/docs/sandbox/pricing)
