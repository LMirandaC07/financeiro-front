import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearSession, errorMessage } from '../api'
import Brand from '../components/Brand'
const money = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    Number(value) || 0,
  )
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const dateLabel = (value) => {
  const parts = String(value || '')
    .slice(0, 10)
    .split('-')
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : 'Sem data'
}
const demoTransactions = [
  { id: 'salary', descricao: 'Salário', valor: 5400, categoria: 'Trabalho', tipo: 'RECEITA', data: '2026-05-05' },
  { id: 'rent', descricao: 'Aluguel', valor: 1650, categoria: 'Moradia', tipo: 'DESPESA', data: '2026-05-07' },
  { id: 'groceries', descricao: 'Mercado da semana', valor: 268.75, categoria: 'Alimentação', tipo: 'DESPESA', data: '2026-05-09' },
  { id: 'transport', descricao: 'Transporte', valor: 153.80, categoria: 'Mobilidade', tipo: 'DESPESA', data: '2026-05-10' },
]

export default function Dashboard({ demo = false }) {
  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState(demo ? demoTransactions : [])
  const [status, setStatus] = useState(demo ? 'ready' : 'loading')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  const [type, setType] = useState('DESPESA')
  const [filter, setFilter] = useState('TODAS')
  const [query, setQuery] = useState('')
  const descriptionRef = useRef(null)
  const navigate = useNavigate()
  const name = demo ? 'Visitante' : localStorage.getItem('nome') || 'Você'
  const load = useCallback(
    async (signal) => {
      try {
        const [r, t] = await Promise.all([
          api.get('/api/transacoes/resumo', { signal }),
          api.get('/api/transacoes', { signal }),
        ])
        if (signal?.aborted) return
        setSummary(r.data)
        setTransactions(Array.isArray(t.data) ? t.data : [])
        setStatus('ready')
      } catch (err) {
        if (signal?.aborted) return
        if (err.response?.status === 401) {
          clearSession()
          navigate('/')
          return
        }
        setError(
          errorMessage(err, 'Não foi possível carregar suas transações.'),
        )
        setStatus('error')
      }
    },
    [navigate],
  )
  useEffect(() => {
    if (demo) return
    if (!localStorage.getItem('token')) {
      navigate('/')
      return
    }
    const controller = new AbortController()
    queueMicrotask(() => {
      if (!controller.signal.aborted) void load(controller.signal)
    })
    return () => controller.abort()
  }, [demo, load, navigate])
  function refresh() {
    setStatus('loading')
    setError('')
    return load()
  }
  async function add(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    setBusy(true)
    setFormError('')
    setSuccess('')
    try {
      const transaction = {
        ...fields,
        descricao: fields.descricao.trim(),
        valor: Number(fields.valor),
        tipo: type,
      }
      if (demo) {
        setTransactions((items) => [...items, { ...transaction, id: crypto.randomUUID() }])
      } else {
        await api.post('/api/transacoes', transaction)
      }
      form.reset()
      setSuccess('Transação registrada com sucesso.')
      if (!demo) await refresh()
    } catch (err) {
      if (err.response?.status === 401) {
        clearSession()
        navigate('/')
        return
      }
      setFormError(
        errorMessage(
          err,
          'Não foi possível salvar a transação. Tente novamente.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }
  const filtered = transactions
    .filter(
      (t) =>
        (filter === 'TODAS' || t.tipo === filter) &&
        `${t.descricao} ${t.categoria || ''}`
          .toLocaleLowerCase('pt-BR')
          .includes(query.toLocaleLowerCase('pt-BR')),
    )
    .sort((a, b) => String(b.data).localeCompare(String(a.data)))
  const expenses = transactions
    .filter((t) => t.tipo === 'DESPESA')
    .reduce((sum, t) => sum + Number(t.valor), 0)
  const income = transactions
    .filter((t) => t.tipo === 'RECEITA')
    .reduce((sum, t) => sum + Number(t.valor), 0)
  const totals = demo
    ? { saldo: income - expenses, totalReceitas: income, totalDespesas: expenses }
    : summary
  const categories = Object.entries(
    transactions
      .filter((t) => t.tipo === 'DESPESA')
      .reduce((groups, t) => {
        const key = t.categoria || 'Sem categoria'
        groups[key] = (groups[key] || 0) + Number(t.valor)
        return groups
      }, Object.create(null)),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <Brand />
        <a href="#overview">
          ▦ <span>Visão geral</span>
        </a>
        <a href="#transactions">
          ↔ <span>Transações</span>
        </a>
        <a href="#new-transaction">
          ＋ <span>Novo registro</span>
        </a>
        <div className="sidebar-bottom">
          <div className="avatar">{name.slice(0, 1).toUpperCase()}</div>
          <div>
            <strong>{name}</strong>
            <small>Minha conta</small>
          </div>
          <button
            onClick={() => {
              if (!demo) clearSession()
              navigate('/')
            }}
            aria-label={demo ? 'Sair da demonstração' : 'Sair da conta'}
          >
            ↪
          </button>
        </div>
      </aside>
      <main className="dashboard" id="overview">
        <header className="topbar">
          <span>
            {demo ? 'Demonstração' : 'Meu painel'}
          </span>
          <span className="date">
            {new Intl.DateTimeFormat('pt-BR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(new Date())}
          </span>
        </header>
        <div className="dashboard-content">
          {demo && (
            <p className="notice demo-notice">Dados fictícios. Os registros desta demonstração são descartados ao sair.</p>
          )}
          <div className="page-heading">
            <div>
              <h1>Visão geral</h1>
              <p>Olá, {name.split(' ')[0]}.</p>
            </div>
            <button
              className="primary"
              onClick={() => {
                descriptionRef.current?.focus()
                descriptionRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                })
              }}
            >
              ＋ Nova transação
            </button>
          </div>
          {error && (
            <div className="notice error" role="alert">
              {error} <button onClick={refresh}>Tentar novamente</button>
            </div>
          )}
          <section
            className="summary"
            aria-label="Resumo financeiro"
            aria-busy={status === 'loading'}
          >
            {[
              ['Saldo disponível', totals?.saldo, 'balance', '↗'],
              ['Receitas', totals?.totalReceitas, 'income', '↓'],
              ['Despesas', totals?.totalDespesas, 'expense', '↑'],
            ].map(([label, value, className, icon]) => (
              <article className={`summary-card ${className}`} key={label}>
                <div className="summary-top">
                  <span>{label}</span>
                  <span className="metric-icon" aria-hidden="true">
                    {icon}
                  </span>
                </div>
                <strong>{value == null ? '—' : money(value)}</strong>
                <small>
                  {status === 'loading'
                    ? 'Atualizando…'
                    : 'Total dos seus registros'}
                </small>
              </article>
            ))}
          </section>
          <div className="content-grid">
            <section className="panel transaction-panel" id="transactions">
              <div className="section-heading">
                <div>
                  <h2>Suas transações</h2>
                  <p>Um histórico das suas movimentações.</p>
                </div>
              </div>
              <div className="transaction-tools">
                <div className="filter-group" aria-label="Filtrar por tipo">
                  {[
                    ['TODAS', 'Todas'],
                    ['RECEITA', 'Receitas'],
                    ['DESPESA', 'Despesas'],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      className={filter === value ? 'selected' : ''}
                      aria-pressed={filter === value}
                      onClick={() => setFilter(value)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <input
                  className="search"
                  aria-label="Buscar transações"
                  placeholder="Buscar transação…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Descrição</th>
                      <th>Data</th>
                      <th>Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <div className="transaction-name">
                            <span
                              className={`transaction-icon ${t.tipo === 'RECEITA' ? 'income' : 'expense'}`}
                              aria-hidden="true"
                            >
                              {t.tipo === 'RECEITA' ? '↓' : '↑'}
                            </span>
                            <div>
                              <strong>{t.descricao}</strong>
                              <small>
                                {t.categoria || 'Sem categoria'} ·{' '}
                                {t.tipo === 'RECEITA' ? 'Receita' : 'Despesa'}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td className="muted">{dateLabel(t.data)}</td>
                        <td
                          className={
                            t.tipo === 'RECEITA' ? 'positive' : 'negative'
                          }
                        >
                          {t.tipo === 'RECEITA' ? '+' : '−'} {money(t.valor)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filtered.length === 0 && (
                <div className="empty-state">
                  <span aria-hidden="true">↔</span>
                  <h3>
                    {status === 'loading'
                      ? 'Carregando movimentações…'
                      : status === 'error'
                        ? 'Dados indisponíveis'
                        : transactions.length
                          ? 'Nenhum resultado'
                          : 'Seu histórico começa aqui'}
                  </h3>
                  <p>
                    {status === 'error'
                      ? 'Tente carregar os dados novamente.'
                      : transactions.length
                        ? 'Experimente outra busca ou filtro.'
                        : 'Registre sua primeira receita ou despesa.'}
                  </p>
                </div>
              )}
              <footer className="panel-footer">
                {filtered.length} de {transactions.length} registros{' '}
                <span>Valores em BRL</span>
              </footer>
            </section>
            <aside className="right-column">
              <section className="panel" id="new-transaction">
                <div className="section-heading">
                  <div>
                    <h2>Novo registro</h2>
                    <p>Atualize seu controle financeiro.</p>
                  </div>
                </div>
                <div className="type-toggle">
                  {['DESPESA', 'RECEITA'].map((value) => (
                    <button
                      key={value}
                      aria-pressed={type === value}
                      className={type === value ? 'selected' : ''}
                      onClick={() => setType(value)}
                    >
                      {value === 'DESPESA' ? '↑ Despesa' : '↓ Receita'}
                    </button>
                  ))}
                </div>
                <form onSubmit={add}>
                  <label>
                    Descrição
                    <input
                      ref={descriptionRef}
                      name="descricao"
                      placeholder="Ex.: Mercado da semana"
                      required
                      maxLength={200}
                      pattern=".*\S.*"
                    />
                  </label>
                  <div className="form-row">
                    <label>
                      Valor (R$)
                      <input
                        name="valor"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="0,00"
                        required
                      />
                    </label>
                    <label>
                      Data
                      <input
                        name="data"
                        type="date"
                        defaultValue={today()}
                        required
                      />
                    </label>
                  </div>
                  <label>
                    Categoria
                    <input
                      name="categoria"
                      placeholder="Ex.: Alimentação"
                      maxLength={100}
                    />
                  </label>
                  {formError && (
                    <div className="notice error" role="alert">
                      {formError}
                    </div>
                  )}
                  {success && (
                    <div className="notice success" role="status">
                      {success}
                    </div>
                  )}
                  <button className="primary full" disabled={busy}>
                    {busy ? 'Salvando…' : '＋ Registrar transação'}
                  </button>
                </form>
              </section>
              <section className="panel category-panel">
                <h2>Despesas por categoria</h2>
                <p>Onde seu dinheiro está indo.</p>
                {categories.length ? (
                  categories.map(([label, value]) => (
                    <div className="category" key={label}>
                      <div>
                        <span>{label}</span>
                        <strong>{money(value)}</strong>
                      </div>
                      <div className="bar-track">
                        <span
                          style={{
                            width: `${expenses ? (value / expenses) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="category-empty">
                    Suas categorias aparecerão após registrar uma despesa.
                  </p>
                )}
              </section>
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}
