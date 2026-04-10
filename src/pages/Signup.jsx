import React, { useState } from 'react';
import {
  Form,
  Input,
  Button,
  Checkbox,
  Divider,
  message } from 'antd';
import { UserOutlined,
  MailOutlined,
  LockOutlined,
  BookOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser, loginUser } from '../api/axiosClient';

const Signup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // 1. Register
      await registerUser(values.fullName, values.email, values.password);
      message.success('Account created successfully!');

      // 2. Redirect to login
      navigate('/login');
    } catch (error) {
      const errMsg =
        error.response?.data?.detail || 'Registration failed. Please try again.';
      message.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#fff',
    }}>
      {/* Header */}
      <div style={{ padding: '24px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0, 0, 0, 0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: '20px', color: '#111' }}>
          <div style={{ backgroundColor: '#1890ff', color: 'white', padding: '6px', borderRadius: '6px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <BookOutlined style={{ fontSize: '16px' }} />
          </div>
          Documind
        </div>
        <div style={{ fontSize: '14px', color: '#666' }}>
          Already have an account? <Link to="/login" style={{ color: '#1890ff', fontWeight: '600', marginLeft: '4px' }}>Login</Link>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 20px',
        paddingTop: '10px'
      }}>
        <div style={{
          maxWidth: 500,
          width: '100%',
        }}>
          <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px', color: '#111' }}>
            Create Account
          </h2>
          <p style={{ color: '#777', marginBottom: '24px', fontSize: '15px' }}>
            Join the future of personalized learning.
          </p>

          <img
            src="/signuppic.png"
            alt="Learning"
            style={{ width: '100%', borderRadius: '12px', marginBottom: '32px', objectFit: 'cover', height: '240px' }}
          />

          <Form
            name="basic_signup"
            layout="vertical"
            onFinish={onFinish}
            requiredMark={false}
          >
            <Form.Item
              label={<span style={{ fontWeight: 600, color: '#333' }}>Full Name</span>}
              name="fullName"
              rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
              style={{ marginBottom: '20px' }}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#bfbfbf', marginRight: '6px' }} />}
                placeholder="Alex Johnson"
                size="large"
                style={{ borderRadius: '6px', padding: '10px 14px' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 600, color: '#333' }}>Email Address</span>}
              name="email"
              rules={[{ required: true, type: 'email', message: 'Vui lòng nhập Email hợp lệ!' }]}
              style={{ marginBottom: '20px' }}
            >
              <Input
                prefix={<MailOutlined style={{ color: '#bfbfbf', marginRight: '6px' }} />}
                placeholder="alex@example.com"
                size="large"
                style={{ borderRadius: '6px', padding: '10px 14px' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 600, color: '#333' }}>Password</span>}
              name="password"
              help={<span style={{ color: '#8c8c8c', fontSize: '12px' }}>Must be at least 8 characters long.</span>}
              rules={[{ required: true, min: 8, message: 'Mật khẩu phải từ 8 ký tự trở lên!' }]}
              style={{ marginBottom: '20px' }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#bfbfbf', marginRight: '6px' }} />}
                placeholder="••••••••"
                size="large"
                style={{ borderRadius: '6px', padding: '10px 14px' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 600, color: '#333' }}>Confirm Password</span>}
              name="confirm"
              dependencies={['password']}
              help={<span style={{ color: '#8c8c8c', fontSize: '12px' }}>Please make sure your passwords match.</span>}
              rules={[
                { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                  },
                }),
              ]}
              style={{ marginBottom: '28px' }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#bfbfbf', marginRight: '6px' }} />}
                placeholder="••••••••"
                size="large"
                style={{ borderRadius: '6px', padding: '10px 14px' }}
              />
            </Form.Item>

            <Form.Item
              name="agreement"
              valuePropName="checked"
              rules={[{ validator: (_, value) => value ? Promise.resolve() : Promise.reject(new Error('Vui lòng chấp nhận điều khoản')) }]}
              style={{ textAlign: 'left', marginBottom: '24px' }}
            >
              <Checkbox style={{ color: '#444', fontSize: '14px' }}>
                I agree to the <Link to="/terms" style={{ color: '#1890ff' }}>Terms of Service</Link> and <Link to="/privacy" style={{ color: '#1890ff' }}>Privacy Policy</Link>.
              </Checkbox>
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
                  boxShadow: '0 4px 10px rgba(24, 144, 255, 0.25)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                Sign up <ArrowRightOutlined style={{ marginLeft: '4px', fontSize: '14px' }} />
              </Button>
            </Form.Item>

            <Divider plain style={{ color: '#bfbfbf', fontSize: '11px', textTransform: 'uppercase' }}>
              Or continue with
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

            <div style={{ textAlign: 'center', color: '#8c8c8c', fontSize: '12px', lineHeight: '1.6', marginBottom: '50px' }}>
              By signing up, you consent to receive periodic updates and study tips<br />from Documind.
            </div>
          </Form>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '24px', color: '#a0a0a0', fontSize: '12px' }}>
        © 2026 Documind Inc. All rights reserved.
      </div>
    </div>
  );
};

export default Signup;