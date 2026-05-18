import { useState, useRef, useEffect, useCallback } from 'react'

const FIGMA_ICON_ARROW = "https://www.figma.com/api/mcp/asset/9efd2e71-89f9-4121-80f3-0ae5981e3977"
const FIGMA_BTN_HOME   = "https://www.figma.com/api/mcp/asset/d44f2bbb-977c-469f-a741-8ca478959572"
const FIGMA_BTN_BACK   = "https://www.figma.com/api/mcp/asset/d8cbdc9c-febb-4839-ade0-1820b9008e41"
const FIGMA_CARD_BG    = "https://www.figma.com/api/mcp/asset/caa7aed5-2073-4ab4-8dd0-f53291892e27"
const FIGMA_CARD_RING  = "https://www.figma.com/api/mcp/asset/5769f0bc-b8cb-4edc-a595-1faa40ef61d3"

const TRIGGER_PX = 40

export default function SuiShiJiaZi_DrawCard({ year, onResult, onBack, onHome }) {
  const [cardY, setCardY]       = useState(0)
  const [arrowOpa, setArrowOpa] = useState(1)
  const [flying, setFlying]     = useState(false)

  const state = useRef({
    dragging: false, flying: false,
    startY: 0, currentY: 0,
    velY: 0, lastY: 0, lastT: 0,
  })
  const flyRef      = useRef(null)
  const onResultRef = useRef(onResult)
  const yearRef     = useRef(year)
  useEffect(() => { onResultRef.current = onResult }, [onResult])
  useEffect(() => { yearRef.current = year }, [year])

  const triggerFly = useCallback((fromY) => {
    if (state.current.flying) return
    state.current.flying = true
    state.current.dragging = false
    setFlying(true)
    setArrowOpa(0)
    let y = fromY
    const step = () => {
      y -= 30
      setCardY(y)
      if (y > -1200) {
        flyRef.current = requestAnimationFrame(step)
      } else {
        cancelAnimationFrame(flyRef.current)
        onResultRef.current && onResultRef.current(yearRef.current)
      }
    }
    flyRef.current = requestAnimationFrame(step)
  }, [])

  const handleStart = useCallback((clientY) => {
    if (state.current.flying) return
    state.current.dragging = true
    state.current.startY = clientY
    state.current.lastY = clientY
    state.current.currentY = 0
    state.current.velY = 0
    state.current.lastT = Date.now()
  }, [])

  const handleMove = useCallback((clientY) => {
    if (!state.current.dragging || state.current.flying) return
    const now = Date.now()
    const dt = Math.max(1, now - state.current.lastT)
    state.current.velY = (clientY - state.current.lastY) / dt * 16
    state.current.lastY = clientY
    state.current.lastT = now
    const raw = clientY - state.current.startY
    const clamped = raw < 0 ? raw : Math.min(raw * 0.1, 8)
    state.current.currentY = clamped
    setCardY(clamped)
    const ratio = Math.min(1, Math.abs(Math.min(0, raw)) / TRIGGER_PX)
    setArrowOpa(1 - ratio * 0.9)
  }, [])

  const handleEnd = useCallback(() => {
    if (!state.current.dragging || state.current.flying) return
    state.current.dragging = false
    const y = state.current.currentY
    const vel = state.current.velY
    if (y < -TRIGGER_PX || vel < -4) {
      triggerFly(y)
    } else {
      setCardY(0)
      setArrowOpa(1)
    }
  }, [triggerFly])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    document.body.style.touchAction = 'none'
    const onMouseMove = (e) => handleMove(e.clientY)
    const onMouseUp   = ()  => handleEnd()
    const onTouchMove = (e) => { e.preventDefault(); if (e.touches.length > 0) handleMove(e.touches[0].clientY) }
    const onTouchEnd  = ()  => handleEnd()
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup',   onMouseUp)
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend',  onTouchEnd,  { passive: false })
    return () => {
      document.body.style.overflow = ''
      document.body.style.touchAction = ''
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup',   onMouseUp)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend',  onTouchEnd)
      cancelAnimationFrame(flyRef.current)
    }
  }, [handleMove, handleEnd])

  return (
    <div
      style={{
        width: '100%', height: '100%',
        background: '#191816',
        position: 'relative',
        overflow: 'hidden',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        touchAction: 'none',
      }}
      onMouseDown={(e) => { e.preventDefault(); handleStart(e.clientY) }}
      onTouchStart={(e) => { handleStart(e.touches[0].clientY) }}
    >
      {/* ── 顶部导航：home左上，back右上，垂直居中对齐 ── */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 56,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px',
        zIndex: 20,
      }}>
        {/* Home 按钮 */}
        <div
          style={{ width: 22, height: 22, cursor: 'pointer', flexShrink: 0 }}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => { e.stopPropagation(); onHome && onHome() }}
          onClick={onHome}
        >
          <img src={FIGMA_BTN_HOME} alt="home"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            onError={(e) => {
              e.target.style.display = 'none'
              e.target.parentNode.innerHTML = '<div style="width:22px;height:22px;border:1.5px solid rgba(255,255,255,0.6);border-radius:50%"></div>'
            }}
          />
        </div>

        {/* Back 按钮 */}
        <div
          style={{ width: 20, height: 20, cursor: 'pointer', flexShrink: 0 }}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => { e.stopPropagation(); onBack && onBack() }}
          onClick={onBack}
        >
          <img src={FIGMA_BTN_BACK} alt="back"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            onError={(e) => {
              e.target.style.display = 'none'
              e.target.parentNode.innerHTML = '<div style="color:rgba(255,255,255,0.7);font-size:18px;line-height:1">→</div>'
            }}
          />
        </div>
      </div>

      {/* ── 向上滑动提示（固定在顶部，不重叠） ── */}
      <div style={{
        position: 'absolute',
        top: 72,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        opacity: arrowOpa,
        transition: !flying ? 'opacity 0.3s ease' : 'none',
        pointerEvents: 'none',
        animation: 'arrowFloat 2.2s ease-in-out infinite',
        willChange: 'transform, opacity',
        zIndex: 4,
      }}>
        <img src={FIGMA_ICON_ARROW} alt="向上" style={{ width: 48 }}
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.parentNode.insertAdjacentHTML('afterbegin', '<div style="font-size:32px;color:white">↑</div>')
          }}
        />
        <div style={{ marginTop: 14, textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 34, color: '#fff', letterSpacing: 4, lineHeight: 1.3, fontFamily: "'Noto Serif SC',serif", fontWeight: 600 }}>向上滑动</p>
          <p style={{ margin: '6px 0 0', fontSize: 19, color: 'rgba(255,255,255,0.78)', letterSpacing: 2, lineHeight: 1.3 }}>抽取岁时指引</p>
        </div>
      </div>

      {/* ── 卡牌（使用本地 card_back.png） ── */}
      <div style={{
        position: 'absolute',
        bottom: 80,
        left: '50%',
        transform: `translateX(-50%) translateY(${cardY}px)`,
        width: 251, height: 362,
        transition: (!flying && cardY === 0) ? 'transform 0.45s cubic-bezier(0.22,0.68,0,1.25)' : 'none',
        zIndex: 5,
        borderRadius: 10,
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.55)',
      }}>
        <img
          src="/assets/drawcard/card_back.png"
          alt="card"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>

      {/* ── 底部文字 ── */}
      <p style={{
        position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
        margin: 0, fontSize: 16, color: 'rgba(255,255,255,0.55)',
        letterSpacing: 2, whiteSpace: 'nowrap', pointerEvents: 'none',
      }}>时间流转 皆为序章...</p>

      <style>{`
        @keyframes arrowFloat {
          0%   { transform: translateX(-50%) translateY(0); }
          50%  { transform: translateX(-50%) translateY(-10px); }
          100% { transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  )
}
