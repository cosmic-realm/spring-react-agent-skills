# Spring + React agent skills

46 agent skills for Java, Spring Boot 4, React, web UI, motion, DSA practice and vibe coding. One command installs them for **Claude Code, Codex, Antigravity and Gemini CLI**.

43 skills are unmodified copies from ten open-source projects, each pinned to an exact commit. `dsa-coach`, `dsa-java` and `motion-graphics` were written for this project. See [credits](#credits-and-licences).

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
| Install only some packs | `--pack core,vibe` (or `spring`, `react`, `motion`, `writing`, `dsa`) |
| Install only some skills | `--skill tdd,spring-data-jpa` |
| Install for all my projects | `--global` |
| Remove them | `--uninstall` |

Install only the packs you use. Each skill adds a little text to every session: all 46 cost about 4,100 tokens in Claude Code.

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

**vibe**: for building features with AI, roughly in this order

| Skill | Use it for |
|---|---|
| `grilling` | Questions that find gaps in your idea |
| `spec-driven-development` | Writing a spec before any code |
| `planning-and-task-breakdown` | Splitting the spec into small tasks |
| `incremental-implementation` | Building one small, checked step at a time |
| `source-driven-development` | Checking official docs, so code is not outdated |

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

**react**: for frontend and web UI work

| Skill | Use it for |
|---|---|
| `vercel-react-best-practices` | React and Next.js performance |
| `web-design-guidelines` | Checking UI code |
| `frontend-design` | Better-looking screens |
| `frontend-ui-engineering` | Responsive components, loading, empty and error states |
| `accessibility-engineering` | Finding and fixing accessibility problems |
| `vercel-composition-patterns` | Cleaner, reusable component APIs |
| `vercel-react-view-transitions` | Smooth page and element animations |
| `pick-ui-library` | Choosing a component library; call it by name |
| `break-ui` | Testing a screen with long names, empty data and other extremes |
| `fix-layout-shift` | Stopping content that jumps while loading |
| `playwright-cli` | Testing in a real browser |

**motion**: for animation and video

| Skill | Use it for |
|---|---|
| `animate` | Building one smooth animation |
| `choreograph` | Timing several elements together |
| `review-animations` | Strict review of animation code; call it by name |
| `animation-performance` | Fixing slow or choppy animation |
| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react` | Using the GSAP library correctly |
| `motion-graphics` | Title cards, animated charts and promos as MP4 files |

**writing**

| Skill | Use it for |
|---|---|
| `humanizer` | Making AI-sounding English text read like you wrote it |

**dsa**: for algorithms and interviews

| Skill | Use it for |
|---|---|
| `dsa-coach` | Practice with one hint at a time, and mock interviews |
| `dsa-java` | Correct, fast Java 21 solutions, tested against brute force |

## Safety

- Skills are instructions your AI tool follows. Read them before you use them, and keep command approval on.
- `playwright-cli` needs the `@playwright/cli` npm package. It can read browser cookies and login tokens, so use a test account and a separate browser profile.
- `accessibility-engineering` can download `@axe-core/cli` and `pa11y` from npm when it runs an audit. `audit-a11y.sh` needs Bash.
- `motion-graphics` needs FFmpeg and the `playwright` npm package to export video. It sends no usage data.
- `npm test` checks every skill against its recorded hash and looks for hidden characters. It is not a full security audit.
- For company code, get your company's approval first.

## What was tested

Version 1.1.0, on 16 December 2026, on Linux:

| Tool | Result |
|---|---|
| Claude Code 2.1.347 | Plugin installed, all 46 skills listed |
| Codex CLI 0.177.4 | All 46 skills found in a project |
| Gemini CLI 0.73.0 | All 46 skills found in a project |
| Antigravity | **Not run.** Files go in the folders its [docs](https://antigravity.google/docs/skills) list |

The Java templates in `dsa-java` match brute-force versions in 20,000 random rounds on Java 21. The `motion-graphics` starter scene exported to an 8-second 1920x1080 MP4, and two exports were identical.

In this Codex version, the skill list showed names without descriptions, even for its built-in skills. If Codex does not pick a skill by itself, type `$` and the skill name.

These tests show that each tool finds the skills. They do not measure how much the skills improve your code. If you try it in Antigravity, please open an issue with the result.

## Credits and licences

All credit for the copied skills goes to their authors. The installer and the three original skills are under the [MIT licence](LICENSE). Each copied skill keeps its own licence, stored in its folder as `UPSTREAM-LICENSE.txt`. Details are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). This project is not affiliated with or endorsed by the authors.

## Updating a skill

1. Read the changes in the original repo.
2. Copy the new folder into `skills/`, keeping `UPSTREAM-LICENSE.txt` and updating its commit.
3. Update `commit` in `sources.json`.
4. Run `node scripts/verify.js --update`, then `npm test`.
