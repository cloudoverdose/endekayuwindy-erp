/**
 * Utility functions for formatting, badges, toasts, and UI dialogs
 */

window.utils = {
  /**
   * Format number as Indonesian Rupiah: Rp380,000
   */
  formatRupiah: function(amount) {
    if (amount === null || amount === undefined || isNaN(amount)) return 'Rp0';
    const num = Math.round(Number(amount));
    return 'Rp' + num.toLocaleString('en-US');
  },

  /**
   * Format date as '26 Oct 2026' (EN) or '26 Okt 2026' (ID)
   */
  formatDate: function(dateStr) {
    if (!dateStr) return '-';
    try {
      const parts = dateStr.split('T')[0].split('-');
      let d;
      if (parts.length === 3) {
        d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      } else {
        d = new Date(dateStr);
      }
      if (isNaN(d.getTime())) return dateStr;
      const monthName = window.i18n
        ? window.i18n.getMonthShort(d.getMonth())
        : d.toLocaleDateString('en-GB', { month: 'short' });
      return `${d.getDate()} ${monthName} ${d.getFullYear()}`;
    } catch (e) {
      return dateStr;
    }
  },

  /**
   * Format date and time as '26 Oct 2026, 14:30'
   */
  formatDateTime: function(dateTimeStr) {
    if (!dateTimeStr) return '-';
    try {
      const d = new Date(dateTimeStr);
      if (isNaN(d.getTime())) return dateTimeStr;
      const monthName = window.i18n
        ? window.i18n.getMonthShort(d.getMonth())
        : d.toLocaleDateString('en-GB', { month: 'short' });
      const datePart = `${d.getDate()} ${monthName} ${d.getFullYear()}`;
      const timePart = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
      return `${datePart}, ${timePart}`;
    } catch (e) {
      return dateTimeStr;
    }
  },

  /**
   * Get current date in ISO format YYYY-MM-DD
   */
  getTodayDate: function() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  /**
   * Get current datetime in ISO format
   */
  getNowDateTime: function() {
    return new Date().toISOString();
  },

  /**
   * Single status badge helper (DESIGN.md section 2)
   */
  getStatusBadge: function(status, labelOverride) {
    const translated = window.i18n ? window.i18n.tStatus(status) : (status || 'Unknown');
    const label = labelOverride || translated;
    let variant = 'neutral';

    switch (status) {
      case 'Confirmed':
      case 'Waiting':
      case 'Bank Transfer':
      case 'Hotel':
        variant = 'indigo';
        break;
      case 'In Production':
      case 'In Progress':
      case 'Partially Paid':
      case 'ADJUSTMENT':
      case 'MATERIAL_PURCHASE':
      case 'Homestay':
        variant = 'amber';
        break;
      case 'Ready for Delivery':
      case 'Cash':
      case 'Souvenir Shop':
        variant = 'teal';
        break;
      case 'Delivered':
        variant = 'purple';
        break;
      case 'Completed':
      case 'Paid':
      case 'Done':
      case 'OK':
      case 'IN':
      case 'INCOME':
        variant = 'green';
        break;
      case 'Unpaid':
      case 'Low':
      case 'Overdue':
      case 'OUT':
      case 'PRODUCTION_COST':
        variant = 'red';
        break;
      case 'Pending':
      default:
        variant = 'neutral';
        break;
    }

    return `<span class="status-badge status-badge--${variant}"><span class="status-badge-dot" aria-hidden="true"></span><span>${label}</span></span>`;
  },

  getOrderStatusBadge: function(status) {
    return this.getStatusBadge(status);
  },

  getProductionStatusBadge: function(status) {
    return this.getStatusBadge(status);
  },

  getStageStatusBadge: function(status) {
    return this.getStatusBadge(status || 'Pending');
  },

  getInvoiceStatusBadge: function(status) {
    return this.getStatusBadge(status);
  },

  getMaterialStockBadge: function(currentStock, minStock) {
    const isLow = Number(currentStock) <= Number(minStock);
    return this.getStatusBadge(isLow ? 'Low' : 'OK');
  },

  /**
   * 12px color swatch beside product motif (DESIGN.md section 6)
   */
  getColorSwatch: function(color) {
    const map = {
      Red: '#D62246',
      Indigo: '#2F45C5',
      Yellow: '#F5B301',
      Black: '#14162B'
    };
    const hex = map[color] || '#5C6070';
    return `<span class="color-swatch" style="background-color:${hex};" aria-hidden="true"></span>`;
  },

  /**
   * Empty state block with thin ikat edge, one sentence, and optional action
   */
  renderEmptyState: function(message, actionHtml) {
    return `
      <div class="empty-state">
        <div class="ikat-edge ikat-edge--thin empty-state-ikat" aria-hidden="true"></div>
        <p class="empty-state-text">${message}</p>
        ${actionHtml ? `<div class="empty-state-action">${actionHtml}</div>` : ''}
      </div>
    `;
  },

  /**
   * Display floating toast notification (top right, 4 seconds, with icon)
   */
  showToast: function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toastId = 'toast-' + Date.now();
    const variant = (type === 'danger' || type === 'error') ? 'danger' :
                    type === 'warning' ? 'warning' :
                    type === 'info' ? 'info' : 'success';

    const icon = variant === 'success' ? 'bi-check-circle-fill' :
                 variant === 'danger' ? 'bi-x-circle-fill' :
                 variant === 'warning' ? 'bi-exclamation-triangle-fill' : 'bi-info-circle-fill';

    const toastHtml = `
      <div id="${toastId}" class="toast toast-custom toast-custom--${variant} mb-2" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex align-items-center">
          <div class="toast-body d-flex align-items-center gap-2 flex-grow-1">
            <i class="bi ${icon} toast-icon" aria-hidden="true"></i>
            <div>${message}</div>
          </div>
          <button type="button" class="btn-close me-2" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      </div>
    `;

    container.insertAdjacentHTML('beforeend', toastHtml);
    const toastEl = document.getElementById(toastId);
    if (window.bootstrap && window.bootstrap.Toast) {
      const bsToast = new window.bootstrap.Toast(toastEl, { delay: 4000 });
      bsToast.show();
      toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    } else {
      setTimeout(() => toastEl.remove(), 4000);
    }
  },

  /**
   * Display confirmation modal naming the specific action
   */
  showConfirmModal: function(title, message, onConfirm, confirmLabel, confirmVariant) {
    let modalEl = document.getElementById('globalConfirmModal');
    if (!modalEl) {
      const modalHtml = `
        <div class="modal fade" id="globalConfirmModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title fw-bold text-dark" id="globalConfirmModalTitle">Confirm Action</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body text-secondary" id="globalConfirmModalBody">
                Are you sure you want to proceed?
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal" id="globalConfirmModalCancel">Cancel</button>
                <button type="button" class="btn btn-primary" id="globalConfirmModalBtn">Confirm</button>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
      modalEl = document.getElementById('globalConfirmModal');
    }

    document.getElementById('globalConfirmModalTitle').textContent = title;
    document.getElementById('globalConfirmModalBody').innerHTML = message;
    const cancelBtn = document.getElementById('globalConfirmModalCancel');
    if (cancelBtn) cancelBtn.textContent = window.t ? t('common.cancel') : 'Cancel';

    const confirmBtn = document.getElementById('globalConfirmModalBtn');
    const bsModal = new window.bootstrap.Modal(modalEl);

    const newConfirmBtn = confirmBtn.cloneNode(true);
    newConfirmBtn.textContent = confirmLabel || (window.t ? t('common.confirm') : 'Confirm');
    newConfirmBtn.className = confirmVariant === 'danger' ? 'btn btn-danger' : 'btn btn-primary';
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

    newConfirmBtn.addEventListener('click', function() {
      bsModal.hide();
      if (typeof onConfirm === 'function') {
        onConfirm();
      }
    });

    bsModal.show();
  }
};
