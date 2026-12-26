'use strict';

(function () {
  class PublicView {
    constructor(root) {
      this.root = root;
      this.form = null;
      this.commentInput = null;
      this.contactInput = null;
      this.formError = null;
      this.submitButton = null;
      this.backButton = null;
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
      this.form = null;
      this.commentInput = null;
      this.contactInput = null;
      this.formError = null;
      this.submitButton = null;
      this.backButton = null;
    }

    createCard() {
      const card = this.createElement('section');
      card.classList.add('card', 'card--lg', 'public-card');
      return card;
    }

    findEmoji(rating) {
      const items = window.APP_CONFIG.EMOJI_RATINGS;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].rating === rating) {
          return items[i];
        }
      }
      return items[0];
    }

    renderLoading() {
      this.clearRoot();
      const card = this.createCard();
      card.classList.add('text-center');
      const text = this.createElement('p', 'Cargando…');
      text.classList.add('text-muted');
      card.appendChild(text);
      this.root.appendChild(card);
    }

    renderError(title, message, options) {
      this.clearRoot();
      const settings = options || {};
      const card = this.createCard();
      card.classList.add('text-center');
      const heading = this.createElement('h1', title);
      heading.classList.add('public-card__title');
      card.appendChild(heading);
      const text = this.createElement('p', message);
      text.classList.add('text-muted', 'public-card__intro');
      card.appendChild(text);
      if (typeof settings.onRetry === 'function') {
        const retry = this.createElement('button', settings.retryLabel || 'Reintentar');
        retry.type = 'button';
        retry.classList.add('btn', 'btn--secondary', 'public-card__action');
        retry.addEventListener('click', settings.onRetry);
        card.appendChild(retry);
      }
      this.root.appendChild(card);
    }

    renderSelector(business, onSelect) {
      this.clearRoot();
      const card = this.createCard();
      card.classList.add('text-center');

      const eyebrow = this.createElement('p', 'Reseñas al toque');
      eyebrow.classList.add('public-card__eyebrow');
      card.appendChild(eyebrow);

      const heading = this.createElement('h1', '¿Cómo fue tu experiencia en ' + business.name + '?');
      heading.classList.add('public-card__title');
      card.appendChild(heading);

      const intro = this.createElement('p', 'Tocá una carita. Un solo toque.');
      intro.classList.add('text-muted', 'public-card__intro');
      card.appendChild(intro);

      const options = this.createElement('div');
      options.classList.add('emoji-options');

      const ratings = window.APP_CONFIG.EMOJI_RATINGS;
      for (let i = 0; i < ratings.length; i += 1) {
        const item = ratings[i];
        const button = this.createElement('button');
        button.type = 'button';
        button.classList.add('emoji-btn', 'emoji-btn--' + item.key);
        button.setAttribute('aria-label', item.label + ' (' + item.rating + ' de 5)');

        const face = this.createElement('span', item.emoji);
        face.classList.add('emoji-btn__face');
        face.setAttribute('aria-hidden', 'true');
        button.appendChild(face);

        const label = this.createElement('span', item.label);
        label.classList.add('emoji-btn__label');
        button.appendChild(label);

        button.addEventListener('click', onSelect.bind(null, item.rating));
        options.appendChild(button);
      }
      card.appendChild(options);

      const note = this.createElement('p', 'Si te gustó, te llevamos a Google. Si no, nos contás en privado.');
      note.classList.add('text-muted', 'text-sm', 'public-card__note');
      card.appendChild(note);

      this.root.appendChild(card);
    }

    renderFeedbackForm(business, rating, handlers) {
      this.clearRoot();
      const onBack = handlers.onBack;
      const onSubmit = handlers.onSubmit;
      const item = this.findEmoji(rating);
      const card = this.createCard();

      const back = this.createElement('button', 'Volver');
      back.type = 'button';
      back.classList.add('btn', 'btn--ghost', 'public-card__back');
      back.addEventListener('click', onBack);
      card.appendChild(back);

      const face = this.createElement('div', item.emoji);
      face.classList.add('feedback-emoji');
      face.setAttribute('aria-hidden', 'true');
      card.appendChild(face);

      const heading = this.createElement('h1', 'Contanos qué podemos mejorar');
      heading.classList.add('public-card__title');
      card.appendChild(heading);

      const intro = this.createElement('p', 'Tu mensaje es privado: solo lo ve ' + business.name + '.');
      intro.classList.add('text-muted', 'public-card__intro');
      card.appendChild(intro);

      const form = this.createElement('form');
      form.classList.add('stack', 'feedback-form');
      form.setAttribute('novalidate', 'novalidate');

      const commentField = this.createElement('div');
      commentField.classList.add('field');

      const commentLabel = this.createElement('label', '¿Qué pasó?');
      commentLabel.classList.add('field__label');
      commentLabel.setAttribute('for', 'feedback-comment');
      commentField.appendChild(commentLabel);

      const commentInput = this.createElement('textarea');
      commentInput.id = 'feedback-comment';
      commentInput.name = 'comment';
      commentInput.classList.add('textarea');
      commentInput.setAttribute('rows', '4');
      commentInput.setAttribute('maxlength', String(window.APP_CONFIG.FEEDBACK_MAX_LENGTH));
      commentInput.setAttribute('placeholder', 'Contanos brevemente qué podemos mejorar');
      commentField.appendChild(commentInput);
      form.appendChild(commentField);

      const contactField = this.createElement('div');
      contactField.classList.add('field');

      const contactLabel = this.createElement('label', 'Tu contacto (opcional)');
      contactLabel.classList.add('field__label');
      contactLabel.setAttribute('for', 'feedback-contact');
      contactField.appendChild(contactLabel);

      const contactInput = this.createElement('input');
      contactInput.id = 'feedback-contact';
      contactInput.name = 'contact';
      contactInput.type = 'text';
      contactInput.classList.add('input');
      contactInput.setAttribute('maxlength', String(window.APP_CONFIG.CONTACT_MAX_LENGTH));
      contactInput.setAttribute('placeholder', 'WhatsApp, email o Instagram');
      contactField.appendChild(contactInput);
      form.appendChild(contactField);

      const error = this.createElement('p');
      error.classList.add('alert', 'alert--error', 'hidden');
      error.setAttribute('role', 'alert');
      form.appendChild(error);

      const submit = this.createElement('button', 'Enviar feedback privado');
      submit.type = 'submit';
      submit.classList.add('btn', 'btn--primary', 'btn--block', 'btn--lg');
      form.appendChild(submit);

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        onSubmit(commentInput.value, contactInput.value);
      });

      card.appendChild(form);
      this.root.appendChild(card);

      this.form = form;
      this.commentInput = commentInput;
      this.contactInput = contactInput;
      this.formError = error;
      this.submitButton = submit;
      this.backButton = back;
    }

    focusComment() {
      if (this.commentInput) {
        this.commentInput.focus();
      }
    }

    showFormError(message) {
      if (!this.formError) {
        return;
      }
      this.formError.textContent = message;
      this.formError.classList.remove('hidden');
    }

    hideFormError() {
      if (!this.formError) {
        return;
      }
      this.formError.textContent = '';
      this.formError.classList.add('hidden');
    }

    setSubmitBusy(isBusy) {
      if (this.submitButton) {
        this.submitButton.disabled = isBusy;
        this.submitButton.textContent = isBusy ? 'Enviando…' : 'Enviar feedback privado';
      }
      if (this.commentInput) {
        this.commentInput.readOnly = isBusy;
      }
      if (this.contactInput) {
        this.contactInput.readOnly = isBusy;
      }
      if (this.backButton) {
        this.backButton.disabled = isBusy;
      }
    }

    renderThankYou(business, rating) {
      this.clearRoot();
      const item = this.findEmoji(rating);
      const card = this.createCard();
      card.classList.add('text-center');

      const face = this.createElement('div', item.emoji);
      face.classList.add('feedback-emoji');
      face.setAttribute('aria-hidden', 'true');
      card.appendChild(face);

      const heading = this.createElement('h1', '¡Gracias por tu mensaje!');
      heading.classList.add('public-card__title');
      card.appendChild(heading);

      const text = this.createElement('p', 'Lo vamos a tener en cuenta para seguir mejorando.');
      text.classList.add('text-muted', 'public-card__intro');
      card.appendChild(text);

      const brand = this.createElement('p', business.name);
      brand.classList.add('public-card__note', 'text-sm', 'text-muted');
      card.appendChild(brand);

      this.root.appendChild(card);
    }

    renderRedirecting(business, googleReviewUrl) {
      this.clearRoot();
      const card = this.createCard();
      card.classList.add('text-center');

      const face = this.createElement('div', this.findEmoji(5).emoji);
      face.classList.add('feedback-emoji', 'feedback-emoji--pulse');
      face.setAttribute('aria-hidden', 'true');
      card.appendChild(face);

      const heading = this.createElement('h1', '¡Gracias! Te llevamos a Google');
      heading.classList.add('public-card__title');
      card.appendChild(heading);

      const text = this.createElement('p', 'Un segundo, te estamos redirigiendo para que dejes tu reseña en ' + business.name + '.');
      text.classList.add('text-muted', 'public-card__intro');
      card.appendChild(text);

      const link = this.createElement('a', 'Ir a Google manualmente');
      link.classList.add('btn', 'btn--secondary', 'btn--block');
      link.setAttribute('href', googleReviewUrl);
      card.appendChild(link);

      this.root.appendChild(card);
    }
  }

  window.PublicView = PublicView;
})();
