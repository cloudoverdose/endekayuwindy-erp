/**
 * Dashboard Page View - 6 Core Interactive Widgets calculated live from shared data
 */

(function(window) {
  'use strict';

  let salesChartInstance = null;
  let profitChartInstance = null;
  let statusChartInstance = null;
  let dashboardAnimatedOnce = false;

  function formatMonthLabel(ym) {
    if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || '-';
    const parts = ym.split('-');
    const year = parseInt(parts[0], 10);
    const monthIdx = parseInt(parts[1], 10) - 1;
    const monthName = window.i18n ? window.i18n.getMonthShort(monthIdx) : '';
    return monthName ? `${monthName} ${year}` : ym;
  }

  window.pageDashboard = function(params, container) {
    const user = auth.getCurrentUser();
    const metrics = financeService.getDashboardMetrics();
    const invSummary = financeService.getInvoiceSummary();
    const monthlyProfit = financeService.getMonthlyProfitBreakdown();
    const isSupervisor = user && user.role === 'Supervisor';

    const totalInvBar = invSummary.totalInvoiced > 0 ? invSummary.totalInvoiced : 1;
    const paidPct = Math.round((invSummary.paid / totalInvBar) * 100);
    const partialPct = Math.round((invSummary.partialOutstanding / totalInvBar) * 100);
    const unpaidPct = Math.max(0, 100 - paidPct - partialPct);

    const widgetOrdersStatus = `
      <div class="card-custom dash-panel" data-nav="#/production/orders">
        <div class="card-header-custom">
          <h5>${t('dash.ordersByStatus')}</h5>
          <a href="#/production/orders" class="small text-decoration-none">${t('dash.viewProduction')}</a>
        </div>
        <div class="card-body-custom">
          <div style="height: 190px; position: relative;">
            <canvas id="orderStatusChart"></canvas>
          </div>
          <div class="stage-counts-row">
            <div class="stage-count-cell">
              <div class="stage-count-num">${metrics.stageCounts['Thread Preparation'] || 0}</div>
              <div class="stage-count-label">${i18n.tStatus('Thread Preparation')}</div>
            </div>
            <div class="stage-count-cell">
              <div class="stage-count-num">${metrics.stageCounts['Dyeing'] || 0}</div>
              <div class="stage-count-label">${i18n.tStatus('Dyeing')}</div>
            </div>
            <div class="stage-count-cell">
              <div class="stage-count-num">${metrics.stageCounts['Weaving'] || 0}</div>
              <div class="stage-count-label">${i18n.tStatus('Weaving')}</div>
            </div>
            <div class="stage-count-cell">
              <div class="stage-count-num">${metrics.stageCounts['Finishing'] || 0}</div>
              <div class="stage-count-label">${i18n.tStatus('Finishing')}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const widgetProductionProgress = `
      <div class="card-custom dash-panel" data-nav="#/production/orders">
        <div class="card-header-custom">
          <h5>${t('dash.prodProgress')}</h5>
          <a href="#/production/orders" class="small text-decoration-none">${t('dash.workshop')}</a>
        </div>
        ${metrics.inProgressOrders.length === 0 ? `
          <div class="card-body-custom p-0">
            ${utils.renderEmptyState(t('dash.noInProgress'))}
          </div>
        ` : `
          <div class="table-responsive">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>${t('dash.order')}</th>
                  <th class="col-customer">${t('dash.customer')}</th>
                  <th>${t('dash.dueDate')}</th>
                  <th>${t('common.status')}</th>
                  <th class="text-end">${t('common.action')}</th>
                </tr>
              </thead>
              <tbody>
                ${metrics.inProgressOrders.map(o => `
                  <tr class="${o.is_late ? 'row-alert' : ''}">
                    <td class="col-nowrap"><strong>${o.order_code}</strong></td>
                    <td class="col-customer">${o.customer ? o.customer.name : t('common.unknown')}</td>
                    <td class="tnum">
                      <span class="${o.is_late ? 'text-danger fw-semibold' : ''}">${utils.formatDate(o.due_date)}</span>
                      ${o.is_late ? utils.getStatusBadge('Overdue') : ''}
                    </td>
                    <td>${utils.getOrderStatusBadge(o.status)}</td>
                    <td class="text-end">
                      <a href="#/sales/orders/${o.order_id}" class="btn btn-sm btn-outline-secondary">${t('dash.trace')}</a>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">${t('dash.title')}</h1>
          <p class="page-subtitle">${t('dash.subtitle')}</p>
        </div>
        <div class="d-flex align-items-center gap-2 flex-wrap">
          <span class="small text-muted tnum">${utils.formatDate(utils.getTodayDate())}</span>
          ${user.role === 'Owner' ? `
            <a href="#/settings" class="btn btn-sm btn-outline-secondary">
              <i class="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i> ${t('dash.resetBtn')}
            </a>
          ` : ''}
        </div>
      </div>

      ${isSupervisor ? `
        <div class="row g-4">
          <div class="col-12">
            ${widgetOrdersStatus}
          </div>
          <div class="col-12">
            ${widgetProductionProgress}
          </div>
        </div>
      ` : `
        <div class="row g-4">
          <!-- 1. Sales this month -->
          <div class="col-lg-6">
            <div class="card-custom dash-panel" data-nav="#/sales/orders">
              <div class="card-header-custom">
                <h5>${t('dash.salesMonth')}</h5>
                <a href="#/sales/orders" class="small text-decoration-none">${t('dash.viewOrders')}</a>
              </div>
              <div class="card-body-custom">
                <div class="big-number mb-3">${utils.formatRupiah(metrics.salesThisMonth)}</div>
                <div style="height: 185px;">
                  <canvas id="salesMonthlyChart"></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- 5. Unpaid invoices -->
          <div class="col-lg-6">
            <div class="card-custom dash-panel" data-nav="#/finance/invoices">
              <div class="card-header-custom">
                <h5>${t('dash.unpaidInvoices')}</h5>
                <a href="#/finance/invoices" class="small text-decoration-none">${t('dash.manageInvoices')}</a>
              </div>
              <div class="card-body-custom d-flex flex-column justify-content-between" style="min-height: 245px;">
                <div>
                  <div class="big-number">${utils.formatRupiah(metrics.totalUnpaidAmount)}</div>
                  <div class="small text-muted mt-1 tnum">${t('dash.awaitingPayment', { count: metrics.unpaidInvoicesCount })}</div>
                </div>

                <div class="mt-4">
                  <div class="segmented-bar" role="img" aria-label="${t('fin.collectionProgress')}">
                    ${invSummary.paid > 0 ? `<div class="segmented-bar-segment" style="width: ${paidPct}%; background: var(--chart-selesai);"></div>` : ''}
                    ${invSummary.partialOutstanding > 0 ? `<div class="segmented-bar-segment" style="width: ${partialPct}%; background: var(--chart-produksi);"></div>` : ''}
                    ${invSummary.unpaidOutstanding > 0 ? `<div class="segmented-bar-segment" style="width: ${unpaidPct}%; background: var(--chart-biaya);"></div>` : ''}
                  </div>
                  <div class="segmented-bar-legend tnum">
                    <span><span class="legend-swatch" style="background: var(--chart-selesai);"></span>${t('dash.paid')}: <strong>${utils.formatRupiah(invSummary.paid)}</strong></span>
                    <span><span class="legend-swatch" style="background: var(--chart-produksi);"></span>${t('dash.partialDue')}: <strong>${utils.formatRupiah(invSummary.partialOutstanding)}</strong></span>
                    <span><span class="legend-swatch" style="background: var(--chart-biaya);"></span>${t('dash.unpaidDue')}: <strong>${utils.formatRupiah(invSummary.unpaidOutstanding)}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 6. Profit -->
          <div class="col-12">
            <div class="card-custom dash-panel" data-nav="#/finance/profit">
              <div class="card-header-custom">
                <h5>${t('dash.profit')}</h5>
                <a href="#/finance/profit" class="small text-decoration-none">${t('dash.profitAnalysis')}</a>
              </div>
              <div class="card-body-custom">
                <div class="dash-kpi-grid">
                  <div>
                    <div class="dash-kpi-label">${t('dash.revenue')}</div>
                    <div class="big-number">${utils.formatRupiah(metrics.totalRevenue)}</div>
                  </div>
                  <div>
                    <div class="dash-kpi-label">${t('dash.productionCost')}</div>
                    <div class="big-number">${utils.formatRupiah(metrics.totalProdCost)}</div>
                  </div>
                  <div>
                    <div class="dash-kpi-label">${t('dash.profit')}</div>
                    <div class="big-number">${utils.formatRupiah(metrics.totalProfit)}</div>
                  </div>
                </div>
                <div style="height: 220px;">
                  <canvas id="profitMonthlyChart"></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. Stock level -->
          <div class="col-lg-6">
            <div class="card-custom dash-panel" data-nav="#/inventory/materials">
              <div class="card-header-custom">
                <div>
                  <h5 class="d-inline">${t('dash.stockLevel')}</h5>
                  <span class="small text-muted ms-2 tnum">${t('dash.lowCount', { count: metrics.lowStockCount })}</span>
                </div>
                <a href="#/inventory/materials" class="small text-decoration-none">${t('dash.manageInventory')}</a>
              </div>
              <div class="card-body-custom">
                <div class="stock-list">
                  ${metrics.materials.map(m => {
                    const maxScale = Math.max(m.min_stock * 2, m.current_stock, 1);
                    const fillPct = Math.min(100, Math.round((m.current_stock / maxScale) * 100));
                    const markerPct = Math.min(98, Math.max(2, Math.round((m.min_stock / maxScale) * 100)));
                    return `
                      <div>
                        <div class="stock-item-head">
                          <div>
                            <strong class="small">${m.material_name}</strong>
                            <span class="small text-muted ms-2 tnum">${m.current_stock} / ${t('dash.minLabel', { min: m.min_stock, unit: m.unit })}</span>
                          </div>
                          ${utils.getMaterialStockBadge(m.current_stock, m.min_stock)}
                        </div>
                        <div class="stock-bar-track">
                          <div class="stock-bar-fill ${m.is_low ? 'stock-bar-fill--low' : ''}" style="width: ${fillPct}%;"></div>
                          <div class="stock-bar-marker" style="left: ${markerPct}%;" title="${t('dash.minLabel', { min: m.min_stock, unit: m.unit })}"></div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- 3. Orders by status -->
          <div class="col-lg-6">
            ${widgetOrdersStatus}
          </div>

          <!-- 4. Production progress and late orders -->
          <div class="col-12">
            ${widgetProductionProgress}
          </div>
        </div>
      `}
    `;

    // Clickable panels navigation (skip inner interactive elements)
    container.querySelectorAll('.dash-panel[data-nav]').forEach(panel => {
      panel.addEventListener('click', function(e) {
        if (e.target.closest('a, button, canvas')) return;
        window.location.hash = this.getAttribute('data-nav');
      });
    });

    // Initialize Chart.js charts
    if (window.Chart) {
      if (salesChartInstance) { salesChartInstance.destroy(); salesChartInstance = null; }
      if (profitChartInstance) { profitChartInstance.destroy(); profitChartInstance = null; }
      if (statusChartInstance) { statusChartInstance.destroy(); statusChartInstance = null; }

      const rootStyles = window.getComputedStyle(document.documentElement);
      const chartToken = (name, fallback) => (rootStyles.getPropertyValue(name) || '').trim() || fallback;
      const chartFont = {
        family: "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
        size: 12
      };
      const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const chartAnim = prefersReduced ? false : (!dashboardAnimatedOnce ? { duration: 500 } : false);
      dashboardAnimatedOnce = true;

      const tooltipStyle = {
        backgroundColor: '#FFFFFF',
        titleColor: '#14162B',
        bodyColor: '#14162B',
        borderColor: '#E3E6EF',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: function(context) {
            const val = context.parsed && typeof context.parsed.y === 'number' ? context.parsed.y : context.parsed;
            const prefix = context.dataset && context.dataset.label ? `${context.dataset.label}: ` : '';
            return typeof val === 'number' ? `${prefix}${utils.formatRupiah(val)}` : context.label;
          }
        }
      };

      // 1. Monthly Sales Chart
      const salesCanvas = document.getElementById('salesMonthlyChart');
      if (salesCanvas && !isSupervisor) {
        const sortedMonths = Object.keys(metrics.monthlySalesMap).sort();
        const labels = sortedMonths.map(formatMonthLabel);
        const data = sortedMonths.map(k => metrics.monthlySalesMap[k]);

        salesChartInstance = new window.Chart(salesCanvas, {
          type: 'bar',
          data: {
            labels: labels.length ? labels : ['-'],
            datasets: [{
              label: t('nav.sales'),
              data: data.length ? data : [0],
              backgroundColor: chartToken('--chart-pendapatan', '#4C6FFF'),
              borderRadius: 4,
              maxBarThickness: 44
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: chartAnim,
            plugins: {
              legend: { display: false },
              tooltip: tooltipStyle
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: '#5C6070', font: chartFont }
              },
              y: {
                beginAtZero: true,
                grid: { color: '#E3E6EF' },
                ticks: {
                  color: '#5C6070',
                  font: chartFont,
                  callback: function(val) {
                    return 'Rp' + (val / 1000000) + 'M';
                  }
                }
              }
            }
          }
        });
      }

      // 6. Profit Monthly Chart (Revenue, Production Cost, Profit)
      const profitCanvas = document.getElementById('profitMonthlyChart');
      if (profitCanvas && !isSupervisor) {
        const profitLabels = monthlyProfit.map(m => formatMonthLabel(m.month));
        profitChartInstance = new window.Chart(profitCanvas, {
          type: 'bar',
          data: {
            labels: profitLabels.length ? profitLabels : ['-'],
            datasets: [
              {
                label: t('dash.revenue'),
                data: monthlyProfit.length ? monthlyProfit.map(m => m.revenue) : [0],
                backgroundColor: chartToken('--chart-pendapatan', '#4C6FFF'),
                borderRadius: 4,
                maxBarThickness: 32
              },
              {
                label: t('dash.productionCost'),
                data: monthlyProfit.length ? monthlyProfit.map(m => m.cost) : [0],
                backgroundColor: chartToken('--chart-biaya', '#FF4D6D'),
                borderRadius: 4,
                maxBarThickness: 32
              },
              {
                label: t('dash.profit'),
                data: monthlyProfit.length ? monthlyProfit.map(m => m.profit) : [0],
                backgroundColor: chartToken('--chart-laba', '#FFB020'),
                borderRadius: 4,
                maxBarThickness: 32
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: chartAnim,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  color: '#5C6070',
                  font: chartFont,
                  usePointStyle: true,
                  boxWidth: 8
                }
              },
              tooltip: tooltipStyle
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: '#5C6070', font: chartFont }
              },
              y: {
                beginAtZero: true,
                grid: { color: '#E3E6EF' },
                ticks: {
                  color: '#5C6070',
                  font: chartFont,
                  callback: function(val) {
                    return 'Rp' + (val / 1000000) + 'M';
                  }
                }
              }
            }
          }
        });
      }

      // 3. Order Status Doughnut Chart
      const statusCanvas = document.getElementById('orderStatusChart');
      if (statusCanvas) {
        const counts = metrics.orderStatusCounts;
        statusChartInstance = new window.Chart(statusCanvas, {
          type: 'doughnut',
          data: {
            labels: [
              i18n.tStatus('Confirmed'),
              i18n.tStatus('In Production'),
              i18n.tStatus('Ready for Delivery'),
              i18n.tStatus('Delivered'),
              i18n.tStatus('Completed')
            ],
            datasets: [{
              data: [
                counts['Confirmed'] || 0,
                counts['In Production'] || 0,
                counts['Ready for Delivery'] || 0,
                counts['Delivered'] || 0,
                counts['Completed'] || 0
              ],
              backgroundColor: [
                chartToken('--chart-dikonfirmasi', '#4C6FFF'),
                chartToken('--chart-produksi', '#FFB020'),
                chartToken('--chart-siap', '#00C2D7'),
                chartToken('--chart-dikirim', '#A066FF'),
                chartToken('--chart-selesai', '#22C55E')
              ],
              borderColor: '#FFFFFF',
              borderWidth: 2
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: chartAnim,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  color: '#5C6070',
                  font: chartFont,
                  usePointStyle: true,
                  boxWidth: 8
                }
              },
              tooltip: {
                backgroundColor: '#FFFFFF',
                titleColor: '#14162B',
                bodyColor: '#14162B',
                borderColor: '#E3E6EF',
                borderWidth: 1,
                padding: 10
              }
            },
            cutout: '66%'
          }
        });
      }
    }
  };
})(window);
