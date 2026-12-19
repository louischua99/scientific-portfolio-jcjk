# Joash Chu · Scientific Portfolio 

One Netlify site serves the public portfolio at `/` and a GitHub sign-in screen at `/editor`. Only the two configured GitHub users can access the editor. Keep this repository private if you also want the editor source and version history private. Anyone with repository write access can change code directly, so restrict collaborators to trusted maintainers.

## 1. Start on GitHub

1. Back up any previous edits first. In the old editor choose **Files → Download draft**, or save your latest public v5 or v5.1 index.html. Do not upload personal drafts to GitHub.
2. Use [New repository](https://github.com/new) under a personal account. Choose a name such as `jxxx-portfolio`, select **Private**, enable **Add README** and click **Create repository**. Use a new repository to leave an existing v5.1 site untouched. The default branch must be `main`.
3. Unzip the package. In the repository choose **Add file → Upload files**. Drag all the extracted files and folders in together. Keep `netlify.toml`, `package.json`, `portfolio.json` and `build.mjs` at the top level. Check that `netlify/functions/studio.mjs`, `studio/` and `test/` retain their folder structure. Commit to main. No GitHub Pages setup is needed.
4. Go to **Settings → Collaborators → Add people**. Invite the second editor, who must accept. Both accounts must be able to commit to main. This release does not implement a pull-request workflow.
5. Look up each account at `https://api.github.com/users/USERNAME`. Copy the numeric **id** near the top, not the node_id. Keep these two numbers for Netlify.

## 2. Connect Netlify

1. In [Netlify](https://app.netlify.com/start), choose **Add new project → Import a Git repository → GitHub**. Authorise Netlify for just this repository and select it. Use the GitHub account that owns the repository for this setup.
2. Keep the base directory blank, production branch `main`, build command `npm run build`, publish directory `dist` and functions directory `netlify/functions`. The included configuration supplies the build and folder settings. Netlify installs dependencies. This requires Git-connected deployment. A static drag-and-drop deployment cannot run the editor.
3. Publish the project. Choose your final project name before configuring GitHub. Copy the production HTTPS address ending in .netlify.app, with no trailing slash. The public page starts with the supplied v5.1 content. The editor will show a setup notice until step 4. Keep the project private during setup if possible. Check project visibility before sharing the public site.

## 3. Create a GitHub App for editor sign-in

This is separate from Netlify’s GitHub connection. Under the same GitHub owner account go to [Developer settings → GitHub Apps](https://github.com/settings/apps) and choose **New GitHub App**.

| Setting | Value |
| --- | --- |
| App name | Choose an unused name, e.g. Joash Portfolio Studio plus your handle |
| Homepage URL | Your production address, e.g. https://YOUR-SITE.netlify.app |
| Callback URL | https://YOUR-SITE.netlify.app/editor/callback |
| Expire user authorisation tokens | Keep enabled |
| Request user authorisation during installation, device flow, setup URL | Leave off or blank |
| Webhook → Active | Untick |
| Repository permissions → Contents | Read and write |
| Metadata | Read-only, automatic |
| Other permissions and event subscriptions | None |
| Where can this app be installed? | Only on this account |

Click **Create GitHub App**. On the app's General page, copy **Client ID** and choose **Generate a new client secret**. Save the secret securely when shown. You do not need an App ID, private key or personal access token. Under **Install App**, install on the owner account, select **Only select repositories** and choose this one repository. Each editor authorises the app on their first visit.

## 4. Set six variables in Netlify

Open **Project configuration → Environment variables**. Add the six names below individually. Use production values with Functions access. If scope selection is unavailable, use the default all scopes. Keep secrets out of preview builds and untrusted branches. Never commit them or share screenshots showing values.

| Name | Value |
| --- | --- |
| PORTFOLIO_ORIGIN | Production HTTPS origin only, e.g. https://YOUR-SITE.netlify.app |
| PORTFOLIO_REPO | OWNER/REPOSITORY, e.g. yourhandle/joash-portfolio |
| EDITOR_IDS | One or two numeric GitHub IDs separated by a comma |
| GH_CLIENT_ID | GitHub App client ID |
| GH_CLIENT_SECRET | GitHub App client secret, mark as secret if offered |
| SESSION_KEY | New 64-character random hex key, mark as secret if offered |

On a Mac, open Terminal, run `openssl rand -hex 32` and copy just the output to SESSION_KEY. Use a fresh key for this site. Do not paste credentials into chat, source code or a shared file.

Choose **Deploys → Trigger deploy → Deploy project** after saving. Changes to environment variables need a fresh deployment. The app uses the production address only. Disable deploy previews and branch deploys unless you intentionally use them with separate settings. Keep the trusted production branch under your control.

## 5. Test and hand over

1. Visit the production URL in a private window. Once ready, ensure Netlify **Project visibility** is public so visitors, including Joash, can access the site. The portfolio has no editor link. A visitor entering `/editor` sees sign-in. The protected editor is served only after verification.
2. Sign in at `/editor` and approve GitHub access. Check both accounts separately. If updating v5.1, use **Files → Import file** and select your saved HTML or JSON. Review it before publishing.
3. Make a small change, choose **Publish → Confirm publish**, then wait for **Live on Netlify**. Confirm a commit changing only `portfolio.json` on GitHub and verify the public page in a fresh tab. Repeat with Joash’s account. Netlify can hold private-repository builds for unrecognised contributors. Check Deploys and approve a trusted author where permitted. Ongoing approval or an eligible team plan may be required.
4. **History → Restore** loads earlier content as a local draft. Publishing it creates a new commit. History covers changes to portfolio.json in this repository, not old HTML versions or application code.
5. Give owner the public address and the same address with `/editor` appended. Each person uses their own GitHub login. No Netlify credentials are needed for everyday editing.

## Editorial notes

- Drafts are stored in this browser, separately by account. They do not sync. Back up via Files before switching browsers. On shared devices, choose clear draft when signing out. The four-hour session ends independently of your GitHub login.
- **06 / LinkedIn updates** opens supported posts as embeds. Direct links and cards remain available. Embeds depend on LinkedIn. **07 / Contact** supports a photo, zoom and cropping. The resized photo is public, including the area hidden by cropping. **09 / Appearance** contains light and dark colours, six presets and type controls.
- Posts hidden in the editor stay in the local draft and are omitted from new public content. Previously published details can remain in Git history and prior deploys. Do not enter confidential data.
- **Files → Download HTML** creates a portable public copy. The Netlify build generates the live page. Do not manually replace the published HTML.
- If another editor publishes first, save a draft backup, reload the latest content and reapply only your edits. Restoring an older whole draft can overwrite newer content once you confirm publication.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| No page or editor route | Confirm the repository root contains netlify.toml, deploy logs show the build and studio function, and you are using the production address. |
| Setup incomplete | Check all six variables, the HTTPS origin with no slash, 64 hex characters in SESSION_KEY and numeric IDs. Redeploy. |
| GitHub sign-in error | Match the GitHub App callback and Netlify address exactly. Use the client ID and secret from the same app. Allow first-party cookies. |
| Access denied | Confirm the numeric ID, the invitation acceptance, app installation on the correct repository and Contents permission. |
| GitHub saved but site unchanged | Check Deploys for build failures, approvals, limits or a newer commit. The editor checks the production release marker for about 2½ minutes. |
| Rename the project | Update both GitHub App URLs and PORTFOLIO_ORIGIN, redeploy and sign in again. |
| Remove access | Remove the account ID and repository collaborator, rotate SESSION_KEY and redeploy. Revoke GitHub App access as needed. |

## Developer notes

Use Node 22 or later. Run `npm ci`, `npm run build`, then `npm test`. Tests use simulated GitHub responses and no real credentials. Build outputs are dist/index.html, dist/release.json and studio/private.html. Only dist is public. The function bundles the generated editor outside dist. Do not commit build outputs, secrets or node_modules.

[GitHub App registration](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app) · [GitHub authorisation](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app) · [Netlify Git import](https://docs.netlify.com/start/quickstarts/deploy-from-repository/) · [Netlify function variables](https://docs.netlify.com/build/functions/environment-variables/) · [Deploy permissions](https://docs.netlify.com/deploy/deploy-overview/)
