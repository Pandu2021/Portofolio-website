# Content Notes (sanitized source of truth)

> Purpose: distilled, **public-safe** facts used to write the website content
> (`packages/content`). Derived from `CV_Public.pdf`, `Resume_Public.pdf` and the
> author's private project summaries, which are **not** stored in this repository.
>
> Rules: no client/partner/brand names, no payment-provider names, no country or
> currency of the client, no contact numbers, no student ID, no grades.

## Identity

- Name: Pandu Wicaksono
- Headline: Full-Stack & Mobile Developer | E-commerce & Business Systems (front-end focus on this site)
- Location: Indonesia (open to remote)
- Links: LinkedIn `linkedin.com/in/pandu-wicaksono-2b8430335` only (no GitHub or Kaggle profile
  link on the site; "Source code" links point to this repository only)
- Languages: Bahasa Indonesia (native), English (basic professional working proficiency)

## Featured project — Restaurant Ordering & Operations Platform (confidential client)

Same level of detail as the public CV — nothing more is published, on purpose.

- Role: Freelance Full-Stack Developer, sole developer, 2025 – present, remote.
- Scope: customer storefront, B2B partner portal, admin console and REST API, spanning 45+ pages;
  Android and Windows print agents.
- Online payments through a third-party gateway with automated reconciliation; configurable pricing
  engine for tax, fees, promotions and delivery.
- B2B ordering channel with role-based access and separate retail and wholesale pricing, replacing
  manual ordering.
- Real-time order tracking, live chat, back-office automation and automatic receipt printing.
- Secure development practices (authentication and authorization, input protection, automated
  security scanning); CI/CD with Docker, GitHub Actions and about 95 automated test files.
- Stack shown on the site: React, TypeScript, Vite, TanStack Query, Zustand, NestJS, Prisma,
  PostgreSQL, Server-Sent Events, Kotlin, Docker, GitHub Actions.
- Never published: client name, screenshots, internal architecture, detailed security mechanisms,
  payment flows or provider names.

## Certifications (Coursera verify IDs; verify URL = `https://coursera.org/verify/<type>/<id>`)

| Certificate                              | Issuer                                  | Date       | Type              | ID           |
| ---------------------------------------- | --------------------------------------- | ---------- | ----------------- | ------------ |
| Meta iOS Developer                       | Meta                                    | 2026-12-09 | professional-cert | JG1QCMZJH6MJ |
| Meta Android Developer                   | Meta                                    | 2026-11-15 | professional-cert | 07M16ACHA8L1 |
| Google Data Analytics                    | Google                                  | 2026-11-04 | professional-cert | 5NTXDWDTS3GC |
| Developing iOS Apps with Swift           | IBM & SkillUp                           | 2026-08-29 | specialization    | 42Y70WC1MYG1 |
| Microsoft Full-Stack Developer           | Microsoft                               | 2026-08-19 | professional-cert | LETMGCJEDKZ5 |
| Google Advanced Data Analytics           | Google                                  | 2026-06-01 | professional-cert | HQXEI1E5QVXK |
| Amazon Junior Software Developer         | Amazon                                  | 2025-08-01 | professional-cert | 6JD47YHV3NUB |
| IBM Full Stack Software Developer        | IBM                                     | 2025-07-24 | professional-cert | 10G55LPP9IPQ |
| Google Cybersecurity                     | Google                                  | 2025-06-26 | professional-cert | J1IVP9N9DTY8 |
| Google UX Design                         | Google                                  | 2025-06-26 | professional-cert | OZCGCY40KSAS |
| Google Digital Marketing & E-commerce    | Google                                  | 2025-06-26 | professional-cert | LZW4EHP26GUL |
| Google Business Intelligence             | Google                                  | 2025-06-25 | professional-cert | A6HI34IB1S4U |
| Capital Market School 2020 (participant) | Investor Club UKSW with IDX, KSEI, KPEI | 2020-07-21 | image only        | –            |

