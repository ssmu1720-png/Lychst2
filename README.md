# Lyrihost — Google Cloud Hosting Control Plane

Full-stack TypeScript control plane (`React + Vite + Express + WebSockets + SQLite WAL + Cloud Firestore`) for deploying and managing 24/7 bots and Node.js web apps (WhatsApp Baileys, Discord, Telegram, Slack, Vite/Next/Express) with M-Pesa STK Push coin billing and Google Cloud Firestore sync.

## Hosting on Google Cloud

### Option A: Google Cloud Run (Containers, Always-On CPU)
Because bots and child web servers run as long-lived background processes, deploy Cloud Run with **always-on CPU** (`--no-cpu-throttling`), **`--min-instances=1`**, **`--max-instances=1`** (single instance owns live child processes & SQLite), and **`--port=8080`**:

```bash
gcloud builds submit --config=cloudbuild.yaml --substitutions=_REGION=europe-west2,_SERVICE=lyrihost
```

To persist SQLite and cloned bot sessions across Cloud Run revisions, mount a Cloud Storage bucket volume at `/mnt/lyrihost` and set `LYRIHOST_VOLUME_MOUNT_PATH=/mnt/lyrihost`:

```bash
gcloud run services update lyrihost \
  --region=europe-west2 \
  --add-volume=name=lyrihost-data,type=cloud-storage,bucket=YOUR_GCS_BUCKET \
  --add-volume-mount=volume=lyrihost-data,mount-path=/mnt/lyrihost \
  --set-env-vars=LYRIHOST_VOLUME_MOUNT_PATH=/mnt/lyrihost
```

### Option B: Google Compute Engine (GCE VM + Persistent Disk)
Run the included `Dockerfile` directly on a Compute Engine VM (`e2-small` or `e2-medium`) with an attached Persistent Disk mounted at `/mnt/lyrihost` for native POSIX SQLite WAL + fast `node_modules` disk I/O and zero instance sleeping:

```bash
docker build -t lyrihost .
docker run -d --name lyrihost --restart unless-stopped \
  -p 80:8080 \
  -e PORT=8080 \
  -e LYRIHOST_VOLUME_MOUNT_PATH=/mnt/lyrihost \
  -e GCP_PUBLIC_DOMAIN=your-domain.com \
  -v /mnt/lyrihost:/mnt/lyrihost \
  lyrihost
```

### Environment Variables & Custom Domains
- **Public Host Auto-Detection**: Lyrihost automatically detects its `*.run.app` / `*.a.run.app` or mapped custom domain from live requests, or you can set `GCP_PUBLIC_DOMAIN` / `APP_URL` directly (or update it under **Settings → App Custom Domain / Google Cloud Domain**).
- **Email Delivery on Google Cloud**: Outbound SMTP ports are restricted on Cloud Run/GCE by default—set `BREVO_API_KEY` + `BREVO_FROM_EMAIL` (HTTPS port 443) or `RESEND_API_KEY` with a verified custom domain.
- **Firebase Authorized Domain**: Add your `*.run.app` or custom domain under **Firebase Console → Authentication → Settings → Authorized domains** so **Connect Google Cloud Sync (Firestore)** works on your live URL.
