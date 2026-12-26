'use strict';

(function () {
  class AuthModel {
    constructor(client) {
      this.client = client;
    }

    async signIn(email, password) {
      const response = await this.client.auth.signInWithPassword({
        email: email,
        password: password
      });
      if (response.error) {
        throw new Error(response.error.message);
      }
      return response.data ? response.data.session || null : null;
    }

    async signUp(email, password) {
      const response = await this.client.auth.signUp({
        email: email,
        password: password
      });
      if (response.error) {
        throw new Error(response.error.message);
      }
      return {
        session: response.data ? response.data.session || null : null,
        user: response.data ? response.data.user || null : null
      };
    }

    async signOut() {
      const response = await this.client.auth.signOut();
      if (response.error) {
        throw new Error(response.error.message);
      }
      return true;
    }

    async getSession() {
      const response = await this.client.auth.getSession();
      if (response.error) {
        throw new Error(response.error.message);
      }
      if (!response.data) {
        return null;
      }
      return response.data.session || null;
    }
  }

  window.AuthModel = AuthModel;
})();
