# Free Deployment

This is a Vite static app. The simplest free deployment targets are Vercel, Netlify, or GitHub Pages.

## Vercel

1. Push this folder to a GitHub repository.
2. Go to Vercel and choose **Add New Project**.
3. Import the repository.
4. Use these settings:
   - Framework: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
5. Deploy.

Vercel will generate a public URL such as:

```text
https://your-project-name.vercel.app
```

## Netlify

1. Push this folder to a GitHub repository.
2. Go to Netlify and choose **Add new site**.
3. Import the repository.
4. Use these settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Deploy.

Netlify will generate a public URL such as:

```text
https://your-project-name.netlify.app
```

## Notes

- This app stores data in the browser through `localStorage`, so every teammate will see their own local copy of the demo data.
- For shared team data, the next step is adding a backend database and authentication.

## Cloudflare Pages

Use **Pages**, not Workers, for this static Vite app.

Cloudflare settings:

- Framework preset: `Vite`
- Build command: `npm run build`
- Build output directory: `dist`
- Deploy command: `npx wrangler pages deploy dist --project-name=finvizgo-finops-platform`

Do not set the deploy command to `npx wrangler deploy`. That command is for Cloudflare Workers and can fail with:

```text
Could not find Vite config file to modify
```

If you named the Cloudflare Pages project differently, replace `finvizgo-finops-platform` with your exact Pages project name:

```bash
npx wrangler pages deploy dist --project-name=YOUR_CLOUDFLARE_PAGES_PROJECT_NAME
```
