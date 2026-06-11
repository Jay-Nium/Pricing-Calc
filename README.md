# SharePoint Power Apps Service Estimator

This workspace contains a practical build kit for a SharePoint-embedded Power Apps service estimator.

## What Is Included

- `sharepoint/ServiceCatalog.csv`: starter service catalog rows for SharePoint or Microsoft Lists.
- `sharepoint/ServiceTiers.csv`: starter tier and price rows linked by `ServiceKey`.
- `sharepoint/list-schema.md`: exact list columns, types, and import notes.
- `sharepoint/provision-sharepoint-lists.ps1`: optional PnP.PowerShell script to create/update the lists from the CSVs.
- `powerapps/build-guide.md`: screen layout, controls, formulas, and embed steps for Power Apps.
- `prototype/index.html`: runnable browser prototype of the estimator experience.
- `prototype/estimator-core.js`: shared estimator data and calculation logic.
- `tests/estimator-core.test.js`: Node tests for cart math and export behavior.
- `tests/prototype-smoke.js`: optional Playwright smoke test for the browser prototype.

## Quick Prototype

Open `prototype/index.html` in a browser. It runs without a build step or server.

## Power Apps Target

The production target is a landscape canvas app embedded into a SharePoint page with the Power Apps web part. The app uses SharePoint Lists as the editable catalog source and keeps v1 export-only: users can copy the generated estimate summary, but no request records, emails, approvals, or flows are created.

## Optional SharePoint Provisioning

If your machine has PnP.PowerShell installed and you have permissions to the target site, run:

```powershell
.\sharepoint\provision-sharepoint-lists.ps1 -SiteUrl "https://yourtenant.sharepoint.com/sites/yoursite"
```

Otherwise, create the two lists from `sharepoint/list-schema.md` and import the CSV files manually.

## Verification

Run the core estimator tests with Node:

```powershell
node .\tests\estimator-core.test.js
```

If Playwright is installed in your local Node environment, run the browser smoke test:

```powershell
node .\tests\prototype-smoke.js
```

## Notes

- Prices are placeholders. Replace them in `ServiceTiers` before sharing widely.
- Blank prices are treated as `TBD` and are excluded from totals.
- Items marked review-required are visibly flagged in the cart and export summary.
- App users must be granted access to both the Power Apps canvas app and the SharePoint lists.
