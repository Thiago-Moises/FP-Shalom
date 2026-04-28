import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import logoShalom from '../image/marcashalom-02_prancheta1.png'

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000'

const menuItems = [
  {
    title: 'Adicionar Formando',
    description: 'Cadastre novos participantes de forma simples e centralizada.',
    path: '/formandos/novo',
  },
  {
    title: 'Criar Agenda',
    description: 'Organize novas formações e defina os compromissos do período.',
    path: '/agenda/nova',
  },
  {
    title: 'Consultar Formações',
    description: 'Visualize os registros já planejados, realizados ou cancelados.',
    path: '/formacoes/consultar',
  },
]

const civilStatusOptions = ['Casado', 'Solteiro', 'Divorciado', 'Viúvo']
const agendaModelOptions = ['Presencial', 'Remoto']
const agendaLocationOptions = [
  'CEVS',
  'Casa Formador',
  'Casa Formando',
  'Outros',
]
const levelOptions = [
  'P1',
  'P2',
  'D1',
  'D2',
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'T6',
  'T7',
  'T8',
  'T9',
  'Definitivo',
]

const storageKeys = {
  formandos: 'fp-shalom-formandos',
  agendas: 'fp-shalom-agendas',
  users: 'fp-shalom-users',
  session: 'fp-shalom-session',
}

const initialFormandoForm = {
  nome: '',
  dataNascimento: '',
  estadoCivil: '',
  tipoComunidade: '',
  nivel: '',
  dataIngresso: '',
  contato: '',
  email: '',
}

const initialAgendaForm = {
  dataHora: '',
  formandoId: '',
  modelo: '',
  local: '',
}

function formatPeriodValue(date) {
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const year = date.getFullYear()
  return `${month}/${year}`
}

function isAgendaInPeriod(agenda, period) {
  if (!period || !/^\d{2}\/\d{4}$/.test(period)) {
    return false
  }

  const [month, year] = period.split('/')
  const agendaDate = new Date(agenda.dataHora)

  return (
    agendaDate.getMonth() + 1 === Number(month) &&
    agendaDate.getFullYear() === Number(year)
  )
}

function generateTempPassword() {
  return Math.random().toString(36).slice(-10).toUpperCase()
}

function getDefaultLoginState() {
  return {
    usuario: '',
    senha: '',
  }
}

function LogoHeader() {
  return (
    <div className="logo-header">
      <img alt="Logo Shalom" className="logo-header__image" src={logoShalom} />
    </div>
  )
}

function LoginPage({ onGoogleAccess, onLogin }) {
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState(getDefaultLoginState)
  const [errorMessage, setErrorMessage] = useState('')
  const handleChange = (event) => {
    const { name, value } = event.target
    setCredentials((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const result = onLogin(credentials)

    if (!result.success) {
      setErrorMessage(result.message)
      return
    }

    setErrorMessage('')

    if (result.mustChangePassword) {
      navigate('/primeiro-acesso')
      return
    }

    navigate('/')
  }

  const handleGoogleLogin = async () => {
    const result = await onGoogleAccess(credentials.usuario)

    if (!result.success) {
      setErrorMessage(result.message)
    }
  }

  return (
    <div className="auth-shell">
      <LogoHeader />
      <section className="auth-card">
        <div className="auth-card__header">
          <span className="hero__eyebrow auth-card__eyebrow">Acesso ao Sistema</span>
          <h2 className="auth-brand-title">FP Shalom - Gestão de Formação Pessoal</h2>
          <p>Informe seu usuário e senha para acessar a plataforma.</p>
        </div>

        {errorMessage && <div className="status-banner status-banner--warning">{errorMessage}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Usuário</span>
            <input
              name="usuario"
              onChange={handleChange}
              placeholder="Digite seu usuário ou e-mail"
              type="text"
              value={credentials.usuario}
            />
          </label>

          <label className="field">
            <span>Senha</span>
            <input
              name="senha"
              onChange={handleChange}
              placeholder="Digite sua senha"
              type="password"
              value={credentials.senha}
            />
          </label>

          <button className="button button--primary" type="submit">
            Acessar
          </button>
        </form>

        <div className="auth-actions">
          <button
            className="auth-link auth-link--button"
            onClick={() => navigate('/esqueci-minha-senha')}
            type="button"
          >
            Esqueci minha senha
          </button>
          <button
            className="button button--google"
            onClick={handleGoogleLogin}
            type="button"
          >
            Acessar com a minha conta Google
          </button>
          <Link className="auth-link" to="/criar-conta">
            Criar conta
          </Link>
        </div>
      </section>
    </div>
  )
}

function GoogleIntegrationCallbackPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('loading')
  const [email, setEmail] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setStatus(params.get('status') || 'error')
    setEmail(params.get('email') || '')
  }, [])

  return (
    <div className="auth-shell">
      <LogoHeader />
      <section className="auth-card">
        <div className="auth-card__header">
          <span className="hero__eyebrow auth-card__eyebrow">Google Agenda</span>
          <h1>Retorno da integração</h1>
          <p>
            {status === 'success'
              ? `Conta Google conectada com sucesso${email ? `: ${email}` : ''}.`
              : 'Nao foi possivel concluir a integração com o Google Agenda.'}
          </p>
        </div>

        <div className="auth-actions auth-actions--inline">
          <button
            className="button button--primary"
            onClick={() => navigate('/login')}
            type="button"
          >
            Voltar ao login
          </button>
        </div>
      </section>
    </div>
  )
}

