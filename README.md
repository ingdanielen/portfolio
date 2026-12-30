# Portafolio de Daniel Ricardo Escorcia

Next.js 15, React 19, GSAP y Lenis. Página pública en `/`, cotizador guiado en `/cotizar` y panel privado en `/admin`.

## Desarrollo

```bash
npm install
npm run dev
```

En local, el panel guarda sus datos en `.data/` (ignorada por git). No hace falta ninguna cuenta para probarlo.

## Panel

| Ruta | Para qué |
| --- | --- |
| `/admin` | Cotizaciones: estados, búsqueda y detalle completo de cada brief |
| `/admin/ajustes` | Disponibilidad, textos de portada, contacto, redes, cotizador y proyectos visibles, con el portafolio real al lado mostrando los cambios antes de publicarlos. Al final, contraseña y sesiones |

**Primer acceso.** `acceso-admin.local.txt` (solo en el computador del dueño, nunca en git) tiene el enlace de activación, de un solo uso.

**Contraseña olvidada.** Ejecuta `npm run admin:clave`, publica el cambio y abre el enlace nuevo. Las cotizaciones no se tocan.

## Dónde se guarda

En un almacén **Vercel Blob privado** conectado al proyecto. No hay base de datos, servidor aparte ni claves que copiar: Vercel entrega la conexión a cada despliegue. Las vistas previas usan una carpeta separada (`preview/`), así que probar una rama no toca datos reales.

El plan gratuito incluye 1 GB, 10.000 lecturas y 2.000 escrituras al mes. Para cuidarlo:

- la bandeja se abre con una sola lectura, gracias a un índice;
- cada cotización cuesta dos escrituras;
- se aceptan hasta 25 cotizaciones por día y 6 por hora desde una misma conexión.

Si no se puede guardar, el correo de aviso lleva el análisis completo: ninguna cotización se pierde.
