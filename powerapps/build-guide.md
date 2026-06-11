# Power Apps Build Guide

Use this guide to build the SharePoint-embedded canvas app from the included list schema and seed data.

Microsoft references:

- Power Apps web part for SharePoint: https://support.microsoft.com/en-us/office/use-the-power-apps-web-part-6285f05e-e441-408a-99d7-aa688195cd1c
- SharePoint connection for canvas apps: https://learn.microsoft.com/en-us/power-apps/maker/canvas-apps/connections/connection-sharepoint-online

## Canvas App Setup

Create a landscape canvas app named `Service Estimator`.

Connect these SharePoint lists as data sources:

- `ServiceCatalog`
- `ServiceTiers`

Use one screen named `scrEstimator`.

## App.OnStart

```powerfx
ClearCollect(
    colCatalog,
    SortByColumns(
        Filter(ServiceCatalog, Active = true),
        "DisplayOrder",
        SortOrder.Ascending
    )
);

ClearCollect(
    colTiers,
    SortByColumns(
        ServiceTiers,
        "SortOrder",
        SortOrder.Ascending
    )
);

ClearCollect(colCategories, {Value: "All"});
Collect(colCategories, Sort(Distinct(colCatalog, Category), Value));

Clear(colCart);
Set(varSelectedCategory, "All");
Set(varExportText, "");
```

Run `App.OnStart` after connecting the lists.

## Screen Layout

Use a single screen optimized for a SharePoint one-column section:

- Header container: title, short status labels, reset action.
- Left/main container: search box, category gallery, service gallery.
- Right container: cart gallery, totals, notes, export summary.

Recommended dimensions:

- App size: landscape.
- Cart container width: about 360 to 420 px.
- Service gallery: flexible height, 2 columns on wide layouts if desired.
- Keep cards compact with 6 to 8 px corner radius.

## Controls

Suggested control names:

| Control | Purpose |
| --- | --- |
| `txtSearch` | Search services by title or category. |
| `galCategories` | Category tabs. |
| `galServices` | Active services matching search and category. |
| `drpTier` | Tier selector inside each service card. |
| `txtQty` | Quantity input inside quantity-enabled service cards. |
| `btnAdd` | Adds selected service and tier to cart. |
| `galCart` | Selected estimate lines. |
| `txtNotes` | Request notes included in export. |
| `txtExport` | Multiline text field showing copy-ready estimate. |
| `btnBuildExport` | Regenerates export text. |
| `btnReset` | Clears cart, notes, and export text. |

## Category Gallery

`galCategories.Items`

```powerfx
colCategories
```

`galCategories.OnSelect`

```powerfx
Set(varSelectedCategory, ThisItem.Value)
```

Selected visual state can compare:

```powerfx
ThisItem.Value = varSelectedCategory
```

## Service Gallery

`galServices.Items`

```powerfx
SortByColumns(
    Filter(
        colCatalog,
        (varSelectedCategory = "All" || Category = varSelectedCategory) &&
        (
            IsBlank(txtSearch.Text) ||
            StartsWith(Title, txtSearch.Text) ||
            StartsWith(Category, txtSearch.Text)
        )
    ),
    "DisplayOrder",
    SortOrder.Ascending
)
```

Inside each service card:

`drpTier.Items`

```powerfx
SortByColumns(
    Filter(colTiers, ServiceKey = ThisItem.ServiceKey),
    "SortOrder",
    SortOrder.Ascending
)
```

`txtQty.Visible`

```powerfx
ThisItem.QuantityMode <> "None"
```

`txtQty.Default`

```powerfx
"1"
```

`btnAdd.OnSelect`

```powerfx
With(
    {
        selectedService: ThisItem,
        selectedTier: drpTier.Selected,
        selectedQty: If(
            ThisItem.QuantityMode = "None",
            1,
            Max(1, RoundDown(Value(txtQty.Text), 0))
        ),
        existingLine: LookUp(
            colCart,
            ServiceKey = ThisItem.ServiceKey && TierKey = drpTier.Selected.TierKey
        )
    },
    If(
        IsBlank(existingLine),
        Collect(
            colCart,
            {
                ServiceKey: selectedService.ServiceKey,
                ServiceName: selectedService.Title,
                Category: selectedService.Category,
                QuantityMode: selectedService.QuantityMode,
                QuantityUnit: selectedService.QuantityUnit,
                ReviewRequired: selectedService.ReviewRequired,
                TierKey: selectedTier.TierKey,
                TierName: selectedTier.TierName,
                Price: selectedTier.Price,
                BillingFrequency: selectedTier.BillingFrequency,
                Quantity: selectedQty
            }
        ),
        Patch(
            colCart,
            existingLine,
            {
                Quantity: If(
                    selectedService.QuantityMode = "None",
                    1,
                    existingLine.Quantity + selectedQty
                )
            }
        )
    )
);
Set(varExportText, "")
```

