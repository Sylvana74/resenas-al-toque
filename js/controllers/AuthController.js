'use strict';

(function () {
  class AuthController {
    constructor(model, view) {
      this.model = model;
      this.view = view;
      this.mode = 'login';
    }

    async init() {
      let notice = null;
      try {
        const session = await this.model.getSession();
        if (session) {
          this.redirectToAdmin();
          return;
        }
      } catch (error) {
        notice = { type: 'error', message: 'No pudimos verificar tu sesión. Probá ingresar de nuevo.' };
      }
      this.showForm(notice);
    }

    showForm(notice) {
      this.view.render(this.mode, {
        onSubmit: this.handleSubmit.bind(this),
        onToggleMode: this.handleToggleMode.bind(this)
      }, notice);
    }

    handleToggleMode() {
      this.mode = this.mode === 'login' ? 'signup' : 'login';
      this.showForm();
    }

    async handleSubmit(email, password) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPassword = String(password || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        this.view.setAlert('error', 'Ingresá un email válido.');
        return;
      }
      if (cleanPassword.length < 6) {
        this.view.setAlert('error', 'La contraseña debe tener al menos 6 caracteres.');
        return;
      }
      this.view.setAlert(null, '');
      this.view.setBusy(true);
      try {
        if (this.mode === 'login') {
          await this.model.signIn(cleanEmail, cleanPassword);
          this.redirectToAdmin();
          return;
        }
        const result = await this.model.signUp(cleanEmail, cleanPassword);
        if (result.session) {
          this.redirectToAdmin();
          return;
        }
        this.mode = 'login';
        this.showForm({
          type: 'info',
          message: 'Te enviamos un email para confirmar tu cuenta. Confirmalo y después ingresá desde acá.'
        });
      } catch (error) {
        this.view.setBusy(false);
        this.view.setAlert('error', this.mapError(error));
      }
    }

    mapError(error) {
      const message = String(error && error.message ? error.message : '').toLowerCase();
      if (message.indexOf('invalid login credentials') !== -1) {
        return 'Email o contraseña incorrectos.';
      }
      if (message.indexOf('email not confirmed') !== -1) {
        return 'Tenés que confirmar tu email antes de ingresar.';
      }
      if (message.indexOf('already registered') !== -1 || message.indexOf('already exists') !== -1) {
        return 'Ya existe una cuenta con ese email. Probá ingresar.';
      }
      if (message.indexOf('password') !== -1) {
        return 'La contraseña no cumple los requisitos (mínimo 6 caracteres).';
      }
      if (message.indexOf('rate limit') !== -1 || message.indexOf('too many') !== -1) {
        return 'Demasiados intentos. Esperá un minuto y probá de nuevo.';
      }
      return 'No pudimos completar la operación. Intentá de nuevo.';
    }

    redirectToAdmin() {
      window.location.href = window.APP_CONFIG.ADMIN_PAGE;
    }
  }

  window.AuthController = AuthController;
})();
