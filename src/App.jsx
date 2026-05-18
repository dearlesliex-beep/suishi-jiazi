import { useState, useEffect, useRef, useCallback } from 'react'
import SuiShiJiaZi_Home       from './SuiShiJiaZi_Home'
import SuiShiJiaZi_YearPicker from './SuiShiJiaZi_YearPicker'
import SuiShiJiaZi_DrawCard   from './SuiShiJiaZi_DrawCard'
import SuiShiJiaZi_Result     from './SuiShiJiaZi_Result'

const BASE_W = 393
const BASE_H = 852

const PAGE_BG = {
  home:       '#0a0a0a',
  yearPicker: '#f1f1f1',
  drawCard:   '#191816',
  result:     '#1A0F05',
}

// ─── 音效管理 Hook ────────────────────────────────────────────
function useSound() {
  const bgmRef      = useRef(null)
  const unlockedRef = useRef(false)
  const [muted, setMuted] = useState(false)
  const mutedRef = useRef(false)

  useEffect(() => {
    // 背景音乐（音效已全部移除）
    bgmRef.current = new Audio('/assets/sounds/bgm.mp3')
    bgmRef.current.loop   = true
    bgmRef.current.volume = 0.35

    return () => {
      bgmRef.current?.pause()
    }
  }, [])

  // 首次交互解锁背景音乐
  const unlock = useCallback(() => {
    if (unlockedRef.current) return
    unlockedRef.current = true
    if (!mutedRef.current) {
      bgmRef.current?.play().catch(() => {})
    }
  }, [])

  // 静音切换
  const toggleMute = useCallback(() => {
    setMuted(prev => {
      const next = !prev
      mutedRef.current = next
      if (bgmRef.current) bgmRef.current.muted = next
      return next
    })
  }, [])

  return { unlock, toggleMute, muted }
}

// ─── 静音按钮 ─────────────────────────────────────────────────
function MuteButton({ muted, onToggle }) {
  return (
    <div
      onClick={(e) => { e.stopPropagation(); onToggle() }}
      style={{
        position: 'fixed',
        bottom: 24, right: 24,
        width: 36, height: 36,
        borderRadius: '50%',
        background: 'rgba(0,0,0,0.45)',
        border: '1px solid rgba(255,255,255,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
        zIndex: 999,
        fontSize: 16,
        userSelect: 'none',
        backdropFilter: 'blur(4px)',
      }}
    >
      {muted ? '🔇' : '🔊'}
    </div>
  )
}

// ─── 主组件 ───────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('home')
  const [year, setYear] = useState(null)
  const { unlock, toggleMute, muted } = useSound()

  const isIPad = window.innerWidth >= 768

  const scale = Math.min(
    window.innerWidth  / BASE_W,
    window.innerHeight / BASE_H
  )

  // ── iPad 上的首页：跳出 393×852 缩放框，按 iPad 真实尺寸全屏显示 ──
  if (page === 'home' && isIPad) {
    return (
      <div
        onClick={unlock}
        style={{
          width: '100vw',
          height: '100svh',
          background: PAGE_BG.home,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SuiShiJiaZi_Home onNext={() => setPage('yearPicker')} />
        <MuteButton muted={muted} onToggle={toggleMute} />
      </div>
    )
  }

  return (
    <div
      onClick={unlock}
      style={{
        width: '100vw',
        height: '100svh',
        background: PAGE_BG[page] || '#0a0a0a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background 0.3s ease',
      }}
    >
      <div style={{
        width: BASE_W,
        height: BASE_H,
        position: 'relative',
        overflow: 'hidden',
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        flexShrink: 0,
      }}>

        {page === 'home' && (
          <SuiShiJiaZi_Home
            onNext={() => setPage('yearPicker')}
          />
        )}

        {page === 'yearPicker' && (
          <SuiShiJiaZi_YearPicker
            onSelect={(y) => {
              setYear(y)
              setPage('drawCard')
            }}
          />
        )}

        {page === 'drawCard' && (
          <SuiShiJiaZi_DrawCard
            year={year}
            onResult={(y) => {
              setYear(y)
              setTimeout(() => {
                setPage('result')
              }, 800)
            }}
            onBack={() => setPage('yearPicker')}
            onHome={() => setPage('home')}
          />
        )}

        {page === 'result' && (
          <SuiShiJiaZi_Result
            year={year}
            onGoYearPicker={() => setPage('yearPicker')}
            onRetry={() => setPage('drawCard')}
            onHome={() => setPage('home')}
          />
        )}

      </div>

      <MuteButton muted={muted} onToggle={toggleMute} />
    </div>
  )
}
