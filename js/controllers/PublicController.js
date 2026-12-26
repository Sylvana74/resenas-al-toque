'use strict';

(function () {
  class PublicController {
    constructor(model, view) {
      this.model = model;
      this.view = view;
      this.slug = '';
      this.business = null;
      this.currentRating = null;
    }

    init() {
      const params = new URLSearchParams(window.location.search);
      const rawSlug = params.get('b');

      if (!rawSlug) {
        window.location.replace('login.html');
        return;
      }

      this.slug = this.model.normalizeSlug(rawSlug);
      if (!this.slug || !this.model.isValidSlug(this.slug)) {
        this.view.renderError(
          'Link inválido',
          'El enlace de reseñas no es válido. Revisá que esté completo o pedile uno nuevo al negocio.'
        );
        return;
      }

      this.loadBusiness();
    }

    async loadBusiness() {
      this.view.renderLoading();
      try {
        const business = await this.model.getBusiness(this.slug);
        if (!business) {
          this.view.renderError(
            'Este link no está activo',
            'No encontramos el negocio o sus reseñas están desactivadas.'
          );
          return;
        }
        this.business = business;
        this.view.renderSelector(this.business, this.handleRatingSelected.bind(this));
        this.trackEvent('view');
      } catch (error) {
        this.view.renderError(
          'No pudimos cargar la página',
          'Revisá tu conexión e intentá de nuevo.',
          { onRetry: this.loadBusiness.bind(this) }
        );
      }
    }

    trackEvent(type, rating) {
      let request;
      if (typeof rating === 'number') {
        request = this.model.trackEvent(this.slug, type, rating);
      } else {
        request = this.model.trackEvent(this.slug, type);
      }
      return request.catch(function () {
        return false;
      });
    }

    handleRatingSelected(rating) {
      if (!this.business) {
        return;
      }
      this.currentRating = rating;
      this.trackEvent('tap', rating);

      if (rating >= 4) {
        this.goToGoogle();
        return;
      }

      this.view.renderFeedbackForm(this.business, rating, {
        onSubmit: this.handleFeedbackSubmit.bind(this),
        onBack: this.handleBack.bind(this)
      });
    }

    goToGoogle() {
      const url = this.business.googleReviewUrl;
      const isHttps = typeof url === 'string' && url.indexOf('https://') === 0;
      if (!isHttps) {
        this.view.renderError(
          'No pudimos abrir Google',
          'El negocio todavía no configuró su link de reseñas de Google.'
        );
        return;
      }
      this.view.renderRedirecting(this.business, url);
      this.trackEvent('redirect').then(function () {
        window.setTimeout(function () {
          window.location.href = url;
        }, 600);
      });
    }

    handleBack() {
      this.currentRating = null;
      if (this.business) {
        this.view.renderSelector(this.business, this.handleRatingSelected.bind(this));
      }
    }

    async handleFeedbackSubmit(comment, contact) {
      if (!this.business || this.currentRating === null) {
        return;
      }
      const cleanComment = String(comment || '').trim();
      if (cleanComment.length === 0) {
        this.view.showFormError('Escribí un comentario para que sepamos qué mejorar.');
        this.view.focusComment();
        return;
      }
      this.view.hideFormError();
      this.view.setSubmitBusy(true);
      try {
        await this.model.submitFeedback(
          this.slug,
          this.currentRating,
          cleanComment,
          contact
        );
        const rating = this.currentRating;
        this.currentRating = null;
        this.view.renderThankYou(this.business, rating);
      } catch (error) {
        this.view.setSubmitBusy(false);
        this.view.showFormError('No pudimos enviar tu mensaje. Intentá de nuevo en unos segundos.');
      }
    }
  }

  window.PublicController = PublicController;
})();
