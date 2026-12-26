'use strict';

(function () {
  class PublicModel {
    constructor(client) {
      this.client = client;
    }

    normalizeSlug(rawSlug) {
      return String(rawSlug || '').trim().toLowerCase();
    }

    isValidSlug(slug) {
      const pattern = window.APP_CONFIG.SLUG_PATTERN;
      return typeof slug === 'string' && pattern.test(slug);
    }

    async getBusiness(slug) {
      const response = await this.client.rpc('get_public_business', {
        p_slug: slug
      });
      if (response.error) {
        throw new Error(response.error.message || 'No se pudo cargar el negocio');
      }
      if (!response.data || response.data.length === 0) {
        return null;
      }
      const row = response.data[0];
      return {
        name: row.name,
        googleReviewUrl: row.google_review_url
      };
    }

    async trackEvent(slug, type, rating) {
      const allowedTypes = ['view', 'tap', 'redirect'];
      if (allowedTypes.indexOf(type) === -1) {
        throw new Error('Tipo de evento inválido');
      }
      const params = {
        p_slug: slug,
        p_type: type
      };
      if (typeof rating === 'number') {
        params.p_rating = rating;
      }
      const response = await this.client.rpc('track_event', params);
      if (response.error) {
        throw new Error(response.error.message || 'No se pudo registrar el evento');
      }
      return true;
    }

    async submitFeedback(slug, rating, comment, contact) {
      if (rating !== 1 && rating !== 3) {
        throw new Error('Puntuación inválida');
      }
      const config = window.APP_CONFIG;
      const cleanComment = String(comment || '').trim();
      const cleanContact = String(contact || '').trim();
      if (cleanComment.length > config.FEEDBACK_MAX_LENGTH) {
        throw new Error('El comentario es demasiado largo');
      }
      if (cleanContact.length > config.CONTACT_MAX_LENGTH) {
        throw new Error('El contacto es demasiado largo');
      }
      const response = await this.client.rpc('submit_feedback', {
        p_slug: slug,
        p_rating: rating,
        p_comment: cleanComment || null,
        p_contact: cleanContact || null
      });
      if (response.error) {
        throw new Error(response.error.message || 'No se pudo enviar el feedback');
      }
      return true;
    }
  }

  window.PublicModel = PublicModel;
})();
