'use strict';

(function () {
  class MetricsModel {
    constructor(client) {
      this.client = client;
    }

    async countEvents(businessId, type, rating) {
      let query = this.client
        .from('events')
        .select('id', { count: 'exact', head: true })
        .eq('business_id', businessId)
        .eq('type', type);
      if (typeof rating === 'number') {
        query = query.eq('rating', rating);
      }
      const response = await query;
      if (response.error) {
        throw new Error(response.error.message || 'No se pudieron cargar las métricas');
      }
      return response.count || 0;
    }

    async countFeedbacks(businessId) {
      const response = await this.client
        .from('feedbacks')
        .select('id', { count: 'exact', head: true })
        .eq('business_id', businessId);
      if (response.error) {
        throw new Error(response.error.message || 'No se pudieron cargar las métricas');
      }
      return response.count || 0;
    }

    async getSummary(businessId) {
      const results = await Promise.all([
        this.countEvents(businessId, 'view'),
        this.countEvents(businessId, 'redirect'),
        this.countEvents(businessId, 'tap', 1),
        this.countEvents(businessId, 'tap', 3),
        this.countEvents(businessId, 'tap', 5),
        this.countFeedbacks(businessId)
      ]);
      const views = results[0];
      const redirects = results[1];
      const tapsBad = results[2];
      const tapsOk = results[3];
      const tapsGreat = results[4];
      const feedbackCount = results[5];
      const taps = tapsBad + tapsOk + tapsGreat;
      let googleRate = 0;
      if (views > 0) {
        googleRate = Math.round((redirects / views) * 100);
      }
      return {
        views: views,
        redirects: redirects,
        tapsBad: tapsBad,
        tapsOk: tapsOk,
        tapsGreat: tapsGreat,
        taps: taps,
        feedbackCount: feedbackCount,
        googleRate: googleRate
      };
    }
  }

  window.MetricsModel = MetricsModel;
})();