Certificate images live in `apps/portfolio/public/certificates/<slug>.jpg`
(trimmed, max 1600 px wide, progressive JPG q82, metadata stripped; ~110–170 KB each).
Slugs: meta-ios-developer, meta-android-developer, google-data-analytics, ibm-skillup-ios-apps-swift, microsoft-full-stack-developer,
google-advanced-data-analytics, amazon-junior-software-developer, ibm-full-stack-software-developer,
google-cybersecurity, google-ux-design, google-digital-marketing-ecommerce,
google-business-intelligence, capital-market-school-2020.
The capital-market certificate was rendered from the original PDF with the student ID **redacted**
(text removed, name re-centred); the original PDF is not stored in this repository.

## Education

- Bachelor of Economics (S.E.), Management – Financial Management, Universitas Kristen Satya Wacana,
  Salatiga, Sep 2015 – Apr 2021.
- Relevant coursework (from the CV): Finance – Financial Management, Advanced Financial Management,
  International Financial Management, Banking & Financial Institutions, Budgeting, Managerial Accounting,
  Risk Management · Analytics – Business Statistics, Decision-Making Analysis, Corporate Performance Analysis ·
  Business & Technology – Information Technology Applications, Project Management, Strategic Management,
  Marketing Management.
- Academic experience: E-Business Internship (Aug–Dec 2019), Business Plan Project (Jan–Apr 2019), event
  organizing committees (2018–2019). Event and village names are deliberately **not** published (they hint at
  a home location); the student leadership training is left out (low value for developer roles).

## Course projects

Eight hands-on projects from the certificate programs (CV section "Certification Projects"; Local Events
Explorer is intentionally left out) live in
`packages/content/src/data/course-projects.json`. Each one references its certificate(s) by `certificationIds`
(name, issuer and verify link come from `certifications.json`). Little Lemon belongs to the React Native course
that is part of both Meta Android Developer and Meta iOS Developer, so it lists both (one Verify link each, as
on the CV). A program that is not finished yet has `certificationIds: []`, a `program` name and
`status: "in-progress"`. Links to the matching GitHub
repositories (e.g. Salifort-Motors-project-lab-, FullStackBlazorIntegration) are **not** added until those
repositories have been scanned with gitleaks.

## Keyword rule: one keyword, one home

Every skill keyword has exactly one place on the page, so recruiters and ATS parsers never see the same skill
twice under different spellings.

| Where                                  | Role                        | Rule                                                                                                                                                                                                                              |
| -------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Skills** (8 groups)                  | The one list of every skill | Each keyword once across all groups (case-insensitive; "Kotlin" = "Kotlin (Android)")                                                                                                                                             |
| Featured project, course projects      | Evidence                    | Chips only use Skills keywords; at most 5 chips per course project                                                                                                                                                                |
| Tech Lab                               | Demos in this repository    | Chips only use Skills keywords; at most 4 (framework + key tools). Libraries and techniques that only one demo uses (Pinia, Vue Router, React Router, Signals, useReducer…) stay in the demo's description and code, not in chips |
| Certifications                         | Proof                       | No skill lists; course projects link here by id                                                                                                                                                                                   |
| Education → coursework                 | Course names (facts)        | Written as on the transcript, not as skills                                                                                                                                                                                       |
| `meta.keywords` (JSON-LD `knowsAbout`) | Summary for search engines  | Short list (≈20) of the most important keywords                                                                                                                                                                                   |

`packages/content/src/content.test.ts` enforces the first three rows; `scripts/e2e/suites/portfolio.mjs`
checks the rendered page for duplicate skill chips.

Skills only list what a recruiter needs and what is backed by real work: the client project, a certificate, or a
demo in this repository. "Vue" is in Skills (the Vue demo proves it); companion libraries such as Pinia are not
added, because "Vue" already covers the ATS keyword and Pinia is used in one small demo only.

AI tools are listed by **product name** only (GitHub Copilot, Claude Code, ChatGPT, Google Gemini,
Microsoft Copilot), never by model version: versions change every few months, and ATS searches for product
names. Apple Foundation Models is an AI feature the author **built** (iOS), so it belongs to the Mobile group,
not to the AI tools.
