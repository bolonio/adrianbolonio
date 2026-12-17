import { useEffect, useState } from "react"

export function useIsClient() {
  const [isClient, setClient] = useState(false)

  useEffect(() => {
    // Intentional: SSR and the first client paint must render the same markup,
    // so client-only output stays gated behind this post-mount flag.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClient(true)
  }, [])

  return isClient
}
