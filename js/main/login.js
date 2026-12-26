'use strict';

(function () {
  function start() {
    const root = document.getElementById('app');
    if (!root) {
      return;
    }
    let client;
    try {
      client = window.SupabaseLib.createClient();
    } catch (error) {
      const errorView = new window.AuthView(root);
      errorView.renderFatalError('Falta configurar Supabase', error.message);
      return;
    }
    const model = new window.AuthModel(client);
    const view = new window.AuthView(root);
    const controller = new window.AuthController(model, view);
    controller.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
