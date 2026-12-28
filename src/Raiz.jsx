import { lazy } from 'react'
import { CONFIG } from './online/config'

// Com o Firebase configurado, bolões online com código. Sem ele, um bolão só neste navegador.
export default CONFIG ? lazy(() => import('./components/online/AppOnline')) : lazy(() => import('./App'))
