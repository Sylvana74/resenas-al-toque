'use strict';

(function () {
  class QrView {
    constructor() {
      this.canvas = null;
      this.status = null;
    }

    createElement(tag, text) {
      const element = document.createElement(tag);
      if (typeof text === 'string' && text.length > 0) {
        element.textContent = text;
      }
      return element;
    }

    getEmojiRow() {
      const items = window.APP_CONFIG.EMOJI_RATINGS;
      const parts = [];
      for (let i = 0; i < items.length; i += 1) {
        parts.push(items[i].emoji);
      }
      return parts.join(' ');
    }

    render(container, options) {
      const settings = options || {};
      const businessName = settings.businessName || '';
      const url = settings.url || '';

      const sheet = this.createElement('div');
      sheet.classList.add('qr-sheet');

      const title = this.createElement('h2', businessName);
      title.classList.add('qr-title');
      sheet.appendChild(title);

      const subtitle = this.createElement('p', 'Dejanos tu reseña en un toque');
      subtitle.classList.add('qr-subtitle');
      sheet.appendChild(subtitle);

      const emojis = this.createElement('p', this.getEmojiRow());
      emojis.classList.add('qr-emojis');
      emojis.setAttribute('aria-hidden', 'true');
      sheet.appendChild(emojis);

      const canvas = this.createElement('canvas');
      canvas.classList.add('qr-canvas');
      canvas.setAttribute('width', '512');
      canvas.setAttribute('height', '512');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Código QR para dejar una reseña');
      sheet.appendChild(canvas);

      const scan = this.createElement('p', 'Escaneá con la cámara del celular');
      scan.classList.add('qr-scan');
      sheet.appendChild(scan);

      const urlText = this.createElement('p', url);
      urlText.classList.add('qr-url');
      sheet.appendChild(urlText);

      const status = this.createElement('p');
      status.classList.add('qr-status', 'text-muted', 'text-sm');
      status.setAttribute('role', 'status');
      sheet.appendChild(status);

      container.appendChild(sheet);

      this.canvas = canvas;
      this.status = status;
      this.drawQr(canvas, url);
    }

    drawQr(canvas, url) {
      if (typeof window.qrcode !== 'function') {
        this.setStatus('No se pudo cargar el generador de QR. El link de abajo funciona igual.');
        return;
      }
      try {
        const qr = window.qrcode(0, 'M');
        qr.addData(url);
        qr.make();
        const count = qr.getModuleCount();
        const quiet = 2;
        const cells = count + quiet * 2;
        const scale = Math.max(1, Math.floor(512 / cells));
        const pixelSize = cells * scale;
        canvas.width = pixelSize;
        canvas.height = pixelSize;
        const context = canvas.getContext('2d');
        if (!context) {
          this.setStatus('No pudimos dibujar el QR en este navegador. El link de abajo funciona igual.');
          return;
        }
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, pixelSize, pixelSize);
        context.fillStyle = '#111827';
        for (let row = 0; row < count; row += 1) {
          for (let col = 0; col < count; col += 1) {
            if (qr.isDark(row, col)) {
              context.fillRect(
                (col + quiet) * scale,
                (row + quiet) * scale,
                scale,
                scale
              );
            }
          }
        }
        this.setStatus('');
      } catch (error) {
        this.setStatus('No pudimos dibujar el QR. Probá recargar la página.');
      }
    }

    setStatus(message) {
      if (this.status) {
        this.status.textContent = message;
      }
      if (!this.canvas) {
        return;
      }
      if (message.length > 0) {
        this.canvas.classList.add('qr-canvas--hidden');
      } else {
        this.canvas.classList.remove('qr-canvas--hidden');
      }
    }
  }

  window.QrView = QrView;
})();
