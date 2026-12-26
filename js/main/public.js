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
      const errorView = new window.PublicView(root);
      errorView.renderError('Falta configurar Supabase', error.message);
      return;
    }
    const model = new window.PublicModel(client);
    const view = new window.PublicView(root);
    const controller = new window.PublicController(model, view);
    controller.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
