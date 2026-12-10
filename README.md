## Track Hub Registry (frontend)

[![Dependency Compatibility Check](https://github.com/Ensembl/thr_frontend/actions/workflows/dep_check.yml/badge.svg)](https://github.com/Ensembl/thr_frontend/actions/workflows/dep_check.yml)

### Prerequisites

* [node 16+](https://nodejs.org/en/download/)

### Local deployment

Running the frontend for the first time:

```
git clone https://github.com/Ensembl/thr_frontend.git
cd thr_frontend
npm install
npm start
```

> You can start the app afterward by simply using `npm start`

### Registration verification (hCaptcha)

Set `REACT_APP_HCAPTCHA_SITEKEY` in `.env.local` to the public site key from your
hCaptcha dashboard. Restart the development server after changing it; production
builds need this value at build time. Never put the hCaptcha secret in the frontend.
Without a site key, registration is disabled with an explanatory message.

The backend must be deployed with matching `HCAPTCHA_SITEKEY` and
`HCAPTCHA_SECRET` values. Registration submits `hcaptcha_token` with the JSON
payload, and the backend verifies it before creating an account.

For local development, use hCaptcha's documented test key pair on both services
and a supported local hostname (see https://docs.hcaptcha.com/#local-development).
Never use test keys in production.

For Docker builds, pass `--build-arg REACT_APP_HCAPTCHA_SITEKEY=your-public-site-key`.
For GitLab CI, set the `REACT_APP_HCAPTCHA_SITEKEY` CI variable; the pipeline passes
it to the Docker build. Configure both services before deploying these changes,
as registration requires hCaptcha immediately.
