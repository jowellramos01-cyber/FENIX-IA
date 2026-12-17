# FENIX AI — primera versión

Aplicación web adaptable con:
- Chat conectado a la OpenAI Responses API.
- Herramienta de generación de imágenes integrada en el chat.
- Modo de ayuda para Roblox/Luau.
- Personalidad configurada para ser amable y honesta, y corregir errores con respeto.
- Clave API guardada en el servidor, nunca en el navegador.

## Requisitos

- Node.js 20 o posterior.
- Una clave API de OpenAI y acceso/billing habilitado para los modelos y herramientas que se usen.
- La cuenta y cualquier pago o configuración de facturación deben gestionarse con ayuda de un adulto responsable.

## Ejecutar en tu computadora

1. Descomprime el proyecto.
2. Abre una terminal dentro de la carpeta `fenix-ai`.
3. Ejecuta `npm install`.
4. Copia `.env.example` y crea un archivo llamado `.env`.
5. Abre `.env` y coloca la clave API en `OPENAI_API_KEY`. No compartas ese archivo.
6. Ejecuta `npm start`.
7. Abre `http://localhost:3000` en tu navegador.

## Publicarlo en internet

Necesitas un hosting que pueda ejecutar Node.js. Configura estas variables en el panel privado del hosting:
- `OPENAI_API_KEY`
- `OPENAI_MODEL` (opcional; por defecto `gpt-6.3-astra`)
- `PORT` (normalmente lo asigna el hosting)

No subas `.env` ni publiques tu clave API en GitHub. El archivo `.gitignore` ya excluye `.env`.

## Importante sobre imágenes y uso

La generación no es ilimitada ni necesariamente gratuita. Cada solicitud puede estar sujeta a límites, disponibilidad, verificación y cargos del proveedor. Añade límites de uso y supervisión antes de compartir la web públicamente.

## Próximas mejoras

- Guardar conversaciones de forma privada con cuentas de usuario.
- Subida de imágenes para edición/análisis.
- Renderizado seguro de bloques de código y botón de copiar.
- Controles de uso, cuotas y panel de administración.
- Pruebas de seguridad y protección contra abuso antes de abrir el sitio al público.
