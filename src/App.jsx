import { Button, Result } from 'antd';
import { Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';


function App() {
  return (
    <div style={{ padding: '20px' }}>
      <nav>
        <Link to="/">Trang chủ</Link> | <Link to="/about">Giới thiệu</Link>
      </nav>

      <Routes>
        <Route path="/" element={
          <Result
            status="success"
            title="Ant Design đã hoạt động!"
            extra={<Button type="primary">Nút của Antd</Button>}
          />
        } />
        <Route path="/about" element={<h1>Đây là trang About</h1>} />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
      </Routes>
    </div>
  );
}


export default App;