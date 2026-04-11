import React, { useState } from 'react';
import {
  Form,
  Input,
  Button,
  Checkbox,
  Divider,
  message } from 'antd';
import { UserOutlined,
  LockOutlined,
  BookOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/axiosClient';

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const data = await loginUser(values.username, values.password);
      localStorage.setItem('token', data.access_token);
      message.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      const errMsg =
        error.response?.data?.detail || 'Login failed. Please try again.';
      message.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'radial-gradient(circle at top left, #dce8fc 0%, #f4f7fb 100%)',
      position: 'relative'
    }}>
      {/* Header */}
      <div style={{ padding: '24px 40px', borderBottom: '1px solid rgba(0, 0, 0, 0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: '20px', color: '#111' }}>
          <div style={{ backgroundColor: '#1890ff', color: 'white', padding: '6px', borderRadius: '6px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <BookOutlined style={{ fontSize: '16px' }} />
          </div>
          Documind
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
      }}>
        <div style={{
          maxWidth: 420,
          width: '100%',
          padding: '44px 40px',
          backgroundColor: '#fff',
          borderRadius: '12px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.04)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px', color: '#111' }}>
              Welcome Back (Test Update)
            </h2>
            <p style={{ color: '#8c8c8c', marginBottom: '32px', fontSize: '14px' }}>
              Log in to continue your learning journey
            </p>
          </div>

          <Form
            name="basic_login"
            layout="vertical"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            requiredMark={false}
          >
            <Form.Item
              label={<span style={{ fontWeight: 600, color: '#333' }}>Username</span>}
              name="username"
              rules={[{ required: true, message: 'Please enter your username!' }]}
              style={{ marginBottom: '20px' }}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#bfbfbf', marginRight: '6px' }} />}
                placeholder="your_username"
                size="large"
                style={{ borderRadius: '6px', padding: '10px 14px' }}
              />
            </Form.Item>

            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', top: 0, right: 0, zIndex: 1 }}>
                <Link to="/forgot-password" style={{ color: '#1890ff', fontSize: '12px', fontWeight: 600 }}>
                  Forgot password?
                </Link>
              </div>
              <Form.Item
                style={{ marginBottom: '20px' }}
                label={<span style={{ fontWeight: 600, color: '#333' }}>Password</span>}
                name="password"
                rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: '#bfbfbf', marginRight: '6px' }} />}
                  placeholder="••••••••"
                  size="large"
                  style={{ borderRadius: '6px', padding: '10px 14px' }}
                />
              </Form.Item>
            </div>

            <Form.Item name="remember" valuePropName="checked" style={{ textAlign: 'left', marginBottom: '32px' }}>
              <Checkbox style={{ color: '#555', fontSize: '14px' }}>Keep me logged in</Checkbox>
            </Form.Item>

            <Form.Item style={{ marginBottom: '24px' }}>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
                style={{
                  borderRadius: '6px',
                  height: '46px',
                  fontSize: '15px',
                  fontWeight: '600',
                  backgroundColor: '#1890ff',
                  boxShadow: '0 4px 10px rgba(24, 144, 255, 0.25)'
                }}
              >
                Log In
              </Button>
            </Form.Item>

            <Divider plain style={{ color: '#bfbfbf', fontSize: '11px', textTransform: 'uppercase', marginBottom: '24px' }}>
              OR CONTINUE WITH
            </Divider>

            <Form.Item style={{ marginBottom: '24px' }}>
              <Button
                size="large"
                block
                icon={
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '18px', marginRight: '8px' }} />
                }
                style={{ borderRadius: '6px', height: '46px', fontWeight: '500', color: '#444', borderColor: '#d9d9d9', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              >
                Google
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center', marginTop: '16px', color: '#777', fontSize: '13px' }}>
            Don&apos;t have an account? <Link to="/signup" style={{ color: '#1890ff', fontWeight: '600' }}>Sign up for free</Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '24px', color: '#a0a0a0', fontSize: '12px' }}>
        © 2026 Documind Inc. All rights reserved.
      </div>
    </div>
  );
};

export default Login;