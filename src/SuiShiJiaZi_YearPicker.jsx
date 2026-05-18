import { useState, useRef, useEffect, useCallback } from 'react'

const STEMS    = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸']
const BRANCHES = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']
const ZODIAC_KEYS = [
  'rat','ox','tiger','rabbit','dragon','snake',
  'horse','goat','monkey','rooster','dog','pig'
]
const ZODIAC_NAMES = ['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪']
const NAJIA = [
  '海中金','海中金','炉中火','炉中火','大林木','大林木',
  '路旁土','路旁土','剑锋金','剑锋金','山头火','山头火',
  '涧下水','涧下水','城头土','城头土','白蜡金','白蜡金',
  '杨柳木','杨柳木','泉中水','泉中水','屋上土','屋上土',
  '霹雳火','霹雳火','松柏木','松柏木','长流水','长流水',
  '沙中金','沙中金','山下火','山下火','平地木','平地木',
  '壁上土','壁上土','金箔金','金箔金','覆灯火','覆灯火',
  '天河水','天河水','大驿土','大驿土','钗钏金','钗钏金',
  '桑柘木','桑柘木','大溪水','大溪水','沙中土','沙中土',
  '天上火','天上火','石榴木','石榴木','大海水','大海水',
]

const YEARS = Array.from({ length: 120 }, (_, i) => 1924 + i)

function getYearInfo(year) {
  const off    = year - 1924
  const jiazi  = off % 60
  const branch = off % 12
  return {
    gz:         STEMS[jiazi % 10] + BRANCHES[branch],
    zodiacKey:  ZODIAC_KEYS[branch],
    zodiacName: ZODIAC_NAMES[branch],
    najia:      NAJIA[jiazi],
  }
}

const ITEM_H   = 64
const HALF_VIS = 2
const WHEEL_H  = ITEM_H * (HALF_VIS * 2 + 1)

