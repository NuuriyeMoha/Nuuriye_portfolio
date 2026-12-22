import { useEffect } from 'react'
import { env } from '../lib/env.js'

export default function Seo({ title, description, path = '/' }) {
  useEffect(() => {
    const fullTitle = title ? `${title}` : 'Portfolio'
    document.title = fullTitle

    const setMeta = (selector, attr, value) => {
      let node = document.head.querySelector(selector)
      if (!node) {
        node = document.createElement('meta')
        const [key, val] = selector.replace('meta[', '').replace(']', '').split('=')
        node.setAttribute(key, val.replaceAll('"', ''))
        document.head.appendChild(node)
      }
      node.setAttribute(attr, value)
    }

    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[property="og:title"]', 'content', fullTitle)
    setMeta('meta[property="og:description"]', 'content', description)
    setMeta('meta[property="og:type"]', 'content', 'website')
    const url = `${env.siteUrl || window.location.origin}${path}`
    setMeta('meta[property="og:url"]', 'content', url)
  }, [title, description, path])

  return null
}
