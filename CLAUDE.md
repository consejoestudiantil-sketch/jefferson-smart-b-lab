# Jefferson Smart B-Lab

Sitio oficial del Colegio Jefferson, Cali, Colombia. Mantener el guion de Smart B-Lab. Lema exacto en inglés: “Empowering youth innovation for social and cultural impact”. Concepto: “Ideas que conectan con el mundo”.

- Evento principal: viernes 9 de abril de 2027. Fecha confirmada de bootcamps: lunes 30 de noviembre de 2026. Viaje a Silicon Valley: febrero de 2027.
- Shark Tank es de Elementary y hace parte del proyecto. Concept Academy y Academia Profesional de Dibujo son los institutos mencionados. Sus perfiles deben empezar como borradores.
- Contacto: jeffersonsmartblab@jefferson.edu.co. Instagram: https://www.instagram.com/jefferson_smartb_lab/. Dominio institucional inicial: jefferson.edu.co.
- Secciones principales en orden: Novedades, Alianzas con universidades, Empresas e institutos, Shark Tank. Bootcamps, Mi cuenta y Privacidad son páginas de apoyo.
- No inventar datos. Usar estados vacíos, ejemplos marcados y eliminables y aviso legal provisional. Español de Colombia, zona America/Bogota. Guardar horas en UTC.
- Usar el SVG oficial completo de Marca sobre blanco o fondo muy claro. Para fondo oscuro, usar solo archivos oficiales blancos sobre fondo plano autorizado. No recortar, deformar, recrear ni aplicar efectos. Azul #074A80, verde #009950, verde legible para acciones #007A40, apoyos #053471, #1274B9 y #85D1F1. Rojo #DB1C23 reservado para la versión de marca, y rojo en errores. Montserrat y estilos centralizados en globals.css.
- Verificar la identidad de Google en servidor antes de crear usuario. Validar rol y datos en servidor. Mantener privados los perfiles, sesiones e inscripciones. Los talleres de aliados son bootcamps. Evitar mover las mutaciones de inscripción fuera de las transacciones de Postgres.

## Comandos

- `npm ci` instala dependencias. `npm run dev` abre el sitio local.
- `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` verifican cada fase.
- `npm run examples:add` y `npm run examples:remove` administran ejemplos en el proyecto de pruebas.
- Para configurar y desplegar en Vercel, seguir el README.

## Actualización del 25 de noviembre

La logística en docs/logistica-30-noviembre.md actualiza los aliados y el programa del primer bootcamp. Los datos para mostrar están en src/lib/november.ts y las cuatro jornadas se cargan con la segunda migración. La tercera asigna los salones 9A y 9B a noveno. Las pruebas contrastan las filas de Postgres con ese programa. La guía de publicación está en docs/publicar-smart-b-lab.pdf.
