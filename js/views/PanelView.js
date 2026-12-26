'use strict';

(function () {
  class PanelView {
    constructor(root) {
      this.root = root;
      this.formAlert = null;
      this.saveButton = null;
      this.saveLabel = '';
      this.linkPreview = null;
      this.qrView = new window.QrView();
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
      this.root.classList.remove('admin-app--center');
      this.formAlert = null;
      this.saveButton = null;
      this.saveLabel = '';
      this.linkPreview = null;
    }

    buildAlert() {
      const alert = this.createElement('p');
      alert.classList.add('alert', 'hidden');
      alert.setAttribute('role', 'alert');
      return alert;
    }

    setAlert(type, message) {
      if (!this.formAlert) {
        return;
      }
      this.formAlert.classList.remove('alert--success', 'alert--error', 'alert--info', 'hidden');
      if (!type || !message) {
        this.formAlert.textContent = '';
        this.formAlert.classList.add('hidden');
        return;
      }
      this.formAlert.classList.add('alert--' + type);
      this.formAlert.textContent = message;
    }

    setSaving(isBusy) {
      if (!this.saveButton) {
        return;
      }
      this.saveButton.disabled = isBusy;
      this.saveButton.textContent = isBusy ? 'Guardando…' : this.saveLabel;
    }

    updatePublicLinkPreview(url) {
      if (!this.linkPreview) {
        return;
      }
      this.linkPreview.setAttribute('href', url);
      this.linkPreview.textContent = url;
    }

    createInput(id, type, value, placeholder, maxLength) {
      const input = this.createElement('input');
      input.id = id;
      input.type = type;
      input.classList.add('input');
      input.value = value || '';
      if (placeholder) {
        input.setAttribute('placeholder', placeholder);
      }
      if (maxLength) {
        input.setAttribute('maxlength', String(maxLength));
      }
      return input;
    }

    createField(labelText, input, hintText) {
      const field = this.createElement('div');
      field.classList.add('field');
      const label = this.createElement('label', labelText);
      label.classList.add('field__label');
      label.setAttribute('for', input.id);
      field.appendChild(label);
      field.appendChild(input);
      if (hintText) {
        const hint = this.createElement('span', hintText);
        hint.classList.add('field__hint');
        field.appendChild(hint);
      }
      return field;
    }

    createLinkPreview(url) {
      const field = this.createElement('div');
      field.classList.add('field');
      const label = this.createElement('span', 'Link público');
      label.classList.add('field__label');
      field.appendChild(label);
      const link = this.createElement('a', url);
      link.classList.add('public-link');
      link.setAttribute('href', url);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
      field.appendChild(link);
      const hint = this.createElement('span', 'Este es el link que van a abrir tus clientes. Se actualiza mientras escribís el slug.');
      hint.classList.add('field__hint');
      field.appendChild(hint);
      return { field: field, link: link };
    }

    renderLoading() {
      this.clearRoot();
      this.root.classList.add('admin-app--center');
      const card = this.createElement('section');
      card.classList.add('card', 'card--lg', 'admin-center-card', 'text-center');
      const text = this.createElement('p', 'Cargando tu panel…');
      text.classList.add('text-muted');
      card.appendChild(text);
      this.root.appendChild(card);
    }

    renderFatalError(title, message, options) {
      this.clearRoot();
      this.root.classList.add('admin-app--center');
      const settings = options || {};
      const card = this.createElement('section');
      card.classList.add('card', 'card--lg', 'admin-center-card', 'text-center');
      const heading = this.createElement('h1', title);
      heading.classList.add('auth-title');
      card.appendChild(heading);
      const text = this.createElement('p', message);
      text.classList.add('text-muted');
      card.appendChild(text);
      if (typeof settings.onRetry === 'function') {
        const retry = this.createElement('button', settings.retryLabel || 'Reintentar');
        retry.type = 'button';
        retry.classList.add('btn', 'btn--secondary', 'admin-card__action');
        retry.addEventListener('click', settings.onRetry);
        card.appendChild(retry);
      }
      this.root.appendChild(card);
    }

    renderOnboarding(handlers, notice) {
      this.clearRoot();
      this.root.classList.add('admin-app--center');

      const wrapper = this.createElement('div');
      wrapper.classList.add('onboarding');

      const card = this.createElement('section');
      card.classList.add('card', 'card--lg', 'onboarding__card');

      const eyebrow = this.createElement('p', 'Reseñas al toque');
      eyebrow.classList.add('admin-brand__eyebrow');
      card.appendChild(eyebrow);

      const heading = this.createElement('h1', 'Creá tu negocio');
      heading.classList.add('onboarding__title');
      card.appendChild(heading);

      const intro = this.createElement(
        'p',
        'Primer paso: cargá tus datos básicos. Después vas a poder completar contactos, tu link de WhatsApp y tu QR.'
      );
      intro.classList.add('text-muted', 'onboarding__intro');
      card.appendChild(intro);

      const form = this.createElement('form');
      form.classList.add('stack', 'onboarding-form');
      form.setAttribute('novalidate', 'novalidate');

      const alert = this.buildAlert();
      form.appendChild(alert);

      const nameInput = this.createInput('ob-name', 'text', '', 'Ej: Peluquería Ana', 80);
      form.appendChild(this.createField('Nombre del negocio', nameInput, ''));

      const slugInput = this.createInput('ob-slug', 'text', '', 'peluqueria-ana', 40);
      slugInput.setAttribute('autocapitalize', 'none');
      slugInput.setAttribute('autocorrect', 'off');
      slugInput.setAttribute('spellcheck', 'false');
      form.appendChild(this.createField(
        'Slug (tu dirección pública)',
        slugInput,
        'Solo minúsculas, números y guiones (3 a 40). Si lo dejás vacío, lo generamos desde el nombre.'
      ));

      const googleInput = this.createInput('ob-google', 'url', '', 'https://g.page/r/...', 0);
      form.appendChild(this.createField(
        'Link de reseñas de Google',
        googleInput,
        'Es el destino cuando tu cliente toca la carita feliz.'
      ));

      const preview = this.createLinkPreview(handlers.publicUrl);
      form.appendChild(preview.field);

      const submit = this.createElement('button', 'Crear negocio y entrar al panel');
      submit.type = 'submit';
      submit.classList.add('btn', 'btn--primary', 'btn--block', 'btn--lg');
      form.appendChild(submit);

      const onSubmit = handlers.onSubmit;
      const onSlugChange = handlers.onSlugChange;
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        onSubmit({
          name: nameInput.value,
          slug: slugInput.value,
          googleReviewUrl: googleInput.value
        });
      });
      slugInput.addEventListener('input', function () {
        onSlugChange(slugInput.value);
      });

      card.appendChild(form);
      wrapper.appendChild(card);
      this.root.appendChild(wrapper);

      this.formAlert = alert;
      this.saveButton = submit;
      this.saveLabel = 'Crear negocio y entrar al panel';
      this.linkPreview = preview.link;

      if (notice) {
        this.setAlert(notice.type, notice.message);
      }
    }

    renderPanel(business, activeTab, handlers, notice, extra) {
      this.clearRoot();

      const shell = this.createElement('div');
      shell.classList.add('admin-shell');

      const header = this.createElement('header');
      header.classList.add('admin-header');
      const headerInner = this.createElement('div');
      headerInner.classList.add('admin-header__inner');

      const brand = this.createElement('div');
      brand.classList.add('admin-brand');
      const eyebrow = this.createElement('p', 'Reseñas al toque');
      eyebrow.classList.add('admin-brand__eyebrow');
      brand.appendChild(eyebrow);
      const title = this.createElement('h1', business.name);
      title.classList.add('admin-brand__title');
      brand.appendChild(title);
      headerInner.appendChild(brand);

      const actions = this.createElement('div');
      actions.classList.add('admin-header__actions');

      const publicLink = this.createElement('a', 'Ver página pública');
      publicLink.classList.add('btn', 'btn--secondary');
      publicLink.setAttribute('href', handlers.publicUrl);
      publicLink.setAttribute('target', '_blank');
      publicLink.setAttribute('rel', 'noopener');
      actions.appendChild(publicLink);

      const logout = this.createElement('button', 'Salir');
      logout.type = 'button';
      logout.classList.add('btn', 'btn--ghost');
      logout.addEventListener('click', handlers.onLogout);
      actions.appendChild(logout);

      headerInner.appendChild(actions);
      header.appendChild(headerInner);
      shell.appendChild(header);

      const body = this.createElement('div');
      body.classList.add('admin-body');

      const nav = this.createElement('nav');
      nav.classList.add('tabs');
      nav.setAttribute('aria-label', 'Secciones del panel');
      const tabs = [
        { id: 'config', label: 'Configuración' },
        { id: 'contactos', label: 'Contactos' },
        { id: 'wame', label: 'Link wa.me' },
        { id: 'qr', label: 'QR' },
        { id: 'metricas', label: 'Métricas' }
      ];
      for (let i = 0; i < tabs.length; i += 1) {
        const tab = tabs[i];
        const button = this.createElement('button', tab.label);
        button.type = 'button';
        button.classList.add('tab-btn');
        if (tab.id === activeTab) {
          button.classList.add('tab-btn--active');
          button.setAttribute('aria-current', 'page');
        }
        button.addEventListener('click', handlers.onSelectTab.bind(null, tab.id));
        nav.appendChild(button);
      }
      body.appendChild(nav);

      const content = this.createElement('section');
      content.classList.add('card', 'admin-content');
      const alert = this.buildAlert();
      content.appendChild(alert);

      if (activeTab === 'contactos') {
        this.buildContactsForm(content, business, handlers);
      } else if (activeTab === 'wame') {
        this.buildWaMeTab(content, business, handlers);
      } else if (activeTab === 'qr') {
        this.buildQrTab(content, business, handlers);
      } else if (activeTab === 'metricas') {
        this.buildMetricsTab(content, business, handlers, extra);
      } else {
        this.buildConfigForm(content, business, handlers);
      }

      body.appendChild(content);
      shell.appendChild(body);
      this.root.appendChild(shell);

      this.formAlert = alert;
      if (notice) {
        this.setAlert(notice.type, notice.message);
      }
    }

    buildConfigForm(content, business, handlers) {
      const heading = this.createElement('h2', 'Configuración del negocio');
      heading.classList.add('admin-section-title');
      content.appendChild(heading);

      const intro = this.createElement('p', 'Datos básicos, link de Google y visibilidad de tu página pública.');
      intro.classList.add('text-muted', 'text-sm', 'admin-section-intro');
      content.appendChild(intro);

      const form = this.createElement('form');
      form.classList.add('stack', 'admin-form');
      form.setAttribute('novalidate', 'novalidate');

      const grid = this.createElement('div');
      grid.classList.add('form-grid');

      const nameInput = this.createInput('cfg-name', 'text', business.name, '', 80);
      grid.appendChild(this.createField('Nombre del negocio', nameInput, ''));

      const slugInput = this.createInput('cfg-slug', 'text', business.slug, 'mi-negocio', 40);
      slugInput.setAttribute('autocapitalize', 'none');
      slugInput.setAttribute('autocorrect', 'off');
      slugInput.setAttribute('spellcheck', 'false');
      grid.appendChild(this.createField('Slug', slugInput, 'Solo minúsculas, números y guiones (3 a 40).'));

      const googleInput = this.createInput('cfg-google', 'url', business.googleReviewUrl, 'https://g.page/r/...', 0);
      const googleField = this.createField(
        'Link de reseñas de Google',
        googleInput,
        'Destino cuando el cliente toca la carita feliz.'
      );
      googleField.classList.add('field--full');
      grid.appendChild(googleField);

      const preview = this.createLinkPreview(handlers.publicUrl);
      preview.field.classList.add('field--full');
      grid.appendChild(preview.field);

      form.appendChild(grid);

      const activeLabel = this.createElement('label');
      activeLabel.classList.add('checkbox-field');
      activeLabel.setAttribute('for', 'cfg-active');
      const activeInput = this.createElement('input');
      activeInput.id = 'cfg-active';
      activeInput.type = 'checkbox';
      activeInput.checked = business.active === true;
      activeLabel.appendChild(activeInput);
      const activeText = this.createElement('span', 'Negocio activo (si lo desactivás, el link público deja de funcionar)');
      activeLabel.appendChild(activeText);
      form.appendChild(activeLabel);

      const formActions = this.createElement('div');
      formActions.classList.add('form-actions');
      const submit = this.createElement('button', 'Guardar cambios');
      submit.type = 'submit';
      submit.classList.add('btn', 'btn--primary');
      formActions.appendChild(submit);
      form.appendChild(formActions);

      const onSaveConfig = handlers.onSaveConfig;
      const onSlugChange = handlers.onSlugChange;
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        onSaveConfig({
          name: nameInput.value,
          slug: slugInput.value,
          googleReviewUrl: googleInput.value,
          active: activeInput.checked
        });
      });
      slugInput.addEventListener('input', function () {
        onSlugChange(slugInput.value);
      });

      content.appendChild(form);

      this.saveButton = submit;
      this.saveLabel = 'Guardar cambios';
      this.linkPreview = preview.link;
    }

    buildContactsForm(content, business, handlers) {
      const heading = this.createElement('h2', 'Contactos');
      heading.classList.add('admin-section-title');
      content.appendChild(heading);

      const intro = this.createElement(
        'p',
        'Guardá tus canales de atención. El número de WhatsApp es la base del link wa.me que vas a poder compartir.'
      );
      intro.classList.add('text-muted', 'text-sm', 'admin-section-intro');
      content.appendChild(intro);

      const form = this.createElement('form');
      form.classList.add('stack', 'admin-form');
      form.setAttribute('novalidate', 'novalidate');

      const grid = this.createElement('div');
      grid.classList.add('form-grid');

      const whatsappInput = this.createInput('ct-whatsapp', 'tel', business.whatsapp, '5491123456789', 20);
      grid.appendChild(this.createField(
        'WhatsApp (solo números)',
        whatsappInput,
        'Con código de país, sin +, espacios ni guiones. Ej: 5491123456789.'
      ));

      const phoneInput = this.createInput('ct-phone', 'tel', business.phone, '+54 11 2345-6789', 30);
      grid.appendChild(this.createField('Teléfono', phoneInput, 'Opcional. Podés usar +, espacios y guiones.'));

      const emailInput = this.createInput('ct-email', 'email', business.email, 'hola@tunegocio.com', 120);
      grid.appendChild(this.createField('Email', emailInput, ''));

      const instagramInput = this.createInput('ct-instagram', 'text', business.instagram, '@tunegocio', 60);
      grid.appendChild(this.createField('Instagram', instagramInput, ''));

      const addressInput = this.createInput('ct-address', 'text', business.address, 'Av. Siempre Viva 742', 160);
      const addressField = this.createField('Dirección', addressInput, '');
      addressField.classList.add('field--full');
      grid.appendChild(addressField);

      form.appendChild(grid);

      const formActions = this.createElement('div');
      formActions.classList.add('form-actions');
      const submit = this.createElement('button', 'Guardar cambios');
      submit.type = 'submit';
      submit.classList.add('btn', 'btn--primary');
      formActions.appendChild(submit);
      form.appendChild(formActions);

      const onSaveContacts = handlers.onSaveContacts;
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        onSaveContacts({
          whatsapp: whatsappInput.value,
          phone: phoneInput.value,
          email: emailInput.value,
          instagram: instagramInput.value,
          address: addressInput.value
        });
      });

      content.appendChild(form);

      this.saveButton = submit;
      this.saveLabel = 'Guardar cambios';
    }

    buildWaMeTab(content, business, handlers) {
      const heading = this.createElement('h2', 'Tu link de WhatsApp');
      heading.classList.add('admin-section-title');
      content.appendChild(heading);

      const intro = this.createElement(
        'p',
        'Este link abre un chat de WhatsApp con tu número y un mensaje ya escrito. Compartilo en tus redes o usalo en tus respuestas rápidas.'
      );
      intro.classList.add('text-muted', 'text-sm', 'admin-section-intro');
      content.appendChild(intro);

      const link = handlers.waMeLink;

      if (!link) {
        const missing = this.createElement(
          'p',
          'Todavía falta tu número de WhatsApp. Cargalo en Contactos y el link se arma solo.'
        );
        missing.classList.add('alert', 'alert--info');
        content.appendChild(missing);

        const goContacts = this.createElement('button', 'Ir a Contactos');
        goContacts.type = 'button';
        goContacts.classList.add('btn', 'btn--secondary', 'admin-card__action');
        goContacts.addEventListener('click', handlers.onSelectTab.bind(null, 'contactos'));
        content.appendChild(goContacts);
      } else {
        const block = this.createElement('div');
        block.classList.add('wame-block');

        const linkAnchor = this.createElement('a', link);
        linkAnchor.classList.add('wame-link');
        linkAnchor.setAttribute('href', link);
        linkAnchor.setAttribute('target', '_blank');
        linkAnchor.setAttribute('rel', 'noopener');
        block.appendChild(linkAnchor);

        const actions = this.createElement('div');
        actions.classList.add('wame-actions');

        const copyStatus = this.createElement('p');
        copyStatus.classList.add('wame-status', 'hidden');
        copyStatus.setAttribute('role', 'status');

        const copyButton = this.createElement('button', 'Copiar link');
        copyButton.type = 'button';
        copyButton.classList.add('btn', 'btn--primary');
        copyButton.addEventListener('click', this.copyToClipboard.bind(this, link, copyStatus));
        actions.appendChild(copyButton);

        const openLink = this.createElement('a', 'Abrir WhatsApp');
        openLink.classList.add('btn', 'btn--whatsapp');
        openLink.setAttribute('href', link);
        openLink.setAttribute('target', '_blank');
        openLink.setAttribute('rel', 'noopener');
        actions.appendChild(openLink);

        block.appendChild(actions);
        block.appendChild(copyStatus);
        content.appendChild(block);
      }

      const divider = this.createElement('hr');
      divider.classList.add('admin-divider');
      content.appendChild(divider);

      const messageTitle = this.createElement('h3', 'Mensaje precargado');
      messageTitle.classList.add('admin-subtitle');
      content.appendChild(messageTitle);

      const messageIntro = this.createElement(
        'p',
        'Es el texto que aparece escrito en el chat cuando alguien abre tu link. Máximo 300 caracteres.'
      );
      messageIntro.classList.add('text-muted', 'text-sm', 'admin-section-intro');
      content.appendChild(messageIntro);

      const form = this.createElement('form');
      form.classList.add('stack', 'admin-form');
      form.setAttribute('novalidate', 'novalidate');

      const field = this.createElement('div');
      field.classList.add('field');
      const label = this.createElement('label', 'Mensaje');
      label.classList.add('field__label');
      label.setAttribute('for', 'wame-message');
      field.appendChild(label);
      const textarea = this.createElement('textarea');
      textarea.id = 'wame-message';
      textarea.name = 'wa_message';
      textarea.classList.add('textarea');
      textarea.setAttribute('maxlength', '300');
      textarea.setAttribute('rows', '3');
      textarea.value = business.waMessage || '';
      field.appendChild(textarea);
      form.appendChild(field);

      const formActions = this.createElement('div');
      formActions.classList.add('form-actions');
      const submit = this.createElement('button', 'Guardar mensaje');
      submit.type = 'submit';
      submit.classList.add('btn', 'btn--primary');
      formActions.appendChild(submit);
      form.appendChild(formActions);

      const onSaveWaMessage = handlers.onSaveWaMessage;
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        onSaveWaMessage(textarea.value);
      });

      content.appendChild(form);

      this.saveButton = submit;
      this.saveLabel = 'Guardar mensaje';
    }

    copyToClipboard(text, statusElement) {
      const view = this;
      const showResult = function (ok) {
        if (!statusElement) {
          return;
        }
        statusElement.textContent = ok ? '¡Link copiado!' : 'No se pudo copiar. Seleccioná el link y copialo a mano.';
        statusElement.classList.remove('hidden');
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          showResult(true);
        }).catch(function () {
          showResult(view.fallbackCopy(text));
        });
        return;
      }
      showResult(this.fallbackCopy(text));
    }

    fallbackCopy(text) {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', 'readonly');
      temp.classList.add('sr-only');
      document.body.appendChild(temp);
      temp.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (error) {
        ok = false;
      }
      document.body.removeChild(temp);
      return ok;
    }

    buildQrTab(content, business, handlers) {
      const heading = this.createElement('h2', 'Tu QR imprimible');
      heading.classList.add('admin-section-title');
      content.appendChild(heading);

      const intro = this.createElement(
        'p',
        'Imprimí esta tarjeta y ponela en tu mostrador o caja. Al escanearla, tus clientes llegan a tu página de reseñas.'
      );
      intro.classList.add('text-muted', 'text-sm', 'admin-section-intro', 'no-print');
      content.appendChild(intro);

      const tools = this.createElement('div');
      tools.classList.add('qr-tools', 'no-print');
      const printButton = this.createElement('button', 'Imprimir tarjeta');
      printButton.type = 'button';
      printButton.classList.add('btn', 'btn--primary');
      printButton.addEventListener('click', function () {
        window.print();
      });
      tools.appendChild(printButton);
      content.appendChild(tools);

      const host = this.createElement('div');
      host.classList.add('qr-host');
      content.appendChild(host);

      this.qrView.render(host, {
        businessName: business.name,
        url: handlers.publicUrl
      });
    }

    buildMetricsTab(content, business, handlers, state) {
      const settings = state || {};
      const heading = this.createElement('h2', 'Métricas');
      heading.classList.add('admin-section-title');
      content.appendChild(heading);

      const intro = this.createElement('p', 'Cómo está funcionando tu página pública de reseñas.');
      intro.classList.add('text-muted', 'text-sm', 'admin-section-intro');
      content.appendChild(intro);

      if (settings.loading) {
        const loading = this.createElement('p', 'Cargando métricas…');
        loading.classList.add('text-muted');
        content.appendChild(loading);
        return;
      }

      if (settings.error) {
        const errorText = this.createElement('p', settings.error);
        errorText.classList.add('alert', 'alert--error');
        content.appendChild(errorText);
        const retry = this.createElement('button', 'Reintentar');
        retry.type = 'button';
        retry.classList.add('btn', 'btn--secondary', 'admin-card__action');
        retry.addEventListener('click', handlers.onRefreshMetrics);
        content.appendChild(retry);
        return;
      }

      const toolbar = this.createElement('div');
      toolbar.classList.add('metrics-toolbar');
      const refresh = this.createElement('button', 'Actualizar métricas');
      refresh.type = 'button';
      refresh.classList.add('btn', 'btn--secondary');
      refresh.addEventListener('click', handlers.onRefreshMetrics);
      toolbar.appendChild(refresh);
      content.appendChild(toolbar);

      const data = settings.metrics || {};
      const summary = data.summary || {
        views: 0,
        taps: 0,
        redirects: 0,
        googleRate: 0,
        feedbackCount: 0,
        tapsBad: 0,
        tapsOk: 0,
        tapsGreat: 0
      };
      const feedbacks = data.feedbacks || [];

      const grid = this.createElement('div');
      grid.classList.add('metrics-grid');
      grid.appendChild(this.createMetricCard('Visitas', String(summary.views), 'Aperturas del link público'));
      grid.appendChild(this.createMetricCard('Toques de carita', String(summary.taps), 'Elecciones en el selector'));
      grid.appendChild(this.createMetricCard('Redirecciones a Google', String(summary.redirects), 'Toques en la carita feliz'));
      grid.appendChild(this.createMetricCard('Tasa de redirección', summary.googleRate + '%', 'Redirecciones ÷ visitas'));
      grid.appendChild(this.createMetricCard('Feedbacks privados', String(summary.feedbackCount), 'Mensajes recibidos'));
      content.appendChild(grid);

      const breakdown = this.createElement('div');
      breakdown.classList.add('metrics-breakdown');
      breakdown.appendChild(this.createBreakdownItem(1, summary.tapsBad));
      breakdown.appendChild(this.createBreakdownItem(3, summary.tapsOk));
      breakdown.appendChild(this.createBreakdownItem(5, summary.tapsGreat));
      content.appendChild(breakdown);

      const divider = this.createElement('hr');
      divider.classList.add('admin-divider');
      content.appendChild(divider);

      const listTitle = this.createElement('h3', 'Feedback privado');
      listTitle.classList.add('admin-subtitle');
      content.appendChild(listTitle);

      if (feedbacks.length === 0) {
        const empty = this.createElement('p', 'Todavía no recibiste mensajes privados.');
        empty.classList.add('text-muted');
        content.appendChild(empty);
        return;
      }

      if (summary.feedbackCount > feedbacks.length) {
        const note = this.createElement(
          'p',
          'Mostrando los últimos ' + feedbacks.length + ' de ' + summary.feedbackCount + ' mensajes.'
        );
        note.classList.add('metrics-note');
        content.appendChild(note);
      }

      const list = this.createElement('ul');
      list.classList.add('feedback-list');
      for (let i = 0; i < feedbacks.length; i += 1) {
        const item = feedbacks[i];
        const emoji = this.findEmoji(item.rating);
        const row = this.createElement('li');
        row.classList.add('feedback-item');

        const head = this.createElement('div');
        head.classList.add('feedback-item__head');
        const rating = this.createElement('span', emoji.emoji + ' ' + emoji.label + ' (' + item.rating + '/5)');
        rating.classList.add('feedback-item__rating');
        head.appendChild(rating);
        const date = this.createElement('span', this.formatDate(item.createdAt));
        date.classList.add('feedback-item__date');
        head.appendChild(date);
        row.appendChild(head);

        const commentText = item.comment && item.comment.length > 0 ? item.comment : 'Sin comentario.';
        const comment = this.createElement('p', commentText);
        comment.classList.add('feedback-item__comment');
        row.appendChild(comment);

        const contactText = item.contact && item.contact.length > 0
          ? 'Contacto: ' + item.contact
          : 'Sin contacto.';
        const contact = this.createElement('p', contactText);
        contact.classList.add('feedback-item__contact');
        row.appendChild(contact);

        list.appendChild(row);
      }
      content.appendChild(list);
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

    createMetricCard(label, value, hint) {
      const card = this.createElement('div');
      card.classList.add('metric-card');
      const labelEl = this.createElement('p', label);
      labelEl.classList.add('metric-card__label');
      card.appendChild(labelEl);
      const valueEl = this.createElement('p', value);
      valueEl.classList.add('metric-card__value');
      card.appendChild(valueEl);
      if (hint) {
        const hintEl = this.createElement('p', hint);
        hintEl.classList.add('metric-card__hint');
        card.appendChild(hintEl);
      }
      return card;
    }

    createBreakdownItem(rating, count) {
      const item = this.findEmoji(rating);
      const row = this.createElement('span');
      row.classList.add('breakdown-item');
      const face = this.createElement('span', item.emoji);
      face.classList.add('breakdown-item__face');
      face.setAttribute('aria-hidden', 'true');
      row.appendChild(face);
      const text = this.createElement('span', item.label + ' (' + rating + '/5): ' + count);
      row.appendChild(text);
      return row;
    }

    formatDate(iso) {
      if (!iso) {
        return '';
      }
      const date = new Date(iso);
      if (isNaN(date.getTime())) {
        return '';
      }
      return date.toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }

  window.PanelView = PanelView;
})();
