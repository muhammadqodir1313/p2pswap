# Cybersecurity CTF — known limitations

- **Production is not decided.** The server refuses outside the emulator. Production needs a
  separate founder decision, as gems do.
- **Secrets can be read in the client source.** Some artifacts carry their secret as Base64 in
  the public bundle: the web source, the cookie flag and the HTTP packet. Someone who reads the
  source can decode them. That is acceptable for practice, but it means CTF points prove
  practice, not skill. Never use them as a grade, a credential or a reward.
- **No leaderboard.** A ranking would show other learners' data. It needs its own privacy
  decision.
- **Fixed rate limit.** It is 30 attempts per UTC hour. It is not tunable per plan.
- **Axe does not cover the web challenges.** Axe runs on a challenge page without the iframe:
  the empty-sandbox iframe blocks axe frame injection. The iframe has a `title`, and the source
  view is ordinary text.
- **Not covered in the browser.** The forensics, Caesar and `traffic-scan` challenges are tested
  by the unit solvers only.
- **Founder review needed.** The founder has not yet reviewed the challenge text.
