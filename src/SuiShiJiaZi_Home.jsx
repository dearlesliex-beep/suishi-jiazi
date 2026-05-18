export default function SuiShiJiaZi_Home({ onNext }) {
  const isIPad = window.innerWidth >= 768

  return (
    <div
      onClick={onNext}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: '#111',
        cursor: 'pointer',
      }}
    >
      <img
        src={isIPad
          ? "/assets/home/_frame_01_home_ipad.png"
          : "/assets/home/_frame_01_home@2x.png"
        }
        alt="岁时甲子"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',     // 保证图片完整显示，不裁切
          zIndex: 1,
        }}
      />
    </div>
  )
}
