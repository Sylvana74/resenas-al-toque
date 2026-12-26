'use strict';

(function () {
  class FeedbackModel {
    constructor(client) {
      this.client = client;
    }

    fromRow(row) {
      return {
        id: row.id,
        rating: row.rating,
        comment: row.comment || '',
        contact: row.contact || '',
        createdAt: row.created_at
      };
    }

    async listRecent(businessId) {
      const response = await this.client
        .from('feedbacks')
        .select('id, rating, comment, contact, created_at')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (response.error) {
        throw new Error(response.error.message || 'No se pudo cargar el feedback');
      }
      const rows = response.data || [];
      const list = [];
      for (let i = 0; i < rows.length; i += 1) {
        list.push(this.fromRow(rows[i]));
      }
      return list;
    }
  }

  window.FeedbackModel = FeedbackModel;
})();