export default function SuiShiJiaZi_YearPicker({ onSelect }) {
  const DEFAULT_YEAR = 1995
  const [selIdx, setSelIdx]     = useState(YEARS.indexOf(DEFAULT_YEAR))
  const [animKey, setAnimKey]   = useState(0)
  const [pressing, setPressing] = useState(false)

  const drag      = useRef({ active: false, startY: 0, lastY: 0, lastT: 0, velY: 0, baseOffset: 0 })
  const wheelRef  = useRef(null)
  const innerRef  = useRef(null)
  const rafRef    = useRef(null)
  const offsetRef = useRef(-YEARS.indexOf(DEFAULT_YEAR) * ITEM_H)

  // 上次选中的 idx，用于避免重复触发动画
  const lastTickIdx = useRef(YEARS.indexOf(DEFAULT_YEAR))

  const idxToY = (idx) => -idx * ITEM_H
  const clampY = (y)   => Math.max(idxToY(YEARS.length - 1), Math.min(0, y))

  const applyY = useCallback((y) => {
    if (innerRef.current) innerRef.current.style.transform = `translateY(${y}px)`
  }, [])

  const commitIdx = useCallback((y) => {
    const raw = Math.round(-y / ITEM_H)
    const idx = Math.max(0, Math.min(YEARS.length - 1, raw))
    setSelIdx(prev => {
      if (prev !== idx) {
        setAnimKey(k => k + 1)
        if (idx !== lastTickIdx.current) {
          lastTickIdx.current = idx
        }
      }
      return idx
    })
    return idx
  }, [])

  const animateTo = useCallback((targetY) => {
    cancelAnimationFrame(rafRef.current)
    function step() {
      const cur  = offsetRef.current
      const diff = targetY - cur
      if (Math.abs(diff) < 0.4) {
        offsetRef.current = targetY; applyY(targetY); commitIdx(targetY); return
      }
      const next = cur + diff * 0.2
      offsetRef.current = next; applyY(next); commitIdx(next)
      rafRef.current = requestAnimationFrame(step)
    }
    step()
  }, [applyY, commitIdx])

  const snap = useCallback((fromY, velY = 0) => {
    const projected = fromY + velY * 10
    const raw = Math.round(-projected / ITEM_H)
    const idx = Math.max(0, Math.min(YEARS.length - 1, raw))
    animateTo(idxToY(idx))
  }, [animateTo])

  const onPointerDown = useCallback((clientY) => {
    cancelAnimationFrame(rafRef.current)
    drag.current = { active: true, startY: clientY, lastY: clientY, lastT: Date.now(), velY: 0, baseOffset: offsetRef.current }
    setPressing(true)
  }, [])

  const onPointerMove = useCallback((clientY) => {
    if (!drag.current.active) return
    const dy  = clientY - drag.current.lastY
    const now = Date.now()
    drag.current.velY = dy / Math.max(1, now - drag.current.lastT) * 16
    drag.current.lastY = clientY; drag.current.lastT = now
    const newY = clampY(offsetRef.current + dy)
    offsetRef.current = newY; applyY(newY); commitIdx(newY)
  }, [applyY, commitIdx])

  const onPointerUp = useCallback(() => {
    if (!drag.current.active) return
    drag.current.active = false; setPressing(false)
    snap(offsetRef.current, drag.current.velY)
  }, [snap])

  const handleMouseDown = (e) => { e.preventDefault(); onPointerDown(e.clientY) }
  useEffect(() => {
    const move = (e) => onPointerMove(e.clientY)
    const up   = ()  => onPointerUp()
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup',   up)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup',   up)
    }
  }, [onPointerMove, onPointerUp])

  const handleTouchStart = (e) => onPointerDown(e.touches[0].clientY)
  const handleTouchMove  = (e) => { e.preventDefault(); onPointerMove(e.touches[0].clientY) }
  const handleTouchEnd   = ()  => onPointerUp()

  const handleWheel = (e) => {
    e.preventDefault()
    cancelAnimationFrame(rafRef.current)
    const newY = clampY(offsetRef.current - e.deltaY * 0.6)
    offsetRef.current = newY; applyY(newY); commitIdx(newY)
    clearTimeout(wheelRef.current)
    wheelRef.current = setTimeout(() => snap(offsetRef.current, 0), 150)
  }

  useEffect(() => {
    const y = idxToY(selIdx)
    offsetRef.current = y; applyY(y)
  }, []) // eslint-disable-line

  // 点击开启守护：直接跳转
  const handleSelect = useCallback(() => {
    onSelect && onSelect(YEARS[selIdx])
  }, [selIdx, onSelect])

  const info = getYearInfo(YEARS[selIdx])

  return (
    <div style={{
      width: '100%', height: '100%',
      background: '#f1f1f1',
      position: 'relative',
      overflow: 'hidden',
      userSelect: 'none',
      WebkitUserSelect: 'none',
    }}>

      {/* ── 顶部导航 ── */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 64,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
        padding: '0 24px 12px',
        zIndex: 10,
      }}>
        <div>
          <div style={{
            fontFamily: "'Noto Serif SC', serif",
            fontSize: 15, fontWeight: 700,
            color: '#1a1a1a', letterSpacing: 3,
          }}>岁时·甲子</div>
          <div style={{ fontSize: 9, color: '#aaa', letterSpacing: 1, marginTop: 2 }}>
            【选择出生年份 开启专属守护】
          </div>
        </div>
        <div
          style={{ fontSize: 20, color: '#555', cursor: 'pointer', padding: '4px 0 4px 12px', paddingBottom: 2 }}
          onClick={handleSelect}
        >→</div>
      </div>

      {/* ── 生肖信息区 ── */}
      <div style={{
        position: 'absolute',
        top: 88, left: 0, right: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center',
      }}>
        <div
          key={`zodiac-${animKey}`}
          style={{
            width: 108, height: 108,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: 'zodiacIn 0.35s ease-out both',
            marginTop: 24,
          }}
        >
          <img
            src={`/assets/year-picker/icon_zodiac_${info.zodiacKey}.png`}
            alt={info.zodiacName}
            style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'brightness(0)' }}
            onError={(e) => { e.target.style.display = 'none' }}
          />
        </div>

        <div
          key={`gz-${animKey}`}
          style={{
            fontFamily: "'Noto Serif SC', serif",
            fontSize: 26, fontWeight: 700,
            color: '#1a1a1a', letterSpacing: 6,
            marginTop: 14,
            animation: 'zodiacIn 0.35s ease-out both',
          }}
        >{info.gz}年</div>

        <div
          key={`nj-${animKey}`}
          style={{
            fontSize: 12, color: '#999', letterSpacing: 2,
            marginTop: 8,
            animation: 'zodiacIn 0.35s ease-out both',
            animationDelay: '0.05s',
          }}
        >{info.najia}</div>
      </div>

      {/* ── iOS 滚轮 ── */}
      <div
        style={{
          position: 'absolute',
          top: 310,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 200,
          height: WHEEL_H,
          overflow: 'hidden',
          cursor: pressing ? 'grabbing' : 'grab',
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          height: ITEM_H * HALF_VIS,
          background: 'linear-gradient(to bottom, #f1f1f1 0%, rgba(241,241,241,0) 100%)',
          zIndex: 2, pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: ITEM_H * HALF_VIS,
          background: 'linear-gradient(to top, #f1f1f1 0%, rgba(241,241,241,0) 100%)',
          zIndex: 2, pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          top: ITEM_H * HALF_VIS, left: 12, right: 12,
          height: ITEM_H,
          borderTop: '1px solid #bbb', borderBottom: '1px solid #bbb',
          zIndex: 3, pointerEvents: 'none',
        }} />

        <div ref={innerRef} style={{ paddingTop: ITEM_H * HALF_VIS, paddingBottom: ITEM_H * HALF_VIS, willChange: 'transform' }}>
          {YEARS.map((year, idx) => {
            const absDist    = Math.abs(idx - selIdx)
            const opacity    = absDist === 0 ? 1 : absDist === 1 ? 0.45 : absDist === 2 ? 0.18 : 0.06
            const scale      = absDist === 0 ? 1 : absDist === 1 ? 0.82 : 0.7
            const fontSize   = absDist === 0 ? 36 : absDist === 1 ? 28 : 22
            const fontWeight = absDist === 0 ? 700 : 400
            const color      = absDist === 0 ? '#1a1a1a' : '#666'
            return (
              <div key={year} style={{
                height: ITEM_H,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity,
                transform: `scale(${scale})`,
                transition: pressing ? 'none' : 'opacity 0.2s ease, transform 0.2s ease',
              }}>
                <span style={{
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  fontSize, fontWeight, color,
                  letterSpacing: absDist === 0 ? 2 : 1,
                  lineHeight: 1,
                }}>{year}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 开启守护按钮 ── */}
      <div style={{
        position: 'absolute',
        bottom: 72, left: '50%',
        transform: 'translateX(-50%)',
      }}>
        <button
          onClick={handleSelect}
          style={{
            height: 38, padding: '0 32px',
            borderRadius: 19,
            border: '1.5px solid #1a1a1a',
            background: 'transparent',
            fontFamily: "'Noto Sans SC', sans-serif",
            fontSize: 14, color: '#1a1a1a', letterSpacing: 3,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center',
            transition: 'background 0.15s, color 0.15s',
            whiteSpace: 'nowrap',
            WebkitTapHighlightColor: 'transparent',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.06)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1a1a1a' }}
          onMouseDown={(e) => { e.stopPropagation(); e.currentTarget.style.background = '#1a1a1a'; e.currentTarget.style.color = '#f1f1f1' }}
          onMouseUp={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1a1a1a' }}
          onTouchStart={(e) => { e.stopPropagation(); e.currentTarget.style.background = '#1a1a1a'; e.currentTarget.style.color = '#f1f1f1' }}
          onTouchEnd={(e) => { e.stopPropagation(); e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1a1a1a' }}
        >
          开启守护
        </button>
      </div>

      {/* ── 右下角装饰文字 ── */}
      <div style={{
        position: 'absolute', bottom: 16, right: 20,
        fontSize: 8, color: '#ccc', letterSpacing: 1, lineHeight: 1.8,
        textAlign: 'right',
      }}>
        Sexagenary Cycle<br />1924–2043
      </div>

      <style>{`
        @keyframes zodiacIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
