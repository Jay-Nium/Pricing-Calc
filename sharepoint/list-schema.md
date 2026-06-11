# SharePoint List Schema

Create two SharePoint lists or Microsoft Lists in the same site that will host the Power Apps canvas app.

## ServiceCatalog

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| ServiceKey | Single line of text | Yes | Stable unique key. Example: `tableau-license`. |
| Title | Single line of text | Yes | Display name shown in the app. |
| Category | Single line of text | Yes | Used for category tabs. |
| Description | Multiple lines of text | No | Short service description. |
| Active | Yes/No | Yes | Only active services appear in the app. |
| QuantityMode | Choice or single line of text | Yes | Use `None`, `Optional`, or `Required`. V1 uses `None` and `Optional`. |
| QuantityUnit | Single line of text | No | Example: `User`, `Database`, `TB`, `Pipeline`. |
| ReviewRequired | Yes/No | Yes | Flags the line for team review. |
| DisplayOrder | Number | Yes | Sort order for catalog display. |

Recommended list view: sort by `DisplayOrder` ascending, then `Title` ascending.

## ServiceTiers

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| ServiceKey | Single line of text | Yes | Must match `ServiceCatalog.ServiceKey`. This avoids lookup complexity in Power Apps. |
| TierKey | Single line of text | Yes | Stable unique tier key. Example: `tableau-license-creator`. |
| TierName | Single line of text | Yes | Display name for the tier selector. |
| TierDescription | Multiple lines of text | No | Short tier description. |
| Price | Currency or number | No | Leave blank for `TBD` review items. Blank prices are excluded from totals. |
| BillingFrequency | Choice or single line of text | Yes | Use `Monthly`, `One-time`, or `TBD`. |
| SortOrder | Number | Yes | Tier order inside a service. |

Recommended list view: sort by `ServiceKey` ascending, then `SortOrder` ascending.

## Import Order

1. Create `ServiceCatalog` with the columns above.
2. Import `sharepoint/ServiceCatalog.csv`.
3. Create `ServiceTiers` with the columns above.
4. Import `sharepoint/ServiceTiers.csv`.
5. Confirm every `ServiceTiers.ServiceKey` matches an active or inactive `ServiceCatalog.ServiceKey`.

## Data Rules

- One-size services get one tier named `Standard`.
- Tiered services get one row per tier.
- Services with `QuantityMode = None` always calculate with quantity `1`.
- Services with `QuantityMode = Optional` allow a positive whole-number quantity.
- Blank `Price` or `BillingFrequency = TBD` means the line needs review and does not affect totals.
