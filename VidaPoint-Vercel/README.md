# VidaPoint on Vercel

Upload the contents of this folder to the root of your GitHub repository. In Vercel, choose **Add New → Project**, import the repository, keep the detected **Next.js** settings, and select **Deploy**. If you upload the enclosing folder inside another repository, set **Root Directory** to that folder.

## How submissions work

The homepage, form and same-origin API route run on Vercel. The route forwards submissions to VidaPoint’s existing public intake service at `vidapoint-coverage.julianyepesosorio69.chatgpt.site/api/leads`. Keep that service online. It validates the form, creates the tagged GoHighLevel contact and handles duplicate submissions. Vercel needs no CRM key or separate database for this setup. Preview deployments also connect to the live intake service.

## Domain and QR code

The QR image at `/form-qr.png`, sitemap, and canonical links use Vercel’s production domain. If you want to choose a different public domain, set `SITE_URL` to its full HTTPS origin and redeploy. Existing printed codes continue to use the address originally encoded in them.

## Local preview

With Node.js 22 installed, run `npm ci` and `npm run dev`. Open the local URL printed in the terminal. Run `npm run build` for a production build. Local form submissions also reach the live intake backend.
