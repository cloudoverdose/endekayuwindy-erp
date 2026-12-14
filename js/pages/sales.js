/**
 * Sales Module Page Views: Customers, Orders List, New Custom Order with Live Stock Check, Order Detail with Traceability, and Deliveries
 */

(function(window) {
  'use strict';

  // ==========================================
  // 1. CUSTOMERS VIEW (#/sales/customers)
  // ==========================================
  window.pageSalesCustomers = function(params, container) {
    function render(searchQuery = '', restoreFocus = false) {
      const customers = salesService.getCustomers(searchQuery);

      container.innerHTML = `
        <div class="page-header-row">
          <div>
            <h1 class="page-title">${t('cust.title')}</h1>
            <p class="page-subtitle">${t('cust.subtitle')}</p>
          </div>
          <button type="button" class="btn btn-primary" id="btn-add-customer">
            <i class="bi bi-person-plus me-1" aria-hidden="true"></i> ${t('cust.addBtn')}
          </button>
        </div>

        <div class="card-custom">
          <div class="panel-toolbar">
            <div class="input-group" style="max-width: 320px;">
              <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-search" aria-hidden="true"></i></span>
              <input type="text" class="form-control border-start-0 ps-0" id="customer-search-input" aria-label="${t('cust.searchPlaceholder')}" placeholder="${t('cust.searchPlaceholder')}" value="${searchQuery}">
            </div>
            <span class="text-muted small tnum">${t('cust.count', { count: customers.length })}</span>
          </div>
          <div class="table-responsive table-scroll-wrap">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th class="col-customer">${t('cust.colName')}</th>
                  <th>${t('cust.colType')}</th>
                  <th>${t('cust.colPhone')}</th>
                  <th>${t('cust.colAddress')}</th>
                  <th class="text-end">${t('common.action')}</th>
                </tr>
              </thead>
              <tbody>
                ${customers.length === 0 ? `
                  <tr>
                    <td colspan="5" class="p-0 border-0">
                      ${utils.renderEmptyState(
                        searchQuery ? t('cust.emptySearch') : t('cust.empty'),
                        searchQuery ? `<button type="button" class="btn btn-sm btn-outline-secondary" id="btn-clear-customer-search">${t('common.clearSearch')}</button>` : ''
                      )}
                    </td>
                  </tr>
                ` : customers.map(c => `
                  <tr>
                    <td class="col-customer"><strong>${c.name}</strong></td>
                    <td class="col-nowrap">${utils.getStatusBadge(c.customer_type)}</td>
                    <td class="tnum">${c.phone}</td>
                    <td><span class="text-muted small">${c.address}</span></td>
                    <td class="text-end">
                      <button type="button" class="btn btn-sm btn-outline-secondary edit-customer-btn" data-id="${c.customer_id}">
                        <i class="bi bi-pencil me-1" aria-hidden="true"></i> Edit
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Customer Modal -->
        <div class="modal fade" id="customerModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title fw-bold" id="customerModalTitle">${t('cust.modalAdd')}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${t('common.close')}"></button>
              </div>
              <form id="customer-form">
                <div class="modal-body">
                  <div id="customer-form-error"></div>
                  <input type="hidden" id="cust-id">
                  <div class="mb-3">
                    <label for="cust-name" class="form-label fw-semibold">${t('cust.colName')} *</label>
                    <input type="text" class="form-control" id="cust-name" required placeholder="e.g. Toko Krisna Singaraja">
                  </div>
                  <div class="mb-3">
                    <label for="cust-type" class="form-label fw-semibold">${t('cust.colType')} *</label>
                    <select class="form-select" id="cust-type" required>
                      <option value="Souvenir Shop">${i18n.tStatus('Souvenir Shop')}</option>
                      <option value="Hotel">${i18n.tStatus('Hotel')}</option>
                      <option value="Homestay">${i18n.tStatus('Homestay')}</option>
                      <option value="Individual">${i18n.tStatus('Individual')}</option>
                    </select>
                  </div>
                  <div class="mb-3">
                    <label for="cust-phone" class="form-label fw-semibold">${t('cust.colPhone')} *</label>
                    <input type="text" class="form-control" id="cust-phone" required placeholder="08xxxxxxxxxx">
                  </div>
                  <div class="mb-3">
                    <label for="cust-address" class="form-label fw-semibold">${t('cust.colAddress')} *</label>
                    <textarea class="form-control" id="cust-address" rows="2" placeholder="Singaraja / Buleleng, Bali"></textarea>
                  </div>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${t('common.cancel')}</button>
                  <button type="submit" class="btn btn-primary">${t('cust.saveBtn')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      `;

      // Search Listener
      const searchInput = document.getElementById('customer-search-input');
      if (restoreFocus && searchInput) {
        searchInput.focus();
        const len = searchInput.value.length;
        searchInput.setSelectionRange(len, len);
      }
      searchInput.addEventListener('input', function() {
        render(this.value, true);
      });

      const clearBtn = document.getElementById('btn-clear-customer-search');
      if (clearBtn) {
        clearBtn.addEventListener('click', function() {
          render('', false);
        });
      }

      // Modal setup
      const modalEl = document.getElementById('customerModal');
      const bsModal = new window.bootstrap.Modal(modalEl);

      document.getElementById('btn-add-customer').addEventListener('click', function() {
        document.getElementById('customerModalTitle').textContent = t('cust.modalAdd');
        document.getElementById('cust-id').value = '';
        document.getElementById('customer-form').reset();
        document.getElementById('customer-form-error').innerHTML = '';
        bsModal.show();
      });

      container.querySelectorAll('.edit-customer-btn').forEach(btn => {
        btn.addEventListener('click', function() {
          const id = this.getAttribute('data-id');
          const cust = salesService.getCustomer(id);
          if (cust) {
            document.getElementById('customerModalTitle').textContent = t('cust.modalEdit');
            document.getElementById('cust-id').value = cust.customer_id;
            document.getElementById('cust-name').value = cust.name;
            document.getElementById('cust-type').value = cust.customer_type;
            document.getElementById('cust-phone').value = cust.phone;
            document.getElementById('cust-address').value = cust.address;
            document.getElementById('customer-form-error').innerHTML = '';
            bsModal.show();
          }
        });
      });

      // Submit customer
      document.getElementById('customer-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const id = document.getElementById('cust-id').value;
        const name = document.getElementById('cust-name').value;
        const type = document.getElementById('cust-type').value;
        const phone = document.getElementById('cust-phone').value;
        const address = document.getElementById('cust-address').value;

        const res = salesService.saveCustomer({
          customer_id: id ? Number(id) : undefined,
          name, customer_type: type, phone, address
        });

        if (res.success) {
          bsModal.hide();
          utils.showToast(id ? t('cust.updated') : t('cust.added'));
          render(searchInput.value, false);
        } else {
          document.getElementById('customer-form-error').innerHTML = `
            <div class="alert alert-danger small py-2">${res.error}</div>
          `;
        }
      });
    }

    render();
  };

  // ==========================================
  // 2. ORDERS LIST VIEW (#/sales/orders)
  // ==========================================
  window.pageSalesOrders = function(params, container) {
    let currentFilter = 'ALL';
    let currentSearch = '';

    function render(restoreFocus = false) {
      const allOrders = salesService.getOrders({ status: 'ALL', search: currentSearch });
      const orders = currentFilter === 'ALL' ? allOrders : allOrders.filter(o => o.status === currentFilter);

      const statuses = ['ALL', 'Confirmed', 'In Production', 'Ready for Delivery', 'Delivered', 'Completed'];
      const statusCounts = {};
      statuses.forEach(s => {
        statusCounts[s] = s === 'ALL' ? allOrders.length : allOrders.filter(o => o.status === s).length;
      });

      container.innerHTML = `
        <div class="page-header-row">
          <div>
            <h1 class="page-title">${t('orders.title')}</h1>
            <p class="page-subtitle">${t('orders.subtitle')}</p>
          </div>
          <a href="#/sales/orders/new" class="btn btn-primary">
            <i class="bi bi-plus-circle me-1" aria-hidden="true"></i> ${t('orders.newBtn')}
          </a>
        </div>

        <div class="card-custom">
          <div class="panel-toolbar">
            <div class="filter-pills" role="tablist" aria-label="Filter orders by status">
              ${statuses.map(st => `
                <button type="button" class="filter-pill ${currentFilter === st ? 'active' : ''}" data-status="${st}">
                  <span>${st === 'ALL' ? t('common.all') : i18n.tStatus(st)}</span>
                  <span class="filter-pill-count">${statusCounts[st]}</span>
                </button>
              `).join('')}
            </div>

            <div class="input-group" style="max-width: 260px;">
              <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-search" aria-hidden="true"></i></span>
              <input type="text" class="form-control border-start-0 ps-0" id="order-search-input" aria-label="${t('orders.searchPlaceholder')}" placeholder="${t('orders.searchPlaceholder')}" value="${currentSearch}">
            </div>
          </div>

          <div class="table-responsive table-scroll-wrap">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>${t('orders.colCode')}</th>
                  <th class="col-customer">${t('dash.customer')}</th>
                  <th>${t('orders.colOrderDate')}</th>
                  <th>${t('orders.colDueDate')}</th>
                  <th class="text-end">${t('orders.colTotal')}</th>
                  <th>${t('common.status')}</th>
                  <th class="text-end">${t('common.action')}</th>
                </tr>
              </thead>
              <tbody>
                ${orders.length === 0 ? `
                  <tr>
                    <td colspan="7" class="p-0 border-0">
                      ${utils.renderEmptyState(
                        t('orders.empty'),
                        `<a href="#/sales/orders/new" class="btn btn-sm btn-primary">${t('orders.newBtn')}</a>`
                      )}
                    </td>
                  </tr>
                ` : orders.map(o => `
                  <tr>
                    <td class="col-nowrap"><strong>${o.order_code}</strong></td>
                    <td class="col-customer">
                      <div>${o.customer ? o.customer.name : t('common.unknown')}</div>
                      <small class="text-muted">${o.customer ? i18n.tStatus(o.customer.customer_type) : ''}</small>
                    </td>
                    <td class="tnum">${utils.formatDate(o.order_date)}</td>
                    <td class="tnum">${utils.formatDate(o.due_date)}</td>
                    <td class="text-end fw-semibold tnum">${utils.formatRupiah(o.total_amount)}</td>
                    <td class="col-nowrap">${utils.getOrderStatusBadge(o.status)}</td>
                    <td class="text-end">
                      <a href="#/sales/orders/${o.order_id}" class="btn btn-sm btn-outline-secondary">
                        <i class="bi bi-eye me-1" aria-hidden="true"></i> ${t('orders.viewDetails')}
                      </a>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      // Listeners
      const searchInput = document.getElementById('order-search-input');
      if (restoreFocus && searchInput) {
        searchInput.focus();
        const len = searchInput.value.length;
        searchInput.setSelectionRange(len, len);
      }
      searchInput.addEventListener('input', function() {
        currentSearch = this.value;
        render(true);
      });

      container.querySelectorAll('.filter-pill').forEach(btn => {
        btn.addEventListener('click', function() {
          currentFilter = this.getAttribute('data-status');
          render(false);
        });
      });
    }

    render();
  };

  // ==========================================
  // 3. NEW CUSTOM ORDER VIEW (#/sales/orders/new)
  // ==========================================
  window.pageSalesOrderNew = function(params, container) {
    const customers = salesService.getCustomers();
    const products = db.all('products');
    const materials = inventoryService.getMaterials();

    // Default due date: 14 days from now
    const today = utils.getTodayDate();
    const d = new Date();
    d.setDate(d.getDate() + 14);
    const defaultDueDate = d.toISOString().split('T')[0];

    // Initial items state
    let itemsState = [
      { product_id: products[0] ? products[0].product_id : '', size: 'Standard (2.5m x 1.05m)', quantity_m: 20 }
    ];

    container.innerHTML = `
      <div class="mb-4">
        <nav aria-label="Breadcrumb" class="small text-muted mb-2">
          <a href="#/sales/orders" class="text-decoration-none text-muted">${t('nav.sales')}</a>
          <span class="mx-1">/</span>
          <span class="text-dark">${t('route.newOrder')}</span>
        </nav>
        <h1 class="page-title">${t('newOrder.title')}</h1>
        <p class="page-subtitle">${t('newOrder.subtitle')}</p>
      </div>

      <div class="row g-4 align-items-start">
        <!-- Left: Order Form -->
        <div class="col-lg-7">
          <div class="card-custom mb-0">
            <div class="card-header-custom">
              <h5>${t('newOrder.infoHeader')}</h5>
            </div>
            <div class="card-body-custom">
              <div id="new-order-error-container"></div>

              <form id="new-order-form">
                <div class="row g-3 mb-4">
                  <div class="col-md-7">
                    <label for="order-customer" class="form-label fw-semibold">${t('newOrder.customerReq')}</label>
                    <select class="form-select" id="order-customer" required>
                      <option value="">${t('newOrder.chooseCustomer')}</option>
                      ${customers.map(c => `<option value="${c.customer_id}">${c.name} (${i18n.tStatus(c.customer_type)})</option>`).join('')}
                    </select>
                  </div>
                  <div class="col-md-5">
                    <label for="order-due-date" class="form-label fw-semibold">${t('newOrder.dueDateReq')}</label>
                    <input type="date" class="form-control" id="order-due-date" value="${defaultDueDate}" min="${today}" required>
                  </div>
                </div>

                <div class="d-flex align-items-center justify-content-between mb-3">
                  <span class="fw-semibold small text-muted">${t('newOrder.itemsHeading')}</span>
                  <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-add-item">
                    <i class="bi bi-plus me-1" aria-hidden="true"></i> ${t('newOrder.addFabric')}
                  </button>
                </div>

                <div id="order-items-wrapper">
                  <!-- Dynamically rendered item rows -->
                </div>

                <div class="d-flex justify-content-end pt-2">
                  <button type="submit" class="btn btn-primary px-4 py-2" id="btn-submit-order">
                    <i class="bi bi-check2-circle me-1" aria-hidden="true"></i> ${t('newOrder.submitBtn')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Right: Sticky Live Stock Check Panel (PRD 6.1 & 6.2) -->
        <div class="col-lg-5">
          <div class="card-custom sticky-panel mb-0">
            <div class="card-header-custom">
              <h5>${t('newOrder.stockPanelTitle')}</h5>
              <span class="small text-muted">${t('newOrder.autoCalculated')}</span>
            </div>
            <div class="card-body-custom">
              <p class="small text-muted mb-3">
                ${t('newOrder.stockPanelDesc')}
              </p>

              <div id="live-stock-check-container">
                <!-- Live stock check bars rendered here -->
              </div>

              <div class="mt-4 pt-3 border-top">
                <div class="small text-muted fw-semibold mb-2">${t('newOrder.shortcutsTitle')}</div>
                <div class="d-grid gap-2">
                  <button type="button" class="btn btn-sm btn-outline-secondary text-start" id="shortcut-valid-demo">
                    <strong>Scenario 3 (Pass):</strong> 20m Endek Cepuk Merah
                  </button>
                  <button type="button" class="btn btn-sm btn-outline-secondary text-start" id="shortcut-shortage-demo">
                    <strong>Scenario 4 (Reject):</strong> 150m Endek Cepuk Merah
                  </button>
                </div>
              </div>

              <div class="mt-4 pt-3 border-top d-flex align-items-baseline justify-content-between gap-2">
                <span class="small text-muted fw-medium">${t('newOrder.orderTotal')}</span>
                <div class="big-number text-primary" id="order-grand-total">Rp0</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    function updateStockCheckAndTotal() {
      // 1. Calculate Grand Total
      let grandTotal = 0;
      itemsState.forEach(it => {
        const prod = products.find(p => p.product_id == it.product_id);
        const price = prod ? Number(prod.price_per_meter) : 0;
        const qty = Number(it.quantity_m) || 0;
        grandTotal += price * qty;
      });
      document.getElementById('order-grand-total').textContent = utils.formatRupiah(grandTotal);

      // 2. Calculate Stock Check
      const stockCheck = salesService.validateStockAvailability(itemsState);
      const containerEl = document.getElementById('live-stock-check-container');

      if (!itemsState.length || itemsState.every(it => !it.product_id || !it.quantity_m)) {
        containerEl.innerHTML = `<div class="text-muted text-center py-3 small">${t('newOrder.selectHint')}</div>`;
        return;
      }

      const overallAlert = stockCheck.valid ? `
        <div class="alert alert-success d-flex align-items-center py-2 px-3 small mb-3">
          <i class="bi bi-check-circle-fill me-2" aria-hidden="true"></i>
          <div>${t('newOrder.stockOkAlert')}</div>
        </div>
      ` : `
        <div class="alert alert-danger d-flex align-items-center py-2 px-3 small mb-3">
          <i class="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i>
          <div>${t('newOrder.stockShortAlert')}</div>
        </div>
      `;

      const barsHtml = stockCheck.requirements.map(req => {
        const isShort = req.is_short;
        const pct = isShort
          ? 100
          : Math.min(100, Math.round((req.needed_qty / Math.max(req.current_stock, 0.001)) * 100));
        return `
          <div class="stock-check-row">
            <div class="d-flex justify-content-between align-items-baseline gap-2">
              <strong class="small">${req.material_name}</strong>
              <span class="small tnum ${isShort ? 'text-danger fw-semibold' : 'text-muted'}">
                ${req.needed_qty} / ${req.current_stock} ${req.unit}
              </span>
            </div>
            <div class="stock-check-bar-track">
              <div class="stock-check-bar-fill ${isShort ? 'stock-check-bar-fill--short' : 'stock-check-bar-fill--ok'}" style="width: ${pct}%;"></div>
            </div>
            <div class="d-flex justify-content-between align-items-center mt-1">
              <span class="text-muted" style="font-size:12px;">${i18n.tStatus(req.material_type)}</span>
              <span class="small fw-semibold tnum ${isShort ? 'text-danger' : 'text-success'}">
                ${isShort ? t('newOrder.shortBy', { shortage: req.shortage, unit: req.unit }) : t('newOrder.sufficient')}
              </span>
            </div>
          </div>
        `;
      }).join('');

      containerEl.innerHTML = `
        ${overallAlert}
        <div class="stock-check-list">
          ${barsHtml}
        </div>
      `;
    }

    function renderItemRows() {
      const wrapper = document.getElementById('order-items-wrapper');
      wrapper.innerHTML = itemsState.map((it, idx) => {
        const prod = products.find(p => p.product_id == it.product_id);
        const unitPrice = prod ? Number(prod.price_per_meter) : 0;
        const subtotal = unitPrice * (Number(it.quantity_m) || 0);

        return `
          <div class="p-3 bg-light rounded-3 border mb-3 item-row" data-index="${idx}">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <div class="d-flex align-items-center gap-2">
                ${prod ? utils.getColorSwatch(prod.color) : ''}
                <span class="small fw-semibold text-dark">${t('newOrder.itemLabel', { num: idx + 1 })}</span>
              </div>
              ${itemsState.length > 1 ? `
                <button type="button" class="btn btn-sm btn-outline-secondary remove-item-btn" data-index="${idx}">
                  <i class="bi bi-trash me-1" aria-hidden="true"></i> ${t('newOrder.remove')}
                </button>
              ` : ''}
            </div>

            <div class="row g-2 align-items-end">
              <div class="col-md-5">
                <label class="form-label small fw-semibold">${t('newOrder.motifColor')}</label>
                <select class="form-select form-select-sm item-product-select" data-index="${idx}" required>
                  ${products.map(p => `
                    <option value="${p.product_id}" ${p.product_id == it.product_id ? 'selected' : ''}>
                      ${p.product_name} (${p.motif} - ${p.color}) - ${utils.formatRupiah(p.price_per_meter)}/m
                    </option>
                  `).join('')}
                </select>
              </div>

              <div class="col-md-4">
                <label class="form-label small fw-semibold">${t('newOrder.sizeLabel')}</label>
                <input type="text" class="form-control form-control-sm item-size-input" data-index="${idx}" value="${it.size}" placeholder="e.g. Standard 2.5m x 1.05m">
              </div>

              <div class="col-md-3">
                <label class="form-label small fw-semibold">${t('newOrder.lengthReq')}</label>
                <input type="number" step="0.5" min="0.5" class="form-control form-control-sm item-qty-input" data-index="${idx}" value="${it.quantity_m}" required>
              </div>
            </div>

            <div class="d-flex justify-content-between align-items-center mt-2 pt-2 border-top small text-muted tnum">
              <span>${t('newOrder.unitPrice')}: <strong>${utils.formatRupiah(unitPrice)}</strong>/${t('common.m')}</span>
              <span>${t('newOrder.subtotal')}: <strong class="text-dark">${utils.formatRupiah(subtotal)}</strong></span>
            </div>
          </div>
        `;
      }).join('');

      // Attach row change listeners
      wrapper.querySelectorAll('.item-product-select').forEach(sel => {
        sel.addEventListener('change', function() {
          const idx = parseInt(this.getAttribute('data-index'), 10);
          itemsState[idx].product_id = this.value;
          renderItemRows();
          updateStockCheckAndTotal();
        });
      });

      wrapper.querySelectorAll('.item-size-input').forEach(inp => {
        inp.addEventListener('input', function() {
          const idx = parseInt(this.getAttribute('data-index'), 10);
          itemsState[idx].size = this.value;
        });
      });

      wrapper.querySelectorAll('.item-qty-input').forEach(inp => {
        inp.addEventListener('input', function() {
          const idx = parseInt(this.getAttribute('data-index'), 10);
          itemsState[idx].quantity_m = this.value;
          updateStockCheckAndTotal();
        });
      });

      wrapper.querySelectorAll('.remove-item-btn').forEach(btn => {
        btn.addEventListener('click', function() {
          const idx = parseInt(this.getAttribute('data-index'), 10);
          itemsState.splice(idx, 1);
          renderItemRows();
          updateStockCheckAndTotal();
        });
      });
    }

    renderItemRows();
    updateStockCheckAndTotal();

    // Add item button
    document.getElementById('btn-add-item').addEventListener('click', function() {
      itemsState.push({
        product_id: products[0] ? products[0].product_id : '',
        size: 'Standard (2.5m x 1.05m)',
        quantity_m: 10
      });
      renderItemRows();
      updateStockCheckAndTotal();
    });

    // Shortcuts for Acceptance Scenarios 3 & 4
    document.getElementById('shortcut-valid-demo').addEventListener('click', function() {
      // Scenario 3: 20 m Endek Cepuk Merah (Product 1)
      itemsState = [
        { product_id: 1, size: 'Standard (2.5m x 1.05m)', quantity_m: 20 }
      ];
      renderItemRows();
      updateStockCheckAndTotal();
      document.getElementById('new-order-error-container').innerHTML = '';
      utils.showToast('Pre-filled 20 meters of Endek Cepuk Merah (Scenario 3)', 'info');
    });

    document.getElementById('shortcut-shortage-demo').addEventListener('click', function() {
      // Scenario 4: 150 m of Endek Cepuk Merah
      itemsState = [
        { product_id: 1, size: 'Standard (2.5m x 1.05m)', quantity_m: 150 }
      ];
      renderItemRows();
      updateStockCheckAndTotal();
      document.getElementById('new-order-error-container').innerHTML = '';
      utils.showToast('Pre-filled 150 meters (Shortage Scenario 4)', 'warning');
    });

    // Submit Order Form (PRD 6.2)
    document.getElementById('new-order-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const customerId = document.getElementById('order-customer').value;
      const dueDate = document.getElementById('order-due-date').value;
      const errorContainer = document.getElementById('new-order-error-container');

      const res = salesService.createOrder({
        customer_id: customerId,
        due_date: dueDate,
        items: itemsState
      });

      if (res.success) {
        utils.showToast(t('newOrder.confirmedToast', { code: res.order.order_code }));
        window.location.hash = `#/sales/orders/${res.order.order_id}`;
      } else {
        errorContainer.innerHTML = `
          <div class="alert alert-danger alert-dismissible fade show mb-3" role="alert">
            <h6 class="fw-bold mb-1"><i class="bi bi-x-octagon-fill me-1" aria-hidden="true"></i> ${t('newOrder.rejected')}</h6>
            <div>${res.error}</div>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="${t('common.close')}"></button>
          </div>
        `;
        window.scrollTo(0, 0);
      }
    });
  };

  // ==========================================
  // 4. ORDER DETAIL & TRACEABILITY PANEL (#/sales/orders/:id)
  // ==========================================
  window.pageSalesOrderDetail = function(params, container) {
    const orderId = params.id;
    const order = salesService.getOrder(orderId);

    if (!order) {
      container.innerHTML = `
        <div class="text-center py-5">
          <i class="bi bi-exclamation-circle fs-1 text-danger"></i>
          <h3 class="h5 mt-3">${t('orderDetail.notFound')}</h3>
          <p class="text-muted">${t('orderDetail.notFoundDesc')}</p>
          <a href="#/sales/orders" class="btn btn-outline-secondary">${t('orderDetail.backOrders')}</a>
        </div>
      `;
      return;
    }

    const traceData = salesService.getOrderTraceability(orderId);
    const user = auth.getCurrentUser();
    const canRecordDelivery = (user.role === 'Owner' || user.role === 'Admin') && order.status === 'Ready for Delivery';
    const totalPayments = traceData.payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalProdCost = traceData.production_cost_transactions.reduce((s, t) => s + Number(t.amount || 0), 0);
    const hasProductionStarted = traceData.production_orders.some(p => p.status !== 'Waiting');
    const hasStockOut = traceData.stock_movements.length > 0;
    const hasCost = traceData.production_cost_transactions.length > 0;
    const hasInvoice = !!order.invoice;
    const hasPayments = traceData.payments.length > 0;
    const isPaid = order.invoice && order.invoice.status === 'Paid';

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <nav aria-label="Breadcrumb" class="small text-muted mb-2">
            <a href="#/sales/orders" class="text-decoration-none text-muted">${t('nav.sales')}</a>
            <span class="mx-1">/</span>
            <span class="text-dark">${order.order_code}</span>
          </nav>
          <div class="d-flex align-items-center gap-3 flex-wrap">
            <h1 class="page-title">${order.order_code}</h1>
            ${utils.getOrderStatusBadge(order.status)}
          </div>
        </div>
        <div class="d-flex align-items-center gap-2 flex-wrap">
          ${canRecordDelivery ? `
            <button type="button" class="btn btn-primary" id="btn-record-delivery">
              <i class="bi bi-truck me-1" aria-hidden="true"></i> ${t('orderDetail.recordDelivery')}
            </button>
          ` : ''}
          ${order.invoice ? `
            <a href="#/finance/invoices" class="btn btn-outline-secondary">
              <i class="bi bi-receipt me-1" aria-hidden="true"></i> ${t('orderDetail.viewInvoice', { code: order.invoice.invoice_code })}
            </a>
          ` : ''}
        </div>
      </div>

      <!-- Two-column detail layout (details 2/3, customer & summary 1/3) -->
      <div class="row g-4 mb-4">
        <div class="col-lg-8">
          <div class="card-custom h-100 mb-0">
            <div class="card-header-custom">
              <h5>${t('orderDetail.orderedItems')}</h5>
              <span class="text-muted small tnum">${t('orderDetail.itemsCount', { count: order.items.length })}</span>
            </div>
            <div class="table-responsive">
              <table class="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>${t('orderDetail.colProduct')}</th>
                    <th>${t('orderDetail.colSize')}</th>
                    <th class="text-end">${t('orderDetail.colQty')}</th>
                    <th class="text-end">${t('orderDetail.colUnitPrice')}</th>
                    <th class="text-end">${t('orderDetail.colSubtotal')}</th>
                    <th class="text-end">${t('orderDetail.colProduction')}</th>
                  </tr>
                </thead>
                <tbody>
                  ${order.items.map(it => `
                    <tr>
                      <td>
                        <div class="d-flex align-items-center gap-2">
                          ${it.product ? utils.getColorSwatch(it.product.color) : ''}
                          <strong>${it.product ? it.product.product_name : t('common.unknown')}</strong>
                        </div>
                        <div class="text-muted small">${it.product ? `${it.product.motif} &bull; ${it.product.color}` : ''}</div>
                      </td>
                      <td>${it.size}</td>
                      <td class="text-end tnum"><strong>${it.quantity_m}</strong> ${t('common.m')}</td>
                      <td class="text-end tnum">${utils.formatRupiah(it.unit_price)}</td>
                      <td class="text-end fw-semibold tnum">${utils.formatRupiah(Number(it.unit_price) * Number(it.quantity_m))}</td>
                      <td class="text-end">
                        ${it.production_order ? `
                          <a href="#/production/orders/${it.production_order.production_id}" class="btn btn-sm btn-outline-secondary">
                            ${it.production_order.production_code}
                          </a>
                        ` : '<span class="text-muted">-</span>'}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card-custom mb-3">
            <div class="card-header-custom">
              <h5>${t('orderDetail.summaryTitle')}</h5>
            </div>
            <div class="card-body-custom">
              <div class="mb-3 pb-3 border-bottom">
                <div class="small text-muted mb-1">${t('orderDetail.totalValue')}</div>
                <div class="big-number">${utils.formatRupiah(order.total_amount)}</div>
              </div>
              <div class="row g-2 small">
                <div class="col-6">
                  <div class="text-muted">${t('orders.colOrderDate')}</div>
                  <div class="fw-semibold tnum">${utils.formatDate(order.order_date)}</div>
                </div>
                <div class="col-6">
                  <div class="text-muted">${t('orders.colDueDate')}</div>
                  <div class="fw-semibold tnum">${utils.formatDate(order.due_date)}</div>
                </div>
                <div class="col-12 mt-2">
                  <div class="text-muted">${t('orderDetail.deliveryStatus')}</div>
                  <div class="fw-semibold tnum">
                    ${order.delivery ? t('orderDetail.deliveredOn', { date: utils.formatDate(order.delivery.delivery_date) }) : `<span class="text-muted">${t('orderDetail.notDelivered')}</span>`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card-custom mb-0">
            <div class="card-header-custom">
              <h5>${t('dash.customer')}</h5>
              ${order.customer ? utils.getStatusBadge(order.customer.customer_type) : ''}
            </div>
            <div class="card-body-custom small">
              <div class="fw-semibold text-dark mb-1">${order.customer ? order.customer.name : t('common.unknown')}</div>
              <div class="text-muted tnum mb-1">${order.customer ? order.customer.phone : '-'}</div>
              <div class="text-muted">${order.customer ? order.customer.address : '-'}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- FULL-WIDTH ORDER TRACEABILITY TIMELINE (DESIGN.md section 6 & PRD 7.7) -->
      <div class="card-custom mb-0">
        <div class="card-header-custom">
          <div>
            <h5>${t('orderDetail.traceTitle')}</h5>
            <div class="small text-muted">${t('orderDetail.traceFlow')}</div>
          </div>
          <span class="small text-muted">${t('orderDetail.traceAuditLabel')}</span>
        </div>
        <div class="card-body-custom">
          <div class="trace-timeline">
            <!-- 1. Sales -->
            <div class="trace-row trace-row--done">
              <div class="trace-marker" aria-hidden="true">1</div>
              <div class="trace-row-body">
                <div class="trace-row-header">
                  <div class="trace-row-title">
                    ${t('orderDetail.stepSales')} &middot;
                    <a href="#/sales/orders/${order.order_id}" class="fw-semibold text-decoration-none">${order.order_code}</a>
                  </div>
                  <div class="trace-row-meta">
                    <span class="text-muted">${utils.formatDate(order.order_date)}</span>
                    <strong>${utils.formatRupiah(order.total_amount)}</strong>
                  </div>
                </div>
                <div class="small text-muted mt-1">
                  ${order.customer ? order.customer.name : '-'} &middot; ${utils.getOrderStatusBadge(order.status)}
                </div>
              </div>
            </div>

            <!-- 2. Production -->
            <div class="trace-row ${traceData.production_orders.every(p => p.status === 'Completed') && traceData.production_orders.length ? 'trace-row--done' : (hasProductionStarted ? 'trace-row--active' : 'trace-row--pending')}">
              <div class="trace-marker" aria-hidden="true">2</div>
              <div class="trace-row-body">
                <div class="trace-row-header">
                  <div class="trace-row-title">${t('orderDetail.stepProduction')}</div>
                  <div class="trace-row-meta">
                    <span class="text-muted">${traceData.production_orders[0] && traceData.production_orders[0].start_date ? utils.formatDate(traceData.production_orders[0].start_date) : i18n.tStatus('Waiting to Start')}</span>
                    <span>${t('orderDetail.workOrdersCount', { count: traceData.production_orders.length })}</span>
                  </div>
                </div>
                <div class="trace-sublist">
                  ${traceData.production_orders.map(p => {
                    const stages = db.where('production_stages', s => s.production_id == p.production_id).sort((a, b) => a.stage_id - b.stage_id);
                    const doneCount = stages.filter(s => s.status === 'Done').length;
                    return `
                      <div class="trace-subitem">
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                          <a href="#/production/orders/${p.production_id}" class="fw-semibold text-decoration-none">${p.production_code}</a>
                          ${utils.getProductionStatusBadge(p.status)}
                          <span class="text-muted">${t('orderDetail.stagesDone', { done: doneCount })}</span>
                        </div>
                        <div class="d-flex align-items-center gap-1 flex-wrap">
                          ${stages.map(s => utils.getStageStatusBadge(s.status)).join('')}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>

            <!-- 3. Stock out -->
            <div class="trace-row ${hasStockOut ? 'trace-row--done' : 'trace-row--pending'}">
              <div class="trace-marker" aria-hidden="true">3</div>
              <div class="trace-row-body">
                <div class="trace-row-header">
                  <div class="trace-row-title">${t('orderDetail.stepStockOut')}</div>
                  <div class="trace-row-meta">
                    <span class="text-muted">${hasStockOut ? utils.formatDate(traceData.stock_movements[0].movement_date) : t('orderDetail.pendingStart')}</span>
                    <strong>${hasStockOut ? utils.formatRupiah(traceData.total_material_cost) : '-'}</strong>
                  </div>
                </div>
                ${hasStockOut ? `
                  <div class="trace-sublist">
                    ${traceData.stock_movements.map(m => `
                      <div class="trace-subitem">
                        <div>
                          <a href="#/inventory/stock-card/${m.material_id}" class="fw-semibold text-decoration-none">
                            ${m.material ? m.material.material_name : 'Material'}
                          </a>
                          <span class="text-muted ms-2">${utils.formatDate(m.movement_date)}</span>
                        </div>
                        <div class="tnum">
                          <span class="text-danger fw-semibold me-3">-${m.quantity} ${m.material ? m.material.unit : ''}</span>
                          <strong>${utils.formatRupiah(m.total_cost)}</strong>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : `<div class="small text-muted mt-1">${t('orderDetail.stockPendingDesc')}</div>`}
              </div>
            </div>

            <!-- 4. Cost -->
            <div class="trace-row ${hasCost ? 'trace-row--done' : 'trace-row--pending'}">
              <div class="trace-marker" aria-hidden="true">4</div>
              <div class="trace-row-body">
                <div class="trace-row-header">
                  <div class="trace-row-title">
                    ${t('orderDetail.stepCost')}
                    ${hasCost ? ` &middot; <a href="#/finance/transactions" class="fw-semibold text-decoration-none">${traceData.production_cost_transactions.map(tr => '#TRX-' + String(tr.trx_id).padStart(3, '0')).join(', ')}</a>` : ''}
                  </div>
                  <div class="trace-row-meta">
                    <span class="text-muted">${hasCost ? utils.formatDate(traceData.production_cost_transactions[0].trx_date) : t('orderDetail.pendingFinish')}</span>
                    <strong>${hasCost ? utils.formatRupiah(totalProdCost) : '-'}</strong>
                  </div>
                </div>
                <div class="small text-muted mt-1">
                  ${hasCost ? t('orderDetail.costPosted') : t('orderDetail.costPending')}
                </div>
              </div>
            </div>

            <!-- 5. Invoice -->
            <div class="trace-row ${hasInvoice ? 'trace-row--done' : 'trace-row--pending'}">
              <div class="trace-marker" aria-hidden="true">5</div>
              <div class="trace-row-body">
                <div class="trace-row-header">
                  <div class="trace-row-title">
                    ${t('orderDetail.stepInvoice')}
                    ${hasInvoice ? ` &middot; <a href="#/finance/invoices" class="fw-semibold text-decoration-none">${order.invoice.invoice_code}</a>` : ''}
                  </div>
                  <div class="trace-row-meta">
                    <span class="text-muted">${hasInvoice ? utils.formatDate(order.invoice.invoice_date) : t('orderDetail.pendingFinish')}</span>
                    <strong>${hasInvoice ? utils.formatRupiah(order.invoice.total_amount) : '-'}</strong>
                  </div>
                </div>
                <div class="small text-muted mt-1">
                  ${hasInvoice ? `${utils.getInvoiceStatusBadge(order.invoice.status)} <span class="ms-2 tnum">${t('orderDetail.balanceLabel', { amount: utils.formatRupiah(order.invoice.balance) })}</span>` : t('orderDetail.invoicePending')}
                </div>
              </div>
            </div>

            <!-- 6. Payment -->
            <div class="trace-row ${isPaid ? 'trace-row--done' : (hasPayments ? 'trace-row--active' : 'trace-row--pending')}">
              <div class="trace-marker" aria-hidden="true">6</div>
              <div class="trace-row-body">
                <div class="trace-row-header">
                  <div class="trace-row-title">
                    ${t('orderDetail.stepPayment')}
                    ${hasPayments ? ` &middot; <a href="#/finance/payments" class="fw-semibold text-decoration-none">${traceData.payments.map(p => '#PAY-' + String(p.payment_id).padStart(3, '0')).join(', ')}</a>` : ''}
                  </div>
                  <div class="trace-row-meta">
                    <span class="text-muted">${hasPayments ? utils.formatDate(traceData.payments[traceData.payments.length - 1].payment_date) : t('orderDetail.awaitingPayment')}</span>
                    <strong>${hasPayments ? utils.formatRupiah(totalPayments) : '-'}</strong>
                  </div>
                </div>
                ${hasPayments ? `
                  <div class="trace-sublist">
                    ${traceData.payments.map(p => `
                      <div class="trace-subitem">
                        <div>
                          <a href="#/finance/payments" class="fw-semibold text-decoration-none">#PAY-${String(p.payment_id).padStart(3, '0')}</a>
                          <span class="text-muted ms-2">${utils.formatDate(p.payment_date)} &middot; ${i18n.tStatus(p.method)}</span>
                        </div>
                        <strong class="text-success tnum">+${utils.formatRupiah(p.amount)}</strong>
                      </div>
                    `).join('')}
                    ${hasCost ? `
                      <div class="trace-subitem">
                        <span class="fw-semibold">${t('orderDetail.realizedProfit')}</span>
                        <a href="#/finance/profit" class="fw-bold text-success text-decoration-none tnum">
                          ${utils.formatRupiah(Number(order.total_amount) - traceData.total_material_cost)}
                        </a>
                      </div>
                    ` : ''}
                  </div>
                ` : `<div class="small text-muted mt-1">${t('orderDetail.paymentPending')}</div>`}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Delivery Record Modal -->
      <div class="modal fade" id="deliveryModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">${t('orderDetail.deliveryModalTitle')}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${t('common.close')}"></button>
            </div>
            <form id="delivery-form">
              <div class="modal-body">
                <div class="mb-3">
                  <label for="delivery-date" class="form-label fw-semibold">${t('orderDetail.deliveryDateReq')}</label>
                  <input type="date" class="form-control" id="delivery-date" value="${utils.getTodayDate()}" required>
                </div>
                <div class="mb-3">
                  <label for="delivery-notes" class="form-label fw-semibold">${t('orderDetail.deliveryNotes')}</label>
                  <textarea class="form-control" id="delivery-notes" rows="3" placeholder="e.g. Delivered via courier / Handed to store manager..."></textarea>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${t('common.cancel')}</button>
                <button type="submit" class="btn btn-primary">${t('orderDetail.confirmDelivery')}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    // Delivery Modal listener
    if (canRecordDelivery) {
      const delModalEl = document.getElementById('deliveryModal');
      const bsDelModal = new window.bootstrap.Modal(delModalEl);

      document.getElementById('btn-record-delivery').addEventListener('click', function() {
        bsDelModal.show();
      });

      document.getElementById('delivery-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const date = document.getElementById('delivery-date').value;
        const notes = document.getElementById('delivery-notes').value;

        const res = salesService.recordDelivery({
          order_id: orderId,
          delivery_date: date,
          notes: notes
        });

        if (res.success) {
          bsDelModal.hide();
          utils.showToast(t('orderDetail.deliveredToast', { code: order.order_code }));
          window.pageSalesOrderDetail(params, container);
        } else {
          utils.showToast(res.error, 'danger');
        }
      });
    }
  };

  // ==========================================
  // 5. DELIVERIES LIST VIEW (#/sales/deliveries)
  // ==========================================
  window.pageSalesDeliveries = function(params, container) {
    const deliveries = salesService.getDeliveries();

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">${t('del.title')}</h1>
          <p class="page-subtitle">${t('del.subtitle')}</p>
        </div>
      </div>

      <div class="card-custom">
        <div class="card-header-custom">
          <h5>${t('del.cardTitle')}</h5>
          <span class="text-muted small tnum">${t('del.count', { count: deliveries.length })}</span>
        </div>
        <div class="table-responsive table-scroll-wrap">
          <table class="table table-custom align-middle">
            <thead>
              <tr>
                <th>${t('del.colId')}</th>
                <th>${t('orders.colCode')}</th>
                <th class="col-customer">${t('dash.customer')}</th>
                <th>${t('del.colDate')}</th>
                <th>${t('common.status')}</th>
                <th>${t('del.colNotes')}</th>
                <th class="text-end">${t('dash.trace')}</th>
              </tr>
            </thead>
            <tbody>
              ${deliveries.length === 0 ? `
                <tr>
                  <td colspan="7" class="p-0 border-0">
                    ${utils.renderEmptyState(
                      t('del.empty'),
                      `<a href="#/sales/orders" class="btn btn-sm btn-outline-secondary">${t('del.openOrders')}</a>`
                    )}
                  </td>
                </tr>
              ` : deliveries.map(d => `
                <tr>
                  <td class="tnum"><strong>#DEL-${String(d.delivery_id).padStart(3, '0')}</strong></td>
                  <td class="col-nowrap"><strong>${d.order ? d.order.order_code : '-'}</strong></td>
                  <td class="col-customer">${d.customer ? d.customer.name : t('common.unknown')}</td>
                  <td class="tnum">${utils.formatDate(d.delivery_date)}</td>
                  <td class="col-nowrap">${utils.getStatusBadge('Delivered')}</td>
                  <td><small class="text-muted">${d.notes || '-'}</small></td>
                  <td class="text-end">
                    <a href="#/sales/orders/${d.order_id}" class="btn btn-sm btn-outline-secondary">
                      <i class="bi bi-diagram-3 me-1" aria-hidden="true"></i> ${t('dash.trace')}
                    </a>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  };
})(window);
