import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, errorMessage } from '../api'
import Brand from './Brand'
export default function AuthForm({ register = false }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [visible, setVisible] = useState(false)
  const navigate = useNavigate()
  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setBusy(true)
    try {
      const { data } = await api.post(
        `/api/auth/${register ? 'register' : 'login'}`,
        fields,
      )
      if (!data.token) throw new Error('Missing token')
      localStorage.setItem('token', data.token)
      localStorage.setItem('nome', data.nome || fields.nome || '')
      navigate('/dashboard')
    } catch (err) {
      setError(
        errorMessage(
          err,
          register
            ? 'Não foi possível criar sua conta. Confira os dados.'
            : 'E-mail ou senha incorretos.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="auth-layout">
      <section className="auth-story">
        <Brand />
        <div className="story-copy">
          <h1>
            Suas finanças<br />
            <em>em um só lugar.</em>
          </h1>
          <p>
            Organize receitas e despesas e acompanhe seu saldo em um só lugar.
          </p>
          <div className="story-art" aria-hidden="true">
            <div className="art-heading">
              Visão geral <span>↗</span>
            </div>
            <div className="art-bars">
              {[35, 52, 44, 65, 58, 80, 72, 95].map((height, index) => (
                <span key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-form">
          <h2>{register ? 'Crie sua conta' : 'Entre na sua conta'}</h2>
          <p>
            {register
              ? 'Crie sua conta para organizar sua vida financeira.'
              : 'Acesse seu painel financeiro.'}
          </p>
          <form onSubmit={submit}>
            {register && (
              <label>
                Seu nome
                <input
                  name="nome"
                  autoComplete="name"
                  placeholder="Como podemos chamar você?"
                  required
                  maxLength={100}
                />
              </label>
            )}
            <label>
              E-mail
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="voce@exemplo.com"
                required
              />
            </label>
            <label>
              Senha
              <div className="password-field">
                <input
                  name="senha"
                  type={visible ? 'text' : 'password'}
                  autoComplete={register ? 'new-password' : 'current-password'}
                  placeholder="Digite sua senha"
                  required
                />
                <button
                  type="button"
                  onClick={() => setVisible(!visible)}
                  aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {visible ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </label>
            {error && (
              <div className="notice error" role="alert">
                {error}
              </div>
            )}
            <button className="primary full" disabled={busy}>
              {busy
                ? 'Aguarde…'
                : register
                  ? 'Criar minha conta →'
                  : 'Entrar na conta →'}
            </button>
            {busy && (
              <p className="auth-switch" role="status">
                A primeira conexão após um período sem uso pode levar cerca de um minuto.
              </p>
            )}
          </form>
          <p className="auth-switch">
            {register ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}{' '}
            <Link to={register ? '/' : '/register'}>
              {register ? 'Entrar' : 'Cadastre-se'}
            </Link>
          </p>
          <Link className="demo-link" to="/demo">Explorar demonstração</Link>
        </div>
      </section>
    </main>
  )
}
