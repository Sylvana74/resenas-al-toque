'use strict';

(function () {
  class BusinessModel {
    constructor(client) {
      this.client = client;
    }

    normalizeSlug(rawSlug) {
      return String(rawSlug || '').trim().toLowerCase();
    }

    suggestSlug(name) {
      return String(name || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-{2,}/g, '-')
        .slice(0, 40)
        .replace(/-+$/g, '');
    }

    normalizePhone(value) {
      return String(value || '').replace(/\D+/g, '');
    }

    emptyToNull(value) {
      const text = String(value === null || value === undefined ? '' : value).trim();
      return text.length > 0 ? text : null;
    }

    buildPublicUrl(slug) {
      const base = window.location.href.split('#')[0].split('?')[0];
      const directory = base.slice(0, base.lastIndexOf('/') + 1);
      return directory + window.APP_CONFIG.PUBLIC_PAGE + '?b=' + encodeURIComponent(slug || '');
    }

    buildWaMeLink(business) {
      if (!business) {
        return '';
      }
      const digits = this.normalizePhone(business.whatsapp);
      if (digits.length === 0) {
        return '';
      }
      const message = String(business.waMessage || '').trim();
      let url = 'https://wa.me/' + digits;
      if (message.length > 0) {
        url += '?text=' + encodeURIComponent(message);
      }
      return url;
    }

    fromRow(row) {
      if (!row) {
        return null;
      }
      return {
        id: row.id,
        ownerId: row.owner_id,
        name: row.name,
        slug: row.slug,
        googleReviewUrl: row.google_review_url,
        whatsapp: row.whatsapp || '',
        phone: row.phone || '',
        email: row.email || '',
        instagram: row.instagram || '',
        address: row.address || '',
        waMessage: row.wa_message || '',
        active: row.active === true,
        createdAt: row.created_at
      };
    }

    toRow(data) {
      const row = {};
      if (data.name !== undefined) {
        row.name = String(data.name).trim();
      }
      if (data.slug !== undefined) {
        row.slug = this.normalizeSlug(data.slug);
      }
      if (data.googleReviewUrl !== undefined) {
        row.google_review_url = String(data.googleReviewUrl).trim();
      }
      if (data.active !== undefined) {
        row.active = data.active === true;
      }
      if (data.whatsapp !== undefined) {
        row.whatsapp = this.emptyToNull(this.normalizePhone(data.whatsapp));
      }
      if (data.phone !== undefined) {
        row.phone = this.emptyToNull(data.phone);
      }
      if (data.email !== undefined) {
        row.email = this.emptyToNull(String(data.email || '').toLowerCase());
      }
      if (data.instagram !== undefined) {
        row.instagram = this.emptyToNull(data.instagram);
      }
      if (data.address !== undefined) {
        row.address = this.emptyToNull(data.address);
      }
      if (data.waMessage !== undefined) {
        row.wa_message = String(data.waMessage).trim();
      }
      return row;
    }

    isValidHttpsUrl(value) {
      if (value.indexOf('https://') !== 0) {
        return false;
      }
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' && parsed.hostname.length > 0;
      } catch (error) {
        return false;
      }
    }

    validate(data) {
      const config = window.APP_CONFIG;
      if (data.name !== undefined) {
        const name = String(data.name).trim();
        if (name.length < 2 || name.length > 80) {
          throw new Error('El nombre debe tener entre 2 y 80 caracteres.');
        }
      }
      if (data.slug !== undefined) {
        const slug = this.normalizeSlug(data.slug);
        if (!config.SLUG_PATTERN.test(slug)) {
          throw new Error('El slug debe tener entre 3 y 40 caracteres y usar solo minúsculas, números y guiones.');
        }
      }
      if (data.googleReviewUrl !== undefined) {
        const url = String(data.googleReviewUrl).trim();
        if (!this.isValidHttpsUrl(url)) {
          throw new Error('El link de Google debe ser una URL válida que empiece con https://');
        }
      }
      if (data.active !== undefined && typeof data.active !== 'boolean') {
        throw new Error('El estado del negocio no es válido.');
      }
      if (data.whatsapp !== undefined) {
        const raw = String(data.whatsapp || '').trim();
        const digits = this.normalizePhone(raw);
        if (raw.length > 0 && (digits.length < 8 || digits.length > 15)) {
          throw new Error('El WhatsApp debe tener entre 8 y 15 dígitos, con código de país y sin +, espacios ni guiones.');
        }
      }
      if (data.phone !== undefined) {
        if (String(data.phone || '').trim().length > 30) {
          throw new Error('El teléfono no puede superar los 30 caracteres.');
        }
      }
      if (data.email !== undefined) {
        const email = String(data.email || '').trim();
        if (email.length > 120) {
          throw new Error('El email no puede superar los 120 caracteres.');
        }
        if (email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          throw new Error('Ingresá un email válido o dejá el campo vacío.');
        }
      }
      if (data.instagram !== undefined) {
        if (String(data.instagram || '').trim().length > 60) {
          throw new Error('El usuario de Instagram no puede superar los 60 caracteres.');
        }
      }
      if (data.address !== undefined) {
        if (String(data.address || '').trim().length > 160) {
          throw new Error('La dirección no puede superar los 160 caracteres.');
        }
      }
      if (data.waMessage !== undefined) {
        const waMessage = String(data.waMessage || '').trim();
        if (waMessage.length < 1 || waMessage.length > 300) {
          throw new Error('El mensaje de WhatsApp debe tener entre 1 y 300 caracteres.');
        }
      }
      return true;
    }

    mapDbError(error) {
      const code = error && error.code ? String(error.code) : '';
      const message = error && error.message ? String(error.message) : '';
      if (code === '23505' || message.indexOf('duplicate key') !== -1) {
        if (message.indexOf('slug') !== -1) {
          return 'Ese slug ya está en uso. Probá con otro.';
        }
        if (message.indexOf('owner_id') !== -1) {
          return 'Ya existe un negocio asociado a tu cuenta.';
        }
        return 'Ya existe un registro con esos datos.';
      }
      if (code === '23514' || message.indexOf('violates check constraint') !== -1) {
        return 'Algún dato no cumple el formato permitido. Revisalo e intentá de nuevo.';
      }
      if (code === 'PGRST116') {
        return 'No encontramos tu negocio o no tenés permiso para editarlo.';
      }
      if (code === '42501'
        || message.toLowerCase().indexOf('row-level security') !== -1
        || message.toLowerCase().indexOf('permission denied') !== -1) {
        return 'No tenés permisos para esta acción. Probá iniciar sesión de nuevo.';
      }
      return 'No pudimos guardar los cambios. Intentá de nuevo.';
    }

    async getMine() {
      const response = await this.client
        .from('businesses')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (response.error) {
        throw new Error(this.mapDbError(response.error));
      }
      return this.fromRow(response.data);
    }

    async create(data) {
      const name = String(data.name || '').trim();
      const slug = this.normalizeSlug(data.slug);
      const googleReviewUrl = String(data.googleReviewUrl || '').trim();
      if (name.length === 0 || slug.length === 0 || googleReviewUrl.length === 0) {
        throw new Error('Completá nombre, slug y link de Google.');
      }
      const payloadData = {
        name: name,
        slug: slug,
        googleReviewUrl: googleReviewUrl
      };
      this.validate(payloadData);

      const userResponse = await this.client.auth.getUser();
      if (userResponse.error || !userResponse.data || !userResponse.data.user) {
        throw new Error('Tu sesión expiró. Volvé a ingresar.');
      }
      const row = this.toRow(payloadData);
      row.owner_id = userResponse.data.user.id;
      row.active = true;

      const response = await this.client
        .from('businesses')
        .insert(row)
        .select('*')
        .single();
      if (response.error) {
        throw new Error(this.mapDbError(response.error));
      }
      return this.fromRow(response.data);
    }

    async update(id, data) {
      if (!id) {
        throw new Error('No encontramos tu negocio.');
      }
      this.validate(data);
      const row = this.toRow(data);
      if (Object.keys(row).length === 0) {
        return this.getMine();
      }
      const response = await this.client
        .from('businesses')
        .update(row)
        .eq('id', id)
        .select('*')
        .single();
      if (response.error) {
        throw new Error(this.mapDbError(response.error));
      }
      return this.fromRow(response.data);
    }
  }

  window.BusinessModel = BusinessModel;
})();
