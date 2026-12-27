# Mindful 💜

A responsive, no-build, installable personal CRM. Start with an empty private library, in English or Ukrainian. The app runs as a static website.

## Run locally

Unzip the package. From inside the folder run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Guest mode does not require Firebase. Opening the HTML directly may work for basic previews, but file URLs do not support service workers or reliable microphone/storage behavior. Use localhost or HTTPS.

## Firebase setup

1. Go to https://console.firebase.google.com/ and create a project. Add a Web app (</>), then copy its web configuration.
2. In Authentication → Sign-in method, enable Email/Password. In Authentication → Settings → Authorized domains, add YOUR_USERNAME.github.io and localhost for development.
3. Create a Cloud Firestore database, using production mode. In Firestore → Rules, replace the rules with the contents of the included firestore.rules and publish.
4. Create a Cloud Storage bucket. Firebase Storage requires the Blaze billing plan; review the pricing and set budget alerts before enabling it. In Storage → Rules, replace the rules with the included storage.rules and publish.
5. Mindful uses authenticated SDK getBlob() calls rather than public tokenized download URLs. Edit the included cors.json to use your actual GitHub Pages origin and optionally localhost. With the Google Cloud CLI installed and authenticated to your project, apply it:

```sh
gcloud storage buckets update gs://YOUR_ACTUAL_BUCKET_NAME --cors-file=cors.json
```

Use the exact bucket name shown in Firebase (often PROJECT_ID.firebasestorage.app or PROJECT_ID.appspot.com). CORS is not an authorization mechanism; the Storage rules remain essential.

6. Edit the clearly marked firebaseConfig object near the beginning of the script in index.html. Paste only the Firebase **web app client config**, never an admin service-account credential. Save.
7. Open the app, go to Profile → Login / Register, and create an account. Existing guest records and their files are migrated into a separate account-local cache, then queued for upload. Wait for Synced to cloud before logging out or clearing data. On another browser, log in to the same account.

## GitHub Pages

1. Create a GitHub repository, for example mindful. Put the contents of this package at the repository root (not inside another folder). Include the HTML, manifest, service worker and all three icon files. The rules and CORS files are setup references and need not be published; keep your backups out of the repo.
2. In Settings → Pages, under Build and deployment select Deploy from a branch. Select main and /(root), then Save.
3. Wait for the Pages deployment. Open the link shown there, typically https://YOUR_USERNAME.github.io/mindful/. Enable Enforce HTTPS if offered.
4. Android/Chrome/Edge: open the site and use Profile → Install Mindful when available, or the browser menu → Install app/Add to Home Screen. iOS/iPadOS Safari: Share → Add to Home Screen. Desktop Chrome/Edge: install using the address-bar icon or browser menu.

If updating the app shell, increment VERSION in sw.js before publishing so old cached assets are replaced. The first successful visit must be online.

## Sync and privacy behavior

- Guest text is stored in localStorage and media in IndexedDB. Authenticated local data is separated by Firebase UID. Firestore stores individual person/edge/settings records under users/{uid}/mindful/{record}; media is stored under users/{uid}/media/{fileId}.
- Signed-in edits are queued durably on the current device while offline, then synced when Firebase is reachable. Cloud snapshots update local records; pending local edits take precedence. Concurrent edits to the same person use last-write-wins, not field-level merging. Avoid editing the same profile simultaneously on different devices.
- Cloud media is fetched on demand and cached locally; a second device needs an online first view to make that media available offline. The app shell service worker does not cache Firebase API responses.
- Sign-out hides account data from guest mode, but retains the account's device cache (including unsynced edits). Clear local data while signed in signs out and clears that account's local cache without deleting cloud records. Guest clear is permanent; export a backup first.
- Backups contain readable JSON and base64-encoded media. Store them securely. Import merges by record ID; matching records are replaced, deleted records in backups are skipped. Never commit backups to GitHub. Use a trusted device; Mindful does not encrypt local storage or provide end-to-end encryption.
- The app limits each media file to 50 MiB and each text record to 220,000 JSON characters; browser storage quotas and Firebase billing/limits still apply. Media playback and recording depend on browser codecs and microphone permission. Avoid storing sensitive personal information without permission.
- Firebase rules prevent ordinary unauthenticated or cross-UID access, but project administrators retain backend access. The site shell on GitHub Pages is public; user data is not included in the static files. Test your rules with two disposable accounts before adding sensitive real data.

## Verification

The included code uses Firebase Web modular SDK 10.14.1. A real Firebase project, enabled billing/storage and credentials are required for end-to-end cloud tests. Guest mode requires no cloud configuration.

Official setup references:
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/firestore/security/rules-conditions
- https://firebase.google.com/docs/storage/web/download-files
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Updating an existing Mindful installation (v2)

This package retains the supplied Firebase web configuration, security rules and original interface. Replace the files at the root of the existing GitHub Pages repository (especially index.html and sw.js). Do not create a new Firebase project or change your existing public deployment URL. No new database rules or database migration are required. Open Mindful online once after deploying the update; the service worker cache version is incremented to v2.

- Existing person records, default field data, media, custom sections, links and settings remain compatible.
- New criteria are stored within their existing person record as section-specific items. Default field renames use label overrides; deleted default fields retain an explicit deletion marker, so they do not reappear after reload. Canonical field keys remain stable for date, age, color and search behavior. A removed default can be restored explicitly in its section's edit view.
- My Profile is a reserved person record inside the same private user collection. It initially displays the existing mini-profile name, age and gender and is saved on the first resume edit. It is excluded from Saved people, the ordinary Library search, and Recent profiles. It may be linked to another saved person from its Connected people section.
- Home instant search uses the same matching logic as the Library and includes custom criterion names and values. The previous upcoming dates list remains available, but the Dates in 30 days stat is replaced with My Profile.
- Backup format remains version 1. New criteria and the personal resume are included, with their media. Export a fresh backup before replacing the app files. Existing backups remain importable. Guest personal-resume data is merged into an existing account personal resume on login; populated incoming fields and added criteria take precedence.
- The supplied icon artwork is unchanged. PNG versions are included because the original manifest and offline cache reference PNG filenames.
