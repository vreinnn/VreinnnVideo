# VreinnnVideo Release Site

This folder contains the static product and download page. The page reads the
latest published GitHub Release at runtime; release files are not copied into
this folder.

## Configure the repository

`site-config.json` is configured for `zhafkiell/VreinnnVideo`. Update its owner
or name if you move the repository. The repository must be public for
unauthenticated release lookups to work.

## Publish a release

1. In the VreinnnVideo application workspace, run
   `scripts/export_production_dist.bat` to build the installer.
2. Create a release in this repository and attach the generated Windows
   installer and/or a portable archive. The download page prefers an `.exe`
   installer, then a `.zip` build.
3. Publish the release. The page will display its version, date, and available
   downloads automatically. The application source is not part of this
   distribution-site repository.

## Publish this page with GitHub Pages

The workflow in `.github/workflows/deploy-release-site.yml` deploys this folder
to GitHub Pages on pushes to `main` or `master`, and can also be started
manually. In the repository settings, set **Pages → Build and deployment →
Source** to **GitHub Actions**.

The page uses GitHub's public Releases API and needs no API token. If there are
no published releases yet, it shows a link to the repository's releases page.
