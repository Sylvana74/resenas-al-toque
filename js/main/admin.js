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
      const errorView = new window.PanelView(root);
      errorView.renderFatalError('Falta configurar Supabase', error.message);
      return;
    }
    const authModel = new window.AuthModel(client);
    const businessModel = new window.BusinessModel(client);
    const metricsModel = new window.MetricsModel(client);
    const feedbackModel = new window.FeedbackModel(client);
    const view = new window.PanelView(root);
    const controller = new window.PanelController(authModel, businessModel, metricsModel, feedbackModel, view);
    controller.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
