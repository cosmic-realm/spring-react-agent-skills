# Spring + React agent skills

22 agent skills for Java, Spring Boot 4 and React, from seven open-source projects. One command installs them for **Claude Code, Codex, Antigravity and Gemini CLI**.

The skills are unmodified copies from their original authors, each pinned to an exact commit. See [credits](#credits-and-licences).

## Install

You need Node.js 18 or newer and Git. Run this in your project folder:

```bash
npx github:cosmic-realm/spring-react-agent-skills
```

Restart your coding tool afterwards.

| I want to | Add |
|---|---|
| See what would change first | `--dry-run` |
| Install for one tool | `--tool antigravity` (or `claude`, `codex`, `gemini`) |
| Install only some packs | `--pack core,spring` (or `react`) |
| Install only some skills | `--skill tdd,spring-data-jpa` |
| Install for all my projects | `--global` |
| Remove them | `--uninstall` |

The installer never replaces a skill you already had or edited, unless you add `--force`.

### Where the files go

| Tool | Project | Global |
|---|---|---|
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex, Gemini CLI | `.agents/skills/` | `~/.agents/skills/` |
| Antigravity | `.agents/skills/` | `~/.gemini/config/skills/` |

### Other ways to install

Claude Code plugin:

```text
/plugin marketplace add cosmic-realm/spring-react-agent-skills
/plugin install spring-react-agent-skills@spring-react-agent-skills
```

Gemini CLI extension:

```bash
gemini extensions install https://github.com/cosmic-realm/spring-react-agent-skills
```

Use one method per tool. Two methods together give you every skill twice.

## Skills

**core**: for any code

| Skill | Use it for |
|---|---|
| `ponytail` | The smallest change that fully solves the task |
| `ponytail-review` | Quality review of a diff, including what to cut |
| `diagnosing-bugs` | Finding the real cause of a bug |
| `tdd` | Building test by test |
| `codebase-design` | Module design; `tdd` refers to it |
| `code-review-and-quality` | Full review before a merge |

**spring**: for Spring Boot 4.x (not 3.x)

| Skill | Use it for |
|---|---|
| `spring-data-jpa` | Entities, queries, N+1 problems |
| `rest-api-conventions` | Controllers, DTOs, paging, versioning |
| `problem-details-rfc9457` | Error responses |
| `transactional-patterns` | `@Transactional` rules |
| `testing-pyramid` | Which Spring test to write |
| `spring-security-review` | Security review |
| `spring-boot-verification` | Checks before a PR or release |
| `resilience-retry` | Retries and timeouts |
| `idempotency-patterns` | Safe repeated requests |
| `event-driven-messaging` | Events and messaging |
| `domain-driven-design` | Aggregates and domain events |
| `spring-modulith` | Modular monoliths |

**react**: for frontend work

| Skill | Use it for |
|---|---|
| `vercel-react-best-practices` | React and Next.js performance |
| `web-design-guidelines` | Checking UI code |
| `frontend-design` | Better-looking screens |
| `playwright-cli` | Testing in a real browser |

## Safety

- Skills are instructions your AI tool follows. Read them before you use them, and keep command approval on.
- `playwright-cli` needs the `@playwright/cli` npm package. It can read browser cookies and login tokens, so use a test account and a separate browser profile.
- `npm test` checks every skill against its recorded hash and looks for hidden characters. It is not a full security audit.
- For company code, get your company's approval first.

## What was tested

Version 1.0.0, on 15 December 2026, on Linux:

| Tool | Result |
|---|---|
| Claude Code 2.1.347 | Plugin installed, all 22 skills listed |
| Codex CLI 0.177.4 | All 22 skills found, project and global |
| Gemini CLI 0.73.0 | All 22 skills found in a project |
| Antigravity | **Not run.** Files go in the folders its [docs](https://antigravity.google/docs/skills) list |

These tests show that each tool finds the skills. They do not measure how much the skills improve your code. If you try it in Antigravity, please open an issue with the result.

## Credits and licences

All credit for the skills goes to their authors. The installer is under the [MIT licence](LICENSE). Each skill keeps its own licence, stored in its folder as `UPSTREAM-LICENSE.txt`. Details are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). This project is not affiliated with or endorsed by the authors.

## Updating a skill

1. Read the changes in the original repo.
2. Copy the new folder into `skills/`, keeping `UPSTREAM-LICENSE.txt` and updating its commit.
3. Update `commit` in `sources.json`.
4. Run `node scripts/verify.js --update`, then `npm test`.
