"use client"

import { createContext, useContext } from "react"

/**
 * Maps each post path of the active locale to the path of its translation,
 * or to `null` when the post has no translation.
 */
export type PostAlternates = Record<string, string | null>

const PostAlternatesContext = createContext<PostAlternates>({})

export function PostAlternatesProvider({
  value,
  children,
}: {
  value: PostAlternates
  children: React.ReactNode
}) {
  return (
    <PostAlternatesContext.Provider value={value}>
      {children}
    </PostAlternatesContext.Provider>
  )
}

export function usePostAlternates() {
  return useContext(PostAlternatesContext)
}
