# Reseñas al toque

Micro-SaaS web para comercios locales que centraliza la gestión de reseñas en Google, feedback privado, códigos QR imprimibles y métricas de interacción en tiempo real.

**Demo en vivo:** [https://resenas-al-toque.vercel.app](https://resenas-al-toque.vercel.app)

## Qué resuelve

- **Redirección inteligente (1 toque):** Los clientes escanean el QR y eligen su calificación. Las valoraciones altas (`5`) redirigen directo al perfil de Google para sumar reseñas públicas; las bajas o medias (`1` y `3`) abren un formulario privado para resolver el problema antes de que se publique.
- **Panel de administración completo:** Onboarding del negocio, configuración de datos de contacto, generador de link directo a WhatsApp (`wa.me`), tarjeta con código QR lista para imprimir (`@media print`) y tablero de métricas.
- **Multi-usuario y seguro:** Cada comercio ve únicamente sus propios datos mediante Row Level Security (RLS) en Supabase.

## Arquitectura y tecnologías

- **Frontend:** HTML5, CSS3 y JavaScript (ES6) bajo arquitectura estricta **MVC** (sin frameworks ni build step).
- **Backend / Base de datos:** Supabase (PostgreSQL, Auth, Row Level Security y funciones RPC con `security definer`).
- **Generación de QR:** `qrcode.min.js`.
- **Despliegue:** Vercel.

## Estructura del proyecto

```text
├── index.html          # Vista pública para clientes (?b=<slug>)
├── login.html          # Inicio de sesión y registro
├── admin.html          # Panel del dueño del negocio
├── css/                # Estilos (base, vista pública y panel)
├── js/
│   ├── config.js       # URL pública y anon key de Supabase
│   ├── lib/            # supabase-js v2 y qrcode.min.js
│   ├── models/         # Capa de datos (Business, Feedback, Metrics)
│   ├── views/          # Capa de interfaz (Public, Auth, Panel, Qr)
│   ├── controllers/    # Lógica de flujo MVC
│   └── main/           # Puntos de entrada (public, login, admin)
└── supabase/
    └── schema.sql      # Tablas, políticas RLS, funciones RPC y GRANTs

```

Cómo levantarlo en local
Cloná este repositorio.
Ejecutá supabase/schema.sql en el SQL Editor de tu proyecto en Supabase.
Colocá tu SUPABASE_URL y ANON_KEY en js/config.js.
Serví la carpeta raíz con cualquier servidor estático local (por ejemplo, npx http-server -p 8080).

Licencia

Todos los derechos reservados. Proyecto de código cerrado para uso comercial.

