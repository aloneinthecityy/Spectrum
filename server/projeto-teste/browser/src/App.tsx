import { useState, useEffect } from 'react'
import { SpectrumBrowser } from 'spectrum-browser-sdk'
import './App.css'

export default function App() {
  const [stats, setStats] = useState({
    pageLoads: 0,
    errors: 0,
    slowRequests: 0,
  })
  const [isSimulating, setIsSimulating] = useState(false)

  // Simular lentidão (lazy load de recurso)
  const simulateSlowResource = async () => {
    console.log('⏳ Simulando requisição lenta...')
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts/1')
      await response.json()
      console.log('✅ Requisição concluída')
    } catch (err) {
      console.error('❌ Erro na requisição', err)
    }
  }

  // Simular erro JavaScript
  const simulateJSError = () => {
    console.log('💥 Simulando erro JavaScript...')
    try {
      const obj: any = null
      obj.nonexistent.property = 'value'
    } catch (err) {
      SpectrumBrowser.log('error', 'Erro simulado capturado', {
        type: 'js-error',
        errorMessage: (err as Error).message,
        url: window.location.pathname,
        errorStack: (err as Error).stack
      })
      console.error('❌ Erro capturado:', err)
    }
  }

  // Simular erro de rede (requisição falhada)
  const simulateNetworkError = async () => {
    console.log('🌐 Simulando erro de rede...')
    try {
      await fetch('http://localhost:99999/nonexistent')
    } catch (err) {
      SpectrumBrowser.log('error', 'Erro de rede simulado', {
        type: 'network-error',
        error: (err as Error).message,
        url: 'http://localhost:99999/nonexistent'
      })
      console.error('❌ Erro de rede:', err)
    }
  }

  // Simular navegação para página lenta
  const navigateToSlowPage = async () => {
    console.log('📄 Navegando para página simulada lenta...')
    // Simular delay de renderização
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log('✅ Página simulada carregada')
    
    SpectrumBrowser.log('info', 'Navegação para página simulada', {
      type: 'page-load',
      pageLoadTime: 2000,
      tti: 1500,
      deviceType: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop',
      url: '/page-lenta'
    })

    setStats(s => ({ ...s, pageLoads: s.pageLoads + 1 }))
  }

  // Simular múltiplos erros
  const triggerMultipleErrors = async () => {
    console.log('🚨 Disparando múltiplos erros...')
    setIsSimulating(true)

    for (let i = 0; i < 3; i++) {
      await new Promise(resolve => setTimeout(resolve, 500))
      
      SpectrumBrowser.log('error', `Erro simulado #${i + 1}`, {
        type: 'js-error',
        errorNumber: i + 1,
        url: window.location.pathname
      })

      setStats(s => ({ ...s, errors: s.errors + 1 }))
    }

    setIsSimulating(false)
    console.log('✅ Múltiplos erros disparados')
  }

  // Simular requisição lenta múltiplas vezes
  const triggerMultipleSlowRequests = async () => {
    console.log('⏳ Disparando múltiplas requisições lentas...')
    setIsSimulating(true)

    for (let i = 0; i < 3; i++) {
      await new Promise(resolve => setTimeout(resolve, 800))
      
      SpectrumBrowser.log('warn', `Requisição lenta #${i + 1}`, {
        type: 'slow-request',
        url: `http://api.example.com/data/${i + 1}`,
        duration: 1200 + Math.random() * 500,
        requestNumber: i + 1
      })

      setStats(s => ({ ...s, slowRequests: s.slowRequests + 1 }))
    }

    setIsSimulating(false)
    console.log('✅ Múltiplas requisições lentas disparadas')
  }

  // Simular script lento
  const triggerLongRunningScript = async () => {
    console.log('⚙️ Executando script longo...')
    const start = performance.now()
    
    // Simulate heavy computation
    let sum = 0
    for (let i = 0; i < 100000000; i++) {
      sum += Math.sqrt(i)
    }
    
    const duration = performance.now() - start
    
    SpectrumBrowser.log('warn', 'Script longo executado', {
      type: 'long-task',
      duration: Math.round(duration),
      url: window.location.pathname
    })

    console.log(`✅ Script completado em ${duration.toFixed(0)}ms`)
  }

  // Auto-simular dados ao carregar
  useEffect(() => {
    console.log('📊 App montado - Spectro Browser está monitorando')

    // Pequena pausa e depois simular um carregamento
    const timer = setTimeout(() => {
      console.log('📈 Simulando primeira ação automática')
      simulateSlowResource()
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div>
            <h1>🧪 Spectrum RUM Test</h1>
            <p>Gerador de métricas para teste da página de monitoramento</p>
          </div>
          <div className="status-info">
            <span className="status-badge status-success">
              ✅ SDK Ativo
            </span>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Stats Cards */}
        <section className="stats-section">
          <div className="card stat-card">
            <div className="stat-label">📄 Page Loads Simulados</div>
            <div className="stat-value">{stats.pageLoads}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">❌ Erros Disparados</div>
            <div className="stat-value">{stats.errors}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">⏳ Requisições Lentas</div>
            <div className="stat-value">{stats.slowRequests}</div>
          </div>
        </section>

        {/* Test Actions */}
        <section className="tests-section">
          <h2>🧬 Ações de Teste</h2>

          <div className="card">
            <h3>Testes Individuais</h3>
            <div className="button-group">
              <button className="btn btn-primary" onClick={simulateSlowResource}>
                ⏳ Requisição Lenta
              </button>
              <button className="btn btn-warning" onClick={navigateToSlowPage}>
                📄 Página Lenta
              </button>
              <button className="btn btn-danger" onClick={simulateJSError}>
                💥 Erro JS
              </button>
              <button className="btn btn-danger" onClick={simulateNetworkError}>
                🌐 Erro de Rede
              </button>
              <button className="btn btn-warning" onClick={triggerLongRunningScript}>
                ⚙️ Script Longo
              </button>
            </div>
          </div>

          <div className="card">
            <h3>Testes em Lote</h3>
            <div className="button-group">
              <button 
                className="btn btn-success" 
                onClick={triggerMultipleErrors}
                disabled={isSimulating}
              >
                🚨 3x Erros
              </button>
              <button 
                className="btn btn-success" 
                onClick={triggerMultipleSlowRequests}
                disabled={isSimulating}
              >
                ⏳ 3x Requisições Lentas
              </button>
            </div>
            {isSimulating && <p className="simulating-text">⏳ Simulando...</p>}
          </div>
        </section>

        {/* Info Section */}
        <section className="info-section">
          <div className="card">
            <h3>📊 O que está sendo monitorado?</h3>
            <ul className="info-list">
              <li>✅ <strong>Page Load Time:</strong> Tempo de carregamento da página</li>
              <li>✅ <strong>Time to Interactive (TTI):</strong> Tempo até a página ficar interativa</li>
              <li>✅ <strong>JavaScript Errors:</strong> Erros não tratados</li>
              <li>✅ <strong>Network Performance:</strong> Requisições lentas (&gt;1s)</li>
              <li>✅ <strong>Device Type:</strong> Desktop vs Mobile</li>
              <li>✅ <strong>Long Tasks:</strong> Scripts que levam muito tempo</li>
            </ul>
          </div>

          <div className="card">
            <h3>🔗 Como visualizar?</h3>
            <p>Os dados coletados aparecem em tempo real na página:</p>
            <code>http://localhost:3000/rum/:projectId</code>
            <p style={{ marginTop: '12px', fontSize: '14px', color: '#94a3b8' }}>
              Certifique-se de que:
              <br />✓ O backend está rodando em localhost:3001
              <br />✓ Você está usando a mesma API Key do projeto
              <br />✓ A página RUM está em aberto para recarregar dados
            </p>
          </div>
        </section>

        {/* Logs Section */}
        <section className="logs-section">
          <div className="card">
            <h3>📝 Instruções</h3>
            <ol className="instructions">
              <li>Clique nos botões acima para gerar diferentes tipos de eventos</li>
              <li>Abra o <code>DevTools (F12)</code> para ver os logs do SDK</li>
              <li>Acesse a página de Monitoramento RUM para visualizar as métricas</li>
              <li>Os dados são enviados automaticamente para o backend via <code>/ingest</code></li>
              <li>A página RUM atualiza a cada 5 segundos automaticamente</li>
            </ol>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>Spectrum RUM Test • Gerador de Métricas de Teste</p>
        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
          SDK: {window.location.hostname}:{window.location.port}
        </p>
      </footer>
    </div>
  )
}
