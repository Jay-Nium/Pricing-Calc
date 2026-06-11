(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.EstimatorCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var CATALOG = [
    {
      serviceKey: "tableau-site",
      title: "Tableau Site",
      category: "Analytics",
      description: "Governed Tableau site setup and administration support.",
      active: true,
      quantityMode: "None",
      quantityUnit: "Site",
      reviewRequired: false,
      displayOrder: 10
    },
    {
      serviceKey: "tableau-license",
      title: "Tableau License",
      category: "Analytics",
      description: "Named Tableau user licensing for dashboard creators and consumers.",
      active: true,
      quantityMode: "Optional",
      quantityUnit: "User",
      reviewRequired: false,
      displayOrder: 20
    },
    {
      serviceKey: "sql-db",
      title: "SQL Database",
      category: "Data Platform",
      description: "Managed SQL database capacity for application or analytics workloads.",
      active: true,
      quantityMode: "Optional",
      quantityUnit: "Database",
      reviewRequired: false,
      displayOrder: 30
    },
    {
      serviceKey: "adls-storage",
      title: "ADLS Storage",
      category: "Data Platform",
      description: "Azure Data Lake Storage for raw, curated, and processed zones.",
      active: true,
      quantityMode: "Optional",
      quantityUnit: "TB",
      reviewRequired: false,
      displayOrder: 40
    },
    {
      serviceKey: "data-ingestion",
      title: "Data Ingestion",
      category: "Data Engineering",
      description: "Recurring ingestion pipeline support for batch or scheduled source feeds.",
      active: true,
      quantityMode: "Optional",
      quantityUnit: "Pipeline",
      reviewRequired: true,
      displayOrder: 50
    },
    {
      serviceKey: "architecture-workshop",
      title: "Architecture Workshop",
      category: "Advisory",
      description: "One-time solution design and estimation workshop.",
      active: true,
      quantityMode: "None",
      quantityUnit: "Workshop",
      reviewRequired: false,
      displayOrder: 60
    },
    {
      serviceKey: "custom-review",
      title: "Custom Review",
      category: "Advisory",
      description: "Use when the request does not map cleanly to an existing packaged service.",
      active: true,
      quantityMode: "None",
      quantityUnit: "Item",
      reviewRequired: true,
      displayOrder: 70
    },
    {
      serviceKey: "future-service",
      title: "Future Team Service",
      category: "Future Services",
      description: "Placeholder row for services your team wants to add later.",
      active: false,
      quantityMode: "None",
      quantityUnit: "Item",
      reviewRequired: true,
      displayOrder: 900
    }
  ];

  var TIERS = [
    {
      serviceKey: "tableau-site",
      tierKey: "tableau-site-standard",
      tierName: "Standard",
      tierDescription: "One governed Tableau site with standard setup support.",
      price: 2500,
      billingFrequency: "Monthly",
      sortOrder: 10
    },
    {
      serviceKey: "tableau-license",
      tierKey: "tableau-license-viewer",
      tierName: "Viewer",
      tierDescription: "View and interact with published dashboards.",
      price: 15,
      billingFrequency: "Monthly",
      sortOrder: 10
    },
    {
      serviceKey: "tableau-license",
      tierKey: "tableau-license-explorer",
      tierName: "Explorer",
      tierDescription: "Explore governed content and create from existing data sources.",
      price: 42,
      billingFrequency: "Monthly",
      sortOrder: 20
    },
    {
      serviceKey: "tableau-license",
      tierKey: "tableau-license-creator",
      tierName: "Creator",
      tierDescription: "Create data sources, dashboards, and published content.",
      price: 75,
      billingFrequency: "Monthly",
      sortOrder: 30
    },
    {
      serviceKey: "sql-db",
      tierKey: "sql-db-small",
      tierName: "Small",
      tierDescription: "Entry SQL database for light workloads.",
      price: 350,
      billingFrequency: "Monthly",
      sortOrder: 10
    },
    {
      serviceKey: "sql-db",
      tierKey: "sql-db-medium",
      tierName: "Medium",
      tierDescription: "General purpose SQL database for team workloads.",
      price: 900,
      billingFrequency: "Monthly",
      sortOrder: 20
    },
    {
      serviceKey: "sql-db",
      tierKey: "sql-db-large",
      tierName: "Large",
      tierDescription: "Higher capacity SQL database for heavier workloads.",
      price: 1800,
      billingFrequency: "Monthly",
      sortOrder: 30
    },
    {
      serviceKey: "sql-db",
      tierKey: "sql-db-business-critical",
      tierName: "Business Critical",
      tierDescription: "High availability SQL database for critical workloads.",
      price: 3200,
      billingFrequency: "Monthly",
      sortOrder: 40
    },
    {
      serviceKey: "adls-storage",
      tierKey: "adls-standard",
      tierName: "Standard",
      tierDescription: "Standard data lake storage estimate per TB.",
      price: 120,
      billingFrequency: "Monthly",
      sortOrder: 10
    },
    {
      serviceKey: "adls-storage",
      tierKey: "adls-premium",
      tierName: "Premium",
      tierDescription: "Premium performance data lake storage estimate per TB.",
      price: 240,
      billingFrequency: "Monthly",
      sortOrder: 20
    },
    {
      serviceKey: "adls-storage",
      tierKey: "adls-archive",
      tierName: "Archive",
      tierDescription: "Low cost archive storage estimate per TB.",
      price: 50,
      billingFrequency: "Monthly",
      sortOrder: 30
    },
    {
      serviceKey: "data-ingestion",
      tierKey: "data-ingestion-batch",
      tierName: "Batch",
      tierDescription: "Batch ingestion pipeline estimate.",
      price: 750,
      billingFrequency: "Monthly",
      sortOrder: 10
    },
    {
      serviceKey: "data-ingestion",
      tierKey: "data-ingestion-scheduled",
      tierName: "Scheduled",
      tierDescription: "Scheduled multi-source ingestion estimate.",
      price: 1400,
      billingFrequency: "Monthly",
      sortOrder: 20
    },
    {
      serviceKey: "data-ingestion",
      tierKey: "data-ingestion-near-real-time",
      tierName: "Near Real-Time",
      tierDescription: "Low-latency ingestion estimate requiring team review.",
      price: 2800,
      billingFrequency: "Monthly",
      sortOrder: 30
    },
    {
      serviceKey: "data-ingestion",
      tierKey: "data-ingestion-enterprise",
      tierName: "Enterprise Orchestration",
      tierDescription: "Complex ingestion with orchestration, monitoring, and review.",
      price: 4500,
      billingFrequency: "Monthly",
      sortOrder: 40
    },
    {
      serviceKey: "architecture-workshop",
      tierKey: "architecture-workshop-standard",
      tierName: "Standard",
      tierDescription: "One solution design and estimation workshop.",
      price: 2500,
      billingFrequency: "One-time",
      sortOrder: 10
    },
    {
      serviceKey: "custom-review",
      tierKey: "custom-review-tbd",
      tierName: "Team Review",
      tierDescription: "Scoped manually after intake.",
      price: null,
      billingFrequency: "TBD",
      sortOrder: 10
    },
    {
      serviceKey: "future-service",
      tierKey: "future-service-standard",
      tierName: "Standard",
      tierDescription: "Inactive placeholder tier.",
      price: null,
      billingFrequency: "TBD",
      sortOrder: 10
    }
  ];

  function compareOrderThenTitle(a, b) {
    if (a.displayOrder !== b.displayOrder) {
      return a.displayOrder - b.displayOrder;
    }
    return a.title.localeCompare(b.title);
  }

  function compareTierOrder(a, b) {
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return a.tierName.localeCompare(b.tierName);
  }

  function getActiveServices(catalog) {
    return (catalog || CATALOG).filter(function (service) {
      return service.active;
    }).sort(compareOrderThenTitle);
  }

  function getCategories(catalog) {
    var categories = ["All"];
    getActiveServices(catalog).forEach(function (service) {
      if (categories.indexOf(service.category) === -1) {
        categories.push(service.category);
      }
    });
    return categories;
  }

  function getTiersForService(serviceKey, tiers) {
    return (tiers || TIERS).filter(function (tier) {
      return tier.serviceKey === serviceKey;
    }).sort(compareTierOrder);
  }

  function findService(serviceKey, catalog) {
    return (catalog || CATALOG).find(function (service) {
      return service.serviceKey === serviceKey;
    });
  }

  function findTier(tierKey, tiers) {
    return (tiers || TIERS).find(function (tier) {
      return tier.tierKey === tierKey;
    });
  }

  function normalizeQuantity(service, rawValue) {
    if (!service || service.quantityMode === "None") {
      return 1;
    }
    var parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) {
      return 1;
    }
    return Math.max(1, Math.floor(parsed));
  }

  function isPriced(tier) {
    return tier && typeof tier.price === "number" && tier.billingFrequency !== "TBD";
  }

  function createCartItem(input, catalog, tiers) {
    var service = findService(input.serviceKey, catalog);
    if (!service) {
      throw new Error("Unknown service: " + input.serviceKey);
    }

    var serviceTiers = getTiersForService(service.serviceKey, tiers);
    var tier = input.tierKey ? findTier(input.tierKey, tiers) : serviceTiers[0];
    if (!tier || tier.serviceKey !== service.serviceKey) {
      throw new Error("Unknown tier for service: " + service.serviceKey);
    }

    return {
      id: service.serviceKey + ":" + tier.tierKey,
      serviceKey: service.serviceKey,
      serviceName: service.title,
      category: service.category,
      quantityMode: service.quantityMode,
      quantityUnit: service.quantityUnit,
      serviceReviewRequired: service.reviewRequired,
      tierKey: tier.tierKey,
      tierName: tier.tierName,
      tierDescription: tier.tierDescription,
      price: tier.price,
      billingFrequency: tier.billingFrequency,
      quantity: normalizeQuantity(service, input.quantity)
    };
  }

  function calculateLine(item) {
    var priced = isPriced(item);
    var lineTotal = priced ? item.price * item.quantity : 0;
    return {
      amount: lineTotal,
      includedInTotals: priced,
      reviewRequired: Boolean(item.serviceReviewRequired || !priced),
      displayAmount: priced ? formatCurrency(lineTotal) + " " + item.billingFrequency : "TBD"
    };
  }

  function calculateCartTotals(cartItems) {
    return cartItems.reduce(function (totals, item) {
      var line = calculateLine(item);
      if (line.reviewRequired) {
        totals.reviewCount += 1;
      }
      if (line.includedInTotals && item.billingFrequency === "Monthly") {
        totals.monthly += line.amount;
      }
      if (line.includedInTotals && item.billingFrequency === "One-time") {
        totals.oneTime += line.amount;
      }
      return totals;
    }, { monthly: 0, oneTime: 0, reviewCount: 0 });
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value || 0);
  }

  function buildExportSummary(cartItems, notes, generatedAt) {
    var totals = calculateCartTotals(cartItems);
    var generated = generatedAt || new Date();
    var generatedText = generated instanceof Date ? generated.toLocaleString() : String(generated);
    var lines = [
      "Service Estimate",
      "Generated: " + generatedText,
      "",
      "Items"
    ];

    if (!cartItems.length) {
      lines.push("- No services selected");
    } else {
      cartItems.forEach(function (item) {
        var line = calculateLine(item);
        var quantityText = item.quantityMode === "None" ? "" : " (" + item.quantity + " " + item.quantityUnit + ")";
        var reviewText = line.reviewRequired ? " [Review required]" : "";
        lines.push("- " + item.serviceName + " - " + item.tierName + quantityText + ": " + line.displayAmount + reviewText);
      });
    }

    lines.push(
      "",
      "Monthly total: " + formatCurrency(totals.monthly),
      "One-time total: " + formatCurrency(totals.oneTime),
      "Review items: " + totals.reviewCount,
      "",
      "Notes",
      notes && notes.trim() ? notes.trim() : "None",
      "",
      "Disclaimer: This estimate is for planning only and is not a quote or approval. Final scope and pricing require team review."
    );

    return lines.join("\n");
  }

  return {
    CATALOG: CATALOG,
    TIERS: TIERS,
    getActiveServices: getActiveServices,
    getCategories: getCategories,
    getTiersForService: getTiersForService,
    findService: findService,
    findTier: findTier,
    normalizeQuantity: normalizeQuantity,
    createCartItem: createCartItem,
    calculateLine: calculateLine,
    calculateCartTotals: calculateCartTotals,
    formatCurrency: formatCurrency,
    buildExportSummary: buildExportSummary
  };
});
