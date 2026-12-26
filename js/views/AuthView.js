'use strict';

(function () {
  class AuthView {
    constructor(root) {
      this.root = root;
      this.alert = null;
      this.submitButton = null;
      this.emailInput = null;
      this.passwordInput = null;
      this.submitLabel = '';
    }

    createElement(tag, text) {
      const element = document.createElement(tag);
      if (typeof text === 'string' && text.length > 0) {
        element.textContent = text;
      }
      return element;
    }

    clearRoot() {
      while (this.root.firstChild) {
        this.root.removeChild(this.root.firstChild);
      }
      this.alert = null;
      this.submitButton = null;
      this.emailInput = null;
      this.passwordInput = null;
    }

    renderFatalError(title, message) {
      this.clearRoot();
      const card = this.createElement('section');
      card.classList.add('card', 'card--lg', 'auth-card', 'text-center');
      const heading = this.createElement('h1', title);
      heading.classList.add('auth-title');
      card.appendChild(heading);
      const text = this.createElement('p', message);
      text.classList.add('alert', 'alert--error');
      card.appendChild(text);
      this.root.appendChild(card);
    }

    render(mode, handlers, notice) {
      this.clearRoot();
      const isSignup = mode === 'signup';

      const card = this.createElement('section');
      card.classList.add('card', 'card--lg', 'auth-card');

      const eyebrow = this.createElement('p', 'Reseñas al toque');
      eyebrow.classList.add('auth-eyebrow');
      card.appendChild(eyebrow);

      const title = this.createElement('h1', isSignup ? 'Creá tu cuenta' : 'Ingresá a tu panel');
      title.classList.add('auth-title');
      card.appendChild(title);

      const subtitle = this.createElement(
        'p',
        isSignup ? 'Un minuto y ya tenés tu página de reseñas.' : 'Entrá con tu email y contraseña.'
      );
      subtitle.classList.add('text-muted', 'auth-subtitle');
      card.appendChild(subtitle);

      const form = this.createElement('form');
      form.classList.add('stack', 'auth-form');
      form.setAttribute('novalidate', 'novalidate');

      const alert = this.createElement('p');
      alert.classList.add('alert', 'hidden');
      alert.setAttribute('role', 'alert');
      form.appendChild(alert);

      const emailField = this.createElement('div');
      emailField.classList.add('field');
      const emailLabel = this.createElement('label', 'Email');
      emailLabel.classList.add('field__label');
      emailLabel.setAttribute('for', 'auth-email');
      emailField.appendChild(emailLabel);
      const emailInput = this.createElement('input');
      emailInput.id = 'auth-email';
      emailInput.name = 'email';
      emailInput.type = 'email';
      emailInput.classList.add('input');
      emailInput.setAttribute('autocomplete', 'email');
      emailInput.setAttribute('placeholder', 'vos@negocio.com');
      emailField.appendChild(emailInput);
      form.appendChild(emailField);

      const passwordField = this.createElement('div');
      passwordField.classList.add('field');
      const passwordLabel = this.createElement('label', 'Contraseña');
      passwordLabel.classList.add('field__label');
      passwordLabel.setAttribute('for', 'auth-password');
      passwordField.appendChild(passwordLabel);
      const passwordInput = this.createElement('input');
      passwordInput.id = 'auth-password';
      passwordInput.name = 'password';
      passwordInput.type = 'password';
      passwordInput.classList.add('input');
      passwordInput.setAttribute('autocomplete', isSignup ? 'new-password' : 'current-password');
      passwordInput.setAttribute('placeholder', 'Mínimo 6 caracteres');
      passwordField.appendChild(passwordInput);
      form.appendChild(passwordField);

      const submitLabel = isSignup ? 'Crear cuenta' : 'Ingresar';
      const submit = this.createElement('button', submitLabel);
      submit.type = 'submit';
      submit.classList.add('btn', 'btn--primary', 'btn--block', 'btn--lg');
      form.appendChild(submit);

      const onSubmit = handlers.onSubmit;
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        onSubmit(emailInput.value, passwordInput.value);
      });

      card.appendChild(form);

      const switchRow = this.createElement('p');
      switchRow.classList.add('auth-switch');
      const switchText = this.createElement('span', isSignup ? '¿Ya tenés cuenta? ' : '¿No tenés cuenta? ');
      switchRow.appendChild(switchText);
      const switchButton = this.createElement('button', isSignup ? 'Ingresá acá' : 'Creá una acá');
      switchButton.type = 'button';
      switchButton.classList.add('link-btn');
      switchButton.addEventListener('click', handlers.onToggleMode);
      switchRow.appendChild(switchButton);
      card.appendChild(switchRow);

      this.root.appendChild(card);

      this.alert = alert;
      this.submitButton = submit;
      this.emailInput = emailInput;
      this.passwordInput = passwordInput;
      this.submitLabel = submitLabel;

      if (notice) {
        this.setAlert(notice.type, notice.message);
      }
    }

    setAlert(type, message) {
      if (!this.alert) {
        return;
      }
      this.alert.classList.remove('alert--success', 'alert--error', 'alert--info', 'hidden');
      if (!type || !message) {
        this.alert.textContent = '';
        this.alert.classList.add('hidden');
        return;
      }
      this.alert.classList.add('alert--' + type);
      this.alert.textContent = message;
    }

    setBusy(isBusy) {
      if (this.submitButton) {
        this.submitButton.disabled = isBusy;
        this.submitButton.textContent = isBusy ? 'Un momento…' : this.submitLabel;
      }
      if (this.emailInput) {
        this.emailInput.disabled = isBusy;
      }
      if (this.passwordInput) {
        this.passwordInput.disabled = isBusy;
      }
    }
  }

  window.AuthView = AuthView;
})();
