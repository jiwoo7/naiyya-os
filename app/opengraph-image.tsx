import { ImageResponse } from 'next/og'

export const dynamic = 'force-static'
export const alt = 'NAIYYA.OS — A Mind in Progress'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'radial-gradient(circle at 75% 40%, #12305a 0%, #03070f 60%)',
          color: '#d9e2ee',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 22, letterSpacing: 8, color: '#6cc4ff' }}>SESSION OPEN · ACCESS LEVEL: GUEST</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 150, lineHeight: 1 }}>NAIYYA.OS</div>
          <div style={{ fontSize: 30, letterSpacing: 14, marginTop: 24 }}>A MIND IN PROGRESS.</div>
        </div>
        <div style={{ display: 'flex', fontSize: 24, color: '#8393aa' }}>Naiyya Thapa · Emotion AI · Research · SubtleSense</div>
      </div>
    ),
    size,
  )
}
