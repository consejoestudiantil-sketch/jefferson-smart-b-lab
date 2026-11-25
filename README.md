# Jefferson Smart B-Lab

La Fase 1 cubre ingreso con Google, perfil, lista de bootcamps e inscripción. El primer bootcamp ya incluye cuatro jornadas por grado y el programa internacional informativo. Consulta la [guía de publicación](docs/publicar-smart-b-lab.pdf) y las [decisiones de logística](docs/logistica-30-noviembre.md). El panel editorial se construye en la Fase 2.

## Ejecutar en local

1. Instala Node.js 22.14+ y ejecuta `npm ci`.
2. Copia `.env.example` a `.env.local`. Guarda todas las credenciales en ese archivo, que Git ignora.
3. Ejecuta `npm run dev` y abre [el sitio local](http://localhost:3000).
4. Para habilitar el ingreso y cargar bootcamps, configura los servicios de abajo.

## Supabase

1. En [Supabase](https://supabase.com/dashboard), crea un proyecto dedicado de pruebas. Guarda su contraseña de base de datos en un gestor de contraseñas.
2. En **Authentication → Sign In / Providers**, desactiva **Allow new users to sign up**, los ingresos anónimos y los proveedores públicos. El sitio verifica Google y crea usuarios mediante la API administrativa de Supabase Auth. La cuenta de Supabase Auth sostiene la identidad y la eliminación de datos. El sitio usa sesiones revocables propias, guardadas en Postgres.
3. En **SQL Editor**, abre una consulta nueva y ejecuta el contenido de `supabase/migrations/202611180001_registration.sql` una sola vez para una base nueva. En otra consulta ejecuta después `supabase/migrations/202611250001_grade_program.sql`. Por último ejecuta `supabase/migrations/202611250002_noveno_salones.sql` para asignar 9A y 9B. Si el proyecto ya tiene migraciones aplicadas, ejecuta solo las pendientes, en ese orden.
4. Copia la URL del proyecto a `SUPABASE_URL` y la **Secret key** de **Settings → API Keys** a `SUPABASE_SECRET_KEY`. Nunca uses un prefijo `NEXT_PUBLIC_` para la clave secreta.
5. Si vas a probar con ejemplos en ese proyecto, activa `SHOW_EXAMPLES=true` en `.env.local`. Ejecuta `npm run examples:add` para crear dos talleres ficticios abiertos. Ejecuta `npm run examples:remove` para borrar los talleres marcados y sus inscripciones de prueba. La compilación de producción siempre oculta estos talleres.

Supabase Free ofrece 500 MB de base de datos y 1 GB de almacenamiento de archivos. Supabase puede pausar un proyecto inactivo después de una semana. Las fotos deberán comprimirse antes de guardarlas en la Fase 2. [Precios y límites de Supabase](https://supabase.com/pricing)

## Google Cloud

1. Abre [Google Auth Platform](https://console.cloud.google.com/auth/overview) con la cuenta autorizada por el colegio y crea o selecciona un proyecto en el Workspace del Colegio Jefferson.
2. Completa **Branding** con el nombre Jefferson Smart B-Lab y los datos de contacto autorizados. Selecciona público **Internal** si el proyecto pertenece al Workspace del colegio y comprueba con su administrador que la aplicación esté autorizada para las cuentas estudiantiles.
3. En **Clients**, elige **Create client → Web application**. Agrega `http://localhost:3000/auth/callback` en **Authorized redirect URIs**. Para un despliegue posterior agrega la URL HTTPS exacta de ese sitio terminada en `/auth/callback`.
4. Copia el identificador a `GOOGLE_CLIENT_ID` y el secreto a `GOOGLE_CLIENT_SECRET`. Configura `APP_URL` con el origen exacto del sitio. Reinicia el servidor local tras los cambios.
5. Escribe en `ADMIN_EMAILS` los correos institucionales autorizados, separados por comas, antes de que esas cuentas ingresen por primera vez. En esta fase, para cambiar el rol de un perfil existente, usa el SQL Editor del proyecto de pruebas.

El servidor verifica firma, emisor, audiencia, vencimiento, nonce, correo verificado y dominio firmado. El dominio debe aparecer en la lista de `settings.allowed_domains`. [Documentación de Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)

## Pruebas de la Fase 1

Ejecuta `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`. La prueba de base de datos levanta Postgres temporal. En macOS necesita acceso a memoria compartida. En Linux, ejecuta como usuario sin privilegios de root.

En el entorno de pruebas usa una cuenta institucional autorizada y comprueba el regreso al taller después de completar el perfil. Prueba con una cuenta externa y verifica que no aparezca un usuario nuevo en Supabase. Luego confirma una inscripción, cámbiala desde Mi cuenta, cancélala y elimina la cuenta. En pruebas sin consentimiento institucional usa solo cuentas de prueba autorizadas. El aviso provisional se debe revisar antes de recibir inscripciones reales de estudiantes.

## Vercel

Una vez aprobadas las fases, importa el repositorio en Vercel como proyecto Next.js. En **Settings → Environment Variables**, replica los nombres de `.env.example` con los valores del entorno correspondiente. Configura `APP_URL` con la URL HTTPS elegida y agrega ese origen con `/auth/callback` al cliente de Google. Ejecuta las migraciones pendientes en orden en el proyecto productivo de Supabase y usa credenciales separadas de las de prueba.

Vercel aplica restricciones de uso personal o no comercial al plan Hobby. Confirma con Vercel si el sitio oficial institucional es elegible antes de depender del plan gratis. [Condiciones de Vercel Hobby](https://vercel.com/legal/terms) · [Guía de uso de Vercel](https://vercel.com/docs/limits/fair-use-guidelines)
