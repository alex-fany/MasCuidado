const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/auth');
const googleCalendarService = require('../services/googleCalendarService');
const prisma = require('../config/prisma');

// Iniciar autorización (asocia el userId en el parámetro state)
router.get('/auth', verifyToken, (req, res) => {
  const url = googleCalendarService.getAuthUrl(req.user.id);
  res.json({ url });
});

/**
 * Genera la vista HTML del popup de respuesta OAuth de Google Calendar con el estilo de +Cuidado.
 */
const renderCallbackPage = ({ title, heading, message, footerNote, isError = false, postMessagePayload, autoCloseMs = 0 }) => {
  const accent = isError ? '#e53e3e' : '#2d9b96';
  const bgGradient = isError
    ? 'linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%)'
    : 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)';
  const badgeBg = isError ? '#fee2e2' : '#e6fffa';
  const badgeBorder = isError ? '#fecaca' : '#99f6e4';
  const badgeSymbol = isError ? '!' : '✓';
  const closeScript = autoCloseMs > 0 ? `setTimeout(() => window.close(), ${autoCloseMs});` : '';

  return `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <title>${title}</title>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            background: ${bgGradient};
            color: #1f2937;
          }
          .card {
            background: #ffffff;
            border: 2px solid ${badgeBorder};
            border-radius: 24px;
            padding: 36px 28px;
            max-width: 380px;
            width: 100%;
            text-align: center;
            box-shadow: 0 20px 45px rgba(15, 23, 42, 0.08);
          }
          .brand {
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: #2d9b96;
            margin-bottom: 18px;
          }
          .badge {
            width: 60px;
            height: 60px;
            border-radius: 9999px;
            background: ${badgeBg};
            border: 2px solid ${badgeBorder};
            color: ${accent};
            font-size: 28px;
            font-weight: 900;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 16px;
          }
          h2 {
            color: ${accent};
            font-size: 22px;
            font-weight: 800;
            margin-bottom: 10px;
            line-height: 1.25;
          }
          p {
            color: #4b5563;
            font-size: 14px;
            line-height: 1.5;
            margin-bottom: 18px;
          }
          .note {
            display: inline-block;
            font-size: 12px;
            font-weight: 600;
            color: #6b7280;
            background: #f9fafb;
            padding: 6px 12px;
            border-radius: 9999px;
          }
        </style>
      </head>
      <body>
        <main class="card">
          <div class="brand">+Cuidado</div>
          <div class="badge" aria-hidden="true">${badgeSymbol}</div>
          <h2>${heading}</h2>
          <p>${message}</p>
          ${footerNote ? `<span class="note">${footerNote}</span>` : ''}
        </main>
        <script>
          try {
            if (window.opener) {
              window.opener.postMessage(${JSON.stringify(postMessagePayload)}, '*');
            }
          } catch (e) {}
          ${closeScript}
        </script>
      </body>
    </html>
  `;
};

// Callback de Google OAuth
router.get('/callback', async (req, res) => {
  const { code, error, state } = req.query;

  if (error) {
    return res.send(renderCallbackPage({
      title: '+Cuidado - Autorización Cancelada',
      heading: 'Autorización cancelada',
      message: 'No se concedieron los permisos de Google Calendar.',
      footerNote: 'Esta ventana se cerrará automáticamente...',
      isError: true,
      postMessagePayload: { type: 'GOOGLE_AUTH_ERROR', error: String(error) },
      autoCloseMs: 2000
    }));
  }

  try {
    const tokens = await googleCalendarService.getTokens(code);
    
    // Si tenemos el state (userId) y Google entregó el refresh_token, lo guardamos directamente en PostgreSQL
    if (state && tokens.refresh_token) {
      await prisma.Usuario.update({
        where: { id: state },
        data: { googleRefreshToken: tokens.refresh_token }
      });
    }

    res.send(renderCallbackPage({
      title: '+Cuidado - Cuenta Vinculada',
      heading: '¡Cuenta vinculada con éxito!',
      message: 'Tu Google Calendar ahora está conectado con +Cuidado.',
      footerNote: 'Cerrando esta ventana...',
      isError: false,
      postMessagePayload: { type: 'GOOGLE_AUTH_SUCCESS', refresh_token: tokens.refresh_token || '' },
      autoCloseMs: 1500
    }));
  } catch (err) {
    console.error("Error en Google Calendar callback:", err);
    res.status(500).send(renderCallbackPage({
      title: '+Cuidado - Error',
      heading: 'Error al vincular cuenta',
      message: 'Ocurrió un error al canjear los permisos con Google. Por favor, intenta de nuevo.',
      footerNote: 'Puedes cerrar esta ventana e intentarlo nuevamente.',
      isError: true,
      postMessagePayload: { type: 'GOOGLE_AUTH_ERROR' },
      autoCloseMs: 0
    }));
  }
});

// Guardar el refresh token en la base de datos (mantenido por compatibilidad)
router.post('/save-token', verifyToken, async (req, res) => {
  const { refresh_token } = req.body;
  const userId = req.user.id;

  if (!refresh_token) {
    return res.status(400).json({ error: 'Refresh token requerido' });
  }

  try {
    await prisma.Usuario.update({
      where: { id: userId },
      data: { googleRefreshToken: refresh_token }
    });
    res.json({ message: 'Cuenta vinculada con Google Calendar' });
  } catch (err) {
    console.error("Error al guardar token:", err);
    res.status(500).json({ error: 'Error al vincular cuenta' });
  }
});

// Consultar estado de vinculación
router.get('/status', verifyToken, async (req, res) => {
  try {
    const user = await prisma.Usuario.findUnique({
      where: { id: req.user.id },
      select: { googleRefreshToken: true }
    });
    res.json({ isGoogleLinked: !!(user && user.googleRefreshToken) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