## Cart Gallery

`galCart.Items`

```powerfx
colCart
```

Line amount label:

```powerfx
If(
    IsBlank(ThisItem.Price) || ThisItem.BillingFrequency = "TBD",
    "TBD",
    Text(ThisItem.Price * ThisItem.Quantity, "$#,##0") & " " & ThisItem.BillingFrequency
)
```

Review flag visible:

```powerfx
ThisItem.ReviewRequired || IsBlank(ThisItem.Price) || ThisItem.BillingFrequency = "TBD"
```

Quantity input in cart visible:

```powerfx
ThisItem.QuantityMode <> "None"
```

Quantity input `OnChange`:

```powerfx
Patch(
    colCart,
    ThisItem,
    {Quantity: Max(1, RoundDown(Value(Self.Text), 0))}
);
Set(varExportText, "")
```

Remove action:

```powerfx
Remove(colCart, ThisItem);
Set(varExportText, "")
```

## Totals

Monthly total label:

```powerfx
Text(
    Sum(
        Filter(
            colCart,
            BillingFrequency = "Monthly" && !IsBlank(Price)
        ),
        Price * Quantity
    ),
    "$#,##0"
) & " / month"
```

One-time total label:

```powerfx
Text(
    Sum(
        Filter(
            colCart,
            BillingFrequency = "One-time" && !IsBlank(Price)
        ),
        Price * Quantity
    ),
    "$#,##0"
)
```

Review count label:

```powerfx
CountRows(
    Filter(
        colCart,
        ReviewRequired || IsBlank(Price) || BillingFrequency = "TBD"
    )
)
```

## Export Summary

`btnBuildExport.OnSelect`

```powerfx
Set(
    varExportText,
    "Service Estimate" & Char(10) &
    "Generated: " & Text(Now(), "[$-en-US]m/d/yyyy h:mm AM/PM") & Char(10) &
    Char(10) &
    "Items" & Char(10) &
    Concat(
        colCart,
        "- " & ServiceName &
        " - " & TierName &
        If(QuantityMode = "None", "", " (" & Quantity & " " & QuantityUnit & ")") &
        ": " &
        If(
            IsBlank(Price) || BillingFrequency = "TBD",
            "TBD",
            Text(Price * Quantity, "$#,##0") & " " & BillingFrequency
        ) &
        If(
            ReviewRequired || IsBlank(Price) || BillingFrequency = "TBD",
            " [Review required]",
            ""
        ) &
        Char(10)
    ) &
    Char(10) &
    "Monthly total: " &
    Text(
        Sum(Filter(colCart, BillingFrequency = "Monthly" && !IsBlank(Price)), Price * Quantity),
        "$#,##0"
    ) &
    Char(10) &
    "One-time total: " &
    Text(
        Sum(Filter(colCart, BillingFrequency = "One-time" && !IsBlank(Price)), Price * Quantity),
        "$#,##0"
    ) &
    Char(10) &
    "Review items: " &
    CountRows(Filter(colCart, ReviewRequired || IsBlank(Price) || BillingFrequency = "TBD")) &
    Char(10) &
    Char(10) &
    "Notes" & Char(10) &
    Coalesce(txtNotes.Text, "None") &
    Char(10) &
    Char(10) &
    "Disclaimer: This estimate is for planning only and is not a quote or approval. Final scope and pricing require team review."
)
```

Set `txtExport.Mode` to multiline and `txtExport.Default` to:

```powerfx
varExportText
```

For v1, the export surface is copy-ready text. Avoid saving request records or sending email until a later version explicitly adds intake workflow.

## Reset

`btnReset.OnSelect`

```powerfx
Clear(colCart);
Reset(txtSearch);
Reset(txtNotes);
Set(varSelectedCategory, "All");
Set(varExportText, "")
```

## Embed In SharePoint

1. Publish the canvas app.
2. Share the app with the intended users or a security group.
3. Grant those users read access to `ServiceCatalog` and `ServiceTiers`.
4. Edit the SharePoint page.
5. Add the Power Apps web part.
6. Paste the app ID or web link.
7. Use a single-column section for the landscape app.
8. Resize the web part so the cart and export panel are visible.

Embedding the app does not automatically grant app permissions, so app sharing and list permissions must be handled separately.
