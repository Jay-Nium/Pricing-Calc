(function () {
  "use strict";

  var core = window.EstimatorCore;
  var state = {
    selectedCategory: "All",
    searchTerm: "",
    selectedTiers: {},
    quantities: {},
    cart: []
  };

  var elements = {
    activeServiceCount: document.getElementById("activeServiceCount"),
    cartLineCount: document.getElementById("cartLineCount"),
    searchInput: document.getElementById("searchInput"),
    categoryTabs: document.getElementById("categoryTabs"),
    catalogGrid: document.getElementById("catalogGrid"),
    cartItems: document.getElementById("cartItems"),
    monthlyTotal: document.getElementById("monthlyTotal"),
    oneTimeTotal: document.getElementById("oneTimeTotal"),
    reviewCount: document.getElementById("reviewCount"),
    notesInput: document.getElementById("notesInput"),
    exportText: document.getElementById("exportText"),
    copyButton: document.getElementById("copyButton"),
    copyStatus: document.getElementById("copyStatus"),
    resetButton: document.getElementById("resetButton")
  };

  function init() {
    elements.searchInput.addEventListener("input", function (event) {
      state.searchTerm = event.target.value;
      renderCatalog();
    });

    elements.notesInput.addEventListener("input", renderExport);
    elements.copyButton.addEventListener("click", copyExport);
    elements.resetButton.addEventListener("click", resetEstimator);

    render();
  }

  function render() {
    elements.activeServiceCount.textContent = String(core.getActiveServices().length);
    renderCategories();
    renderCatalog();
    renderCart();
    renderExport();
  }

  function renderCategories() {
    elements.categoryTabs.innerHTML = "";
    core.getCategories().forEach(function (category) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "tab-button";
      button.textContent = category;
      button.setAttribute("aria-selected", String(category === state.selectedCategory));
      button.addEventListener("click", function () {
        state.selectedCategory = category;
        render();
      });
      elements.categoryTabs.appendChild(button);
    });
  }

  function renderCatalog() {
    var services = filterServices();
    elements.catalogGrid.innerHTML = "";

    if (!services.length) {
      var empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No matching services";
      elements.catalogGrid.appendChild(empty);
      return;
    }

    services.forEach(function (service) {
      elements.catalogGrid.appendChild(createServiceCard(service));
    });
  }

  function filterServices() {
    var term = state.searchTerm.trim().toLowerCase();
    return core.getActiveServices().filter(function (service) {
      var categoryMatch = state.selectedCategory === "All" || service.category === state.selectedCategory;
      var searchMatch = !term ||
        service.title.toLowerCase().indexOf(term) !== -1 ||
        service.category.toLowerCase().indexOf(term) !== -1 ||
        service.description.toLowerCase().indexOf(term) !== -1;
      return categoryMatch && searchMatch;
    });
  }

  function createServiceCard(service) {
    var tiers = core.getTiersForService(service.serviceKey);
    var selectedTierKey = state.selectedTiers[service.serviceKey] || tiers[0].tierKey;
    var selectedTier = core.findTier(selectedTierKey);
    var card = document.createElement("article");
    card.className = "service-card";

    var top = document.createElement("div");
    top.className = "service-top";

    var titleWrap = document.createElement("div");
    var title = document.createElement("h3");
    title.textContent = service.title;
    var description = document.createElement("p");
    description.className = "service-description";
    description.textContent = service.description;
    titleWrap.append(title, description);

    var category = document.createElement("span");
    category.className = "badge category";
    category.textContent = service.category;
    top.append(titleWrap, category);

    var controls = document.createElement("div");
    controls.className = "service-controls";

    var tierLabel = document.createElement("label");
    tierLabel.className = "control-label";
    tierLabel.textContent = "Tier";

    var tierSelect = document.createElement("select");
    tierSelect.className = "tier-select";
    tiers.forEach(function (tier) {
      var option = document.createElement("option");
      option.value = tier.tierKey;
      option.textContent = tier.tierName;
      option.selected = tier.tierKey === selectedTierKey;
      tierSelect.appendChild(option);
    });
    tierSelect.addEventListener("change", function (event) {
      state.selectedTiers[service.serviceKey] = event.target.value;
      renderCatalog();
    });
    tierLabel.appendChild(tierSelect);
    controls.appendChild(tierLabel);

    if (service.quantityMode !== "None") {
      var quantityLabel = document.createElement("label");
      quantityLabel.className = "control-label";
      quantityLabel.textContent = service.quantityUnit;

      var quantityInput = document.createElement("input");
      quantityInput.className = "quantity-input";
      quantityInput.type = "number";
      quantityInput.min = "1";
      quantityInput.step = "1";
      quantityInput.value = String(state.quantities[service.serviceKey] || 1);
      quantityInput.addEventListener("input", function (event) {
        state.quantities[service.serviceKey] = event.target.value;
      });
      quantityLabel.appendChild(quantityInput);
      controls.appendChild(quantityLabel);
    }

    var actions = document.createElement("div");
    actions.className = "service-actions";

    var price = document.createElement("span");
    price.className = "price-text";
    price.textContent = selectedTier.price === null
      ? "TBD"
      : core.formatCurrency(selectedTier.price) + " " + selectedTier.billingFrequency;

    var button = document.createElement("button");
    button.type = "button";
    button.className = "secondary-button";
    button.textContent = "Add";
    button.addEventListener("click", function () {
      addToCart(service, selectedTier.tierKey);
    });

    actions.append(price, button);
    card.append(top, controls, createServiceBadges(service, selectedTier), actions);
    return card;
  }

  function createServiceBadges(service, tier) {
    var wrap = document.createElement("div");
    wrap.className = "service-actions";

    var tierBadge = document.createElement("span");
    tierBadge.className = "badge priced";
    tierBadge.textContent = tier.price === null ? "TBD price" : tier.billingFrequency;
    wrap.appendChild(tierBadge);

    if (service.reviewRequired || tier.price === null || tier.billingFrequency === "TBD") {
      var reviewBadge = document.createElement("span");
      reviewBadge.className = "badge review";
      reviewBadge.textContent = "Review";
      wrap.appendChild(reviewBadge);
    }

    return wrap;
  }

  function addToCart(service, tierKey) {
    var item = core.createCartItem({
      serviceKey: service.serviceKey,
      tierKey: tierKey,
      quantity: state.quantities[service.serviceKey] || 1
    });
    var existing = state.cart.find(function (cartItem) {
      return cartItem.id === item.id;
    });

    if (existing) {
      existing.quantity = service.quantityMode === "None" ? 1 : existing.quantity + item.quantity;
    } else {
      state.cart.push(item);
    }

    renderCart();
    renderExport();
  }

  function renderCart() {
    elements.cartItems.innerHTML = "";
    elements.cartLineCount.textContent = String(state.cart.length);

    if (!state.cart.length) {
      var empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No services selected";
      elements.cartItems.appendChild(empty);
    } else {
      state.cart.forEach(function (item) {
        elements.cartItems.appendChild(createCartLine(item));
      });
    }

    var totals = core.calculateCartTotals(state.cart);
    elements.monthlyTotal.textContent = core.formatCurrency(totals.monthly);
    elements.oneTimeTotal.textContent = core.formatCurrency(totals.oneTime);
    elements.reviewCount.textContent = String(totals.reviewCount);
  }

  function createCartLine(item) {
    var line = core.calculateLine(item);
    var card = document.createElement("article");
    card.className = "cart-line";

    var header = document.createElement("div");
    header.className = "cart-line-header";

    var titleWrap = document.createElement("div");
    var title = document.createElement("p");
    title.className = "cart-line-title";
    title.textContent = item.serviceName;
    var meta = document.createElement("p");
    meta.className = "cart-line-meta";
    meta.textContent = item.tierName + " - " + line.displayAmount;
    titleWrap.append(title, meta);

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "ghost-button";
    remove.textContent = "Remove";
    remove.addEventListener("click", function () {
      state.cart = state.cart.filter(function (cartItem) {
        return cartItem.id !== item.id;
      });
      renderCart();
      renderExport();
    });

    header.append(titleWrap, remove);
    card.appendChild(header);

    var controls = document.createElement("div");
    controls.className = "cart-line-controls";

    if (item.quantityMode !== "None") {
      var quantityLabel = document.createElement("label");
      quantityLabel.className = "control-label";
      quantityLabel.textContent = item.quantityUnit;
      var quantityInput = document.createElement("input");
      quantityInput.className = "quantity-input";
      quantityInput.type = "number";
      quantityInput.min = "1";
      quantityInput.step = "1";
      quantityInput.value = String(item.quantity);
      quantityInput.addEventListener("change", function (event) {
        item.quantity = Math.max(1, Math.floor(Number(event.target.value) || 1));
        renderCart();
        renderExport();
      });
      quantityLabel.appendChild(quantityInput);
      controls.appendChild(quantityLabel);
    }

    if (line.reviewRequired) {
      var reviewBadge = document.createElement("span");
      reviewBadge.className = "badge review";
      reviewBadge.textContent = "Review required";
      controls.appendChild(reviewBadge);
    }

    card.appendChild(controls);
    return card;
  }

  function renderExport() {
    elements.exportText.value = core.buildExportSummary(state.cart, elements.notesInput.value);
    elements.copyStatus.textContent = "";
  }

  function copyExport() {
    var summary = elements.exportText.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(function () {
        elements.copyStatus.textContent = "Summary copied";
      }).catch(selectExportText);
    } else {
      selectExportText();
    }
  }

  function selectExportText() {
    elements.exportText.focus();
    elements.exportText.select();
    elements.copyStatus.textContent = "Summary selected";
  }

  function resetEstimator() {
    state.selectedCategory = "All";
    state.searchTerm = "";
    state.selectedTiers = {};
    state.quantities = {};
    state.cart = [];
    elements.searchInput.value = "";
    elements.notesInput.value = "";
    render();
  }

  init();
})();
