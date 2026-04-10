import React, { useState, useEffect } from 'react';
import {
  useNavigate,
  useSearchParams } from 'react-router-dom';
import { Layout,
  Menu,
  Input,
  Button,
  Avatar,
  Badge,
  Tabs,
  message,
  Dropdown,
  Spin } from 'antd';
import AIGeneratingModal from './AIGeneratingModal';
import { generateQuiz,
  getDocumentList,
  getDocumentHistory,
  getQuizzes } from '../api/axiosClient';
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
  BuildOutlined
const DocumentHistory = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const documentId = parseInt(searchParams.get('id'), 10) || 1;
  const [isGenerating, setIsGenerating] = useState(false);
  const [docInfo, setDocInfo] = useState(null);
  const [historyInfo, setHistoryInfo] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInfo = async () => {
      setLoading(true);
      try {
        const listRes = await getDocumentList({ page: 1, page_size: 50 });
        const found = listRes?.documents?.find(d => d.document_id === documentId);
        if (found) setDocInfo(found);

        const histRes = await getDocumentHistory(documentId);
        
        // Cố gắng extract array history từ API response một cách an toàn
        let historyArray = [];
        if (Array.isArray(histRes)) {
            historyArray = histRes;
        } else if (histRes && typeof histRes === 'object') {
            historyArray = histRes.history || histRes.data || histRes.items || Object.values(histRes).find(v => Array.isArray(v)) || [];
        }
        
        setHistoryInfo(Array.isArray(historyArray) ? historyArray : []);
      } catch (error) {
        console.error('Error loading history info:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchInfo();
  }, [documentId]);

  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    try {
      const result = await generateQuiz(documentId, 5, 'MEDIUM');
      const newQuizId = result?.quiz_id || result?.id;

      // Poll until quiz is COMPLETED
      const pollInterval = setInterval(async () => {
        try {
          const qRes = await getQuizzes({ page: 1, page_size: 100 });
          let allQuizzes = [];
          const rawArray = Array.isArray(qRes) ? qRes : (qRes?.quizzes || qRes?.data || qRes?.documents || qRes?.items || []);
          rawArray.forEach(item => {
            if (!item) return;
            if (item.quizzes && Array.isArray(item.quizzes)) allQuizzes.push(...item.quizzes);
            else if (item.quiz_id || item.id || item.status) allQuizzes.push(item);
          });

          const target = newQuizId
            ? allQuizzes.find(q => (q.quiz_id || q.id) === newQuizId)
            : allQuizzes.filter(q => parseInt(q.document_id, 10) === documentId).pop();

          if (target) {
            const status = (target.status || '').toUpperCase();
            if (status === 'COMPLETED' || status === 'SUCCESS') {
              clearInterval(pollInterval);
              setIsGenerating(false);
              message.success('Quiz generated successfully! 🎉');
              navigate(`/quiz?id=${target.quiz_id || target.id}`);
            } else if (status === 'FAILED' || status === 'ERROR') {
              clearInterval(pollInterval);
              setIsGenerating(false);
              message.error('Failed to generate quiz. Please try again.');
            }
          }
        } catch (e) {
          console.warn('Polling error:', e);
        }
      }, 2000);
    } catch (error) {
      console.error(error);
      setIsGenerating(false);
      const errMsg = error.response?.data?.detail || 'Failed to generate quiz.';
      message.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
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
    navigate(`${tabRoutes[key]}?id=${documentId}`);
  };

    const menuItems = [
    { key: '1', icon: <AppstoreOutlined />, label: 'Dashboard' },
    { key: '2', icon: <FileTextOutlined />, label: 'My Document' },
    { key: '3', icon: <QuestionCircleOutlined />, label: 'Quiz' },
    { key: '4', icon: <EditOutlined />, label: 'Essay' },
    { key: '5', icon: <NodeIndexOutlined />, label: 'Mindmaps' },
    { key: '6', icon: <BuildOutlined />, label: 'Study Plan' },
    { type: 'divider', style: { margin: '16px 0' } },
    { key: '7', icon: <SettingOutlined />, label: 'Settings' }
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
              <span onClick={() => navigate('/my-documents')} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#999'}>Documents</span> &gt; {docInfo?.file_name || 'Document'}
            </div>
            <div style={{ fontWeight: 700, fontSize: '16px', color: '#111' }}>
              {docInfo ? docInfo.file_name.replace(/\.[^/.]+$/, "") : "Document Name"}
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
                    <span style={{ color: '#1890ff', fontWeight: 700, fontSize: 12, letterSpacing: 0.5 }}>{docInfo?.file_type?.toUpperCase() || 'DOCUMENT'}</span>
                  </div>
                  <span style={{ color: '#888', fontSize: '13px', fontWeight: 500 }}>
                    Uploaded: {docInfo?.upload_date ? new Date(docInfo.upload_date).toLocaleDateString() : '—'} • {docInfo ? (docInfo.size >= 1024 ? (docInfo.size / 1024).toFixed(1) + ' MB' : docInfo.size.toFixed(0) + ' KB') : '—'}
                  </span>
                </div>
                <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#111', margin: 0, lineHeight: 1.3 }}>
                  {docInfo?.file_name || 'Document Content'}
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
              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}><Spin size="large" /></div>
              ) : historyInfo && historyInfo.length > 0 ? (
                historyInfo.map((item, index) => {
                  const status = (item.status || '').toUpperCase();
                  const isCompleted = status === 'COMPLETED' || status === 'SUCCESS' || status === 'DONE';
                  const isFailed = status === 'FAILED' || status === 'ERROR';
                  const isProcessing = status === 'PROCESSING' || status === 'IN_PROGRESS' || status === 'PENDING';
                  const title = item.action || item.event_type || item.title || `Event ${index + 1}`;
                  const desc = item.description || item.details || item.message || '';
                  const date = item.timestamp || item.created_at || item.event_date || new Date().toISOString();

                  let iconBg = '#e6f7ff';
                  let iconColor = '#1890ff';
                  let badgeBg = '#f6ffed';
                  let badgeColor = '#52c41a';
                  let badgeText = status || 'COMPLETED';

                  if (isFailed) {
                    iconBg = '#fff1f0'; iconColor = '#f5222d';
                    badgeBg = '#fff1f0'; badgeColor = '#f5222d';
                  } else if (isProcessing) {
                    iconBg = '#fff7e6'; iconColor = '#fa8c16';
                    badgeBg = '#fff7e6'; badgeColor = '#fa8c16';
                  } else if (isCompleted) {
                    iconBg = '#e6f7ff'; iconColor = '#1890ff';
                    badgeBg = '#f6ffed'; badgeColor = '#52c41a';
                  }

                  return (
                    <div key={item.event_id || item.history_id || index} style={{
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
                          backgroundColor: iconBg, display: 'flex',
                          alignItems: 'center', justifyContent: 'center',
                          fontSize: 24, color: iconColor
                        }}>
                          {isCompleted ? <CheckCircleFilled /> : <ClockCircleOutlined />}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 16, color: '#111', marginBottom: 4 }}>{title}</div>
                          {desc && (
                            <p style={{ color: '#555', fontSize: 14, margin: '0 0 4px', maxWidth: 650 }}>
                              {desc}
                            </p>
                          )}
                          <div style={{ fontSize: 13, color: '#999' }}>{new Date(date).toLocaleString()}</div>
                        </div>
                      </div>
                      <div style={{ display: 'inline-flex', padding: '6px 16px', backgroundColor: badgeBg, color: badgeColor, borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                        {badgeText}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                  No history found
                </div>
              )}
            </div>

          </div>
        </Content>
      </Layout>
      <AIGeneratingModal open={isGenerating} onCancel={() => setIsGenerating(false)} />
    </Layout>
  );
};

export default DocumentHistory;
