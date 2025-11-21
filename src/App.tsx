import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import OfflineIndicator from './components/OfflineIndicator';
import DisplayItemList from './components/DisplayItemList';
import DisplayItemDetail from './components/DisplayItemDetail';
import './App.css'

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="app">
          <OfflineIndicator />
          <Routes>
            <Route path="/" element={<DisplayItemList />} />
            <Route path="/item/:slug" element={<DisplayItemDetail />} />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  )
}

export default App
