# Joash Chu · Research portfolio v5

The two HTML files work without a build step. The public portfolio includes the animated phage, reading modes, research, publications, academic timeline, LinkedIn cards, contact information and FAQ.

## Try it locally

Open editor.html in a browser. It includes the original v5 content for offline use. Choose a section, edit a field and review the preview. The preview switches reading mode when you focus a scientific or plain language field. On a phone, tap Preview and then Back to editor.

Use **Files → Import file** to open a newer v5 index.html or a draft backup. When opened directly from disk, the editor cannot automatically read another local file.

## Set up GitHub Pages

1. Put index.html and editor.html side by side in the root of the repository on the main branch. Upload the extracted files. Keep draft backups out of the repository.
2. In the repository, open **Settings → Pages**. Under Build and deployment, choose **Deploy from a branch**, select **main** and **/ (root)**, and save. If Pages is already configured, use its existing publishing folder and branch.
3. After deployment, open the Pages address shown in Settings. For a project site, the address is normally `https://USERNAME.github.io/REPOSITORY/`. Bookmark `https://USERNAME.github.io/REPOSITORY/editor.html` for editing. Keep the project name in both URLs. For an account site, omit the repository segment.
4. Give Joash repository write access if he will publish his own updates. Anyone able to visit the editor URL can make a local draft. GitHub controls who can commit a change.

The public site has no editing controls. To keep the editor off the public web, upload only index.html and give Joash the editor file separately. In that case, import the current public file at the start of each editing session.

## Make an update

1. Open the hosted editor. It loads the published content from the adjacent index.html and checks for a saved draft in this browser. If the two versions diverge, download a backup before choosing one.
2. Use **Edit section** to change the content. Open a publication to edit, reorder or remove it. Supply a DOI for each paper. Research topics keep their three illustrations in order. Review both reading modes, the FAQ and contact details before publishing.
3. Drafts save locally. **Files → Download draft** creates a portable JSON backup. Anyone using the same browser profile may be able to see local drafts. Keep sensitive information out of drafts. Hidden posts are excluded from the exported page.
4. Choose **Export for GitHub → Download index.html**. Keep the exact filename. Check the downloaded page in a browser.
5. Open the repository on GitHub. In the publishing folder, select **Add file → Upload files**, replace index.html and commit the change. Follow the repository's pull request process if required. Leave editor.html unchanged.
6. Check the public URL after deployment. To restore a prior version, restore the earlier index.html from Git history and commit it.

The editor does not request a GitHub token. Saving or downloading a draft cannot publish the page. Use the editor for content changes, since exporting rebuilds the page from its embedded layout. If you change the layout in code, update the editor template as well.

LinkedIn embeds require an internet connection and may be unavailable because of privacy settings. Each card also includes a direct link.

[GitHub Pages configuration](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Uploading files on GitHub](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
