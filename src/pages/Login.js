import React from 'react';
import { Form, Input, Button, Checkbox, message, Divider } from 'antd';
import { MailOutlined, LockOutlined, GoogleOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const Login = () => {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const response = await axiosClient.post('/auth/login', values);
      localStorage.setItem('token', response.data.token);
      message.success('Đăng nhập thành công!');
      navigate('/'); // Chuyển về trang chủ
    } catch (error) {
      message.error('Sai email hoặc mật khẩu!');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: '20px', border: '1px solid #f0f0f0', borderRadius: '12px', textAlign: 'center' }}>
      <h2>Welcome Back</h2>
      <p style={{ color: '#8c8c8c' }}>Log in to continue your learning journey</p>
      
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item label="Email Address" name="email" rules={[{ required: true, type: 'email' }]}>
          <Input prefix={<MailOutlined />} placeholder="name@example.com" size="large" />
        </Form.Item>

        <Form.Item label="Password" name="password" rules={[{ required: true }]}>
          <Input.Password prefix={<LockOutlined />} placeholder="••••••••" size="large" />
        </Form.Item>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <Checkbox>Keep me logged in</Checkbox>
          <a href="#">Forgot password?</a>
        </div>

        <Button type="primary" htmlType="submit" size="large" block style={{ borderRadius: '8px', height: '45px' }}>
          Log In
        </Button>

        <Divider plain>OR CONTINUE WITH</Divider>

        <Button icon={<GoogleOutlined />} size="large" block>Google</Button>
      </Form>
      
      <p style={{ marginTop: 20 }}>
        Don't have an account? <Link to="/signup">Sign up for free</Link>
      </p>
    </div>
  );
};

export default Login;