import React from 'react';
import { Form, Input, Button, Checkbox, message, Divider } from 'antd';
import { UserOutlined, MailOutlined, LockOutlined, GoogleOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const Signup = () => {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      await axiosClient.post('/auth/register', values);
      message.success('Đăng ký thành công! Hãy đăng nhập.');
      navigate('/login');
    } catch (error) {
      message.error('Đăng ký thất bại, vui lòng thử lại.');
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: '40px auto', padding: '20px', textAlign: 'center' }}>
      <h1 style={{ fontWeight: 'bold' }}>Create Account</h1>
      <p style={{ color: '#8c8c8c' }}>Join the future of personalized learning.</p>
      
      {/* Ảnh minh họa như trong hình của bạn */}
      <img 
        src="https://via.placeholder.com/450x200" 
        alt="Learning" 
        style={{ width: '100%', borderRadius: '12px', marginBottom: '20px' }} 
      />

      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item label="Full Name" name="fullName" rules={[{ required: true }]}>
          <Input prefix={<UserOutlined />} placeholder="Alex Johnson" size="large" />
        </Form.Item>

        <Form.Item label="Email Address" name="email" rules={[{ required: true, type: 'email' }]}>
          <Input prefix={<MailOutlined />} placeholder="alex@example.com" size="large" />
        </Form.Item>

        <Form.Item label="Password" name="password" rules={[{ required: true, min: 8 }]}>
          <Input.Password prefix={<LockOutlined />} placeholder="••••••••" size="large" />
        </Form.Item>

        <Form.Item label="Confirm Password" name="confirm" dependencies={['password']} rules={[
          { required: true },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) return Promise.resolve();
              return Promise.reject(new Error('Mật khẩu không khớp!'));
            },
          }),
        ]}>
          <Input.Password prefix={<LockOutlined />} placeholder="••••••••" size="large" />
        </Form.Item>

        <Form.Item name="agreement" valuePropName="checked" rules={[{ validator: (_, value) => value ? Promise.resolve() : Promise.reject(new Error('Vui lòng chấp nhận điều khoản')) }]}>
          <Checkbox>I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.</Checkbox>
        </Form.Item>

        <Button type="primary" htmlType="submit" size="large" block style={{ borderRadius: '8px', height: '45px' }}>
          Sign up &rarr;
        </Button>

        <Divider plain>Or continue with</Divider>
        <Button icon={<GoogleOutlined />} size="large" block>Google</Button>
      </Form>
    </div>
  );
};

export default Signup;