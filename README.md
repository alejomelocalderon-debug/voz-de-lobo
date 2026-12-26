# Voz de lobo

Práctica de idiomas y acentos en voz alta, desde el navegador. Sitio estático, sin instalación ni servidor.

- **Idiomas:** español, inglés, francés, italiano, tailandés y coreano, con 27 acentos.
- **Hablar:** conversación por voz con Gemini Live. Cada persona usa su propia clave.
- **Repetir:** frases con las voces y el reconocimiento del navegador. No necesita clave.
- **Cuaderno:** las correcciones vuelven según lo que cueste cada una.
- Al cerrar una conversación se ajustan el foco, las dificultades y las frases de la siguiente.

## Clave

Se crea en [Google AI Studio](https://aistudio.google.com/apikey), en un proyecto sin facturación, y se pega en Ajustes. Queda en el navegador y viaja solo a Google. **Nunca la escribas en este repositorio.** En el plan gratis, Google puede usar el contenido para mejorar sus productos.

## Publicar

Settings > Pages > Deploy from a branch > `main` > `/ (root)`. Cada cambio en `main` actualiza la página.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `datos.js` | Acentos, rasgos, frases y modos. Para sumar un acento, agrega una entrada. |
| `vivo.js` | Conexión de voz, modelos de Gemini y búsqueda de voces. |
| `captura.js` | Micrófono a PCM de 16 kHz. |
| `app.js` | Pantallas, avance y repaso. |

Para probarlo en tu equipo: `npx serve` y abre la dirección que aparece.
