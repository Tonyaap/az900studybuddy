import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './style.css'
import Drill from './components/Drill.vue'
import MockExam from './components/MockExam.vue'
import WeakSpots from './components/WeakSpots.vue'
import LastMinute from './components/LastMinute.vue'
import ProgressDashboard from './components/ProgressDashboard.vue'
import PortalDemo from './components/PortalDemo.vue'
import CloudShellDemo from './components/CloudShellDemo.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Drill', Drill)
    app.component('MockExam', MockExam)
    app.component('WeakSpots', WeakSpots)
    app.component('LastMinute', LastMinute)
    app.component('ProgressDashboard', ProgressDashboard)
    app.component('PortalDemo', PortalDemo)
    app.component('CloudShellDemo', CloudShellDemo)
  },
} satisfies Theme
