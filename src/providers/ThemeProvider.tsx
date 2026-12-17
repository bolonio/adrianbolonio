"use client"

import { ThemeProvider } from "next-themes"
import { useState, useEffect } from "react"

type Props = {
  children: string | React.JSX.Element | React.JSX.Element[]
}

const Provider = ({ children }: Props) => {
  const [mounted, setMounted] = useState<boolean>(false)

  useEffect(() => {
    // Intentional: children render unthemed until after hydration, so next-themes
    // cannot swap in the resolved theme mid-hydration and cause a mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  if (!mounted) {
    return <>{children}</>
  }

  return (
    <ThemeProvider enableSystem={true} attribute="class">
      {children}
    </ThemeProvider>
  )
}

export default Provider
