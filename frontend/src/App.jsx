import { useState } from 'react'
import { login, register, getStoredToken, saveToken, clearToken } from './api.js'

function App() {
  const [token, setToken] = useState(() => getStoredToken())
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      const response = mode === 'login'
        ? await login({ email, password })
        : await register({ email, password })

      if (!response?.token) {
        throw new Error('El servidor no devolvió un token de acceso.')
      }

      saveToken(response.token)
      setToken(response.token)
      setPassword('')
    } catch (requestError) {
      setError(requestError.message || 'No fue posible completar la solicitud.')
    } finally {
      setBusy(false)
    }
  }

  function handleLogout() {
    clearToken()
    setToken(null)
    setEmail('')
    setPassword('')
    setError('')
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="page-title">
        <header className="brand">
          <div className="brand-mark" aria-hidden="true">DA</div>
          <div>
            <p className="eyebrow">Portal académico</p>
            <h1 id="page-title">Gestión estudiantil</h1>
          </div>
        </header>

        {token ? (
          <div className="session-panel">
            <div className="status-icon" aria-hidden="true">✓</div>
            <h2>Sesión iniciada</h2>
            <p>Tu token de acceso está guardado en este navegador.</p>
            <button className="button button-secondary" type="button" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </div>
        ) : (
          <>
            <div className="intro">
              <h2>{mode === 'login' ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}</h2>
              <p>
                {mode === 'login'
                  ? 'Ingresa tus datos para continuar.'
                  : 'Regístrate con tu correo institucional.'}
              </p>
            </div>

            <div className="mode-switch" role="group" aria-label="Tipo de acceso">
              <button
                className={mode === 'login' ? 'mode-button active' : 'mode-button'}
                type="button"
                aria-pressed={mode === 'login'}
                onClick={() => changeMode('login')}
              >
                Iniciar sesión
              </button>
              <button
                className={mode === 'register' ? 'mode-button active' : 'mode-button'}
                type="button"
                aria-pressed={mode === 'register'}
                onClick={() => changeMode('register')}
              >
                Crear cuenta
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nombre@universidad.edu"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
                required
              />

              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                maxLength={72}
                required
              />

              {error && <p className="form-error" role="alert">{error}</p>}

              <button className="button button-primary" type="submit" disabled={busy}>
                {busy
                  ? 'Procesando…'
                  : mode === 'login'
                    ? 'Ingresar'
                    : 'Crear cuenta'}
              </button>
            </form>
          </>
        )}

        <footer className="card-footer">Acceso seguro para estudiantes</footer>
      </section>
    </main>
  )
}

export default App
