import { useEffect, useState } from 'react'
import { fetchPublicPortfolio } from '../services/portfolio.js'

export function usePortfolio() {
  const [state, setState] = useState({
    loading: true,
    error: '',
    data: null,
  })

  useEffect(() => {
    let active = true
    fetchPublicPortfolio()
      .then((data) => {
        if (active) setState({ loading: false, error: '', data })
      })
      .catch((error) => {
        if (active) setState({ loading: false, error: error.message || 'Could not load the portfolio.', data: null })
      })
    return () => {
      active = false
    }
  }, [])

  return state
}
