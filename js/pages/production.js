/**
 * Production Module Page Views: Production Orders List and Detail View with 4-Stage Stepper & Finished Goods Confirmation
 */

(function(window) {
  'use strict';

  // ==========================================
  // 1. PRODUCTION ORDERS LIST (#/production/orders)
  // ==========================================
  window.pageProductionOrders = function(params, container) {
    let currentFilter = 'ALL';

    function render() {
      const allPos = productionService.getProductionOrders({ status: 'ALL' });
      const pos = currentFilter === 'ALL' ? allPos : allPos.filter(p => p.status === currentFilter);

      const statuses = ['ALL', 'Waiting', 'In Progress', 'Completed'];
      const statusCounts = {};
      statuses.forEach(s => {
        statusCounts[s] = s === 'ALL' ? allPos.length : allPos.filter(p => p.status === s).length;
      });

      container.innerHTML = `
        <div class="page-header-row">
          <div>
            <h1 class="page-title">${t('prod.title')}</h1>
            <p class="page-subtitle">${t('prod.subtitle')}</p>
          </div>
        </div>

        <div class="card-custom">
          <div class="panel-toolbar">
            <div class="filter-pills" role="tablist" aria-label="Filter production orders by status">
              ${statuses.map(st => `
                <button type="button" class="filter-pill ${currentFilter === st ? 'active' : ''}" data-status="${st}">
                  <span>${st === 'ALL' ? t('common.all') : i18n.tStatus(st)}</span>
                  <span class="filter-pill-count">${statusCounts[st]}</span>
                </button>
              `).join('')}
            </div>
            <span class="text-muted small tnum">${t('prod.ordersListed', { count: pos.length })}</span>
          </div>
          <div class="table-responsive table-scroll-wrap">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>${t('prod.colPoCode')}</th>
                  <th>${t('orders.colCode')}</th>
                  <th>${t('prod.colProduct')}</th>
                  <th class="text-end">${t('prod.colMeters')}</th>
                  <th>${t('orders.colDueDate')}</th>
                  <th>${t('prod.colActiveStage')}</th>
                  <th>${t('common.status')}</th>
                  <th class="text-end">${t('common.action')}</th>
                </tr>
              </thead>
              <tbody>
                ${pos.length === 0 ? `
                  <tr>
                    <td colspan="8" class="p-0 border-0">
                      ${utils.renderEmptyState(t('prod.empty'))}
                    </td>
                  </tr>
                ` : pos.map(p => `
                  <tr class="${p.is_overdue ? 'row-alert' : ''}">
                    <td class="col-nowrap"><strong>${p.production_code}</strong></td>
                    <td class="col-nowrap">
                      ${p.order ? `
                        <a href="#/sales/orders/${p.order.order_id}" class="text-decoration-none fw-semibold">
                          ${p.order.order_code}
                        </a>
                      ` : '-'}
                    </td>
                    <td>
                      <div class="d-flex align-items-center gap-2">
                        ${p.product ? utils.getColorSwatch(p.product.color) : ''}
                        <strong>${p.product ? p.product.product_name : t('common.unknown')}</strong>
                      </div>
                      <div class="text-muted small">${p.product ? `${p.product.motif} &bull; ${p.product.color}` : ''}</div>
                    </td>
                    <td class="text-end tnum"><strong>${p.item ? p.item.quantity_m : '-'}</strong> ${t('common.m')}</td>
                    <td class="tnum">
                      <span class="${p.is_overdue ? 'text-danger fw-bold' : ''}">
                        ${utils.formatDate(p.due_date)}
                      </span>
                      ${p.is_overdue ? utils.getStatusBadge('Overdue') : ''}
                    </td>
                    <td>${i18n.tStatus(p.current_stage_name)}</td>
                    <td>${utils.getProductionStatusBadge(p.status)}</td>
                    <td class="text-end">
                      <a href="#/production/orders/${p.production_id}" class="btn btn-sm btn-outline-secondary">
                        <i class="bi bi-gear me-1" aria-hidden="true"></i> ${t('prod.openWorkshop')}
                      </a>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('.filter-pill').forEach(btn => {
        btn.addEventListener('click', function() {
          currentFilter = this.getAttribute('data-status');
          render();
        });
      });
    }

    render();
  };

  // ==========================================
  // 2. PRODUCTION DETAIL VIEW (#/production/orders/:id)
  // ==========================================
  let pendingLoomAnim = null;
  let justDeductedPoId = null;

  window.pageProductionDetail = function(params, container) {
    const poId = params.id;
    const po = productionService.getProductionOrder(poId);

    if (!po) {
      container.innerHTML = `
        <div class="text-center py-5">
          <h4 class="text-danger">${t('prod.notFound')}</h4>
          <a href="#/production/orders" class="btn btn-outline-secondary mt-2">${t('prod.backList')}</a>
        </div>
      `;
      return;
    }

    const user = auth.getCurrentUser();
    const isSupervisor = user.role === 'Supervisor' || user.role === 'Owner';

    // Find current active stage and loom progress percentage
    const currentActiveStage = po.stages.find(s => s.status === 'In Progress');
    const isFinishingStage = currentActiveStage && currentActiveStage.stage_name === 'Finishing';
    const doneStagesCount = po.stages.filter(s => s.status === 'Done').length;
    const activeIdx = po.stages.findIndex(s => s.status === 'In Progress');
    const loomProgressPct = po.status === 'Completed'
      ? 100
      : activeIdx > 0
        ? Math.round((activeIdx / 3) * 100)
        : doneStagesCount > 0
          ? Math.round((Math.min(3, doneStagesCount) / 3) * 100)
          : 0;

    const animFromPct = (pendingLoomAnim && String(pendingLoomAnim.poId) === String(po.production_id))
      ? pendingLoomAnim.fromPct
      : null;
    pendingLoomAnim = null;

    const shouldFlashStock = String(justDeductedPoId) === String(po.production_id);
    justDeductedPoId = null;

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <nav aria-label="Breadcrumb" class="small text-muted mb-2">
            <a href="#/production/orders" class="text-decoration-none text-muted">${t('nav.production')}</a>
            <span class="mx-1">/</span>
            <span class="text-dark">${po.production_code}</span>
          </nav>
          <div class="d-flex align-items-center gap-3 flex-wrap">
            <h1 class="page-title">${po.production_code}</h1>
            ${utils.getProductionStatusBadge(po.status)}
            ${po.is_overdue ? utils.getStatusBadge('Overdue') : ''}
          </div>
        </div>

        <a href="#/sales/orders/${po.order ? po.order.order_id : ''}" class="btn btn-outline-secondary">
          <i class="bi bi-diagram-3 me-1" aria-hidden="true"></i> ${t('prod.traceSales')}
        </a>
      </div>

      <!-- 4-STAGE HORIZONTAL LOOM THREAD STEPPER (DESIGN.md section 6) -->
      <div class="card-custom mb-4">
        <div class="card-header-custom">
          <h5>${t('prod.pipelineTitle')}</h5>
          <span class="small text-muted">${t('prod.pipelineFlow')}</span>
        </div>
        <div class="card-body-custom">
          <div class="loom-stepper" id="po-loom-stepper" style="--loom-progress: ${animFromPct !== null ? animFromPct : loomProgressPct}%;">
            <div class="loom-thread-track" aria-hidden="true">
              <div class="loom-thread-fill"></div>
            </div>
            ${po.stages.map((stg, idx) => {
              const isDone = stg.status === 'Done';
              const isInProg = stg.status === 'In Progress';
              const stateCls = isDone ? 'is-done' : isInProg ? 'is-active' : 'is-pending';

              return `
                <div class="loom-node ${stateCls}">
                  <div class="loom-circle" aria-hidden="true">
                    ${isDone ? '<i class="bi bi-check-lg"></i>' : (idx + 1)}
                  </div>
                  <div>
                    <div class="loom-stage-title">${i18n.tStatus(stg.stage_name)}</div>
                    ${utils.getStageStatusBadge(stg.status)}
                    <div class="loom-stage-meta tnum">
                      <div>${stg.officer ? stg.officer.name : (isInProg && user ? user.name : '-')}</div>
                      ${stg.started_at ? `<div>${t('prod.colStarted')}: ${utils.formatDateTime(stg.started_at)}</div>` : ''}
                      ${stg.finished_at ? `<div>${t('prod.colFinished')}: ${utils.formatDateTime(stg.finished_at)}</div>` : ''}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Two columns: details 2/3, actions & QC 1/3 -->
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="card-custom mb-4">
            <div class="card-header-custom">
              <h5>${t('prod.specTitle')}</h5>
            </div>
            <div class="card-body-custom">
              <div class="row g-3 small">
                <div class="col-sm-4">
                  <div class="text-muted">${t('prod.salesOrder')}</div>
                  <strong class="text-dark">${po.order ? po.order.order_code : '-'}</strong>
                </div>
                <div class="col-sm-4">
                  <div class="text-muted">${t('dash.customer')}</div>
                  <strong class="text-dark">${po.customer ? po.customer.name : '-'}</strong>
                </div>
                <div class="col-sm-4">
                  <div class="text-muted">${t('prod.prodDueDate')}</div>
                  <strong class="tnum ${po.is_overdue ? 'text-danger' : 'text-dark'}">${utils.formatDate(po.due_date)}</strong>
                </div>
                <div class="col-sm-4">
                  <div class="text-muted">${t('prod.fabricProduct')}</div>
                  <div class="d-flex align-items-center gap-2 mt-1">
                    ${po.product ? utils.getColorSwatch(po.product.color) : ''}
                    <strong>${po.product ? po.product.product_name : '-'}</strong>
                  </div>
                </div>
                <div class="col-sm-4">
                  <div class="text-muted">${t('prod.motifColor')}</div>
                  <strong>${po.product ? `${po.product.motif} &bull; ${po.product.color}` : '-'}</strong>
                </div>
                <div class="col-sm-4">
                  <div class="text-muted">${t('prod.orderedQty')}</div>
                  <strong class="text-primary fs-6 tnum">${po.item ? po.item.quantity_m : '-'} ${t('common.meters')}</strong>
                </div>
              </div>
            </div>
          </div>

          <div class="card-custom mb-4">
            <div class="card-header-custom">
              <h5>${t('prod.recipeTitle')}</h5>
              ${po.status !== 'Waiting' ? `<span class="small text-muted tnum">${t('prod.materialCost')} <strong>${utils.formatRupiah(po.total_material_cost)}</strong></span>` : ''}
            </div>
            <div class="table-responsive">
              <table class="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>${t('stockIn.colMaterial')}</th>
                    <th class="text-end">${t('prod.colRecipe')}</th>
                    <th class="text-end">${t('prod.colNeeded')}</th>
                    <th class="text-end">${t('prod.colWarehouse')}</th>
                    <th class="text-end">${t('common.status')}</th>
                  </tr>
                </thead>
                <tbody>
                  ${po.required_materials.map(rm => `
                    <tr class="${rm.is_short && po.status === 'Waiting' ? 'row-alert' : ''}">
                      <td><strong>${rm.material_name}</strong></td>
                      <td class="text-end tnum">${rm.qty_per_meter} ${rm.unit}</td>
                      <td class="text-end tnum"><strong>${rm.needed_qty}</strong> ${rm.unit}</td>
                      <td class="text-end tnum"><span class="${shouldFlashStock ? 'flash-gold d-inline-block' : ''}">${rm.current_stock} ${rm.unit}</span></td>
                      <td class="text-end">
                        ${po.status !== 'Waiting' ?
                          utils.getStatusBadge('OUT', t('prod.deductedOut')) :
                          (rm.is_short ? utils.getStatusBadge('Low', t('prod.shortage')) : utils.getStatusBadge('OK', t('prod.available')))
                        }
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card-custom mb-0">
            <div class="card-header-custom">
              <h5>${t('prod.stageLogTitle')}</h5>
            </div>
            <div class="table-responsive">
              <table class="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>${t('prod.colStage')}</th>
                    <th>${t('common.status')}</th>
                    <th>${t('prod.colOfficer')}</th>
                    <th>${t('prod.colStarted')}</th>
                    <th>${t('prod.colFinished')}</th>
                  </tr>
                </thead>
                <tbody>
                  ${po.stages.map(stg => `
                    <tr>
                      <td><strong>${i18n.tStatus(stg.stage_name)}</strong></td>
                      <td>${utils.getStageStatusBadge(stg.status)}</td>
                      <td>${stg.officer ? stg.officer.name : '-'}</td>
                      <td class="tnum"><small>${stg.started_at ? utils.formatDateTime(stg.started_at) : '-'}</small></td>
                      <td class="tnum"><small>${stg.finished_at ? utils.formatDateTime(stg.finished_at) : '-'}</small></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card-custom mb-4">
            <div class="card-header-custom">
              <h5>${t('prod.actionsTitle')}</h5>
            </div>
            <div class="card-body-custom">
              ${isSupervisor && po.status === 'Waiting' ? `
                <p class="small text-muted mb-3">${t('prod.startHelp')}</p>
                <button type="button" class="btn btn-primary w-100 py-2" id="btn-start-production">
                  <i class="bi bi-play-circle me-1" aria-hidden="true"></i> ${t('prod.startBtn')}
                </button>
              ` : ''}

              ${isSupervisor && po.status === 'In Progress' && !isFinishingStage ? `
                <p class="small text-muted mb-3">${t('prod.activeStageHelp', { stage: currentActiveStage ? i18n.tStatus(currentActiveStage.stage_name) : '' })}</p>
                <button type="button" class="btn btn-primary w-100 py-2" id="btn-advance-stage">
                  <i class="bi bi-check-circle me-1" aria-hidden="true"></i> ${t('prod.completeStageBtn', { stage: currentActiveStage ? currentActiveStage.stage_name : '' })}
                </button>
              ` : ''}

              ${isSupervisor && po.status === 'In Progress' && isFinishingStage ? `
                <p class="small text-muted mb-3">${t('prod.finishingHelp')}</p>
                <button type="button" class="btn btn-primary w-100 py-2" id="btn-finish-goods">
                  <i class="bi bi-award me-1" aria-hidden="true"></i> ${t('prod.finishGoodsBtn')}
                </button>
              ` : ''}

              ${po.status === 'Completed' ? `
                <div class="small text-muted">${t('prod.completedHelp')}</div>
              ` : ''}

              ${!isSupervisor && po.status !== 'Completed' ? `
                <div class="small text-muted">${t('prod.roleRestrictedHelp')}</div>
              ` : ''}
            </div>
          </div>

          <div class="card-custom mb-0">
            <div class="card-header-custom">
              <h5>${t('prod.qcTitle')}</h5>
            </div>
            <div class="card-body-custom">
              ${po.status === 'Completed' ? `
                <div class="small text-muted mb-1">${t('prod.finishedOutput')}</div>
                <div class="big-number mb-3">${po.qty_finished} ${t('common.m')}</div>
                <div class="small text-muted mb-1">${t('prod.qcNote')}</div>
                <p class="mb-0 text-dark small">"${po.quality_note || '-'}"</p>
              ` : `
                <div class="small text-muted">
                  ${t('prod.qcPending')}
                </div>
              `}
            </div>
          </div>
        </div>
      </div>

      <!-- Confirm Finished Goods Modal (PRD 6.5) -->
      <div class="modal fade" id="finishedGoodsModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">${t('prod.fgModalTitle')}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${t('common.close')}"></button>
            </div>
            <form id="finished-goods-form">
              <div class="modal-body">
                <p class="small text-muted">
                  ${t('prod.fgModalDesc')}
                </p>
                <div class="mb-3">
                  <label for="fg-qty" class="form-label fw-semibold">${t('prod.fgQtyReq')}</label>
                  <input type="number" step="0.1" min="0.1" class="form-control" id="fg-qty" value="${po.item ? po.item.quantity_m : ''}" required>
                </div>
                <div class="mb-3">
                  <label for="fg-note" class="form-label fw-semibold">${t('prod.fgNoteReq')}</label>
                  <textarea class="form-control" id="fg-note" rows="3" required placeholder="e.g. Passed QC: Uniform tension, vibrant motif, handed over to sales packaging..."></textarea>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${t('common.cancel')}</button>
                <button type="submit" class="btn btn-primary">${t('prod.fgSubmitBtn')}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    // Animate loom thread progress if a stage just completed
    if (animFromPct !== null && animFromPct !== loomProgressPct) {
      const stepperEl = document.getElementById('po-loom-stepper');
      if (stepperEl) {
        window.requestAnimationFrame(function() {
          window.requestAnimationFrame(function() {
            stepperEl.style.setProperty('--loom-progress', loomProgressPct + '%');
          });
        });
      }
    }

    // 1. "Start Production" Button Listener (PRD 6.3)
    const startBtn = document.getElementById('btn-start-production');
    if (startBtn) {
      startBtn.addEventListener('click', function() {
        utils.showConfirmModal(
          t('prod.startConfirmTitle'),
          t('prod.startConfirmBody', { code: po.production_code }),
          function() {
            const res = productionService.startProduction(po.production_id, user.user_id);
            if (res.success) {
              justDeductedPoId = po.production_id;
              window._lastDeductedMaterials = {
                ids: po.required_materials.map(rm => Number(rm.material_id)),
                ts: Date.now()
              };
              utils.showToast(t('prod.startedToast', { code: po.production_code }));
              window.pageProductionDetail(params, container);
            } else {
              utils.showToast(res.error, 'danger');
            }
          },
          t('prod.startConfirmBtn')
        );
      });
    }

    // 2. "Complete Current Stage" Button Listener (PRD 6.4)
    const advanceBtn = document.getElementById('btn-advance-stage');
    if (advanceBtn) {
      advanceBtn.addEventListener('click', function() {
        const res = productionService.advanceStage(po.production_id, user.user_id);
        if (res.success) {
          pendingLoomAnim = { poId: po.production_id, fromPct: loomProgressPct };
          utils.showToast(t('prod.stageCompletedToast', {
            completed: i18n.tStatus(res.completedStage),
            next: i18n.tStatus(res.nextStage)
          }));
          window.pageProductionDetail(params, container);
        } else {
          utils.showToast(res.error, 'danger');
        }
      });
    }

    // 3. "Confirm Finished Goods" Modal & Submit (PRD 6.5)
    const finishBtn = document.getElementById('btn-finish-goods');
    if (finishBtn) {
      const modalEl = document.getElementById('finishedGoodsModal');
      const bsModal = new window.bootstrap.Modal(modalEl);

      finishBtn.addEventListener('click', function() {
        bsModal.show();
      });

      document.getElementById('finished-goods-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const qty = document.getElementById('fg-qty').value;
        const note = document.getElementById('fg-note').value;

        const res = productionService.confirmFinishedGoods({
          production_id: po.production_id,
          qty_finished: qty,
          quality_note: note,
          user_id: user.user_id
        });

        if (res.success) {
          bsModal.hide();
          pendingLoomAnim = { poId: po.production_id, fromPct: loomProgressPct };
          utils.showToast(t('prod.fgSuccessToast'));
          window.pageProductionDetail(params, container);
        } else {
          utils.showToast(res.error, 'danger');
        }
      });
    }
  };
})(window);
