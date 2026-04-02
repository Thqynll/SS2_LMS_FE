import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Input, Button, Avatar, Badge, Tabs, message, Dropdown } from 'antd';
import AIGeneratingModal from './AIGeneratingModal';
import { generateQuiz } from '../api/axiosClient';
import {
  AppstoreOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  EditOutlined,
  NodeIndexOutlined,
  CalendarOutlined,
  SettingOutlined,
  SearchOutlined,
  BellOutlined,
  BookOutlined,
  LeftOutlined,
  RightOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  PrinterOutlined,
  DownloadOutlined,
  FilePdfOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';

const { Sider, Content } = Layout;

const DocumentContent = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 12;
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    try {
      // Hardcode documentId=1 for demo, num_questions=5, difficulty=MEDIUM
      await generateQuiz(1, 5, 'MEDIUM');
      message.success('Quiz generated successfully!');
      navigate('/generated-content');
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.detail || 'Failed to generate quiz.';
      message.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
      setIsGenerating(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: 'Profile' },
    { key: 'settings', icon: <SettingOutlined />, label: 'Settings' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined style={{ color: '#ff4d4f' }} />, label: <span style={{ color: '#ff4d4f', fontWeight: 600 }}>Log Out</span>, onClick: handleLogout },
  ];

  const tabRoutes = {
    content: '/document-content',
    generated: '/generated-content',
    history: '/document-history',
    summarize: '/document-summarize',
  };

  const handleTabChange = (key) => {
    navigate(tabRoutes[key]);
  };

  const menuRoutes = {
    '1': '/dashboard',
    '2': '/my-documents',
    '3': '/quiz',
  };

  const handleMenuClick = ({ key }) => {
    if (menuRoutes[key]) navigate(menuRoutes[key]);
  };

  const menuItems = [
    { key: '1', icon: <AppstoreOutlined />, label: 'Dashboard' },
    { key: '2', icon: <FileTextOutlined />, label: 'My Document' },
    { key: '3', icon: <QuestionCircleOutlined />, label: 'Quiz' },
    { key: '4', icon: <EditOutlined />, label: 'Essay' },
    { key: '5', icon: <NodeIndexOutlined />, label: 'Mindmaps' },
    { key: '6', icon: <CalendarOutlined />, label: 'Study Plan' },
    { type: 'divider', style: { margin: '16px 0' } },
    { key: '7', icon: <SettingOutlined />, label: 'Settings' },
  ];

  const tabItems = [
    { key: 'content', label: <span><FileTextOutlined style={{ marginRight: 6 }} />Document Content</span> },
    { key: 'generated', label: <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>✨ Generated Content <span style={{ backgroundColor: '#1890ff', color: '#fff', borderRadius: '50%', width: 20, height: 20, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>2</span></span> },
    { key: 'history', label: <span><CalendarOutlined style={{ marginRight: 6 }} />History</span> },
    { key: 'summarize', label: <span><FileTextOutlined style={{ marginRight: 6 }} />Summarize</span> },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sider width={260} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '24px', marginBottom: '8px' }}>
          <div style={{ backgroundColor: '#1890ff', color: 'white', padding: '8px', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <BookOutlined style={{ fontSize: '18px' }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '18px', color: '#111', lineHeight: '1.2' }}>Documind</div>
            <div style={{ fontSize: '12px', color: '#888', fontWeight: 500 }}>AI Learning Partner</div>
          </div>
        </div>
        <Menu
          mode="inline"
          defaultSelectedKeys={['2']}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0, padding: '0 16px', fontWeight: 500 }}
        />
      </Sider>

      {/* Main Layout */}
      <Layout style={{ backgroundColor: '#fafbfc' }}>
        {/* Top breadcrumb bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 40px',
          backgroundColor: '#fff',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <div>
            <div style={{ fontSize: '12px', color: '#999', marginBottom: 2 }}>
              <span onClick={() => navigate('/my-documents')} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#999'}>Documents</span> &gt; Intro to Deep Learning.pdf
            </div>
            <div style={{ fontWeight: 700, fontSize: '16px', color: '#111' }}>
              Neural Networks Deep Dive
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <Input
              prefix={<SearchOutlined style={{ color: '#bfbfbf', fontSize: '16px' }} />}
              placeholder="Search in document..."
              style={{ width: '300px', borderRadius: '8px', backgroundColor: '#f5f5f5', border: 'none', padding: '8px 16px' }}
            />
            <Badge dot color="#1890ff" offset={[-2, 2]}>
              <BellOutlined style={{ fontSize: '20px', color: '#555', cursor: 'pointer' }} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow trigger={['click']}>
              <Avatar size="default" style={{ backgroundColor: '#dce8fc', color: '#1890ff', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>
                JD
              </Avatar>
            </Dropdown>
          </div>
        </div>

        {/* Content */}
        <Content style={{ padding: '32px 40px' }}>
          <div style={{ width: '100%', margin: '0 auto' }}>
            {/* Document Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div style={{ flex: 1, paddingRight: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <div style={{ padding: '4px 10px', backgroundColor: '#e6f4ff', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FilePdfOutlined style={{ color: '#1890ff', fontSize: 14 }} />
                    <span style={{ color: '#1890ff', fontWeight: 700, fontSize: 12, letterSpacing: 0.5 }}>PDF DOCUMENT</span>
                  </div>
                  <span style={{ color: '#888', fontSize: '13px', fontWeight: 500 }}>
                    Uploaded: Oct 24, 2023 • 2.4 MB
                  </span>
                </div>
                <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#111', margin: 0, lineHeight: 1.3 }}>
                  Introduction to Neural Networks.pdf
                </h1>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'flex-end', flexShrink: 0 }}>
                <Button onClick={handleGenerateQuiz} type="primary" icon={<QuestionCircleOutlined />} style={{ borderRadius: 8, fontWeight: 600, height: 36, padding: '0 16px', fontSize: 13, boxShadow: '0 4px 10px rgba(24, 144, 255, 0.2)' }}>
                  Generate Quiz
                </Button>
                <Button icon={<EditOutlined />} style={{ borderRadius: 8, fontWeight: 600, height: 36, padding: '0 16px', fontSize: 13, borderColor: '#d9d9d9' }}>
                  Generate Essay
                </Button>
                <Button icon={<NodeIndexOutlined />} style={{ borderRadius: 8, fontWeight: 600, height: 36, padding: '0 16px', fontSize: 13, borderColor: '#d9d9d9' }}>
                  Generate Mindmap
                </Button>
                <Button icon={<CalendarOutlined />} style={{ borderRadius: 8, fontWeight: 600, height: 36, padding: '0 16px', fontSize: 13, borderColor: '#d9d9d9' }}>
                  Generate Study Plan
                </Button>
              </div>
            </div>

            {/* Tabs */}
            <Tabs
              activeKey="content"
              items={tabItems}
              onChange={handleTabChange}
              style={{ marginBottom: 24 }}
            />

            {/* Document Viewer */}
            <div style={{ backgroundColor: '#f5f5f5', borderRadius: 12, padding: 0, border: '1px solid #e8e8e8' }}>
              {/* Toolbar */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 20px',
                borderBottom: '1px solid #e8e8e8',
                backgroundColor: '#fafafa',
                borderRadius: '12px 12px 0 0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Button
                    size="small"
                    icon={<LeftOutlined />}
                    style={{ border: 'none', backgroundColor: 'transparent' }}
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#555' }}>
                    Page {currentPage} / {totalPages}
                  </span>
                  <Button
                    size="small"
                    icon={<RightOutlined />}
                    style={{ border: 'none', backgroundColor: 'transparent' }}
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ZoomOutOutlined style={{ color: '#999', cursor: 'pointer' }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#555' }}>100%</span>
                  <ZoomInOutlined style={{ color: '#999', cursor: 'pointer' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <PrinterOutlined style={{ color: '#555', cursor: 'pointer', fontSize: 16 }} />
                  <DownloadOutlined style={{ color: '#555', cursor: 'pointer', fontSize: 16 }} />
                </div>
              </div>

              {/* Document Page Content */}
              <div style={{
                backgroundColor: '#fff',
                margin: '24px',
                padding: '60px 60px',
                borderRadius: 4,
                boxShadow: '0 1px 8px rgba(0,0,0,0.08)',
                minHeight: 700
              }}>
                <h2 style={{ textAlign: 'center', fontWeight: 700, fontSize: 24, color: '#222', marginBottom: 4 }}>
                  Introduction to Neural Networks
                </h2>
                <p style={{ textAlign: 'center', color: '#999', fontSize: 13, marginBottom: 40 }}>
                  Technical Whitepaper v2.1
                </p>

                <h3 style={{ fontWeight: 800, fontSize: 16, color: '#111', marginBottom: 16, letterSpacing: 0.5 }}>
                  1. ABSTRACT
                </h3>
                <p style={{ color: '#444', fontSize: 14, lineHeight: 1.8, marginBottom: 32 }}>
                  Neural networks are a subset of machine learning and are at the heart of deep learning
                  algorithms. Their name and structure are inspired by the human brain, mimicking the
                  way that biological neurons signal to one another. Artificial neural networks (ANNs) are
                  comprised of a node layers, containing an input layer, one or more hidden layers, and an
                  output layer.
                </p>

                <h3 style={{ fontWeight: 800, fontSize: 16, color: '#111', marginBottom: 16, letterSpacing: 0.5 }}>
                  2. BASIC ARCHITECTURE
                </h3>
                <p style={{ color: '#444', fontSize: 14, lineHeight: 1.8, marginBottom: 24 }}>
                  Each node, or artificial neuron, connects to another and has an associated weight and
                  threshold. If the output of any individual node is above the specified threshold value, that
                  node is activated, sending data to the next layer of the network. Otherwise, no data is
                  passed along to the next layer.
                </p>

                {/* Neural Network Diagram */}
                <div style={{
                  backgroundColor: '#f9f9f9',
                  borderRadius: 12,
                  padding: '32px',
                  margin: '24px 0 32px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}>
                  <svg width="320" height="200" viewBox="0 0 320 200">
                    {/* Input Layer */}
                    <circle cx="60" cy="50" r="22" fill="#e3f0ff" stroke="#91caff" strokeWidth="2" />
                    <text x="60" y="55" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1890ff">IN 1</text>

                    <circle cx="60" cy="110" r="22" fill="#e3f0ff" stroke="#91caff" strokeWidth="2" />
                    <text x="60" y="115" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1890ff">IN 2</text>

                    <circle cx="60" cy="170" r="22" fill="#e3f0ff" stroke="#91caff" strokeWidth="2" />
                    <text x="60" y="175" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1890ff">IN 3</text>

                    {/* Hidden Layer */}
                    <circle cx="170" cy="30" r="22" fill="#e6f7e6" stroke="#95de95" strokeWidth="2" />
                    <text x="170" y="35" textAnchor="middle" fontSize="11" fontWeight="600" fill="#52c41a">H 1</text>

                    <circle cx="170" cy="80" r="22" fill="#e6f7e6" stroke="#95de95" strokeWidth="2" />
                    <text x="170" y="85" textAnchor="middle" fontSize="11" fontWeight="600" fill="#52c41a">H 2</text>

                    <circle cx="170" cy="130" r="22" fill="#e6f7e6" stroke="#95de95" strokeWidth="2" />
                    <text x="170" y="135" textAnchor="middle" fontSize="11" fontWeight="600" fill="#52c41a">H 3</text>

                    <circle cx="170" cy="180" r="22" fill="#e6f7e6" stroke="#95de95" strokeWidth="2" />
                    <text x="170" y="185" textAnchor="middle" fontSize="11" fontWeight="600" fill="#52c41a">H 4</text>

                    {/* Output Layer */}
                    <circle cx="280" cy="110" r="22" fill="#fff0e6" stroke="#ffb87a" strokeWidth="2" />
                    <text x="280" y="115" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fa8c16">OUT</text>

                    {/* Connections - Input to Hidden */}
                    <line x1="82" y1="50" x2="148" y2="30" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="50" x2="148" y2="80" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="50" x2="148" y2="130" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="50" x2="148" y2="180" stroke="#d9d9d9" strokeWidth="1" />

                    <line x1="82" y1="110" x2="148" y2="30" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="110" x2="148" y2="80" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="110" x2="148" y2="130" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="110" x2="148" y2="180" stroke="#d9d9d9" strokeWidth="1" />

                    <line x1="82" y1="170" x2="148" y2="30" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="170" x2="148" y2="80" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="170" x2="148" y2="130" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="82" y1="170" x2="148" y2="180" stroke="#d9d9d9" strokeWidth="1" />

                    {/* Connections - Hidden to Output */}
                    <line x1="192" y1="30" x2="258" y2="110" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="192" y1="80" x2="258" y2="110" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="192" y1="130" x2="258" y2="110" stroke="#d9d9d9" strokeWidth="1" />
                    <line x1="192" y1="180" x2="258" y2="110" stroke="#d9d9d9" strokeWidth="1" />
                  </svg>
                  <p style={{ color: '#999', fontSize: 12, marginTop: 12, fontStyle: 'italic' }}>
                    Figure 1.1: Simplified Multi-Layer Perceptron (MLP) Structure
                  </p>
                </div>

                <h3 style={{ fontWeight: 800, fontSize: 16, color: '#111', marginBottom: 16, letterSpacing: 0.5 }}>
                  3. ACTIVATION FUNCTIONS
                </h3>
                <p style={{ color: '#444', fontSize: 14, lineHeight: 1.8, marginBottom: 16 }}>
                  Activation functions determine the output of a neural network model. It also determines
                  whether a neuron should be activated or not. The main purpose of the activation
                  function is to introduce non-linearity into the output of a neuron.
                </p>
                <div style={{ paddingLeft: 24, borderLeft: '3px solid #e8e8e8', marginBottom: 16 }}>
                  <p style={{ color: '#444', fontSize: 14, lineHeight: 1.8, margin: '8px 0' }}>
                    <strong>Sigmoid Function:</strong> A classic activation function that maps values to a range
                    between 0 and 1.
                  </p>
                  <p style={{ color: '#444', fontSize: 14, lineHeight: 1.8, margin: '8px 0' }}>
                    <strong>ReLU (Rectified Linear Unit):</strong> Currently the most widely used activation function for
                    deep learning.
                  </p>
                  <p style={{ color: '#444', fontSize: 14, lineHeight: 1.8, margin: '8px 0' }}>
                    <strong>Tanh:</strong> Maps output values between -1 and 1.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Content>
      </Layout>
      <AIGeneratingModal open={isGenerating} onCancel={() => setIsGenerating(false)} />
    </Layout>
  );
};

export default DocumentContent;
