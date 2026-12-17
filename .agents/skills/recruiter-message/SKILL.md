---
name: recruiter-message
description: Use /recruiter-message for "reply to this recruiter", "message this recruiter", or "outreach for this role": drafts a send-ready message from the CV and her stated answers.
license: MIT
compatibility: Requires python3 and pypdf to extract the CV text. Job links are read with webfetch; login-walled or paywalled pages must be pasted as text instead.
metadata:
  author: personal
  version: "1.0"
---

# Recruiter Message

Drafts one message Samantha can copy, paste, and send to a recruiter. It never
sends anything. It validates the role against her CV first, then writes in the
channel's format and the source's language.

## Inputs

- `context` (required): one of
  - a recruiter message she received (reply mode),
  - a job description she pasted (outreach mode),
  - a link to the role (either mode).
- `channel` (optional): `linkedin`, `email`, `whatsapp`, or another channel.
  Inferred from the input when obvious; ask once when it is not.
- `intent` (optional): `interested`, `ask-questions`, `decline`, `follow-up`.
  Defaults to `interested` when the fit is plausible.
- `notes` (optional): anything she wants included or avoided.

## 1. Load the CV

Run exactly this command from the workspace root:

```
python3 .agents/scripts/cv-text.py
```

The CV PDF at the workspace root is the only source of truth for her history.
Never copy the CV into the repository, and never state a CV fact the CV does not
contain.

## 2. Read the role context

- **Pasted message or description:** use the text as given.
- **Link:** fetch it with `webfetch`. If it fails, or hits a login wall, paywall,
  captcha, or bot check, stop and ask for the pasted text. Never guess the role
  from the URL alone.
- Extract: company, role title, seniority, contract type, location and remote
  policy, required stack, years required, language requirement, salary range (if
  posted), and any direct questions the recruiter asked.

## 3. Validate the role against the CV

Produce a verdict from the CV and the role text only:

| Verdict | Meaning |
| --- | --- |
| `Strong fit` | Most must-have requirements are evidenced in the CV. |
| `Partial fit` | Core stack matches; one or two must-haves are not evidenced. |
| `Weak fit` | The role's core requirements are missing from the CV. |
| `Not enough information` | The role text is too thin to judge. |

Record:

- **Matches:** requirement → the CV line that evidences it (skill, employer,
  years, project). Quote or paraphrase; never invent.
- **Gaps:** requirements the role actually states that the CV does not evidence.
  Name them plainly; do not call them "learning opportunities" or pad the list
  with incidental details.
- **Red flags:** on-site or hybrid outside Brazil, a timezone that conflicts
  with `references/stated-answers.md`, a contract type she has no figure for, a
  language requirement above C1, a salary range below her floor, or a seniority
  level the CV does not support.

If the verdict is `Weak fit`, do not write an enthusiastic message. Ask whether
to decline politely, ask clarifying questions, or skip the role.

## 4. Decide the message

Before drafting, settle:

- **Mode:** reply (answer what the recruiter asked, in their order) or outreach
  (introduce, name the role, give one line of evidence, ask one question).
- **Language:** mirror the recruiter message or job description. If it is mixed
  or unclear, ask once. Do not translate her name, company names, or job titles
  that have an official English form.
- **Facts to include:** only what the CV or `references/stated-answers.md`
  supports. Include salary and timezone answers only when the recruiter asked or
  the role text makes them relevant. Do not volunteer a salary number in a first
  outreach message unless the posting asks for expectations. Profile links
  (portfolio, LinkedIn, GitHub) come from the same file; include at most one,
  and only when it adds signal. Prefer the portfolio link when the recruiter
  asks for a portfolio, website, or work samples, or when it best shows the
  relevant work; use LinkedIn or GitHub when that is what they asked for.

## 5. Draft the message

Write the message as plain text, ready to paste.

- No Markdown: no bold, bullets, headings, or link buttons. LinkedIn strips
  them.
- Short paragraphs, one idea each. First person, direct, warm, not gushing.
- Reference at most two concrete CV facts that map to the role's top
  requirements.
- No placeholders. If the company or role name is missing, ask instead of
  writing `[Company]`. If only the recruiter's name is missing, use a neutral
  greeting (`Hi,` / `Olá,`) — never `[Name]`.
- No fabricated metrics, titles, years, domains, or "passion for X".
- End with one clear next step or question.

Channel limits:

| Channel | Shape | Limit |
| --- | --- | --- |
| LinkedIn message | greeting, 2–3 short paragraphs, sign-off | ≤ 150 words |
| LinkedIn connection note | one paragraph, no sign-off | ≤ 300 characters |
| Email | subject line + greeting + 3–4 short paragraphs + sign-off | ≤ 200 words |
| WhatsApp / chat | 2–4 sentences | ≤ 80 words |
| Other | match the channel's normal length | — |

Sign-off: first name only (`Samantha`) for LinkedIn and chat; `Best, Samantha`
for email.

## 6. Self-check before returning

- Every claim traces to the CV or `references/stated-answers.md`.
- The language matches the source, or the answer she gave.
- No placeholders, no Markdown, within the channel limit.
- Salary, timezone, and profile-link answers match the shared facts exactly; no
  ranges, no invented currency, timezone, or URLs.
- The message answers the recruiter's actual questions, in their order.
- Nothing was sent.

## 7. Return

Return three parts, in this order:

1. **Message** — the copy-paste block. For email, start with `Subject: ...`.
2. **Fit check** — verdict, matches, gaps, red flags.
3. **Assumptions and questions** — what you inferred (channel, language,
   contract type), and anything she must confirm before sending.

Do not add commentary inside the copy-paste block. Keep the notes outside it.

## Guardrails

- Never send, post, or schedule the message. The skill only drafts.
- Never invent experience, metrics, salary figures, timezones, availability, or
  visa status.
- Never write a range or a discount for compensation.
- Never claim a specific European timezone or overlap window.
- Never fetch around a login wall, paywall, captcha, or bot check.
- If the role is a weak fit or clearly incompatible, say so before drafting.
- If a link cannot be read, ask for the text instead of guessing.

## Examples

- "Reply to this recruiter" + pasted LinkedIn message → reply mode, LinkedIn,
  mirror language.
- "Write an outreach message for this role: <link>" → outreach mode, fetch the
  link, validate, draft.
- "They asked my salary expectation" + pasted email → reply mode, use the USD or
  BRL figure that matches the contract type.
- "They asked for my portfolio / website" + pasted recruiter message → reply
  mode, include the portfolio URL from `references/stated-answers.md`.

## Interdependencies

None — this skill is self-contained. Its shared facts file
(`references/stated-answers.md`) is also consumed by the `job-form-filler` agent
by path, along with `references/application-answers.md` (long-form bilingual
application answers).
