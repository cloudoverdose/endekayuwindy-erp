/**
 * Finance Module Page Views: Invoices & Payment Recording, Payments List, Financial Transactions Ledger, and Profit per Order Analysis
 */

(function(window) {
  'use strict';

  // ==========================================
  // 1. INVOICES VIEW (#/finance/invoices)
  // ==========================================
  window.pageFinanceInvoices = function(params, container) {
    let currentFilter = 'ALL';

    function render() {
      const allInvoices = financeService.getInvoices({ status: 'ALL' });
      const invoices = currentFilter === 'ALL' ? allInvoices : allInvoices.filter(i => i.status === currentFilter);
      const summary = financeService.getInvoiceSummary();

      const statuses = ['ALL', 'Unpaid', 'Partially Paid', 'Paid'];
      const statusCounts = {};
      statuses.forEach(s => {
        statusCounts[s] = s === 'ALL' ? allInvoices.length : allInvoices.filter(i => i.status === s).length;
      });

      const totalBar = summary.totalInvoiced > 0 ? summary.totalInvoiced : 1;
      const paidPct = Math.round((summary.paid / totalBar) * 100);
      const partialPct = Math.round((summary.partialOutstanding / totalBar) * 100);
      const unpaidPct = Math.max(0, 100 - paidPct - partialPct);

      container.innerHTML = `
        <div class="page-header-row">
          <div>
            <h1 class="page-title">${t('fin.invTitle')}</h1>
            <p class="page-subtitle">${t('fin.invSubtitle')}</p>
          </div>
          <div class="text-end">
            <div class="small text-muted">${t('fin.outstandingBalance')}</div>
            <div class="h5 fw-bold text-danger mb-0 tnum">${utils.formatRupiah(summary.totalOutstanding)}</div>
          </div>
        </div>

        <div class="card-custom">
          ${summary.totalInvoiced > 0 ? `
            <div class="card-body-custom border-bottom">
              <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                <span class="small fw-semibold text-dark">${t('fin.collectionProgress')}</span>
                <span class="small text-muted tnum">${t('fin.totalInvoiced')} ${utils.formatRupiah(summary.totalInvoiced)}</span>
              </div>
              <div class="segmented-bar" role="img" aria-label="${t('fin.collectionProgress')}">
                ${summary.paid > 0 ? `<div class="segmented-bar-segment" style="width: ${paidPct}%; background: var(--chart-selesai);"></div>` : ''}
                ${summary.partialOutstanding > 0 ? `<div class="segmented-bar-segment" style="width: ${partialPct}%; background: var(--chart-produksi);"></div>` : ''}
                ${summary.unpaidOutstanding > 0 ? `<div class="segmented-bar-segment" style="width: ${unpaidPct}%; background: var(--chart-biaya);"></div>` : ''}
              </div>
              <div class="segmented-bar-legend tnum">
                <span><span class="legend-swatch" style="background: var(--chart-selesai);"></span>${t('fin.paidBalance')} <strong>${utils.formatRupiah(summary.paid)}</strong></span>
                <span><span class="legend-swatch" style="background: var(--chart-produksi);"></span>${t('fin.partialBalance')} <strong>${utils.formatRupiah(summary.partialOutstanding)}</strong></span>
                <span><span class="legend-swatch" style="background: var(--chart-biaya);"></span>${t('fin.unpaidBalance')} <strong>${utils.formatRupiah(summary.unpaidOutstanding)}</strong></span>
              </div>
            </div>
          ` : ''}

          <div class="panel-toolbar">
            <div class="filter-pills" role="tablist" aria-label="Filter invoices by status">
              ${statuses.map(st => `
                <button type="button" class="filter-pill ${currentFilter === st ? 'active' : ''}" data-status="${st}">
                  <span>${st === 'ALL' ? t('common.all') : i18n.tStatus(st)}</span>
                  <span class="filter-pill-count">${statusCounts[st]}</span>
                </button>
              `).join('')}
            </div>
            <span class="text-muted small tnum">${t('fin.invCount', { count: invoices.length })}</span>
          </div>

          <div class="table-responsive table-scroll-wrap">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>${t('fin.colInvCode')}</th>
                  <th>${t('orders.colCode')}</th>
                  <th class="col-customer">${t('dash.customer')}</th>
                  <th>${t('fin.colInvDate')}</th>
                  <th class="text-end">${t('orders.colTotal')}</th>
                  <th class="text-end">${t('fin.colPaid')}</th>
                  <th class="text-end">${t('fin.colBalance')}</th>
                  <th>${t('common.status')}</th>
                  <th class="text-end">${t('common.action')}</th>
                </tr>
              </thead>
              <tbody>
                ${invoices.length === 0 ? `
                  <tr><td colspan="9" class="p-0 border-0">${utils.renderEmptyState(t('fin.emptyInvoices'))}</td></tr>
                ` : invoices.map(inv => `
                  <tr>
                    <td class="col-nowrap"><strong>${inv.invoice_code}</strong></td>
                    <td class="col-nowrap">
                      ${inv.order ? `
                        <a href="#/sales/orders/${inv.order.order_id}" class="text-decoration-none fw-semibold">
                          ${inv.order.order_code}
                        </a>
                      ` : '-'}
                    </td>
                    <td class="col-customer">${inv.customer ? inv.customer.name : t('common.unknown')}</td>
                    <td class="tnum">${utils.formatDate(inv.invoice_date)}</td>
                    <td class="text-end fw-semibold tnum">${utils.formatRupiah(inv.total_amount)}</td>
                    <td class="text-end tnum ${inv.paid_amount > 0 ? 'text-success' : 'text-abu'}">${utils.formatRupiah(inv.paid_amount)}</td>
                    <td class="text-end fw-bold tnum ${inv.balance > 0 ? 'text-danger' : 'text-abu'}">${utils.formatRupiah(inv.balance)}</td>
                    <td class="col-nowrap">${utils.getInvoiceStatusBadge(inv.status)}</td>
                    <td class="text-end">
                      ${inv.status !== 'Paid' ? `
                        <button type="button" class="btn btn-sm btn-primary record-pay-btn" data-id="${inv.invoice_id}">
                          <i class="bi bi-cash-coin me-1" aria-hidden="true"></i> ${t('fin.recordPayment')}
                        </button>
                      ` : `
                        <button type="button" class="btn btn-sm btn-outline-secondary view-pay-btn" data-id="${inv.invoice_id}">
                          <i class="bi bi-check2-circle me-1" aria-hidden="true"></i> ${t('fin.paidDetail')}
                        </button>
                      `}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Payment Modal (PRD 6.7) -->
        <div class="modal fade" id="paymentModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title fw-bold" id="paymentModalTitle">${t('fin.payModalTitle')}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${t('common.close')}"></button>
              </div>
              <form id="payment-form">
                <div class="modal-body">
                  <div id="payment-error-alert"></div>
                  <input type="hidden" id="pay-invoice-id">

                  <div class="p-3 bg-light rounded-3 mb-3 border small">
                    <div class="d-flex justify-content-between mb-1">
                      <span class="text-muted">${t('orderDetail.stepInvoice')}:</span>
                      <strong id="modal-inv-code">-</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-1">
                      <span class="text-muted">${t('dash.customer')}:</span>
                      <strong id="modal-cust-name">-</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-1">
                      <span class="text-muted">${t('fin.totalInvoice')}</span>
                      <strong class="tnum" id="modal-total-amt">-</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-1">
                      <span class="text-muted">${t('fin.alreadyPaid')}</span>
                      <strong class="text-success tnum" id="modal-paid-amt">-</strong>
                    </div>
                    <div class="d-flex justify-content-between pt-1 border-top">
                      <span class="text-muted fw-bold">${t('fin.remainingBalance')}</span>
                      <strong class="text-danger fs-6 tnum" id="modal-balance-amt">-</strong>
                    </div>
                  </div>

                  <div class="mb-3">
                    <label for="pay-amount" class="form-label fw-semibold">${t('fin.payAmountReq')}</label>
                    <div class="input-group">
                      <span class="input-group-text bg-light">Rp</span>
                      <input type="number" step="1" min="1" class="form-control" id="pay-amount" required placeholder="0">
                    </div>
                    <div class="form-text small">${t('fin.payAmountHint')}</div>
                  </div>

                  <div class="mb-3">
                    <label for="pay-method" class="form-label fw-semibold">${t('fin.payMethodReq')}</label>
                    <select class="form-select" id="pay-method" required>
                      <option value="Bank Transfer">Bank Transfer (BCA / Mandiri / BPD Bali)</option>
                      <option value="Cash">Cash (Tunai)</option>
                    </select>
                  </div>

                  <div class="mb-3">
                    <label for="pay-date" class="form-label fw-semibold">${t('fin.payDateReq')}</label>
                    <input type="date" class="form-control" id="pay-date" value="${utils.getTodayDate()}" required>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="button" class="btn btn-sm btn-outline-secondary flex-grow-1" id="btn-pay-partial" aria-pressed="false">
                      ${t('fin.payHalf')}
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-secondary flex-grow-1" id="btn-pay-full" aria-pressed="false">
                      ${t('fin.payFull')}
                    </button>
                  </div>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${t('common.cancel')}</button>
                  <button type="submit" class="btn btn-primary">${t('fin.confirmPay')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Paid History Detail Modal -->
        <div class="modal fade" id="historyModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title fw-bold" id="historyModalTitle">${t('fin.histTitle', { code: '' })}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${t('common.close')}"></button>
              </div>
              <div class="modal-body" id="historyModalBody"></div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${t('common.close')}</button>
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('.filter-pill').forEach(btn => {
        btn.addEventListener('click', function() {
          currentFilter = this.getAttribute('data-status');
          render();
        });
      });

      // Payment Modal logic
      const payModalEl = document.getElementById('paymentModal');
      const bsPayModal = new window.bootstrap.Modal(payModalEl);
      const payAmountInput = document.getElementById('pay-amount');
      const partialPayBtn = document.getElementById('btn-pay-partial');
      const fullPayBtn = document.getElementById('btn-pay-full');
      let activeInvoice = null;

      function setQuickPayActive(activeBtn) {
        [partialPayBtn, fullPayBtn].forEach(btn => {
          const isActive = btn === activeBtn;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
      }

      container.querySelectorAll('.record-pay-btn').forEach(btn => {
        btn.addEventListener('click', function() {
          const id = this.getAttribute('data-id');
          activeInvoice = financeService.getInvoice(id);
          if (activeInvoice) {
            document.getElementById('pay-invoice-id').value = activeInvoice.invoice_id;
            document.getElementById('modal-inv-code').textContent = activeInvoice.invoice_code;
            document.getElementById('modal-cust-name').textContent = activeInvoice.customer ? activeInvoice.customer.name : 'Unknown';
            document.getElementById('modal-total-amt').textContent = utils.formatRupiah(activeInvoice.total_amount);
            document.getElementById('modal-paid-amt').textContent = utils.formatRupiah(activeInvoice.paid_amount);
            document.getElementById('modal-balance-amt').textContent = utils.formatRupiah(activeInvoice.balance);
            payAmountInput.value = activeInvoice.balance;
            setQuickPayActive(fullPayBtn);
            document.getElementById('payment-error-alert').innerHTML = '';
            bsPayModal.show();
          }
        });
      });

      payAmountInput.addEventListener('input', function() {
        setQuickPayActive(null);
      });

      // Quick Pay Buttons
      partialPayBtn.addEventListener('click', function() {
        if (activeInvoice) {
          payAmountInput.value = Math.round(activeInvoice.balance / 2);
          setQuickPayActive(partialPayBtn);
        }
      });

      fullPayBtn.addEventListener('click', function() {
        if (activeInvoice) {
          payAmountInput.value = activeInvoice.balance;
          setQuickPayActive(fullPayBtn);
        }
      });

      // Submit Payment
      document.getElementById('payment-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const invId = document.getElementById('pay-invoice-id').value;
        const amount = document.getElementById('pay-amount').value;
        const method = document.getElementById('pay-method').value;
        const date = document.getElementById('pay-date').value;

        const res = financeService.recordPayment({
          invoice_id: invId,
          amount: amount,
          method: method,
          payment_date: date
        });

        if (res.success) {
          bsPayModal.hide();
          utils.showToast(t('fin.paySuccessToast', {
            amount: utils.formatRupiah(amount),
            status: i18n.tStatus(res.invoice.status)
          }));
          render();
        } else {
          // Blocked scenario (e.g. Acceptance Criteria 10 - overpay attempt)
          document.getElementById('payment-error-alert').innerHTML = `
            <div class="alert alert-danger small py-2 mb-3">
              <i class="bi bi-x-octagon-fill me-1"></i> ${res.error}
            </div>
          `;
        }
      });

      // View Paid History Modal
      const histModalEl = document.getElementById('historyModal');
      const bsHistModal = new window.bootstrap.Modal(histModalEl);

      container.querySelectorAll('.view-pay-btn').forEach(btn => {
        btn.addEventListener('click', function() {
          const id = this.getAttribute('data-id');
          const inv = financeService.getInvoice(id);
          if (inv) {
            document.getElementById('historyModalTitle').textContent = t('fin.histTitle', { code: inv.invoice_code });
            document.getElementById('historyModalBody').innerHTML = `
              <div class="mb-3">
                <div class="small text-muted">${t('dash.customer')}: <strong>${inv.customer ? inv.customer.name : '-'}</strong></div>
                <div class="small text-muted">Total: <strong>${utils.formatRupiah(inv.total_amount)}</strong> &bull; ${t('common.status')}: ${utils.getInvoiceStatusBadge(inv.status)}</div>
              </div>
              <div class="table-responsive">
                <table class="table table-sm table-bordered">
                  <thead class="table-light small">
                    <tr><th>${t('common.date')}</th><th>${t('fin.colMethod')}</th><th>${t('fin.colAmountPaid')}</th></tr>
                  </thead>
                  <tbody>
                    ${inv.payments.map(p => `
                      <tr>
                        <td class="tnum">${utils.formatDate(p.payment_date)}</td>
                        <td>${i18n.tStatus(p.method)}</td>
                        <td class="text-success fw-bold tnum">${utils.formatRupiah(p.amount)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `;
            bsHistModal.show();
          }
        });
      });
    }

    render();
  };

  // ==========================================
  // 2. PAYMENTS LIST VIEW (#/finance/payments)
  // ==========================================
  window.pageFinancePayments = function(params, container) {
    const payments = financeService.getPayments();
    const totalCollected = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">${t('fin.payTitle')}</h1>
          <p class="page-subtitle">${t('fin.paySubtitle')}</p>
        </div>
        <div class="text-end">
          <div class="small text-muted">${t('fin.totalCollected')}</div>
          <div class="h5 fw-bold text-success mb-0 tnum">${utils.formatRupiah(totalCollected)}</div>
        </div>
      </div>

      <div class="card-custom">
        <div class="card-header-custom">
          <h5>${t('fin.receiptsLog')}</h5>
          <span class="text-muted small tnum">${t('fin.payCount', { count: payments.length })}</span>
        </div>
        <div class="table-responsive table-scroll-wrap">
          <table class="table table-custom align-middle">
            <thead>
              <tr>
                <th>${t('fin.colReceiptId')}</th>
                <th>${t('fin.colPayDate')}</th>
                <th>${t('fin.colInvCode')}</th>
                <th>${t('orders.colCode')}</th>
                <th class="col-customer">${t('dash.customer')}</th>
                <th>${t('fin.colMethod')}</th>
                <th class="text-end">${t('fin.colAmountPaid')}</th>
              </tr>
            </thead>
            <tbody>
              ${payments.length === 0 ? `
                <tr><td colspan="7" class="p-0 border-0">${utils.renderEmptyState(t('fin.emptyPayments'))}</td></tr>
              ` : payments.map(p => `
                <tr>
                  <td class="tnum"><strong>#PAY-${String(p.payment_id).padStart(3, '0')}</strong></td>
                  <td class="tnum">${utils.formatDate(p.payment_date)}</td>
                  <td class="col-nowrap">${p.invoice ? p.invoice.invoice_code : '-'}</td>
                  <td class="col-nowrap">
                    ${p.order ? `
                      <a href="#/sales/orders/${p.order.order_id}" class="text-decoration-none fw-semibold">
                        ${p.order.order_code}
                      </a>
                    ` : '-'}
                  </td>
                  <td class="col-customer">${p.customer ? p.customer.name : t('common.unknown')}</td>
                  <td class="col-nowrap">${utils.getStatusBadge(p.method)}</td>
                  <td class="text-end fw-bold text-success tnum">${utils.formatRupiah(p.amount)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  // ==========================================
  // 3. TRANSACTIONS LEDGER VIEW (#/finance/transactions)
  // ==========================================
  window.pageFinanceTransactions = function(params, container) {
    let currentFilter = 'ALL';

    function render() {
      const allData = financeService.getTransactions({ trx_type: 'ALL' });
      const data = currentFilter === 'ALL' ? allData : financeService.getTransactions({ trx_type: currentFilter });

      const types = ['ALL', 'INCOME', 'PRODUCTION_COST', 'MATERIAL_PURCHASE'];
      const typeCounts = {
        ALL: allData.transactions.length,
        INCOME: allData.transactions.filter(t => t.trx_type === 'INCOME').length,
        PRODUCTION_COST: allData.transactions.filter(t => t.trx_type === 'PRODUCTION_COST').length,
        MATERIAL_PURCHASE: allData.transactions.filter(t => t.trx_type === 'MATERIAL_PURCHASE').length
      };
      const typeLabels = {
        ALL: t('common.all'),
        INCOME: t('fin.trxTypeIncome'),
        PRODUCTION_COST: t('fin.trxTypeCost'),
        MATERIAL_PURCHASE: t('fin.trxTypePurchase')
      };

      container.innerHTML = `
        <div class="page-header-row">
          <div>
            <h1 class="page-title">${t('fin.trxTitle')}</h1>
            <p class="page-subtitle">${t('fin.trxSubtitle')}</p>
          </div>
        </div>

        <!-- Ledger Totals Cards -->
        <div class="row g-3 mb-4">
          <div class="col-md-4">
            <div class="card-custom p-3 mb-0">
              <div class="small text-muted fw-medium">${t('fin.totalIncome')}</div>
              <div class="h3 fw-bold text-dark mt-1 mb-0 tnum">${utils.formatRupiah(allData.totals.income)}</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card-custom p-3 mb-0">
              <div class="small text-muted fw-medium">${t('fin.totalProdCost')}</div>
              <div class="h3 fw-bold text-dark mt-1 mb-0 tnum">${utils.formatRupiah(allData.totals.production_cost)}</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card-custom p-3 mb-0">
              <div class="small text-muted fw-medium">${t('fin.totalPurchases')}</div>
              <div class="h3 fw-bold text-dark mt-1 mb-0 tnum">${utils.formatRupiah(allData.totals.material_purchase)}</div>
            </div>
          </div>
        </div>

        <div class="card-custom">
          <div class="panel-toolbar">
            <div class="filter-pills" role="tablist" aria-label="Filter transactions by type">
              ${types.map(tp => `
                <button type="button" class="filter-pill ${currentFilter === tp ? 'active' : ''}" data-type="${tp}">
                  <span>${typeLabels[tp]}</span>
                  <span class="filter-pill-count">${typeCounts[tp]}</span>
                </button>
              `).join('')}
            </div>
            <span class="text-muted small tnum">${t('stockIn.recordCount', { count: data.transactions.length })}</span>
          </div>
          <div class="table-responsive table-scroll-wrap">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>${t('fin.colTrxId')}</th>
                  <th>${t('common.date')}</th>
                  <th>${t('fin.colTrxType')}</th>
                  <th>${t('fin.colDesc')}</th>
                  <th>${t('fin.colLinkedOrder')}</th>
                  <th class="text-end">${t('fin.colAmountRp')}</th>
                </tr>
              </thead>
              <tbody>
                ${data.transactions.length === 0 ? `
                  <tr><td colspan="6" class="p-0 border-0">${utils.renderEmptyState(t('fin.emptyTrx'))}</td></tr>
                ` : data.transactions.map(trx => {
                  const isIncome = trx.trx_type === 'INCOME';
                  const badge = utils.getStatusBadge(trx.trx_type);
                  const amountFormatted = isIncome ? `+${utils.formatRupiah(trx.amount)}` : `-${utils.formatRupiah(trx.amount)}`;

                  return `
                    <tr>
                      <td class="tnum"><strong>#TRX-${String(trx.trx_id).padStart(3, '0')}</strong></td>
                      <td class="tnum">${utils.formatDate(trx.trx_date)}</td>
                      <td class="col-nowrap">${badge}</td>
                      <td>${trx.description}</td>
                      <td class="col-nowrap">${trx.linked_order_code !== '-' ? `<strong>${trx.linked_order_code}</strong>` : '<span class="text-muted">-</span>'}</td>
                      <td class="text-end fw-bold tnum ${isIncome ? 'text-success' : 'text-danger'}">
                        ${amountFormatted}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('.filter-pill').forEach(btn => {
        btn.addEventListener('click', function() {
          currentFilter = this.getAttribute('data-type');
          render();
        });
      });
    }

    render();
  };

  // ==========================================
  // 4. PROFIT PER ORDER VIEW (#/finance/profit)
  // ==========================================
  window.pageFinanceProfit = function(params, container) {
    let sortField = 'margin_pct';
    let sortAsc = true;

    function render() {
      let orders = financeService.getOrderProfitSummary();

      // Sort
      orders.sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (sortAsc) return valA > valB ? 1 : -1;
        else return valA < valB ? 1 : -1;
      });

      const totalRev = orders.reduce((s, o) => s + o.revenue, 0);
      const totalCost = orders.reduce((s, o) => s + o.material_cost, 0);
      const totalProfit = totalRev - totalCost;
      const overallMargin = totalRev > 0 ? Math.round((totalProfit / totalRev) * 1000) / 10 : 0;

      container.innerHTML = `
        <div class="page-header-row">
          <div>
            <h1 class="page-title">${t('fin.profitTitle')}</h1>
            <p class="page-subtitle">${t('fin.profitSubtitle')}</p>
          </div>
          <div class="text-end">
            <div class="small text-muted tnum">${t('fin.totalNetProfit', { margin: overallMargin })}</div>
            <div class="h5 fw-bold text-success mb-0 tnum">${utils.formatRupiah(totalProfit)}</div>
          </div>
        </div>

        <div class="card-custom">
          <div class="panel-toolbar">
            <h5 class="mb-0" style="font-size:15px;font-weight:600;">${t('fin.profitByOrder')}</h5>
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <span class="small text-muted">${t('common.sortBy')}</span>
              <button type="button" class="btn btn-sm ${sortField === 'margin_pct' ? 'btn-primary' : 'btn-outline-secondary'} sort-btn" data-field="margin_pct">
                ${t('fin.colMargin')} ${sortField === 'margin_pct' ? (sortAsc ? '▲' : '▼') : ''}
              </button>
              <button type="button" class="btn btn-sm ${sortField === 'profit' ? 'btn-primary' : 'btn-outline-secondary'} sort-btn" data-field="profit">
                ${t('dash.profit')} ${sortField === 'profit' ? (sortAsc ? '▲' : '▼') : ''}
              </button>
              <button type="button" class="btn btn-sm ${sortField === 'revenue' ? 'btn-primary' : 'btn-outline-secondary'} sort-btn" data-field="revenue">
                ${t('dash.revenue')} ${sortField === 'revenue' ? (sortAsc ? '▲' : '▼') : ''}
              </button>
            </div>
          </div>
          <div class="table-responsive table-scroll-wrap">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>${t('orders.colCode')}</th>
                  <th class="col-customer">${t('dash.customer')}</th>
                  <th>${t('fin.colOrderStatus')}</th>
                  <th>${t('fin.colInvStatus')}</th>
                  <th class="text-end">${t('fin.colRevenue')}</th>
                  <th class="text-end">${t('fin.colMatCost')}</th>
                  <th class="text-end">${t('fin.colGrossProfit')}</th>
                  <th class="text-end">${t('fin.colMargin')}</th>
                </tr>
              </thead>
              <tbody>
                ${orders.length === 0 ? `
                  <tr><td colspan="8" class="p-0 border-0">${utils.renderEmptyState(t('fin.emptyProfit'))}</td></tr>
                ` : orders.map(o => {
                  const pctWidth = Math.max(0, Math.min(100, o.margin_pct));
                  const barColor = o.margin_pct >= 85 ? 'var(--chart-pendapatan)' : o.margin_pct >= 70 ? 'var(--chart-laba)' : 'var(--chart-biaya)';
                  return `
                    <tr>
                      <td class="col-nowrap">
                        <a href="#/sales/orders/${o.order_id}" class="fw-bold text-decoration-none">
                          ${o.order_code}
                        </a>
                      </td>
                      <td class="col-customer">${o.customer_name}</td>
                      <td class="col-nowrap">${utils.getOrderStatusBadge(o.order_status)}</td>
                      <td class="col-nowrap">${utils.getInvoiceStatusBadge(o.invoice_status)}</td>
                      <td class="text-end fw-semibold tnum">${utils.formatRupiah(o.revenue)}</td>
                      <td class="text-end text-danger tnum">-${utils.formatRupiah(o.material_cost)}</td>
                      <td class="text-end fw-bold text-success tnum">${utils.formatRupiah(o.profit)}</td>
                      <td class="text-end tnum">
                        <div class="margin-cell">
                          <div class="margin-bar-track" aria-hidden="true">
                            <div class="margin-bar-fill" style="width: ${pctWidth}%; background: ${barColor};"></div>
                          </div>
                          <span class="fw-semibold">${o.margin_pct}%</span>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', function() {
          const field = this.getAttribute('data-field');
          if (sortField === field) {
            sortAsc = !sortAsc;
          } else {
            sortField = field;
            sortAsc = false;
          }
          render();
        });
      });
    }

    render();
  };
})(window);
