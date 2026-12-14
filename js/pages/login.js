/**
 * Login Page View
 */

(function(window) {
  'use strict';

  let loginIkatAnimated = false;

  window.pageLogin = function(params, container) {
    const ikatAnimClass = !loginIkatAnimated ? 'is-first-load' : '';
    loginIkatAnimated = true;

    container.innerHTML = `
      <div class="login-split">
        <section class="login-brand-panel" aria-label="Brand overview">
          <div class="login-brand-inner">
            <div class="login-logo" aria-hidden="true">
              <i class="bi bi-flower1"></i>
            </div>
            <div>
              <h1 class="login-brand-title">Endek Ayuwindy Bali</h1>
              <p class="login-brand-location">${t('login.location')}</p>
            </div>
          </div>
          <div class="login-ikat-vertical ${ikatAnimClass}" aria-hidden="true"></div>
        </section>

        <section class="login-form-panel">
          <div class="login-form-box">
            <div class="d-flex justify-content-end mb-3">
              ${i18n.renderSwitchMarkup()}
            </div>
            <h2 class="h4 fw-bold mb-1">${t('login.title')}</h2>
            <p class="text-muted small mb-4">${t('login.subtitle')}</p>

            <form id="login-form">
              <div class="mb-3">
                <label for="login-username" class="form-label fw-semibold">${t('login.username')}</label>
                <input type="text" class="form-control" id="login-username" placeholder="${t('login.usernamePlaceholder')}" required autofocus>
              </div>

              <div class="mb-3">
                <label for="login-password" class="form-label fw-semibold">${t('login.password')}</label>
                <input type="password" class="form-control" id="login-password" placeholder="${t('login.passwordPlaceholder')}" required>
              </div>

              <div id="login-alert-container"></div>

              <button type="submit" class="btn btn-primary w-100 py-2 mb-4">
                ${t('login.submit')}
              </button>
            </form>

            <div>
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="fw-semibold small text-dark">${t('login.demoTitle')}</span>
                <span class="small text-muted">${t('login.demoHint')}</span>
              </div>

              <div class="demo-account-list">
                <button type="button" class="demo-fill-btn" data-user="owner" data-pass="owner123">
                  <span><strong>Owner:</strong> owner / owner123</span>
                  <span class="demo-account-scope">${t('login.scopeAll')}</span>
                </button>
                <button type="button" class="demo-fill-btn" data-user="admin" data-pass="admin123">
                  <span><strong>Admin:</strong> admin / admin123</span>
                  <span class="demo-account-scope">${t('login.scopeAdmin')}</span>
                </button>
                <button type="button" class="demo-fill-btn" data-user="supervisor" data-pass="supervisor123">
                  <span><strong>Supervisor:</strong> supervisor / supervisor123</span>
                  <span class="demo-account-scope">${t('login.scopeSupervisor')}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;

    // Demo Fill Event Listeners
    container.querySelectorAll('.demo-fill-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        document.getElementById('login-username').value = this.getAttribute('data-user');
        document.getElementById('login-password').value = this.getAttribute('data-pass');
        showAlert('', 'clear');
      });
    });

    // Form Submit Listener
    const form = document.getElementById('login-form');
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const user = document.getElementById('login-username').value;
      const pass = document.getElementById('login-password').value;

      const res = auth.login(user, pass);
      if (res.success) {
        utils.showToast(t('login.welcome', { name: res.user.name }));
        window.location.hash = '#/dashboard';
      } else {
        showAlert(res.error, 'danger');
      }
    });

    function showAlert(msg, type) {
      const alertBox = document.getElementById('login-alert-container');
      if (type === 'clear') {
        alertBox.innerHTML = '';
        return;
      }
      alertBox.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show small py-2" role="alert">
          <i class="bi bi-exclamation-triangle-fill me-1"></i> ${msg}
          <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
    }
  };
})(window);
