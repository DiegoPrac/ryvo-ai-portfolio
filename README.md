# Ryvo AI Developer Portfolio

Independent portfolio project, not affiliated with Ryvo. Two independently accessible use cases sharing one small Node.js backend. English interface with multilingual support questions.

## Features
- Customer Support Assistant: lexical retrieval from five fictional policy entries, structured model response, displayed retrieved context, escalation when policy is missing. Not an order management system; no real customer channel.
- Waste Sorting Assistant: real multimodal request with image bytes, classification into Organic, Recyclable, Residual, Hazardous or Unknown, rationale and general disposal guidance. Not a trained custom classifier or calibrated accuracy score.

## Setup (Windows PowerShell)
Install Node.js 22 or newer and Git. Open this folder in VS Code.
```powershell
Copy-Item .env.example .env
code .env
```
Create a key using https://aistudio.google.com/apikey and confirm the project is Free Tier. Paste the key after GEMINI_API_KEY= locally in .env, not in chat or GitHub. Do not enable billing for this demo.
```powershell
npm test
npm start
```
Open http://localhost:3000 (support: /support; waste: /waste).
No third-party npm dependencies are required. Stop with Ctrl+C.

## Architecture
Browser -> same-origin Node HTTP endpoints -> input checks -> policy retrieval or image validation -> Gemini generateContent API -> JSON validation -> safe text rendering.
- API key is sent only from server to Google using x-goog-api-key. .env is ignored by Git; source files are not served.
- Requests limited to 3 MB; image bytes to 2 MB; global rate limit 20 requests/minute and 2 concurrent requests. Demo limiter resets on restart and is not a production abuse defense.
- No database or upload retention; Google receives demo inputs and free tier may use them for product improvement.
- Never use actual personal/customer information. Local waste rules vary; do not use the model for hazardous material handling.
- Provider errors are shown honestly; there is no fake fallback.
- Model can be set through GEMINI_MODEL if the free model availability changes.

## Validation
npm test runs automated validation, retrieval, mocked provider contract, error handling and localhost HTTP smoke checks.
A mock is not evidence of model quality. Real inference requires a configured free-tier key and network access.
Manual acceptance tests after setup:
1. Shipping question -> answer should mention 3–5 business days and shipping policy.
2. Ask for an exact order status -> no fabricated status; recommend human review.
3. Ask an unrelated question -> escalate.
4. Upload a clear photo of a plastic bottle -> inspect whether category and guidance are sensible for local rules.
5. Upload a banana peel, battery (do not handle damaged batteries), and a photo of a desk -> inspect expected organic, hazardous and unknown respectively.
6. Try a non-image file and oversized image -> reject.
7. Test narrow browser width and keyboard navigation.
Record actual outputs and discrepancies; do not claim 100% accuracy.

## GitHub (one repository, two apps)
Check that .env is ignored before staging:
```powershell
git init -b main
git check-ignore .env
git add .
git status --short
git commit -m "Build two AI portfolio assistants"
```
Create an empty repository on https://github.com/new named ryvo-ai-portfolio. Do not select Add README. Copy its HTTPS URL:
```powershell
git remote add origin https://github.com/YOUR_USERNAME/ryvo-ai-portfolio.git
git push -u origin main
```
Authenticate via Git Credential Manager if asked, never put access tokens in URLs.

## Deployment: Render Free Web Service
1. Sign in to https://dashboard.render.com and connect your GitHub repository.
2. New > Web Service; choose the repository, Free plan, Node runtime.
3. Build command: npm test; start command: npm start; health check path: /api/health.
4. Add GEMINI_API_KEY as a secret environment variable and GEMINI_MODEL=gemini-3.5-flash-lite. Do not set PORT; Render sets it.
5. Deploy; visit the assigned URL and repeat manual tests. The free service sleeps after idle; cold start may take around a minute.
6. Disable or restrict the demo if quota abuse occurs. Never enable paid billing without deciding to do so.

## References checked 2026-12-10
- https://ai.google.dev/gemini-api/docs/pricing/
- https://ai.google.dev/gemini-api/docs/get-started
- https://ai.google.dev/gemini-api/docs/migrate-to-interactions
- https://render.com/docs/free
- https://render.com/docs/your-first-deploy

## Project status
User screenshots confirmed live Gemini responses on localhost: shipping question returned 3–5 business days, and a photo of stained plastic containers returned Hazardous (precautionary interpretation, not verified chemical identity). Desktop layout visually observed. Broader accuracy testing, mobile QA, GitHub push and deployment remain pending.

