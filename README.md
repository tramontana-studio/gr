# giampieroriggio.com theme

WordPress block theme "giampiero" for https://giampieroriggio.com/new/.

- Built and tested on the local WordPress Studio site (localhost:8883), where this folder is
  `wp-content/themes/giampiero`.
- Every push to `main` uploads the theme over SFTP to `/new/wp-content/themes/giampiero` on IONOS
  (`.github/workflows/deploy.yml`). Only theme files go up: pages, media and the database are not touched.
- Secrets (Settings > Secrets and variables > Actions): `IONOS_SFTP_HOST`, `IONOS_SFTP_USER`,
  `IONOS_SFTP_PASSWORD`. Variable `DEPLOY_ON_PUSH` = `true` turns on real deploys on push
  (without it a push only does a dry run).

The static homepage copy that used to live here (GitHub Pages) is retired; it is in the history before this commit.
