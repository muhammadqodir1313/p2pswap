# Operating and budgeting for verified code execution

Use a conservative billable hosted job estimate of 15 seconds including allocation, compile, run, cleanup and billed idle. At the published E2B default of two vCPUs and 4 GiB, compute costs $0.000046/s. Multiply by 15 for $0.00069 per job. A 5-to-30-second range gives $0.00023–$0.00138. These are modeled charges before taxes, storage, retries, transfer, queue hosting or support. E2B lists Pro at $150/month plus usage. Credits and eligibility are outside the estimate. [Provider pricing, 28 November 2026](https://e2b.dev/pricing)

| Monthly active learners | 10 jobs per learner | 30 jobs per learner | 90 jobs per learner |
|---|---:|---:|---:|
| 100 | $0.69 | $2.07 | $6.21 |
| 1,000 | $6.90 | $20.70 | $62.10 |
| 10,000 | $69.00 | $207.00 | $621.00 |

A pilot can use formative browser previews for the bulk of edits and send one job for independent evidence. At 10,000 active and 30 jobs each, a 15-second mean implies about 1.74 concurrent slots averaged over a 30-day month. At ten times average demand that is roughly 18 simultaneous jobs before overhead or burst reserves. Set an absolute queue bound, per-user rate and monthly kill switch. At 30-second mean, resource portion and concurrency double.

| Approach | Cost shape and decision |
|---|---|
| Browser previews | No managed per-run compute charge. Students pay in download time, CPU and battery. Browser compatibility and accessibility still need validation. Keep previews formative. |
| Managed sandbox | Usage-based and modest integration burden. Region, deletion, incident response, residency and vendor lock-in remain unknown until diligence. Hosted Judge0 quote unavailable in reviewed materials. |
| Self-hosted Judge0/Piston with dedicated sandbox boundary | Model $75–250/month infrastructure as an illustrative scenario, excluding engineering/on-call. Hosting minimums, capacity and regional prices need quotes. Piston’s public offering cannot be assumed for PeerSwap. |
| Dedicated gVisor or microVM infrastructure | Greater ownership of isolation and residency. Include dedicated workers, queue, backups, monitoring, patching and incident response. No defensible provider cost without host, scheduler and workload measurements. |

Approval gate: founder selects an absolute monthly spend, acceptable regions and retention. Qualification measures cold allocation, compile, run and cleanup by language, burst tail, failure/retry rate and release concurrency. Obtain provider terms and consider support labor before a purchase. No actual service use or charges occurred.
