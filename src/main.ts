import './style.css'
import { GameApp } from './game/App'

const root = document.querySelector<HTMLDivElement>('#app')
if (!root) throw new Error('Missing #app')

new GameApp(root).start()
