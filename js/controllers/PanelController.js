'use strict';

(function () {
  class PanelController {
    constructor(authModel, businessModel, metricsModel, feedbackModel, view) {
      this.authModel = authModel;
      this.businessModel = businessModel;
      this.metricsModel = metricsModel;
      this.feedbackModel = feedbackModel;
      this.view = view;
      this.business = null;
      this.activeTab = 'config';
      this.metricsData = null;
      this.metricsLoading = false;
      this.metricsError = '';
    }

    async init() {
      this.view.renderLoading();
      try {
        const session = await this.authModel.getSession();
        if (!session) {
          this.redirectToLogin();
          return;
        }
        const business = await this.businessModel.getMine();
        this.business = business;
        if (!business) {
          this.renderOnboarding();
          return;
        }
        this.activeTab = 'config';
        this.renderPanel();
      } catch (error) {
        this.view.renderFatalError(
          'No pudimos cargar tu panel',
          'Revisá tu conexión e intentá de nuevo.',
          { onRetry: this.init.bind(this) }
        );
      }
    }

    redirectToLogin() {
      window.location.href = window.APP_CONFIG.LOGIN_PAGE;
    }

    renderOnboarding(notice) {
      this.view.renderOnboarding({
        onSubmit: this.handleCreateBusiness.bind(this),
        onSlugChange: this.handleSlugPreview.bind(this),
        publicUrl: this.businessModel.buildPublicUrl('')
      }, notice);
    }

    renderPanel(notice) {
      if (!this.business) {
        return;
      }
      this.view.renderPanel(this.business, this.activeTab, {
        onLogout: this.handleLogout.bind(this),
        onSelectTab: this.handleSelectTab.bind(this),
        onSaveConfig: this.handleSaveConfig.bind(this),
        onSaveContacts: this.handleSaveContacts.bind(this),
        onSaveWaMessage: this.handleSaveWaMessage.bind(this),
        onRefreshMetrics: this.handleRefreshMetrics.bind(this),
        onSlugChange: this.handleSlugPreview.bind(this),
        publicUrl: this.businessModel.buildPublicUrl(this.business.slug),
        waMeLink: this.businessModel.buildWaMeLink(this.business)
      }, notice, {
        metrics: this.metricsData,
        loading: this.metricsLoading,
        error: this.metricsError
      });
    }

    handleSlugPreview(rawSlug) {
      const slug = this.businessModel.normalizeSlug(rawSlug);
      this.view.updatePublicLinkPreview(this.businessModel.buildPublicUrl(slug));
    }

    handleSelectTab(tabId) {
      const allowedTabs = ['config', 'contactos', 'wame', 'qr', 'metricas'];
      if (allowedTabs.indexOf(tabId) === -1) {
        return;
      }
      this.activeTab = tabId;
      if (tabId === 'metricas') {
        this.loadMetrics();
        return;
      }
      this.renderPanel();
    }

    async handleCreateBusiness(data) {
      const rawSlug = String(data.slug || '').trim();
      const payload = {
        name: data.name,
        slug: rawSlug.length > 0 ? rawSlug : this.businessModel.suggestSlug(data.name),
        googleReviewUrl: data.googleReviewUrl
      };
      this.view.setSaving(true);
      try {
        const business = await this.businessModel.create(payload);
        this.business = business;
        this.activeTab = 'config';
        this.renderPanel({
          type: 'success',
          message: '¡Listo! Tu negocio quedó creado. Este es tu link público: compartilo o guardalo para tu QR.'
        });
      } catch (error) {
        this.view.setSaving(false);
        this.view.setAlert('error', error.message);
      }
    }

    async handleSaveConfig(data) {
      if (!this.business) {
        return;
      }
      this.view.setSaving(true);
      try {
        const updated = await this.businessModel.update(this.business.id, {
          name: data.name,
          slug: data.slug,
          googleReviewUrl: data.googleReviewUrl,
          active: data.active
        });
        this.business = updated;
        this.renderPanel({ type: 'success', message: 'Configuración guardada.' });
      } catch (error) {
        this.view.setSaving(false);
        this.view.setAlert('error', error.message);
      }
    }

    async handleSaveContacts(data) {
      if (!this.business) {
        return;
      }
      this.view.setSaving(true);
      try {
        const updated = await this.businessModel.update(this.business.id, {
          whatsapp: data.whatsapp,
          phone: data.phone,
          email: data.email,
          instagram: data.instagram,
          address: data.address
        });
        this.business = updated;
        this.renderPanel({ type: 'success', message: 'Contactos guardados.' });
      } catch (error) {
        this.view.setSaving(false);
        this.view.setAlert('error', error.message);
      }
    }

    async handleSaveWaMessage(message) {
      if (!this.business) {
        return;
      }
      this.view.setSaving(true);
      try {
        const updated = await this.businessModel.update(this.business.id, {
          waMessage: message
        });
        this.business = updated;
        this.renderPanel({ type: 'success', message: 'Mensaje de WhatsApp guardado.' });
      } catch (error) {
        this.view.setSaving(false);
        this.view.setAlert('error', error.message);
      }
    }

    async loadMetrics() {
      if (!this.business) {
        return;
      }
      const businessId = this.business.id;
      this.metricsLoading = true;
      this.metricsError = '';
      this.renderPanel();
      try {
        const results = await Promise.all([
          this.metricsModel.getSummary(businessId),
          this.feedbackModel.listRecent(businessId)
        ]);
        if (!this.business || this.business.id !== businessId) {
          return;
        }
        this.metricsData = {
          summary: results[0],
          feedbacks: results[1]
        };
        this.metricsLoading = false;
        this.metricsError = '';
      } catch (error) {
        if (!this.business || this.business.id !== businessId) {
          return;
        }
        this.metricsLoading = false;
        this.metricsError = 'No pudimos cargar las métricas. Revisá tu conexión e intentá de nuevo.';
      }
      if (this.activeTab === 'metricas') {
        this.renderPanel();
      }
    }

    handleRefreshMetrics() {
      this.loadMetrics();
    }

    async handleLogout() {
      try {
        await this.authModel.signOut();
        this.redirectToLogin();
      } catch (error) {
        this.view.setAlert('error', 'No pudimos cerrar sesión. Intentá de nuevo.');
      }
    }
  }

  window.PanelController = PanelController;
})();
