/**
 * Settings Page View (Owner Only) - Demo data reset mechanism and system diagnostics
 */

(function(window) {
  'use strict';

  window.pageSettings = function(params, container) {
    const user = auth.getCurrentUser();

    // Check table records
    const tables = [
      'users', 'customers', 'products', 'materials', 'material_requirements',
      'orders', 'order_items', 'deliveries', 'production_orders', 'production_stages',
      'stock_movements', 'invoices', 'payments', 'finance_transactions'
    ];

    const stats = tables.map(t => {
      return {
        table: t,
        count: db.all(t).length
      };
    });

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">${t('set.title')}</h1>
          <p class="page-subtitle">${t('set.subtitle')}</p>
        </div>
      </div>

      <div class="row g-4">
        <!-- Demo Controls Card -->
        <div class="col-lg-6">
          <div class="card-custom">
            <div class="card-header-custom">
              <h5 class="text-danger mb-0">${t('set.resetTitle')}</h5>
            </div>
            <div class="card-body-custom">
              <p class="small text-muted">
                ${t('set.resetDesc')}
              </p>
              <div class="alert alert-warning small py-2 mb-3">
                <i class="bi bi-exclamation-triangle-fill me-1" aria-hidden="true"></i> ${t('set.resetWarn')}
              </div>
              <button type="button" class="btn btn-danger w-100 py-2" id="btn-reset-demo">
                <i class="bi bi-trash3 me-1" aria-hidden="true"></i> ${t('set.resetBtn')}
              </button>
            </div>
          </div>

          <div class="card-custom">
            <div class="card-header-custom">
              <h5>${t('set.exportTitle')}</h5>
            </div>
            <div class="card-body-custom">
              <p class="small text-muted mb-3">
                ${t('set.exportDesc')}
              </p>
              <button type="button" class="btn btn-outline-secondary w-100" id="btn-export-json">
                <i class="bi bi-file-earmark-code me-1" aria-hidden="true"></i> ${t('set.exportBtn')}
              </button>
            </div>
          </div>
        </div>

        <!-- Database Diagnostics -->
        <div class="col-lg-6">
          <div class="card-custom">
            <div class="card-header-custom">
              <h5>${t('set.dbStatsTitle')}</h5>
              <span class="text-muted small tnum">${t('set.tablesCount')}</span>
            </div>
            <div class="table-responsive">
              <table class="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>${t('set.colTable')}</th>
                    <th>${t('set.colKey')}</th>
                    <th class="text-end">${t('set.colCount')}</th>
                  </tr>
                </thead>
                <tbody>
                  ${stats.map(s => `
                    <tr>
                      <td><strong>${s.table}</strong></td>
                      <td><code>erp_endek_${s.table}</code></td>
                      <td class="text-end fw-bold tnum">${s.count}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    // Reset Demo Button Listener
    document.getElementById('btn-reset-demo').addEventListener('click', function() {
      utils.showConfirmModal(
        t('set.resetConfirmTitle'),
        t('set.resetConfirmBody'),
        function() {
          db.reset();
          utils.showToast(t('set.resetToast'));
          window.location.hash = '#/dashboard';
        },
        t('set.resetConfirmBtn'),
        'danger'
      );
    });

    // Export JSON Listener
    document.getElementById('btn-export-json').addEventListener('click', function() {
      const exportObj = {};
      tables.forEach(tName => {
        exportObj[tName] = db.all(tName);
      });
      exportObj.counters = JSON.parse(localStorage.getItem('erp_endek_counters') || '{}');

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObj, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `erp_endek_export_${utils.getTodayDate()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      utils.showToast(t('set.exportToast'));
    });
  };
})(window);
