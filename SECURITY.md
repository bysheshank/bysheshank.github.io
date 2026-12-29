# Portfolio release checklist

Report security issues privately using the email link on the portfolio. Please do not post passwords, keys or visitor details in an issue.

## Publishing

1. Use a branch and a pull request. Review changes to links, analytics, content policies and workflows.
2. When CSS or JavaScript changes, run `python3 scripts/integrity.py` and commit the regenerated HTML in the same change. The browser will reject mismatched assets.
3. Run `python3 -B scripts/security_check.py`. With Chrome installed, run `python3 -B tests/check_browser.py` to check a temporary local page. GitHub Actions also runs these tests.
4. Check the security workflow and the Code scanning results in GitHub. Keep action revisions pinned and review Dependabot updates before merging.
5. Verify the Pages deployment. Confirm the gallery, artwork, privacy choices and contact links after release.

## Restoring a snapshot

Use a known-good copy from before the incident. Download the bysheshank ZIP from the corresponding successful GitHub Actions run, or use an independent offline copy. Keep the hidden .github directory. Extract into a new empty directory. Compare the contents and review the scripts and workflows before executing them. Re-run the integrity checks above. Restore reviewed files on a new branch, then merge through the usual checks. Confirm the new deployment on GitHub Pages.

Each snapshot contains tracked files at a single revision. It does not contain account credentials, settings, Git history, or the full backup of any outside service. Check for compromise, revoke exposed credentials, and recheck account access, branch rules, installed apps and Pages settings separately.
