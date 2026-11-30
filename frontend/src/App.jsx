import './App.css'
import Cover from './sections/Cover/Cover'

function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <main id="main-content" tabIndex={-1}>
        <Cover />
      </main>
    </>
  )
}

export default App
