'use strict';

window.APP_CONFIG = Object.freeze({
  SUPABASE_URL: 'https://lonzgoabbuwxkkejvtfu.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_JQWxqdJkBxuwqV7LHShBBA_3iBiUFDj',
  PUBLIC_PAGE: 'index.html',
  LOGIN_PAGE: 'login.html',
  ADMIN_PAGE: 'admin.html',
  SLUG_PATTERN: /^[a-z0-9-]{3,40}$/,
  FEEDBACK_MAX_LENGTH: 1000,
  CONTACT_MAX_LENGTH: 120,
  EMOJI_RATINGS: Object.freeze([
    Object.freeze({ key: 'bad', emoji: '\uD83D\uDE1E', label: 'Mal', rating: 1 }),
    Object.freeze({ key: 'ok', emoji: '\uD83D\uDE10', label: 'Regular', rating: 3 }),
    Object.freeze({ key: 'great', emoji: '\uD83D\uDE0D', label: 'Excelente', rating: 5 })
  ])
});
