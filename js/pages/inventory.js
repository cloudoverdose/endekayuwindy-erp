/**
 * Inventory Module Page Views: Materials List, Stock In with Finance Integration, Stock Card Ledger, and Stock Count Audit
 */

(function(window) {
  'use strict';

  // ==========================================
  // 1. MATERIALS LIST (#/inventory/materials)
  // ==========================================
  window.pageInventoryMaterials = function(params, container) {
    function render() {
      const materials = inventoryService.getMaterials();
      const lowCount = materials.filter(m => m.is_low).length;
      const deducted = window._lastDeductedMaterials;
      const flashIds = (deducted && (Date.now() - deducted.ts) < 10000) ? deducted.ids : [];
      window._lastDeductedMaterials = null;

      container.innerHTML = `
        <div class="page-header-row">
          <div>
            <h1 class="page-title">${t('inv.title')}</h1>
            <p class="page-subtitle">${t('inv.subtitle')}</p>
          </div>
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <a href="#/inventory/stock-in" class="btn btn-outline-secondary">
              <i class="bi bi-box-arrow-in-down me-1" aria-hidden="true"></i> ${t('inv.stockIn')}
            </a>
            <a href="#/inventory/stock-count" class="btn btn-outline-secondary">
              <i class="bi bi-clipboard-check me-1" aria-hidden="true"></i> ${t('inv.stockCount')}
            </a>
            <button type="button" class="btn btn-primary" id="btn-add-material">
              <i class="bi bi-plus-circle me-1" aria-hidden="true"></i> ${t('inv.addMaterial')}
            </button>
          </div>
        </div>

        ${lowCount > 0 ? `
          <div class="alert alert-danger d-flex align-items-center mb-4">
            <i class="bi bi-exclamation-triangle-fill fs-5 me-3" aria-hidden="true"></i>
            <div>${t('inv.lowWarning', { count: lowCount })}</div>
          </div>
        ` : ''}

        <div class="card-custom">
          <div class="card-header-custom">
            <h5>${t('inv.masterTitle')}</h5>
            <span class="text-muted small tnum">${t('inv.trackedCount', { count: materials.length })}</span>
          </div>
          <div class="table-responsive table-scroll-wrap">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>${t('inv.colName')}</th>
                  <th>${t('inv.colType')}</th>
                  <th class="text-end">${t('inv.colCurrent')}</th>
                  <th class="text-end">${t('inv.colMin')}</th>
                  <th class="text-end">${t('inv.colUnitCost')}</th>
                  <th class="text-end">${t('inv.colValuation')}</th>
                  <th>${t('inv.colStatus')}</th>
                  <th class="text-end">${t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                ${materials.length === 0 ? `
                  <tr>
                    <td colspan="8" class="p-0 border-0">
                      ${utils.renderEmptyState(t('inv.empty'))}
                    </td>
                  </tr>
                ` : materials.map(m => `
                  <tr class="${m.is_low ? 'row-alert' : ''}">
                    <td><strong>${m.material_name}</strong></td>
                    <td>${utils.getStatusBadge('Pending', i18n.tStatus(m.material_type))}</td>
                    <td class="text-end tnum">
                      <span class="fw-bold ${m.is_low ? 'text-danger' : ''} ${flashIds.includes(Number(m.material_id)) ? 'flash-gold d-inline-block' : ''}">${m.current_stock}</span> ${m.unit}
                    </td>
                    <td class="text-end tnum">${m.min_stock} ${m.unit}</td>
                    <td class="text-end tnum">${utils.formatRupiah(m.unit_cost)} / ${m.unit}</td>
                    <td class="text-end fw-semibold text-muted tnum">${utils.formatRupiah(Number(m.current_stock) * Number(m.unit_cost))}</td>
                    <td>${utils.getMaterialStockBadge(m.current_stock, m.min_stock)}</td>
                    <td class="text-end">
                      <div class="d-inline-flex gap-1">
                        <a href="#/inventory/stock-card/${m.material_id}" class="btn btn-sm btn-outline-secondary" title="${t('inv.stockCard')}">
                          <i class="bi bi-card-checklist me-1" aria-hidden="true"></i> ${t('inv.stockCard')}
                        </a>
                        <button type="button" class="btn btn-sm btn-outline-secondary edit-material-btn" data-id="${m.material_id}" aria-label="Edit ${m.material_name}" title="Edit">
                          <i class="bi bi-pencil" aria-hidden="true"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Add/Edit Material Modal -->
        <div class="modal fade" id="materialModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title fw-bold" id="materialModalTitle">${t('inv.modalAdd')}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${t('common.close')}"></button>
              </div>
              <form id="material-form">
                <div class="modal-body">
                  <div id="material-form-error"></div>
                  <input type="hidden" id="mat-id">
                  <div class="mb-3">
                    <label for="mat-name" class="form-label fw-semibold">${t('inv.matNameReq')}</label>
                    <input type="text" class="form-control" id="mat-name" required placeholder="e.g. Green Natural Dye">
                  </div>
                  <div class="row g-2 mb-3">
                    <div class="col-6">
                      <label for="mat-type" class="form-label fw-semibold">${t('inv.typeReq')}</label>
                      <select class="form-select" id="mat-type" required>
                        <option value="Thread">${i18n.tStatus('Thread')}</option>
                        <option value="Dye">${i18n.tStatus('Dye')}</option>
                      </select>
                    </div>
                    <div class="col-6">
                      <label for="mat-unit" class="form-label fw-semibold">${t('inv.unitReq')}</label>
                      <input type="text" class="form-control" id="mat-unit" required value="kg" placeholder="e.g. kg">
                    </div>
                  </div>
                  <div class="row g-2 mb-3">
                    <div class="col-6">
                      <label for="mat-min-stock" class="form-label fw-semibold">${t('inv.minStockReq')}</label>
                      <input type="number" step="0.1" min="0" class="form-control" id="mat-min-stock" required value="2">
                    </div>
                    <div class="col-6">
                      <label for="mat-unit-cost" class="form-label fw-semibold">${t('inv.unitCostReq')}</label>
                      <input type="number" step="1000" min="0" class="form-control" id="mat-unit-cost" required value="100000">
                    </div>
                  </div>
                  <div class="mb-3" id="initial-stock-group">
                    <label for="mat-current-stock" class="form-label fw-semibold">${t('inv.openingStock')}</label>
                    <input type="number" step="0.01" min="0" class="form-control" id="mat-current-stock" value="10">
                  </div>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${t('common.cancel')}</button>
                  <button type="submit" class="btn btn-primary">${t('inv.saveMaterial')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      `;

      // Modal setup
      const modalEl = document.getElementById('materialModal');
      const bsModal = new window.bootstrap.Modal(modalEl);

      document.getElementById('btn-add-material').addEventListener('click', function() {
        document.getElementById('materialModalTitle').textContent = t('inv.modalAdd');
        document.getElementById('mat-id').value = '';
        document.getElementById('material-form').reset();
        document.getElementById('initial-stock-group').style.display = 'block';
        document.getElementById('material-form-error').innerHTML = '';
        bsModal.show();
      });

      container.querySelectorAll('.edit-material-btn').forEach(btn => {
        btn.addEventListener('click', function() {
          const id = this.getAttribute('data-id');
          const mat = inventoryService.getMaterial(id);
          if (mat) {
            document.getElementById('materialModalTitle').textContent = t('inv.modalEdit');
            document.getElementById('mat-id').value = mat.material_id;
            document.getElementById('mat-name').value = mat.material_name;
            document.getElementById('mat-type').value = mat.material_type;
            document.getElementById('mat-unit').value = mat.unit;
            document.getElementById('mat-min-stock').value = mat.min_stock;
            document.getElementById('mat-unit-cost').value = mat.unit_cost;
            document.getElementById('initial-stock-group').style.display = 'none'; // cannot edit current stock directly here, use Stock In or Stock Count
            document.getElementById('material-form-error').innerHTML = '';
            bsModal.show();
          }
        });
      });

      // Submit material form
      document.getElementById('material-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const id = document.getElementById('mat-id').value;
        const name = document.getElementById('mat-name').value;
        const type = document.getElementById('mat-type').value;
        const unit = document.getElementById('mat-unit').value;
        const minStock = document.getElementById('mat-min-stock').value;
        const unitCost = document.getElementById('mat-unit-cost').value;
        const currentStock = document.getElementById('mat-current-stock').value;

        const res = inventoryService.saveMaterial({
          material_id: id ? Number(id) : undefined,
          material_name: name,
          material_type: type,
          unit: unit,
          min_stock: minStock,
          unit_cost: unitCost,
          current_stock: currentStock
        });

        if (res.success) {
          bsModal.hide();
          utils.showToast(id ? t('inv.matUpdated') : t('inv.matAdded'));
          render();
        } else {
          document.getElementById('material-form-error').innerHTML = `
            <div class="alert alert-danger small py-2">${res.error}</div>
          `;
        }
      });
    }

    render();
  };

  // ==========================================
  // 2. STOCK IN VIEW (#/inventory/stock-in)
  // ==========================================
  window.pageInventoryStockIn = function(params, container) {
    const materials = inventoryService.getMaterials();
    const history = inventoryService.getStockInHistory();

    container.innerHTML = `
      <div class="mb-4">
        <a href="#/inventory/materials" class="text-decoration-none small text-muted"><i class="bi bi-arrow-left me-1" aria-hidden="true"></i> ${t('stockIn.back')}</a>
        <h1 class="page-title mt-2">${t('stockIn.title')}</h1>
        <p class="page-subtitle">${t('stockIn.subtitle')}</p>
      </div>

      <div class="row g-4">
        <!-- Stock In Form -->
        <div class="col-lg-6">
          <div class="card-custom">
            <div class="card-header-custom">
              <h5>${t('stockIn.formTitle')}</h5>
            </div>
            <div class="card-body-custom">
              <div id="stock-in-error"></div>

              <form id="stock-in-form">
                <div class="mb-3">
                  <label for="stockin-material" class="form-label fw-semibold">${t('stockIn.selectMatReq')}</label>
                  <select class="form-select" id="stockin-material" required>
                    <option value="">${t('stockIn.chooseMat')}</option>
                    ${materials.map(m => `
                      <option value="${m.material_id}" data-unit="${m.unit}" data-cost="${m.unit_cost}">
                        ${m.material_name} (${i18n.tStatus(m.material_type)}) - ${m.current_stock} ${m.unit}
                      </option>
                    `).join('')}
                  </select>
                </div>

                <div class="row g-3 mb-3">
                  <div class="col-md-6">
                    <label for="stockin-qty" class="form-label fw-semibold">${t('stockIn.qtyReq')}</label>
                    <div class="input-group">
                      <input type="number" step="0.001" min="0.001" class="form-control" id="stockin-qty" required placeholder="0.00">
                      <span class="input-group-text bg-light" id="stockin-unit-addon">kg</span>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <label for="stockin-total-cost" class="form-label fw-semibold">${t('stockIn.costReq')}</label>
                    <div class="input-group">
                      <span class="input-group-text bg-light">Rp</span>
                      <input type="number" step="1000" min="1" class="form-control" id="stockin-total-cost" required placeholder="0">
                    </div>
                  </div>
                </div>

                <div class="p-3 bg-light rounded-3 mb-3 border small">
                  <div class="d-flex justify-content-between align-items-center">
                    <span class="text-muted">${t('stockIn.calcUnitCost')}</span>
                    <strong class="text-primary fs-6 tnum" id="stockin-calc-unit-cost">Rp0 / kg</strong>
                  </div>
                </div>

                <div class="mb-3">
                  <label for="stockin-date" class="form-label fw-semibold">${t('stockIn.dateReq')}</label>
                  <input type="date" class="form-control" id="stockin-date" value="${utils.getTodayDate()}" required>
                </div>

                <div class="mb-3">
                  <label for="stockin-note" class="form-label fw-semibold">${t('stockIn.noteLabel')}</label>
                  <input type="text" class="form-control" id="stockin-note" placeholder="e.g. Purchased from Denpasar Yarn Supplier">
                </div>

                <button type="submit" class="btn btn-primary w-100 py-2">
                  <i class="bi bi-check2-circle me-1" aria-hidden="true"></i> ${t('stockIn.submitBtn')}
                </button>
              </form>

              <!-- Acceptance Criteria 11 Quick Shortcut -->
              <div class="mt-4 p-3 bg-light rounded-3 border">
                <div class="fw-bold text-dark small mb-1">${t('stockIn.shortcutTitle')}</div>
                <div class="text-muted small mb-2">${t('stockIn.shortcutDesc')}</div>
                <button type="button" class="btn btn-sm btn-outline-secondary w-100" id="shortcut-stockin-scenario11">
                  Fill Scenario 11: 2 kg Indigo Dye (Rp350,000)
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Stock In Log -->
        <div class="col-lg-6">
          <div class="card-custom">
            <div class="card-header-custom">
              <h5>${t('stockIn.recentTitle')}</h5>
              <span class="text-muted small tnum">${t('stockIn.recordCount', { count: history.length })}</span>
            </div>
            <div class="table-responsive table-scroll-wrap">
              <table class="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>${t('common.date')}</th>
                    <th>${t('stockIn.colMaterial')}</th>
                    <th class="text-end">${t('stockIn.colQty')}</th>
                    <th class="text-end">${t('stockIn.colCost')}</th>
                    <th>${t('common.note')}</th>
                  </tr>
                </thead>
                <tbody>
                  ${history.length === 0 ? `
                    <tr><td colspan="5" class="p-0 border-0">${utils.renderEmptyState(t('stockIn.empty'))}</td></tr>
                  ` : history.map(h => `
                    <tr>
                      <td class="tnum">${utils.formatDate(h.movement_date)}</td>
                      <td><strong>${h.material ? h.material.material_name : 'Material'}</strong></td>
                      <td class="text-end tnum">${utils.getStatusBadge('IN', `+${h.quantity} ${h.material ? h.material.unit : ''}`)}</td>
                      <td class="text-end fw-semibold tnum">${utils.formatRupiah(h.total_cost)}</td>
                      <td><small class="text-muted">${h.note}</small></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    // Dynamic Unit and Unit Cost Calculation
    const matSelect = document.getElementById('stockin-material');
    const qtyInput = document.getElementById('stockin-qty');
    const costInput = document.getElementById('stockin-total-cost');
    const calcCostEl = document.getElementById('stockin-calc-unit-cost');
    const unitAddon = document.getElementById('stockin-unit-addon');

    function updateCalc() {
      const selectedOpt = matSelect.options[matSelect.selectedIndex];
      const unit = selectedOpt ? (selectedOpt.getAttribute('data-unit') || 'kg') : 'kg';
      unitAddon.textContent = unit;

      const qty = Number(qtyInput.value) || 0;
      const cost = Number(costInput.value) || 0;
      if (qty > 0 && cost > 0) {
        const unitCost = cost / qty;
        calcCostEl.textContent = `${utils.formatRupiah(unitCost)} / ${unit}`;
      } else {
        calcCostEl.textContent = `Rp0 / ${unit}`;
      }
    }

    matSelect.addEventListener('change', updateCalc);
    qtyInput.addEventListener('input', updateCalc);
    costInput.addEventListener('input', updateCalc);

    // Scenario 11 Shortcut
    document.getElementById('shortcut-stockin-scenario11').addEventListener('click', function() {
      // Find Indigo Dye (material_id 3)
      matSelect.value = '3';
      qtyInput.value = '2';
      costInput.value = '350000';
      document.getElementById('stockin-note').value = 'Replenish Indigo Dye stock (Scenario 11 demo)';
      updateCalc();
      utils.showToast('Pre-filled 2 kg Indigo Dye @ Rp350,000 for Scenario 11', 'info');
    });

    // Submit handler
    document.getElementById('stock-in-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const materialId = matSelect.value;
      const qty = qtyInput.value;
      const cost = costInput.value;
      const date = document.getElementById('stockin-date').value;
      const note = document.getElementById('stockin-note').value;

      const res = inventoryService.stockIn({
        material_id: materialId,
        quantity: qty,
        total_cost: cost,
        movement_date: date,
        note: note
      });

      if (res.success) {
        utils.showToast(t('stockIn.successToast', { stock: res.material.current_stock, unit: res.material.unit }));
        window.location.hash = '#/inventory/materials';
      } else {
        document.getElementById('stock-in-error').innerHTML = `
          <div class="alert alert-danger small py-2 mb-3">${res.error}</div>
        `;
      }
    });
  };

  // ==========================================
  // 3. STOCK CARD LEDGER (#/inventory/stock-card/:materialId)
  // ==========================================
  window.pageInventoryStockCard = function(params, container) {
    const materials = inventoryService.getMaterials();
    let selectedId = params.materialId || (materials[0] ? materials[0].material_id : null);

    const cardData = inventoryService.getStockCard(selectedId);
    if (!cardData) {
      container.innerHTML = `
        <div class="text-center py-5">
          <h4 class="text-danger">${t('stockCard.notFound')}</h4>
          <a href="#/inventory/materials" class="btn btn-outline-secondary mt-2">${t('stockIn.back')}</a>
        </div>
      `;
      return;
    }

    const mat = cardData.material;

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <a href="#/inventory/materials" class="text-decoration-none small text-muted"><i class="bi bi-arrow-left me-1" aria-hidden="true"></i> ${t('stockIn.back')}</a>
          <h1 class="page-title mt-2">${t('stockCard.title', { name: mat.material_name })}</h1>
          <p class="page-subtitle">${t('stockCard.subtitle')}</p>
        </div>
        <div class="d-flex align-items-center gap-2">
          <label for="stockcard-material-switch" class="small text-muted fw-semibold">${t('stockCard.switchLabel')}</label>
          <select class="form-select form-select-sm" id="stockcard-material-switch" style="width: auto;">
            ${materials.map(m => `
              <option value="${m.material_id}" ${m.material_id == selectedId ? 'selected' : ''}>
                ${m.material_name}
              </option>
            `).join('')}
          </select>
        </div>
      </div>

      <!-- Material Status Overview -->
      <div class="row g-3 mb-4">
        <div class="col-md-3">
          <div class="card-custom p-3 mb-0">
            <div class="small text-muted fw-medium">${t('stockCard.currentStock')}</div>
            <div class="h3 fw-bold text-dark mt-1 mb-0 tnum">${mat.current_stock} <span class="fs-6 text-muted">${mat.unit}</span></div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card-custom p-3 mb-0">
            <div class="small text-muted fw-medium">${t('stockCard.minThreshold')}</div>
            <div class="h3 fw-bold text-dark mt-1 mb-0 tnum">${mat.min_stock} <span class="fs-6 text-muted">${mat.unit}</span></div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card-custom p-3 mb-0">
            <div class="small text-muted fw-medium">${t('stockCard.unitValuation')}</div>
            <div class="h3 fw-bold text-primary mt-1 mb-0 tnum">${utils.formatRupiah(mat.unit_cost)}</div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card-custom p-3 mb-0">
            <div class="small text-muted fw-medium">${t('stockCard.stockHealth')}</div>
            <div class="mt-2">${utils.getMaterialStockBadge(mat.current_stock, mat.min_stock)}</div>
          </div>
        </div>
      </div>

      <!-- Ledger Movements Table -->
      <div class="card-custom">
        <div class="card-header-custom">
          <h5>${t('stockCard.historyTitle')}</h5>
          <span class="text-muted small tnum">${t('stockCard.movementCount', { count: cardData.history.length })}</span>
        </div>
        <div class="table-responsive table-scroll-wrap">
          <table class="table table-custom align-middle">
            <thead>
              <tr>
                <th>${t('common.date')}</th>
                <th>${t('stockCard.colType')}</th>
                <th class="text-end">${t('stockIn.colQty')}</th>
                <th class="text-end">${t('stockCard.colBalance')}</th>
                <th class="text-end">${t('stockIn.colCost')}</th>
                <th>${t('stockCard.colRef')}</th>
                <th>${t('stockCard.colDesc')}</th>
              </tr>
            </thead>
            <tbody>
              ${cardData.history.length === 0 ? `
                <tr><td colspan="7" class="p-0 border-0">${utils.renderEmptyState(t('stockCard.empty'))}</td></tr>
              ` : cardData.history.map(m => {
                const isOut = m.movement_type === 'OUT';
                const isIn = m.movement_type === 'IN';

                const badge = utils.getStatusBadge(m.movement_type);

                const qtyFormatted = isIn ? `+${m.quantity} ${mat.unit}` :
                                     isOut ? `-${m.quantity} ${mat.unit}` :
                                     `${m.quantity > 0 ? '+' : ''}${m.quantity} ${mat.unit}`;

                return `
                  <tr>
                    <td class="tnum">${utils.formatDate(m.movement_date)}</td>
                    <td>${badge}</td>
                    <td class="text-end fw-bold tnum ${isIn ? 'text-success' : isOut ? 'text-danger' : 'text-warning-emphasis'}">
                      ${qtyFormatted}
                    </td>
                    <td class="text-end fw-bold text-dark tnum">${m.running_balance} ${mat.unit}</td>
                    <td class="text-end tnum">${m.total_cost ? utils.formatRupiah(m.total_cost) : '-'}</td>
                    <td>
                      ${m.production_id ? `
                        <a href="#/production/orders/${m.production_id}" class="btn btn-sm btn-outline-secondary py-0 px-2">
                          ${m.linked_po_code}
                        </a>
                      ` : '<span class="text-muted">-</span>'}
                    </td>
                    <td><small class="text-muted">${m.note || '-'}</small></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Material Switch Listener
    document.getElementById('stockcard-material-switch').addEventListener('change', function() {
      window.location.hash = `#/inventory/stock-card/${this.value}`;
    });
  };

  // ==========================================
  // 4. STOCK COUNT / ADJUSTMENT (#/inventory/stock-count)
  // ==========================================
  window.pageInventoryStockCount = function(params, container) {
    const materials = inventoryService.getMaterials();

    container.innerHTML = `
      <div class="mb-4">
        <a href="#/inventory/materials" class="text-decoration-none small text-muted"><i class="bi bi-arrow-left me-1" aria-hidden="true"></i> ${t('stockIn.back')}</a>
        <h1 class="page-title mt-2">${t('stockCount.title')}</h1>
        <p class="page-subtitle">${t('stockCount.subtitle')}</p>
      </div>

      <div class="row g-4">
        <div class="col-lg-7">
          <div class="card-custom">
            <div class="card-header-custom">
              <h5>${t('stockCount.formTitle')}</h5>
            </div>
            <div class="card-body-custom">
              <div id="stock-count-error"></div>

              <form id="stock-count-form">
                <div class="mb-3">
                  <label for="count-material" class="form-label fw-semibold">${t('stockCount.selectMatReq')}</label>
                  <select class="form-select" id="count-material" required>
                    <option value="">${t('stockIn.chooseMat')}</option>
                    ${materials.map(m => `
                      <option value="${m.material_id}" data-current="${m.current_stock}" data-unit="${m.unit}">
                        ${m.material_name} (${m.current_stock} ${m.unit})
                      </option>
                    `).join('')}
                  </select>
                </div>

                <div class="row g-3 mb-3">
                  <div class="col-md-6">
                    <label for="count-system-qty" class="form-label fw-semibold">${t('stockCount.sysQty')}</label>
                    <input type="text" class="form-control bg-light" id="count-system-qty" readonly value="-">
                  </div>
                  <div class="col-md-6">
                    <label for="count-real-qty" class="form-label fw-semibold">${t('stockCount.realQtyReq')}</label>
                    <div class="input-group">
                      <input type="number" step="0.001" min="0" class="form-control" id="count-real-qty" required placeholder="0.00">
                      <span class="input-group-text bg-light" id="count-unit-addon">kg</span>
                    </div>
                  </div>
                </div>

                <!-- Difference Indicator -->
                <div class="p-3 bg-light rounded-3 mb-3 border">
                  <div class="d-flex justify-content-between align-items-center">
                    <span class="small text-muted fw-semibold">${t('stockCount.varianceLabel')}</span>
                    <strong class="fs-6 tnum" id="count-diff-preview">-</strong>
                  </div>
                </div>

                <div class="mb-3">
                  <label for="count-date" class="form-label fw-semibold">${t('stockCount.dateReq')}</label>
                  <input type="date" class="form-control" id="count-date" value="${utils.getTodayDate()}" required>
                </div>

                <div class="mb-3">
                  <label for="count-note" class="form-label fw-semibold">${t('stockCount.noteReq')}</label>
                  <textarea class="form-control" id="count-note" rows="2" required placeholder="e.g. Monthly physical warehouse audit"></textarea>
                </div>

                <button type="submit" class="btn btn-primary w-100 py-2">
                  <i class="bi bi-save me-1" aria-hidden="true"></i> ${t('stockCount.submitBtn')}
                </button>
              </form>

              <!-- Acceptance Criteria 12 Shortcut -->
              <div class="mt-4 p-3 bg-light rounded-3 border">
                <div class="fw-bold text-dark small mb-1">${t('stockCount.shortcutTitle')}</div>
                <div class="text-muted small mb-2">${t('stockCount.shortcutDesc')}</div>
                <button type="button" class="btn btn-sm btn-outline-secondary w-100" id="shortcut-count-scenario12">
                  Fill Scenario 12: Cotton Thread (Set Real Count to 24.5 kg)
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-5">
          <div class="card-custom">
            <div class="card-header-custom">
              <h5>${t('stockCount.rulesTitle')}</h5>
            </div>
            <div class="card-body-custom small text-muted">
              <p>PRD Section 6.9:</p>
              <ul class="ps-3 mb-0">
                <li><code>difference = real_quantity - current_stock</code></li>
                <li><code>ADJUSTMENT</code> row in <code>stock_movements</code></li>
                <li><code>current_stock</code> updated immediately</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;

    const matSelect = document.getElementById('count-material');
    const systemQtyInp = document.getElementById('count-system-qty');
    const realQtyInp = document.getElementById('count-real-qty');
    const diffPreview = document.getElementById('count-diff-preview');
    const unitAddon = document.getElementById('count-unit-addon');

    function updateCountPreview() {
      const selectedOpt = matSelect.options[matSelect.selectedIndex];
      if (!selectedOpt || !selectedOpt.value) {
        systemQtyInp.value = '-';
        diffPreview.textContent = '-';
        return;
      }

      const current = Number(selectedOpt.getAttribute('data-current')) || 0;
      const unit = selectedOpt.getAttribute('data-unit') || 'kg';
      systemQtyInp.value = `${current} ${unit}`;
      unitAddon.textContent = unit;

      if (realQtyInp.value !== '') {
        const real = Number(realQtyInp.value);
        const diff = Math.round((real - current) * 1000) / 1000;
        if (diff === 0) {
          diffPreview.innerHTML = `<span class="text-success">${t('stockCount.noVariance')}</span>`;
        } else if (diff > 0) {
          diffPreview.innerHTML = `<span class="text-primary fw-bold">${t('stockCount.surplus', { diff: diff, unit: unit })}</span>`;
        } else {
          diffPreview.innerHTML = `<span class="text-danger fw-bold">${t('stockCount.shrinkage', { diff: diff, unit: unit })}</span>`;
        }
      } else {
        diffPreview.textContent = '-';
      }
    }

    matSelect.addEventListener('change', updateCountPreview);
    realQtyInp.addEventListener('input', updateCountPreview);

    // Scenario 12 Shortcut
    document.getElementById('shortcut-count-scenario12').addEventListener('click', function() {
      matSelect.value = '1'; // Cotton Thread
      realQtyInp.value = '24.5';
      document.getElementById('count-note').value = 'Monthly physical count audit: 0.5 kg shrinkage due to sampling and waste';
      updateCountPreview();
      utils.showToast('Pre-filled Cotton Thread 24.5 kg count for Scenario 12', 'info');
    });

    // Submit Handler
    document.getElementById('stock-count-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const materialId = matSelect.value;
      const realQty = realQtyInp.value;
      const date = document.getElementById('count-date').value;
      const note = document.getElementById('count-note').value;

      const res = inventoryService.stockCountAdjustment({
        material_id: materialId,
        real_quantity: realQty,
        movement_date: date,
        note: note
      });

      if (res.success) {
        utils.showToast(t('stockCount.successToast', { stock: res.material.current_stock, unit: res.material.unit }));
        window.location.hash = `#/inventory/stock-card/${res.material.material_id}`;
      } else {
        document.getElementById('stock-count-error').innerHTML = `
          <div class="alert alert-danger small py-2 mb-3">${res.error}</div>
        `;
      }
    });
  };
})(window);
