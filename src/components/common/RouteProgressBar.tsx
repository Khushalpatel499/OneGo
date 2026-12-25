import { useEffect, useState } from 'react'
import { useNavigation } from 'react-router-dom'

export function RouteProgressBar() {
  const navigation = useNavigation()
  const loading = navigation.state === 'loading'
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!loading) {
      setProgress(100)
      const t = setTimeout(() => { setVisible(false); setProgress(0) }, 300)
      return () => clearTimeout(t)
    }
    setVisible(true)
    setProgress(30)
    const t1 = setTimeout(() => setProgress(60), 150)
    const t2 = setTimeout(() => setProgress(80), 350)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [loading])

  if (!visible && progress === 0) return null

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9999] h-[2px] pointer-events-none"
      style={{ opacity: visible || progress === 100 ? 1 : 0, transition: 'opacity 0.2s' }}
    >
      <div
        className="h-full bg-primary rounded-r-full"
        style={{
          width: `${progress}%`,
          transition: progress === 100
            ? 'width 0.15s ease-out'
            : 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </div>
  )
}
