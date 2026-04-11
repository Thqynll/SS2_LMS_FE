import React, { useState } from 'react';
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
  Dropdown } from 'antd';
import AIGeneratingModal from './AIGeneratingModal';
import { generateQuiz,
  getDocumentSummary,
  getDocumentList,
  createEssay } from '../api/axiosClient';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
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
  BuildOutlined
} from '@ant-design/icons';
const { Sider, Content } = Layout;

const DocumentSummarize = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const documentId = parseInt(searchParams.get('id'), 10) || 1;
  const [isGenerating, setIsGenerating] = useState(false);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const [docInfo, setDocInfo] = useState(null);

  React.useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const listRes = await getDocumentList({ page: 1, page_size: 50 });
        const found = listRes?.documents?.find(d => d.document_id === documentId);
        if (found) setDocInfo(found);

        const resData = await getDocumentSummary(documentId);
        let summaryText = "";
        if (typeof resData === 'string') {
          // If the backend returned a serialized JSON string containing the 'data' field, try to parse it
          try {
            const parsed = JSON.parse(resData);
            summaryText = parsed.data || parsed.summary || parsed.content || resData;
          } catch (e) {
            summaryText = resData;
          }
        } else if (resData && typeof resData === 'object') {
          summaryText = resData.data || resData.summary || resData.content || JSON.stringify(resData);
        }
        setSummary(summaryText);
      } catch (err) {
        console.error("Failed to load summary", err);
        setSummary("No summary available or failed to generate.");
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [documentId]);

  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    try {
      await generateQuiz(documentId, 5, 'MEDIUM');
      message.success('Quiz generated successfully!');
      navigate('/generated-content');
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.detail || 'Failed to generate quiz.';
      message.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
      setIsGenerating(false);
    }
  };

  const handleGenerateEssay = async () => {
    setIsGenerating(true);
    try {
      await createEssay(documentId);
      message.success('Essay generated successfully! 🎉');
      navigate(`/generated-content?id=${documentId}`);
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.detail || 'Failed to generate essay.';
      message.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    } finally {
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
    navigate(`${tabRoutes[key]}?id=${documentId}`);
  };

  const handleMenuClick = ({ key }) => {
    const routes = {
      '1': '/dashboard',
      '2': '/my-documents',
      '3': '/quiz',
      '4': '/essay',
      '5': '/mindmap'
    };
    if (routes[key]) navigate(routes[key]);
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
                <Button onClick={handleGenerateEssay} icon={<EditOutlined />} style={{ borderRadius: 8, fontWeight: 600, height: 36, padding: '0 16px', fontSize: 13, borderColor: '#d9d9d9' }}>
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
              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>Loading summary...</div>
              ) : (
                <div className="markdown-body" style={{ color: '#444', fontSize: '15px', lineHeight: 1.8 }}>
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]} 
                    rehypePlugins={[rehypeRaw]}
                  >
                    {summary}
                  </ReactMarkdown>
                </div>
              )}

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
