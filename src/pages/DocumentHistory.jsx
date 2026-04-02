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
  CheckCircleFilled,
  ClockCircleOutlined,
  StarFilled,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';

const { Sider, Content } = Layout;

const DocumentHistory = () => {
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
              activeKey="history"
              items={tabItems}
              onChange={handleTabChange}
              style={{ marginBottom: 24 }}
            />

            {/* Document History Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              <ClockCircleOutlined style={{ fontSize: 20, color: '#1890ff' }} />
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: 20, color: '#111' }}>Document History</h2>
            </div>

            {/* History List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
              {/* Generated Quiz 1 */}
              <div style={{
                backgroundColor: '#fff',
                borderRadius: 12,
                border: '1px solid #f0f0f0',
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    backgroundColor: '#e6f7ff', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: 24, color: '#1890ff'
                  }}>
                    <CheckCircleFilled />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: '#111', marginBottom: 4 }}>Generated Quiz 1</div>
                    <p style={{ color: '#555', fontSize: 14, margin: '0 0 4px', maxWidth: 650 }}>
                      AI successfully extracted key concepts and generated a 10-question multiple choice assessment.
                    </p>
                    <div style={{ fontSize: 13, color: '#999' }}>Oct 25, 2023 • 14:20</div>
                  </div>
                </div>
                <div style={{ display: 'inline-flex', padding: '6px 16px', backgroundColor: '#f6ffed', color: '#52c41a', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                  COMPLETED
                </div>
              </div>

              {/* Attempted Quiz 1 */}
              <div style={{
                backgroundColor: '#fff',
                borderRadius: 12,
                border: '1px solid #f0f0f0',
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    backgroundColor: '#f6ffed', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: 24, color: '#52c41a'
                  }}>
                    <span style={{ fontSize: 20, fontWeight: 800 }}>✓</span>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: '#111', marginBottom: 4 }}>Attempted Quiz 1</div>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      backgroundColor: '#f5f5f5',
                      borderRadius: 20,
                      padding: '4px 12px',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#555',
                      marginBottom: 6
                    }}>
                      <StarFilled style={{ color: '#faad14', fontSize: 14 }} />
                      Score: 85%
                    </div>
                    <div style={{ fontSize: 13, color: '#999' }}>Oct 25, 2023 • 15:45</div>
                  </div>
                </div>
                <div style={{ display: 'inline-flex', padding: '6px 16px', backgroundColor: '#f6ffed', color: '#52c41a', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                  COMPLETED
                </div>
              </div>

              {/* Generated Essay */}
              <div style={{
                backgroundColor: '#fff',
                borderRadius: 12,
                border: '1px solid #f0f0f0',
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    backgroundColor: '#fff7e6', display: 'flex',
                    alignItems: 'center', justifyContent: 'center'
                  }}>
                    <div style={{
                      width: 14, height: 14, borderRadius: '50%',
                      backgroundColor: '#fa8c16'
                    }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: '#111', marginBottom: 4 }}>Generated Essay</div>
                    <p style={{ color: '#888', fontSize: 14, margin: '0 0 4px', maxWidth: 650 }}>
                      This usually takes about 2 minutes. We'll notify you when it's ready.
                    </p>
                    <div style={{ fontSize: 13, color: '#999' }}>Oct 25, 2023 • 16:10</div>
                  </div>
                </div>
                <div style={{ display: 'inline-flex', padding: '6px 16px', backgroundColor: '#fff7e6', color: '#fa8c16', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                  IN PROCESS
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

export default DocumentHistory;
