# AI Lab — AI Developer Portfolio

Two independent, functional AI prototypes for customer experience and sustainability, built with JavaScript, Node.js and Gemini. This is a personal portfolio project, not affiliated with Ryvo.

## Live demo

- **[AI Lab overview](https://ryvo-ai-portfolio-production.up.railway.app/)**
- **[Customer Support Assistant](https://ryvo-ai-portfolio-production.up.railway.app/support)**
- **[Waste Sorting Assistant](https://ryvo-ai-portfolio-production.up.railway.app/waste)**

[![Tests](https://github.com/DiegoPrac/ryvo-ai-portfolio/actions/workflows/test.yml/badge.svg)](https://github.com/DiegoPrac/ryvo-ai-portfolio/actions)

The demo runs on Railway within its available free/trial credits. Availability is subject to hosting and Gemini quotas.

## Projects

| Customer Support Assistant | Waste Sorting Assistant |
|---|---|
| Text AI with policy-context retrieval | Multimodal AI with image inputs |
| Chat UI, retrieved policy cards, human-review recommendation | Drag-and-drop upload, category badges, visual reasoning and disposal guidance |
| Fictional store policies: shipping, returns, refunds, tracking and support | Organic, Recyclable, Residual, Hazardous and Unknown |

Questions are answered independently; the chat transcript is displayed within the current page session. No actual order database or human support channel is connected. Image classifications are model estimates, not chemical identification or calibrated accuracy.

## Architecture

```mermaid
flowchart LR
  UI[Browser UI] --> API[Node.js REST API]
  API --> V[Input validation and rate limiting]
  V --> K[Policy retrieval]
  V --> I[Image validation]
  K --> G[Gemini generateContent]
  I --> G
  G --> R[Structured response validation]
  R --> UI
```

- HTML, CSS and JavaScript frontend with responsive layout.
- Node.js HTTP server with same-origin JSON endpoints.
- Gemini Flash-Lite, structured JSON output and server-side credentials.
- Keyword-based context retrieval from five demo policies (not vector search).
- No third-party runtime npm dependencies, database or upload retention.
- Demo protections: 3 MB request limit, 2 MB image limit, 20 API requests/minute globally, and two concurrent requests. These are in-memory demo controls, not production-grade abuse prevention.
- Inputs are sent to Gemini; use fictional questions and non-sensitive images. Free-tier content may be used by the provider to improve products.

## Run locally (Windows PowerShell)

Install Node.js 22+ and Git. Clone the repository, then:

```powershell
git clone https://github.com/DiegoPrac/ryvo-ai-portfolio.git
cd ryvo-ai-portfolio
Copy-Item .env.example .env
code .env
```

Create a key at [Google AI Studio](https://aistudio.google.com/apikey). Use an eligible free-tier project and configure GEMINI_API_KEY locally. The .env file is ignored by Git; never share or commit it.

```powershell
npm test
npm start
```

Open http://localhost:3000. No dependency installation is needed.

## Validation

| Check | Observed result |
|---|---|
| Automated suite | 10/10 passed in initial unrestricted local run |
| Customer support – localhost and Railway | Live model returned the demo shipping policy: 3–5 business days |
| Return policy – localhost | Live model returned 14-day return window |
| Tracking – localhost | Live model referred to the shipping confirmation email |
| Waste sorting – localhost and Railway | Live model classified stained plastic containers as potentially hazardous; chemical identity was not established |
| Redesigned desktop interface | Verified in the browser on both applications |

Automated tests cover retrieval, validation, mocked provider contracts, error handling and HTTP smoke checks. Nine passed again after changes; the local HTTP smoke test was blocked by execution-environment network restrictions. GitHub Actions is configured for CI. Model accuracy across diverse cases and mobile usability still require broader evaluation.

## Actual deployment — Railway

1. Connect this GitHub repository to a Railway service.
2. Set GEMINI_API_KEY as a secret service variable and GEMINI_MODEL to gemini-3.5-flash-lite.
3. Use npm start as the startup command. Railway provides PORT automatically.
4. Generate a public domain in the service networking settings.
5. Test /api/health and perform both live demo checks.

Keep the hosting and Gemini account on free/trial tiers and monitor usage. Render is an alternative, but it requested payment-card verification during this project's setup.

## Limitations and next steps

- Expand the demo knowledge base and evaluate retrieval quality.
- Add a representative labeled image evaluation set; do not infer model accuracy from one image.
- Test mobile layouts and keyboard interaction across devices.
- For production, add authentication, durable rate limiting, monitoring, stronger upload decoding and locally verified waste guidance.

## References

- [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing/)
- [Gemini API getting started](https://ai.google.dev/gemini-api/docs/get-started)
- [Railway Free plan](https://docs.railway.com/pricing/free-plan)
