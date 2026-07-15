import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { BrowserRouter as Router} from 'react-router-dom'
import { BugProvider } from './context/BugContext'

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find root element');

createRoot(rootElement).render(
  <StrictMode>
    <BugProvider>
      <Router>
        <App />
      </Router>
    </BugProvider>
  </StrictMode>,
)
