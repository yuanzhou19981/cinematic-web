import { useEffect, useRef, useState } from 'react'
import { initHeroThree } from './hero-three.js'
import './App.css'

const heroSlogans = ['瞬启即达', '至省而优', '全域优选', '稳态常开']

const numbers = [
  { value: '24', label: '企业级 CN2 GIA 节点' },
  { value: '7', label: '覆盖核心区域' },
  { value: '1', label: '一把 API Key 即可接入' },
]

const controlCards = [
  {
    title: '分发子密钥',
    body: '面向团队、项目和应用独立下发 API Key 子密钥，把访问入口真正切到企业级可控状态。',
  },
  {
    title: '收口 Quota',
    body: '精确控制 API Quota、过期时间与可调用 Models 权限，让成本与权限同步被治理。',
  },
  {
    title: 'Usage 可视化',
    body: '全方位可视化 API Usage，实时看清调用趋势、异常峰值、模型分布和消耗变化。',
  },
]

export default function App() {
  const containerRef = useRef(null)
  const [sloganIndex, setSloganIndex] = useState(0)

  useEffect(() => {
    const cleanup = initHeroThree(containerRef.current)
    return cleanup
  }, [])

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSloganIndex((current) => (current + 1) % heroSlogans.length)
    }, 2600)

    return () => window.clearInterval(intervalId)
  }, [])

  return (
    <div className="app-shell">
      <section className="hero-section">
        <div className="hero-overlay">
          <div
            className="hero-brand"
            style={{
              padding: '2rem',
              color: 'white',
              letterSpacing: '0.5rem',
              fontWeight: 'bold',
              fontSize: '1.2rem',
            }}
          >
            众 雪 科 技
          </div>

          <div className="hero-dark-mask" />

          <div className="hero-copy">
            <h1
              className="hero-title"
              style={{ fontSize: '4rem', margin: 0, fontWeight: '600' }}
            >
              <span className="hero-title-prefix">万模直连</span>
              <span className="hero-title-comma">，</span>
              <span key={heroSlogans[sloganIndex]} className="hero-title-rotating">
                {heroSlogans[sloganIndex]}
              </span>
            </h1>
          </div>

          <div className="hero-scroll-indicator">SCROLL TO DISCOVER</div>
        </div>

        <div id="canvas-container" ref={containerRef} className="canvas-container" />
      </section>

      <main className="pendle-shell">
        <section className="pendle-section pendle-section-why" id="why">
          <div className="pendle-divider" />
          <div className="pendle-copy">
            <span className="pendle-kicker">WHY ZHONGXUE</span>
            <h2>为何构建众雪</h2>
            <p>
              企业接入全球顶级 AI Models 服务时，真正困住业务的往往不是模型本身，而是访问链路、调用成本与权限治理。
              众雪科技希望把连接、分发、监控与优化统一成一个清晰网关，让 AI
              接入具备稳定路径，也具备企业级秩序。
            </p>
          </div>
        </section>

        <section className="pendle-section pendle-section-numbers" id="network">
          <div className="pendle-divider" />
          <div className="numbers-stage">
            <span className="pendle-kicker">ZHONGXUE IN NUMBERS</span>
            <div className="numbers-grid">
              {numbers.map((item) => (
                <div key={item.label} className="numbers-item">
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
            <p className="numbers-caption">
              24 个企业级 CN2 GIA 节点覆盖 7 大区域。无需 VPN/代理，通过 LLM Gateway
              直接访问全球顶级 AI Models 服务。
            </p>
          </div>
        </section>

        <section className="pendle-section pendle-section-control" id="governance">
          <div className="pendle-divider" />
          <div className="control-stage">
            <span className="pendle-kicker">TRUSTED THROUGH CONTROL</span>
            <h2>子密钥、权限、配额与监控，统一收束到一个 Gateway</h2>
            <div className="control-grid">
              {controlCards.map((card) => (
                <article key={card.title} className="control-card">
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="pendle-section pendle-section-final" id="gateway">
          <div className="pendle-divider" />
          <div className="final-stage">
            <span className="pendle-kicker">ONE KEY TO THE MODELS UNIVERSE</span>
            <h2>现在，你只需一把简单的 API Key，就能开启整个 AI Models 宇宙</h2>
            <p>
              它是强大的 Gateway 网关，高效且稳定。复杂的全球访问、模型接入、额度治理与调用监控，都被收束进一个清晰入口。
            </p>

            <div className="final-pills">
              <span>Gateway</span>
              <span>Global Access</span>
              <span>Efficient</span>
              <span>Stable</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-column">
          <span>Sitemap /</span>
          <a href="#why">为何构建</a>
          <a href="#network">全球接入</a>
          <a href="#governance">权限治理</a>
        </div>

        <div className="footer-column">
          <span>Resources /</span>
          <a href="#gateway">一把 Key</a>
          <a href="#network">节点覆盖</a>
          <a href="#governance">Usage 监控</a>
        </div>

        <div className="footer-column">
          <span>Gateway /</span>
          <a href="#gateway">LLM Gateway</a>
          <a href="#network">CN2 GIA</a>
          <a href="#governance">Quota Control</a>
        </div>

        <div className="footer-actions">
          <button type="button">Contact Team</button>
          <button type="button">Request Access</button>
        </div>
      </footer>
    </div>
  )
}