function ForgotPasswordPage({ onResetPassword }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    const result = onResetPassword(email)

    if (!result.success) {
      setErrorMessage(result.message)
      setFeedback(null)
      return
    }

    setErrorMessage('')
    setFeedback(result)
  }

  return (
    <div className="auth-shell">
      <LogoHeader />
      <section className="auth-card">
        <div className="auth-card__header">
          <span className="hero__eyebrow auth-card__eyebrow">Recuperar Acesso</span>
          <h1>Esqueci minha senha</h1>
          <p>
            Informe seu e-mail para gerar um novo acesso temporario ao sistema.
          </p>
        </div>

        {errorMessage && <div className="status-banner status-banner--warning">{errorMessage}</div>}
        {feedback && (
          <div className="status-banner">
            Nova senha temporaria gerada para <strong>{feedback.email}</strong>:
            <strong> {feedback.tempPassword}</strong>. No proximo login, a troca de
            senha sera obrigatoria.
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>E-mail</span>
            <input
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="email@exemplo.com"
              type="email"
              value={email}
            />
          </label>

          <button className="button button--primary" type="submit">
            Recriar acesso
          </button>
        </form>

        <div className="auth-actions auth-actions--inline">
          <button
            className="button button--secondary"
            onClick={() => navigate('/login')}
            type="button"
          >
            Voltar para login
          </button>
        </div>
      </section>
    </div>
  )
}

function CreateAccountPage({ onCreateAccount }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [generatedAccess, setGeneratedAccess] = useState(null)

  const handleSubmit = (event) => {
    event.preventDefault()

    const accessData = onCreateAccount(email)
    setGeneratedAccess(accessData)
  }

  return (
    <div className="auth-shell">
      <LogoHeader />
      <section className="auth-card">
        <div className="auth-card__header">
          <span className="hero__eyebrow auth-card__eyebrow">Novo Cadastro</span>
          <h1>Criar conta</h1>
          <p>Informe seu e-mail para receber o acesso inicial ao sistema.</p>
        </div>

        {generatedAccess && (
          <div className="status-banner">
            Link de acesso gerado para <strong>{generatedAccess.email}</strong>.
            Senha temporária: <strong>{generatedAccess.tempPassword}</strong>.
            Use o e-mail como usuário no primeiro acesso.
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>E-mail</span>
            <input
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="email@exemplo.com"
              type="email"
              value={email}
            />
          </label>

          <button className="button button--primary" type="submit">
            Gerar acesso
          </button>
        </form>

        <div className="auth-actions auth-actions--inline">
          <button
            className="button button--secondary"
            onClick={() => navigate('/login')}
            type="button"
          >
            Voltar para login
          </button>
        </div>
      </section>
    </div>
  )
}

function FirstAccessPage({ currentUser, onChangePassword }) {
  const navigate = useNavigate()
  const [passwords, setPasswords] = useState({
    novaSenha: '',
    confirmarSenha: '',
  })
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setPasswords((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!passwords.novaSenha || passwords.novaSenha !== passwords.confirmarSenha) {
      setErrorMessage('As senhas precisam estar preenchidas e iguais.')
      return
    }

    onChangePassword(passwords.novaSenha)
    setErrorMessage('')
    setMessage('Senha alterada com sucesso. Agora voce ja pode usar o sistema.')
    navigate('/')
  }

  if (!currentUser) {
    return <Navigate replace to="/login" />
  }

  return (
    <div className="auth-shell">
      <section className="auth-card">
        <div className="auth-card__header">
          <span className="hero__eyebrow auth-card__eyebrow">Primeiro Acesso</span>
          <h1>Trocar senha</h1>
          <p>
            O usuario <strong>{currentUser.email}</strong> precisa definir uma nova
            senha para continuar.
          </p>
        </div>

        {errorMessage && <div className="status-banner status-banner--warning">{errorMessage}</div>}
        {message && <div className="status-banner">{message}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Nova senha</span>
            <input
              name="novaSenha"
              onChange={handleChange}
              placeholder="Digite a nova senha"
              type="password"
              value={passwords.novaSenha}
            />
          </label>

          <label className="field">
            <span>Confirmar senha</span>
            <input
              name="confirmarSenha"
              onChange={handleChange}
              placeholder="Confirme a nova senha"
              type="password"
              value={passwords.confirmarSenha}
            />
          </label>

          <button className="button button--primary" type="submit">
            Salvar nova senha
          </button>
        </form>
      </section>
    </div>
  )
}

function ProtectedRoute({ currentUser, children }) {
  if (!currentUser) {
    return <Navigate replace to="/login" />
  }

  if (currentUser.mustChangePassword) {
    return <Navigate replace to="/primeiro-acesso" />
  }

  return children
}

function HomePage({ agendaStats }) {
  const dashboardItems = [
    {
      title: 'Formações Agendadas',
      value: agendaStats.agendadas,
      highlight: 'Mês vigente',
      description: 'Quantidade total de formações previstas para este mês.',
      tone: 'scheduled',
    },
    {
      title: 'Formações Realizadas',
      value: agendaStats.realizadas,
      highlight: 'Mês vigente',
      description: 'Total de formações concluídas com sucesso neste mês.',
      tone: 'completed',
    },
    {
      title: 'Formações Canceladas',
      value: agendaStats.canceladas,
      highlight: 'Acompanhamento atual',
      description: 'Visualização do quantitativo de formações canceladas.',
      tone: 'cancelled',
    },
  ]

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero__content">
          <LogoHeader />
          <span className="hero__eyebrow">FP SHALOM</span>
          <h1>Gestão de formação pessoal</h1>
          <p>
            Comunidade Católica Shalom - Missão Sobral 
          </p>
        </div>
      </header>

      <main className="content">
        <section className="panel">
          <div className="section-heading">
            <div>
              <span className="section-heading__label">Menu Principal</span>
              <h2>Funcionalidades</h2>
            </div>
          </div>

          <div className="menu-grid">
            {menuItems.map((item) => (
              <Link className="menu-card" key={item.title} to={item.path}>
                <span className="menu-card__icon" aria-hidden="true">
                  {item.title === 'Adicionar Formando' && '+'}
                  {item.title === 'Criar Agenda' && '•'}
                  {item.title === 'Consultar Formações' && '≡'}
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <div>
              <span className="section-heading__label">Dashboards</span>
              <h2>Resumo das formações</h2>
            </div>
          </div>

          <div className="dashboard-grid">
            {dashboardItems.map((item) => (
              <article
                className={`metric-card metric-card--${item.tone}`}
                key={item.title}
              >
                <div className="metric-card__header">
                  <span>{item.highlight}</span>
                  <div className="metric-card__pulse" aria-hidden="true" />
                </div>
                <strong>{item.value}</strong>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function AddFormandoPage({ onAddFormando }) {
  const [formData, setFormData] = useState(initialFormandoForm)
  const [successMessage, setSuccessMessage] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleReset = () => {
    setFormData(initialFormandoForm)
    setSuccessMessage('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    onAddFormando(formData)
    setSuccessMessage(`Formando ${formData.nome || ''} cadastrado com sucesso.`)
    setFormData(initialFormandoForm)
  }

  return (
    <div className="app-shell">
      <header className="hero hero--compact">
        <div className="hero__content">
          <LogoHeader />
          <span className="hero__eyebrow">Cadastro de Formando</span>
          <h1>Novo formando</h1>
          <p>
            Preencha os dados abaixo para registrar um novo formando no sistema.
          </p>
        </div>
      </header>

      <main className="content">
        <section className="panel">
          <div className="section-heading section-heading--stacked">
            <div>
              <span className="section-heading__label">Dados Cadastrais</span>
              <h2>Informações do formando</h2>
            </div>
            <Link className="back-link" to="/">
              Voltar para o painel
            </Link>
          </div>

          {successMessage && <div className="status-banner">{successMessage}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field field--full">
              <span>Nome do Formando</span>
              <input
                name="nome"
                onChange={handleChange}
                placeholder="Digite o nome completo"
                type="text"
                value={formData.nome}
              />
            </label>

            <label className="field">
              <span>Data de Nascimento</span>
              <input
                name="dataNascimento"
                onChange={handleChange}
                type="date"
                value={formData.dataNascimento}
              />
            </label>

            <label className="field">
              <span>Estado Civil</span>
              <select
                name="estadoCivil"
                onChange={handleChange}
                value={formData.estadoCivil}
              >
                <option disabled value="">
                  Selecione uma opção
                </option>
                {civilStatusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <div className="field field--full">
              <span>Modalidade</span>
              <fieldset className="choice-group">
                <label className="choice-option">
                  <input
                    checked={formData.tipoComunidade === 'vida'}
                    name="tipoComunidade"
                    onChange={handleChange}
                    type="radio"
                    value="vida"
                  />
                  <span>Comunidade de Vida</span>
                </label>
                <label className="choice-option">
                  <input
                    checked={formData.tipoComunidade === 'alianca'}
                    name="tipoComunidade"
                    onChange={handleChange}
                    type="radio"
                    value="alianca"
                  />
                  <span>Comunidade de Aliança</span>
                </label>
              </fieldset>
            </div>

            <label className="field">
              <span>Nível</span>
              <select name="nivel" onChange={handleChange} value={formData.nivel}>
                <option disabled value="">
                  Selecione o nível
                </option>
                {levelOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Data de Ingresso</span>
              <input
                name="dataIngresso"
                onChange={handleChange}
                type="date"
                value={formData.dataIngresso}
              />
            </label>

            <label className="field">
              <span>Contato</span>
              <input
                name="contato"
                onChange={handleChange}
                placeholder="(00) 00000-0000"
                type="tel"
                value={formData.contato}
              />
            </label>

            <label className="field">
              <span>E-mail</span>
              <input
                name="email"
                onChange={handleChange}
                placeholder="email@exemplo.com"
                type="email"
                value={formData.email}
              />
            </label>

            <div className="form-actions field--full">
              <button
                className="button button--secondary"
                onClick={handleReset}
                type="button"
              >
                Cancelar
              </button>
              <button className="button button--primary" type="submit">
                Salvar cadastro
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

function CreateAgendaPage({ formandos, onAddAgenda }) {
  const [formData, setFormData] = useState(initialAgendaForm)
  const [successMessage, setSuccessMessage] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => {
      if (name === 'modelo') {
        return {
          ...current,
          modelo: value,
          local: value === 'Presencial' ? current.local : '',
        }
      }

      return {
        ...current,
        [name]: value,
      }
    })
  }

  const handleReset = () => {
    setFormData(initialAgendaForm)
    setSuccessMessage('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const formandoSelecionado = formandos.find(
      (formando) => formando.id === formData.formandoId,
    )

    onAddAgenda({
      dataHora: formData.dataHora,
      formandoId: formData.formandoId,
      formandoNome: formandoSelecionado?.nome ?? '',
      modelo: formData.modelo,
      local: formData.modelo === 'Presencial' ? formData.local : '',
      status: 'Agendada',
    })

    setSuccessMessage(
      `Formação agendada com sucesso para ${
        formandoSelecionado?.nome || 'o formando informado'
      }.`,
    )
    setFormData(initialAgendaForm)
  }

  return (
    <div className="app-shell">
      <header className="hero hero--compact">
        <div className="hero__content">
          <LogoHeader />
          <span className="hero__eyebrow">Criação de Agenda</span>
          <h1>Nova formação</h1>
          <p>
            Registre a data, o formato e os detalhes da formação que será
            agendada.
          </p>
        </div>
      </header>

      <main className="content">
        <section className="panel">
          <div className="section-heading section-heading--stacked">
            <div>
              <span className="section-heading__label">Agendamento</span>
              <h2>Informações da formação</h2>
            </div>
            <Link className="back-link" to="/">
              Voltar para o painel
            </Link>
          </div>

          {successMessage && <div className="status-banner">{successMessage}</div>}

          {!formandos.length && (
            <div className="status-banner status-banner--warning">
              Nenhum formando cadastrado ainda. Cadastre um formando antes de criar
              a agenda.
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field">
              <span>Data e hora da Formação</span>
              <input
                name="dataHora"
                onChange={handleChange}
                required
                type="datetime-local"
                value={formData.dataHora}
              />
            </label>

            <label className="field">
              <span>Formando</span>
              <select
                name="formandoId"
                onChange={handleChange}
                required
                value={formData.formandoId}
              >
                <option disabled value="">
                  {formandos.length
                    ? 'Selecione o formando'
                    : 'Cadastre um formando primeiro'}
                </option>
                {formandos.map((formando) => (
                  <option key={formando.id} value={formando.id}>
                    {formando.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Modelo</span>
              <select
                name="modelo"
                onChange={handleChange}
                required
                value={formData.modelo}
              >
                <option disabled value="">
                  Selecione o modelo
                </option>
                {agendaModelOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            {formData.modelo === 'Presencial' && (
              <label className="field">
                <span>Local da formação</span>
                <select
                  name="local"
                  onChange={handleChange}
                  required
                  value={formData.local}
                >
                  <option disabled value="">
                    Selecione o local
                  </option>
                  {agendaLocationOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="form-actions field--full">
              <button
                className="button button--secondary"
                onClick={handleReset}
                type="button"
              >
                Cancelar
              </button>
              <button
                className="button button--primary"
                disabled={!formandos.length}
                type="submit"
              >
                Salvar agenda
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

function ConsultFormacoesPage({ agendas, formandos, onUpdateAgenda }) {
  const [periodo, setPeriodo] = useState(() => formatPeriodValue(new Date()))
  const [pesquisaFormando, setPesquisaFormando] = useState('')
  const [editingAgendaId, setEditingAgendaId] = useState(null)
  const [editFormData, setEditFormData] = useState(initialAgendaForm)
  const [cancelAgendaId, setCancelAgendaId] = useState(null)
  const [cancelReason, setCancelReason] = useState('')

  const agendasDoPeriodo = agendas
    .filter((agenda) => isAgendaInPeriod(agenda, periodo))
    .filter((agenda) => {
      if (!pesquisaFormando.trim()) {
        return true
      }

      return (agenda.formandoNome || '')
        .toLowerCase()
        .includes(pesquisaFormando.trim().toLowerCase())
    })
  const formacoesAgendadas = agendasDoPeriodo.filter(
    (agenda) => agenda.status === 'Agendada',
  )
  const formacoesRealizadas = agendasDoPeriodo.filter(
    (agenda) => agenda.status === 'Realizada',
  )

  const handlePeriodoChange = (event) => {
    let value = event.target.value.replace(/\D/g, '').slice(0, 6)

    if (value.length >= 3) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`
    }

    setPeriodo(value)
  }

  const handlePesquisaFormandoChange = (event) => {
    setPesquisaFormando(event.target.value)
  }

  const handleOpenCancel = (agendaId) => {
    setCancelAgendaId(agendaId)
    setCancelReason('')
  }

  const handleConfirmCancel = (agendaId) => {
    if (!cancelReason.trim()) {
      return
    }

    onUpdateAgenda(agendaId, {
      status: 'Cancelada',
      justificativa: cancelReason.trim(),
    })

    if (editingAgendaId === agendaId) {
      setEditingAgendaId(null)
      setEditFormData(initialAgendaForm)
    }

    setCancelAgendaId(null)
    setCancelReason('')
  }

  const handleAbortCancel = () => {
    setCancelAgendaId(null)
    setCancelReason('')
  }

  const handleMarkAsDone = (agendaId) => {
    onUpdateAgenda(agendaId, { status: 'Realizada' })
    if (editingAgendaId === agendaId) {
      setEditingAgendaId(null)
      setEditFormData(initialAgendaForm)
    }
  }

  const handleStartEdit = (agenda) => {
    setEditingAgendaId(agenda.id)
    setEditFormData({
      dataHora: agenda.dataHora ?? '',
      formandoId: agenda.formandoId ?? '',
      modelo: agenda.modelo ?? '',
      local: agenda.local ?? '',
    })
  }

  const handleEditChange = (event) => {
    const { name, value } = event.target

    setEditFormData((current) => {
      if (name === 'modelo') {
        return {
          ...current,
          modelo: value,
          local: value === 'Presencial' ? current.local : '',
        }
      }

      return {
        ...current,
        [name]: value,
      }
    })
  }

  const handleCancelEdit = () => {
    setEditingAgendaId(null)
    setEditFormData(initialAgendaForm)
  }

  const handleSaveEdit = (agendaId) => {
    const formandoSelecionado = formandos.find(
      (formando) => formando.id === editFormData.formandoId,
    )

    onUpdateAgenda(agendaId, {
      dataHora: editFormData.dataHora,
      formandoId: editFormData.formandoId,
      formandoNome: formandoSelecionado?.nome ?? '',
      modelo: editFormData.modelo,
      local: editFormData.modelo === 'Presencial' ? editFormData.local : '',
    })

    setEditingAgendaId(null)
    setEditFormData(initialAgendaForm)
  }

  const renderAgendaCard = (agenda) => (
    <article className="consulta-card" key={agenda.id}>
      <div className="consulta-card__top">
        <h3>{agenda.formandoNome || 'Formando não informado'}</h3>
        <span className={`status-chip status-chip--${agenda.status.toLowerCase()}`}>
          {agenda.status}
        </span>
      </div>
      <p>
        <strong>Data:</strong>{' '}
        {new Date(agenda.dataHora).toLocaleString('pt-BR', {
          dateStyle: 'short',
          timeStyle: 'short',
        })}
      </p>
      <p>
        <strong>Modelo:</strong> {agenda.modelo}
      </p>
      {agenda.modelo === 'Presencial' && agenda.local && (
        <p>
          <strong>Local:</strong> {agenda.local}
        </p>
      )}
      {agenda.status === 'Agendada' && (
        <div className="consulta-actions">
          <button
            className="button button--danger"
            onClick={() => handleOpenCancel(agenda.id)}
            type="button"
          >
            Cancelar Formação
          </button>
          <button
            className="button button--secondary"
            onClick={() => handleStartEdit(agenda)}
            type="button"
          >
            Remarcar formação
          </button>
          <button
            className="button button--primary"
            onClick={() => handleMarkAsDone(agenda.id)}
            type="button"
          >
            Realizada
          </button>
        </div>
      )}
      {cancelAgendaId === agenda.id && (
        <div className="edit-box">
          <label className="field">
            <span>Justificativa</span>
            <textarea
              className="textarea"
              name="justificativa"
              onChange={(event) => setCancelReason(event.target.value)}
              placeholder="Relate a causa da não formação"
              value={cancelReason}
            />
          </label>
          <div className="edit-box__actions">
            <button
              className="button button--secondary"
              onClick={handleAbortCancel}
              type="button"
            >
              Fechar
            </button>
            <button
              className="button button--danger"
              disabled={!cancelReason.trim()}
              onClick={() => handleConfirmCancel(agenda.id)}
              type="button"
            >
              Confirmar cancelamento
            </button>
          </div>
        </div>
      )}
      {editingAgendaId === agenda.id && (
        <div className="edit-box">
          <label className="field">
            <span>Data e hora da Formação</span>
            <input
              name="dataHora"
              onChange={handleEditChange}
              required
              type="datetime-local"
              value={editFormData.dataHora}
            />
          </label>
          <label className="field">
            <span>Formando</span>
            <select
              name="formandoId"
              onChange={handleEditChange}
              value={editFormData.formandoId}
            >
              <option disabled value="">
                Selecione o formando
              </option>
              {formandos.map((formando) => (
                <option key={formando.id} value={formando.id}>
                  {formando.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Modelo</span>
            <select
              name="modelo"
              onChange={handleEditChange}
              value={editFormData.modelo}
            >
              <option disabled value="">
                Selecione o modelo
              </option>
              {agendaModelOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          {editFormData.modelo === 'Presencial' && (
            <label className="field">
              <span>Local da formação</span>
              <select
                name="local"
                onChange={handleEditChange}
                value={editFormData.local}
              >
                <option disabled value="">
                  Selecione o local
                </option>
                {agendaLocationOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="edit-box__actions">
            <button
              className="button button--secondary"
              onClick={handleCancelEdit}
              type="button"
            >
              Fechar edição
            </button>
            <button
              className="button button--primary"
              onClick={() => handleSaveEdit(agenda.id)}
              type="button"
            >
              Salvar remarcação
            </button>
          </div>
        </div>
      )}
    </article>
  )

  return (
    <div className="app-shell">
      <header className="hero hero--compact">
        <div className="hero__content">
          <LogoHeader />
          <span className="hero__eyebrow">Consulta de Formações</span>
          <h1>Consulta por período</h1>
          <p>Pesquise formações agendadas e realizadas informando o mês e o ano.</p>
        </div>
      </header>

      <main className="content">
        <section className="panel">
          <div className="section-heading section-heading--stacked">
            <div>
              <span className="section-heading__label">Filtro</span>
              <h2>Consultar formações</h2>
            </div>
            <Link className="back-link" to="/">
              Voltar para o painel
            </Link>
          </div>

          <div className="consulta-filter">
            <div className="consulta-filter__grid">
              <label className="field consulta-filter__field">
                <span>Período</span>
                <input
                  inputMode="numeric"
                  maxLength={7}
                  onChange={handlePeriodoChange}
                  placeholder="MM/AAAA"
                  type="text"
                  value={periodo}
                />
              </label>
              <label className="field consulta-filter__field consulta-filter__field--wide">
                <span>Pesquisar Formando (opcional)</span>
                <input
                  list="formandos-cadastrados"
                  onChange={handlePesquisaFormandoChange}
                  placeholder="Digite o nome do formando, se desejar"
                  type="text"
                  value={pesquisaFormando}
                />
                <datalist id="formandos-cadastrados">
                  {formandos.map((formando) => (
                    <option key={formando.id} value={formando.nome} />
                  ))}
                </datalist>
              </label>
            </div>
            <p className="consulta-filter__hint">
              O período pode ser consultado sozinho. O nome do formando é opcional
              e serve apenas para refinar a busca.
            </p>
          </div>

          <div className="consulta-grid">
            <section className="consulta-section">
              <div className="consulta-section__header">
                <h3>Formações Agendadas</h3>
                <span>{formacoesAgendadas.length}</span>
              </div>
              {formacoesAgendadas.length ? (
                <div className="consulta-list">
                  {formacoesAgendadas.map(renderAgendaCard)}
                </div>
              ) : (
                <p className="empty-state">
                  Nenhuma formação agendada encontrada para o período informado.
                </p>
              )}
            </section>

            <section className="consulta-section">
              <div className="consulta-section__header">
                <h3>Formações Realizadas</h3>
                <span>{formacoesRealizadas.length}</span>
              </div>
              {formacoesRealizadas.length ? (
                <div className="consulta-list">
                  {formacoesRealizadas.map(renderAgendaCard)}
                </div>
              ) : (
                <p className="empty-state">
                  Nenhuma formação realizada encontrada para o período informado.
                </p>
              )}
            </section>
          </div>
        </section>
      </main>
    </div>
  )
}

function App() {
  const [formandos, setFormandos] = useState([])
  const [agendas, setAgendas] = useState([])
  const [users, setUsers] = useState([])
  const [session, setSession] = useState(null)
  const [googleCalendarStatus, setGoogleCalendarStatus] = useState({
    connected: false,
    email: '',
  })
  const currentUser = session
    ? users.find((user) => user.id === session.userId) ?? null
    : null

  useEffect(() => {
    const savedFormandos = localStorage.getItem(storageKeys.formandos)
    const savedAgendas = localStorage.getItem(storageKeys.agendas)
    const savedUsers = localStorage.getItem(storageKeys.users)
    const savedSession = localStorage.getItem(storageKeys.session)

    if (savedFormandos) {
      setFormandos(JSON.parse(savedFormandos))
    }

    if (savedAgendas) {
      setAgendas(JSON.parse(savedAgendas))
    }

    if (savedUsers) {
      setUsers(JSON.parse(savedUsers))
    }

    if (savedSession) {
      setSession(JSON.parse(savedSession))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(storageKeys.formandos, JSON.stringify(formandos))
  }, [formandos])

  useEffect(() => {
    localStorage.setItem(storageKeys.agendas, JSON.stringify(agendas))
  }, [agendas])

  useEffect(() => {
    localStorage.setItem(storageKeys.users, JSON.stringify(users))
  }, [users])

  useEffect(() => {
    if (session) {
      localStorage.setItem(storageKeys.session, JSON.stringify(session))
      return
    }

    localStorage.removeItem(storageKeys.session)
  }, [session])

  useEffect(() => {
    async function loadGoogleStatus() {
      if (!currentUser?.email) {
        setGoogleCalendarStatus({ connected: false, email: '' })
        return
      }

      try {
        const response = await fetch(
          `${apiBaseUrl}/api/google/status?userEmail=${encodeURIComponent(
            currentUser.email,
          )}`,
        )
        const result = await response.json()

        setGoogleCalendarStatus({
          connected: Boolean(result.connected),
          email: result.email || currentUser.email,
        })
      } catch {
        setGoogleCalendarStatus({ connected: false, email: currentUser.email })
      }
    }

    loadGoogleStatus()
  }, [currentUser])

  const handleAddFormando = (formandoData) => {
    if (!currentUser) {
      return
    }

    setFormandos((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        ownerId: currentUser.id,
        ...formandoData,
      },
    ])
  }

  const handleAddAgenda = (agendaData) => {
    if (!currentUser) {
      return
    }

    const nextAgenda = {
      id: crypto.randomUUID(),
      ownerId: currentUser.id,
      ...agendaData,
    }

    setAgendas((current) => [
      ...current,
      nextAgenda,
    ])

    if (googleCalendarStatus.connected) {
      syncAgendaWithGoogle(nextAgenda)
    }
  }

  const handleUpdateAgenda = (agendaId, updates) => {
    const currentAgenda = agendas.find((agenda) => agenda.id === agendaId)

    if (!currentAgenda) {
      return
    }

    const nextAgenda = { ...currentAgenda, ...updates }

    setAgendas((current) =>
      current.map((agenda) => (agenda.id === agendaId ? nextAgenda : agenda)),
    )

    if (!googleCalendarStatus.connected) {
      return
    }

    if (nextAgenda.status === 'Cancelada' && nextAgenda.googleEventId) {
      cancelAgendaInGoogle(nextAgenda)
      return
    }

    if (nextAgenda.status === 'Agendada') {
      if (nextAgenda.googleEventId) {
        updateAgendaInGoogle(nextAgenda)
      } else {
        syncAgendaWithGoogle(nextAgenda)
      }
    }
  }

  const handleCreateAccount = (email) => {
    const normalizedEmail = email.trim().toLowerCase()
    const tempPassword = generateTempPassword()
    const nextUser = {
      id: crypto.randomUUID(),
      email: normalizedEmail,
      username: normalizedEmail,
      password: tempPassword,
      mustChangePassword: true,
    }

    setUsers((current) => {
      const filtered = current.filter((user) => user.email !== normalizedEmail)
      return [...filtered, nextUser]
    })

    return {
      email: normalizedEmail,
      tempPassword,
    }
  }

  const handleLogin = ({ usuario, senha }) => {
    const normalizedUser = usuario.trim().toLowerCase()
    const foundUser = users.find(
      (user) => user.email === normalizedUser || user.username === normalizedUser,
    )

    if (!foundUser) {
      return {
        success: false,
        message: 'Usuario nao encontrado. Crie sua conta para receber o acesso inicial.',
      }
    }

    if (foundUser.password !== senha) {
      return {
        success: false,
        message: 'Senha invalida. Verifique seus dados e tente novamente.',
      }
    }

    setSession({
      userId: foundUser.id,
    })

    return {
      success: true,
      mustChangePassword: foundUser.mustChangePassword,
    }
  }

  const handleGoogleAccess = async (userEmail) => {
    const normalizedEmail = String(userEmail || '').trim().toLowerCase()

    if (!normalizedEmail) {
      return {
        success: false,
        message: 'Informe o e-mail do usuario antes de acessar com Google.',
      }
    }

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/google/auth-url?userEmail=${encodeURIComponent(
          normalizedEmail,
        )}`,
      )
      const result = await response.json()

      if (!response.ok || !result.url) {
        return {
          success: false,
          message: result.message || 'Nao foi possivel iniciar o acesso Google.',
        }
      }

      window.location.href = result.url
      return { success: true }
    } catch {
      return {
        success: false,
        message: 'Backend de integração indisponivel no momento.',
      }
    }
  }

  const syncAgendaWithGoogle = async (agenda) => {
    if (!currentUser?.email) {
      return
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/google/calendar/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: currentUser.email,
          agenda,
        }),
      })
      const result = await response.json()

      if (!response.ok || !result.eventId) {
        return
      }

      setAgendas((current) =>
        current.map((item) =>
          item.id === agenda.id ? { ...item, googleEventId: result.eventId } : item,
        ),
      )
    } catch {
      // Ignora falha externa sem bloquear o cadastro local.
    }
  }

  const updateAgendaInGoogle = async (agenda) => {
    if (!currentUser?.email || !agenda.googleEventId) {
      return
    }

    try {
      await fetch(`${apiBaseUrl}/api/google/calendar/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: currentUser.email,
          agenda,
        }),
      })
    } catch {
      // Ignora falha externa sem bloquear a edição local.
    }
  }

  const cancelAgendaInGoogle = async (agenda) => {
    if (!currentUser?.email || !agenda.googleEventId) {
      return
    }

    try {
      await fetch(`${apiBaseUrl}/api/google/calendar/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: currentUser.email,
          agenda,
        }),
      })
    } catch {
      // Ignora falha externa sem bloquear o cancelamento local.
    }
  }

  const handleResetPassword = (email) => {
    const normalizedEmail = email.trim().toLowerCase()
    const foundUser = users.find((user) => user.email === normalizedEmail)

    if (!foundUser) {
      return {
        success: false,
        message: 'Nenhuma conta foi encontrada para o e-mail informado.',
      }
    }

    const tempPassword = generateTempPassword()

    setUsers((current) =>
      current.map((user) =>
        user.email === normalizedEmail
          ? {
              ...user,
              password: tempPassword,
              mustChangePassword: true,
            }
          : user,
      ),
    )

    return {
      success: true,
      email: normalizedEmail,
      tempPassword,
    }
  }

  const handleChangePassword = (newPassword) => {
    if (!currentUser) {
      return
    }

    setUsers((current) =>
      current.map((user) =>
        user.id === currentUser.id
          ? {
              ...user,
              password: newPassword,
              mustChangePassword: false,
            }
          : user,
      ),
    )
  }

  const visibleFormandos = currentUser
    ? formandos.filter((formando) => formando.ownerId === currentUser.id)
    : []
  const visibleFormandoIds = new Set(visibleFormandos.map((formando) => formando.id))

  const visibleAgendas = currentUser
    ? agendas.filter(
        (agenda) =>
          agenda.ownerId === currentUser.id ||
          (agenda.formandoId && visibleFormandoIds.has(agenda.formandoId)),
      )
    : []

  const currentDate = new Date()
  const agendaStats = visibleAgendas.reduce(
    (stats, agenda) => {
      const agendaDate = new Date(agenda.dataHora)
      const isCurrentMonth =
        agendaDate.getMonth() === currentDate.getMonth() &&
        agendaDate.getFullYear() === currentDate.getFullYear()

      if (!isCurrentMonth) {
        return stats
      }

      if (agenda.status === 'Agendada') {
        stats.agendadas += 1
      }

      if (agenda.status === 'Realizada') {
        stats.realizadas += 1
      }

      if (agenda.status === 'Cancelada') {
        stats.canceladas += 1
      }

      return stats
    },
    { agendadas: 0, realizadas: 0, canceladas: 0 },
  )

  return (
    <Routes>
      <Route
        element={
          <LoginPage
            onGoogleAccess={handleGoogleAccess}
            onLogin={handleLogin}
          />
        }
        path="/login"
      />
      <Route
        element={<GoogleIntegrationCallbackPage />}
        path="/integracoes/google/retorno"
      />
      <Route
        element={<ForgotPasswordPage onResetPassword={handleResetPassword} />}
        path="/esqueci-minha-senha"
      />
      <Route
        element={<CreateAccountPage onCreateAccount={handleCreateAccount} />}
        path="/criar-conta"
      />
      <Route
        element={
          <FirstAccessPage
            currentUser={currentUser}
            onChangePassword={handleChangePassword}
          />
        }
        path="/primeiro-acesso"
      />
      <Route
        element={
          <ProtectedRoute currentUser={currentUser}>
            <HomePage agendaStats={agendaStats} />
          </ProtectedRoute>
        }
        path="/"
      />
      <Route
        element={
          <ProtectedRoute currentUser={currentUser}>
            <AddFormandoPage onAddFormando={handleAddFormando} />
          </ProtectedRoute>
        }
        path="/formandos/novo"
      />
      <Route
        element={
          <ProtectedRoute currentUser={currentUser}>
            <CreateAgendaPage
              formandos={visibleFormandos}
              onAddAgenda={handleAddAgenda}
            />
          </ProtectedRoute>
        }
        path="/agenda/nova"
      />
      <Route
        element={
          <ProtectedRoute currentUser={currentUser}>
            <ConsultFormacoesPage
              agendas={visibleAgendas}
              formandos={visibleFormandos}
              onUpdateAgenda={handleUpdateAgenda}
            />
          </ProtectedRoute>
        }
        path="/formacoes/consultar"
      />
      <Route element={<Navigate replace to={currentUser ? '/' : '/login'} />} path="*" />
    </Routes>
  )
}

export default App
