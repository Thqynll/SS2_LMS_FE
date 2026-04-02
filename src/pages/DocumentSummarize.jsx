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
  FilePdfOutlined,
  SyncOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';

const { Sider, Content } = Layout;

const DocumentSummarize = () => {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    try {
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

  const coreConcepts = [
    {
      title: 'Multi-Layer Perceptrons',
      description: 'Basic structure consisting of input, hidden, and output layers.',
    },
    {
      title: 'Backpropagation',
      description: 'The iterative process of adjusting weights to minimize error.',
    },
    {
      title: 'Activation Functions',
      description: 'Non-linear functions like ReLU and Sigmoid that determine neuron firing.',
    },
    {
      title: 'Loss Functions',
      description: 'Metrics used to quantify how well the network is performing.',
    },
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
              activeKey="summarize"
              items={tabItems}
              onChange={handleTabChange}
              style={{ marginBottom: 24 }}
            />

            {/* AI Document Summary Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              <FileTextOutlined style={{ fontSize: 20, color: '#1890ff' }} />
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: 20, color: '#111' }}>AI Document Summary</h2>
            </div>

            {/* Summary Card */}
            <div style={{
              backgroundColor: '#fff',
              borderRadius: 12,
              border: '1px solid #f0f0f0',
              padding: '32px 28px'
            }}>
              {/* Key Takeaway */}
              <div style={{
                borderLeft: '4px solid #1890ff',
                backgroundColor: '#fafbfc',
                padding: '20px 24px',
                borderRadius: '0 8px 8px 0',
                marginBottom: 32
              }}>
                <div style={{
                  color: '#fa8c16',
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: 1.5,
                  marginBottom: 8,
                  textTransform: 'uppercase'
                }}>
                  KEY TAKEAWAY
                </div>
                <p style={{
                  margin: 0,
                  fontSize: 15,
                  fontWeight: 600,
                  color: '#333',
                  lineHeight: 1.7,
                  fontStyle: 'italic'
                }}>
                  "Neural networks serve as the fundamental architecture for modern deep learning, modeling
                  complex data patterns through interconnected layers of artificial neurons."
                </p>
              </div>

              {/* Core Concepts */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 16 }}>📋</span>
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: '#111' }}>Core Concepts</h3>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
                marginBottom: 32
              }}>
                {coreConcepts.map((concept, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '20px',
                      borderRadius: 10,
                      border: '1px solid #f0f0f0',
                      backgroundColor: '#fafbfc',
                    }}
                  >
                    <div style={{
                      color: '#1890ff',
                      fontWeight: 700,
                      fontSize: 14,
                      marginBottom: 8
                    }}>
                      {concept.title}
                    </div>
                    <p style={{
                      margin: 0,
                      color: '#666',
                      fontSize: 13,
                      lineHeight: 1.6
                    }}>
                      {concept.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Brief Summary */}
              <h3 style={{ fontWeight: 800, fontSize: 16, color: '#111', marginBottom: 12 }}>Brief Summary</h3>
              <p style={{
                color: '#555',
                fontSize: 14,
                lineHeight: 1.8,
                marginBottom: 32
              }}>
                This document provides a comprehensive technical overview of artificial neural networks.
                It starts by defining the biological inspiration and moves into the mathematical foundations
                of weighting, thresholds, and layered architectures. It further examines how modern deep
                learning overcomes historical limitations through optimized activation functions and efficient
                training algorithms.
              </p>

              {/* Footer */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid #f0f0f0',
                paddingTop: 16
              }}>
                <span style={{ color: '#bbb', fontSize: 12, fontStyle: 'italic' }}>
                  Summary generated by Documind AI • Updated Oct 25, 2023
                </span>
                <Button
                  type="link"
                  icon={<SyncOutlined />}
                  style={{ color: '#1890ff', fontWeight: 600, fontSize: 13, padding: 0 }}
                >
                  Regenerate Summary
                </Button>
              </div>
            </div>

          </div>
        </Content>
      </Layout>
      <AIGeneratingModal open={isGenerating} onCancel={() => setIsGenerating(false)} />
    </Layout>
  );
};

export default DocumentSummarize;
