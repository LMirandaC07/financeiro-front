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
          <span className="eyebrow">MENOS COMPLICAÇÃO. MAIS CONTROLE.</span>
          <h1>
            Seu dinheiro.
            <br />
            Uma visão <em>mais clara.</em>
          </h1>
          <p>
            Organize receitas e despesas e acompanhe seu saldo em um só lugar.
          </p>
          <div className="story-art" aria-hidden="true">
            <div className="art-heading">
              Uma rotina mais organizada <span>↗</span>
            </div>
            <div className="art-bars">
              {[35, 52, 44, 65, 58, 80, 72, 95].map((height, index) => (
                <span key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
            <div className="art-foot">
              REGISTRE <span>ACOMPANHE</span> PLANEJE
            </div>
          </div>
        </div>
        <small>Clareza para suas próximas decisões.</small>
      </section>
      <section className="auth-panel">
        <div className="auth-form">
          <span className="eyebrow">SUAS FINANÇAS, NO SEU RITMO</span>
          <h2>{register ? 'Comece por aqui.' : 'Bom ter você de volta.'}</h2>
          <p>
            {register
              ? 'Crie sua conta para organizar sua vida financeira.'
              : 'Entre na sua conta para acompanhar suas finanças.'}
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
          </form>
          <p className="auth-switch">
            {register ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}{' '}
            <Link to={register ? '/' : '/register'}>
              {register ? 'Entrar' : 'Cadastre-se'}
            </Link>
          </p>
          <div className="auth-note">
            Seu controle financeiro começa com um registro.
          </div>
        </div>
      </section>
    </main>
  )
}
