import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { google } from 'googleapis'

dotenv.config()

const app = express()
const port = Number(process.env.PORT || 4000)
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
const redirectUri =
  process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4000/api/google/callback'
const dataDir = path.resolve('server', 'data')
const connectionsFile = path.join(dataDir, 'google-connections.json')

fs.mkdirSync(dataDir, { recursive: true })

app.use(cors({ origin: frontendUrl, credentials: false }))
app.use(express.json())

function readConnections() {
  if (!fs.existsSync(connectionsFile)) {
    return {}
  }

  return JSON.parse(fs.readFileSync(connectionsFile, 'utf-8'))
}

function writeConnections(connections) {
  fs.writeFileSync(connectionsFile, JSON.stringify(connections, null, 2))
}

function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri,
  )
}

async function getAuthorizedClient(userEmail) {
  const connections = readConnections()
  const connection = connections[userEmail]

  if (!connection?.tokens) {
    throw new Error('Usuario sem integracao Google Agenda ativa.')
  }

  const auth = getOAuthClient()
  auth.setCredentials(connection.tokens)

  if (connection.tokens.expiry_date && connection.tokens.expiry_date <= Date.now()) {
    const refreshed = await auth.refreshAccessToken()
    const nextTokens = {
      ...connection.tokens,
      ...refreshed.credentials,
    }

    connections[userEmail] = {
      ...connection,
      tokens: nextTokens,
    }
    writeConnections(connections)
    auth.setCredentials(nextTokens)
  }

  return auth
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.get('/api/google/status', (req, res) => {
  const userEmail = String(req.query.userEmail || '').trim().toLowerCase()

  if (!userEmail) {
    return res.status(400).json({ connected: false, message: 'userEmail obrigatorio.' })
  }

  const connections = readConnections()
  const connection = connections[userEmail]

  res.json({
    connected: Boolean(connection?.tokens),
    email: connection?.googleEmail || userEmail,
  })
})

app.get('/api/google/auth-url', (req, res) => {
  const userEmail = String(req.query.userEmail || '').trim().toLowerCase()

  if (!userEmail) {
    return res.status(400).json({ message: 'Informe o e-mail do usuario.' })
  }

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(500).json({
      message: 'Credenciais Google nao configuradas no backend.',
    })
  }

  const auth = getOAuthClient()
  const state = Buffer.from(JSON.stringify({ userEmail })).toString('base64url')
  const url = auth.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['https://www.googleapis.com/auth/calendar'],
    state,
  })

  res.json({ url })
})

app.get('/api/google/callback', async (req, res) => {
  const code = String(req.query.code || '')
  const state = String(req.query.state || '')

  if (!code || !state) {
    return res.redirect(`${frontendUrl}/integracoes/google/retorno?status=error`)
  }

  try {
    const { userEmail } = JSON.parse(
      Buffer.from(state, 'base64url').toString('utf-8'),
    )

    const auth = getOAuthClient()
    const tokenResponse = await auth.getToken(code)
    auth.setCredentials(tokenResponse.tokens)

    const oauth2 = google.oauth2({ auth, version: 'v2' })
    const userInfo = await oauth2.userinfo.get()

    const connections = readConnections()
    connections[userEmail] = {
      googleEmail: userInfo.data.email || userEmail,
      tokens: tokenResponse.tokens,
      connectedAt: new Date().toISOString(),
    }
    writeConnections(connections)

    return res.redirect(
      `${frontendUrl}/integracoes/google/retorno?status=success&email=${encodeURIComponent(
        userInfo.data.email || userEmail,
      )}`,
    )
  } catch {
    return res.redirect(`${frontendUrl}/integracoes/google/retorno?status=error`)
  }
})

app.post('/api/google/calendar/sync', async (req, res) => {
  const { userEmail, agenda } = req.body

  if (!userEmail || !agenda?.dataHora || !agenda?.formandoNome) {
    return res.status(400).json({ message: 'Dados da agenda incompletos.' })
  }

  try {
    const auth = await getAuthorizedClient(String(userEmail).toLowerCase())
    const calendar = google.calendar({ auth, version: 'v3' })
    const start = new Date(agenda.dataHora)
    const end = new Date(start.getTime() + 60 * 60 * 1000)

    const created = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: {
        summary: `Formacao - ${agenda.formandoNome}`,
        description: [
          `Modelo: ${agenda.modelo}`,
          agenda.justificativa ? `Justificativa: ${agenda.justificativa}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        location: agenda.modelo === 'Presencial' ? agenda.local || '' : '',
        start: {
          dateTime: start.toISOString(),
          timeZone: 'America/Sao_Paulo',
        },
        end: {
          dateTime: end.toISOString(),
          timeZone: 'America/Sao_Paulo',
        },
      },
    })

    res.json({ eventId: created.data.id })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Falha ao criar evento.' })
  }
})

app.post('/api/google/calendar/update', async (req, res) => {
  const { userEmail, agenda } = req.body

  if (!userEmail || !agenda?.googleEventId || !agenda?.dataHora) {
    return res.status(400).json({ message: 'Dados da agenda incompletos.' })
  }

  try {
    const auth = await getAuthorizedClient(String(userEmail).toLowerCase())
    const calendar = google.calendar({ auth, version: 'v3' })
    const start = new Date(agenda.dataHora)
    const end = new Date(start.getTime() + 60 * 60 * 1000)

    await calendar.events.update({
      calendarId: 'primary',
      eventId: agenda.googleEventId,
      requestBody: {
        summary: `Formacao - ${agenda.formandoNome}`,
        description: [
          `Modelo: ${agenda.modelo}`,
          agenda.justificativa ? `Justificativa: ${agenda.justificativa}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        location: agenda.modelo === 'Presencial' ? agenda.local || '' : '',
        start: {
          dateTime: start.toISOString(),
          timeZone: 'America/Sao_Paulo',
        },
        end: {
          dateTime: end.toISOString(),
          timeZone: 'America/Sao_Paulo',
        },
      },
    })

    res.json({ ok: true })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Falha ao atualizar evento.' })
  }
})

app.post('/api/google/calendar/cancel', async (req, res) => {
  const { userEmail, agenda } = req.body

  if (!userEmail || !agenda?.googleEventId) {
    return res.status(400).json({ message: 'Dados da agenda incompletos.' })
  }

  try {
    const auth = await getAuthorizedClient(String(userEmail).toLowerCase())
    const calendar = google.calendar({ auth, version: 'v3' })

    await calendar.events.delete({
      calendarId: 'primary',
      eventId: agenda.googleEventId,
    })

    res.json({ ok: true })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Falha ao cancelar evento.' })
  }
})

app.listen(port, () => {
  console.log(`Google Calendar API pronta em http://localhost:${port}`)
})
