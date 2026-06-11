param(
    [Parameter(Mandatory = $true)]
    [string]$SiteUrl
)

$ErrorActionPreference = "Stop"

Import-Module PnP.PowerShell -ErrorAction Stop

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$catalogPath = Join-Path $scriptDir "ServiceCatalog.csv"
$tiersPath = Join-Path $scriptDir "ServiceTiers.csv"

function Ensure-List {
    param(
        [string]$Title
    )

    $list = Get-PnPList -Identity $Title -ErrorAction SilentlyContinue
    if (-not $list) {
        New-PnPList -Title $Title -Template GenericList -OnQuickLaunch | Out-Null
    }
}

function Ensure-Field {
    param(
        [string]$ListTitle,
        [string]$DisplayName,
        [string]$InternalName,
        [string]$Type,
        [bool]$Required = $false
    )

    $field = Get-PnPField -List $ListTitle -Identity $InternalName -ErrorAction SilentlyContinue
    if (-not $field) {
        Add-PnPField -List $ListTitle -DisplayName $DisplayName -InternalName $InternalName -Type $Type -Required:$Required -AddToDefaultView | Out-Null
    }
}

function Get-ItemByTextField {
    param(
        [string]$ListTitle,
        [string]$FieldName,
        [string]$Value
    )

    $escapedValue = [System.Security.SecurityElement]::Escape($Value)
    $query = "<View><Query><Where><Eq><FieldRef Name='$FieldName'/><Value Type='Text'>$escapedValue</Value></Eq></Where></Query><RowLimit>1</RowLimit></View>"
    $items = Get-PnPListItem -List $ListTitle -Query $query
    return $items | Select-Object -First 1
}

function Convert-YesNo {
    param(
        [string]$Value
    )

    return $Value -eq "Yes" -or $Value -eq "True" -or $Value -eq "1"
}

function Convert-NullableCurrency {
    param(
        [string]$Value
    )

    if ([string]::IsNullOrWhiteSpace($Value)) {
        return $null
    }
    return [decimal]$Value
}

Connect-PnPOnline -Url $SiteUrl -Interactive

Ensure-List -Title "ServiceCatalog"
Ensure-Field -ListTitle "ServiceCatalog" -DisplayName "ServiceKey" -InternalName "ServiceKey" -Type Text -Required $true
Ensure-Field -ListTitle "ServiceCatalog" -DisplayName "Category" -InternalName "Category" -Type Text -Required $true
Ensure-Field -ListTitle "ServiceCatalog" -DisplayName "Description" -InternalName "Description" -Type Note
Ensure-Field -ListTitle "ServiceCatalog" -DisplayName "Active" -InternalName "Active" -Type Boolean -Required $true
Ensure-Field -ListTitle "ServiceCatalog" -DisplayName "QuantityMode" -InternalName "QuantityMode" -Type Text -Required $true
Ensure-Field -ListTitle "ServiceCatalog" -DisplayName "QuantityUnit" -InternalName "QuantityUnit" -Type Text
Ensure-Field -ListTitle "ServiceCatalog" -DisplayName "ReviewRequired" -InternalName "ReviewRequired" -Type Boolean -Required $true
Ensure-Field -ListTitle "ServiceCatalog" -DisplayName "DisplayOrder" -InternalName "DisplayOrder" -Type Number -Required $true

Ensure-List -Title "ServiceTiers"
Ensure-Field -ListTitle "ServiceTiers" -DisplayName "ServiceKey" -InternalName "ServiceKey" -Type Text -Required $true
Ensure-Field -ListTitle "ServiceTiers" -DisplayName "TierKey" -InternalName "TierKey" -Type Text -Required $true
Ensure-Field -ListTitle "ServiceTiers" -DisplayName "TierName" -InternalName "TierName" -Type Text -Required $true
Ensure-Field -ListTitle "ServiceTiers" -DisplayName "TierDescription" -InternalName "TierDescription" -Type Note
Ensure-Field -ListTitle "ServiceTiers" -DisplayName "Price" -InternalName "Price" -Type Currency
Ensure-Field -ListTitle "ServiceTiers" -DisplayName "BillingFrequency" -InternalName "BillingFrequency" -Type Text -Required $true
Ensure-Field -ListTitle "ServiceTiers" -DisplayName "SortOrder" -InternalName "SortOrder" -Type Number -Required $true

Import-Csv $catalogPath | ForEach-Object {
    $values = @{
        Title = $_.Title
        ServiceKey = $_.ServiceKey
        Category = $_.Category
        Description = $_.Description
        Active = Convert-YesNo $_.Active
        QuantityMode = $_.QuantityMode
        QuantityUnit = $_.QuantityUnit
        ReviewRequired = Convert-YesNo $_.ReviewRequired
        DisplayOrder = [int]$_.DisplayOrder
    }

    $existing = Get-ItemByTextField -ListTitle "ServiceCatalog" -FieldName "ServiceKey" -Value $_.ServiceKey
    if ($existing) {
        Set-PnPListItem -List "ServiceCatalog" -Identity $existing.Id -Values $values | Out-Null
    } else {
        Add-PnPListItem -List "ServiceCatalog" -Values $values | Out-Null
    }
}

Import-Csv $tiersPath | ForEach-Object {
    $price = Convert-NullableCurrency $_.Price
    $values = @{
        Title = $_.TierName
        ServiceKey = $_.ServiceKey
        TierKey = $_.TierKey
        TierName = $_.TierName
        TierDescription = $_.TierDescription
        BillingFrequency = $_.BillingFrequency
        SortOrder = [int]$_.SortOrder
    }

    if ($null -ne $price) {
        $values.Price = $price
    }

    $existing = Get-ItemByTextField -ListTitle "ServiceTiers" -FieldName "TierKey" -Value $_.TierKey
    if ($existing) {
        Set-PnPListItem -List "ServiceTiers" -Identity $existing.Id -Values $values | Out-Null
    } else {
        Add-PnPListItem -List "ServiceTiers" -Values $values | Out-Null
    }
}

Write-Host "Provisioned ServiceCatalog and ServiceTiers at $SiteUrl"
