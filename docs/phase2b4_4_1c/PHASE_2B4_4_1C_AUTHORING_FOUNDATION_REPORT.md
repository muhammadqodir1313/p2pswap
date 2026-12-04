# Local authoring and reviewer preview

Edit a new draft in the authoring source and keep answer choices in its separate private rubric file. Validate the paired source before proposing a release. A frozen release requires an explicitly reviewed public and private digest lock entry. The checked-in pilot entry has release ID `web-layout-v2-pilot-r1` and public digest `81c6e72db22f188be43634ee746264ff00d6bf4c39c02a8b3e855a37cdf3752e`.

```powershell
node scripts/learning-v2/author.mjs check
node scripts/learning-v2/author.mjs preview
node scripts/learning-v2/author.mjs preview --uz
node scripts/learning-v2/author.mjs generate
node --test test/learning-v2-authoring.unit.test.mjs
```

Run these from the repository root. Preview returns localized JSON with the hierarchy, lesson narrative, estimated effort, prerequisites, activity sequence, criterion weights, completion limits and supported verifiers. It uses local files and has no network, cloud credentials or write side effects. Add `--show-rubrics` only in a private local review terminal. Keep that output out of screenshots, shared reports and public build assets. This workflow supports review of pinned local content. A future CMS still needs reviewer identities, approval workflow, editing surfaces and publication controls.

The validator rejects missing locales, numeric-example mismatch, placeholder tokens, unknown properties, duplicate entity/revision/family IDs, missing rubrics, unrecognized answer IDs, cycles, self-prerequisites, cross-track prerequisites, dangling references, repeated evidence prompts, unsupported activity kinds/verifiers, invalid rubric points and unsupported XP policy/version. Strict shape validation keeps answer maps out of the public manifest. The explicit release lock detects changed content or rubrics. The `check` command compares both checked-in generated assets byte-for-byte after line ending normalization.

**Verification.** All 19 authoring tests passed. Tests covered the pilot, generated asset drift, locale preview, explicit private preview access and positive/negative schema cases. Scoped ESLint passed for authoring files, generated Functions manifest and authoring tests. Automated checks verify structure and explicit numeric parity. A bilingual curriculum reviewer still needs to judge meaning, accessibility, terminology and equivalent difficulty before wider use. The author tool uses the installed Zod and Prettier versions. [Schema](PHASE_2B4_4_1C_CURRICULUM_SCHEMA.md)
