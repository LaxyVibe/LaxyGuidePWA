import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DisplayItemList from './components/DisplayItemList';
import DisplayItemDetail from './components/DisplayItemDetail';
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<DisplayItemList />} />
          <Route path="/item/:slug" element={<DisplayItemDetail />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
