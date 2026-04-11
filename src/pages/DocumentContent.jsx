import React, { useState, useEffect, useRef } from 'react';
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
  Spin,
  Modal,
  Result } from 'antd';
import AIGeneratingModal from './AIGeneratingModal';
import { generateQuiz,
  getDocumentList,
  getQuizzes,
  createEssay } from '../api/axiosClient';
import {
  CheckCircleFilled,
  AppstoreOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  EditOutlined,
  NodeIndexOutlined,
  BuildOutlined,
  CalendarOutlined,
  SettingOutlined,
  SearchOutlined,
  BellOutlined,
  BookOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  PrinterOutlined,
  DownloadOutlined,
  UserOutlined,
  LogoutOutlined,
  FilePdfOutlined
} from '@ant-design/icons';

const { Sider, Content } = Layout;

const DocumentContent = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const documentId = parseInt(searchParams.get('id'), 10) || 1;
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateStatus, setGenerateStatus] = useState('idle'); // idle | loading | polling | success | error
  const [generatedQuizId, setGeneratedQuizId] = useState(null);
  const pollingRef = React.useRef(null);
  const docInfo_state = useState(null);
  const [docInfo, setDocInfo] = docInfo_state;
  const [loading, setLoading] = useState(true);
  const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState(false);
  const blobUrlRef = useRef(null);

  // Fetch document info
  useEffect(() => {
    const fetchInfo = async () => {
      setLoading(true);
      try {
        const listRes = await getDocumentList({ page: 1, page_size: 50 });
        const found = listRes?.documents?.find(d => d.document_id === documentId);
        if (found) setDocInfo(found);
      } catch (error) {
        console.error('Error loading document info:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchInfo();
  }, [documentId]);

  // Fetch PDF as blob with Authorization header
  useEffect(() => {
    let cancelled = false;
    const loadPdf = async () => {
      setPdfLoading(true);
      setPdfError(false);
      // Revoke previous blob URL to avoid memory leak
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/documents/${documentId}/view`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
            'ngrok-skip-browser-warning': 'true',
          },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        blobUrlRef.current = url;
        setPdfBlobUrl(url);
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load PDF:', err);
          setPdfError(true);
        }
      } finally {
        if (!cancelled) setPdfLoading(false);
      }
    };
    loadPdf();
    return () => {
      cancelled = true;
      // Cleanup blob URL on unmount
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [documentId]);

  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    setGenerateStatus('loading');
    setGeneratedQuizId(null);
    try {
      const result = await generateQuiz(documentId, 5, 'MEDIUM');
      // result may contain quiz_id immediately or after polling
      const newQuizId = result?.quiz_id || result?.id;

      // Start polling to check when quiz is COMPLETED
      setGenerateStatus('polling');
      const pollQuizStatus = async () => {
        try {
          const quizzesRes = await getQuizzes();
          
          let allQuizzes = [];
          const rawArray = Array.isArray(quizzesRes) ? quizzesRes : (quizzesRes?.quizzes || quizzesRes?.data || quizzesRes?.documents || quizzesRes?.items || []);
          rawArray.forEach(item => {
            if (!item) return;
            if (item.quizzes && Array.isArray(item.quizzes)) allQuizzes.push(...item.quizzes);
            else if (item.quiz_id || item.id || item.status) allQuizzes.push(item);
          });

          const docQuizzes = allQuizzes.filter(q => q?.document_id === documentId || !q?.document_id);
          const latest = newQuizId
            ? allQuizzes.find(q => (q.quiz_id || q.id) === newQuizId)
            : docQuizzes[docQuizzes.length - 1];

          if (latest) {
             const status = (latest.status || '').toUpperCase();
             if (status === 'COMPLETED' || status === 'SUCCESS') {
               clearInterval(pollingRef.current);
               setGeneratedQuizId(latest.quiz_id || latest.id);
               setGenerateStatus('success');
               setIsGenerating(false);
               return;
             } else if (status === 'FAILED' || status === 'ERROR') {
               clearInterval(pollingRef.current);
               setGenerateStatus('error');
               message.error('Failed to generate quiz. Please try again.');
               setIsGenerating(false);
             }
          }
        } catch (e) {
          console.warn('Polling error:', e);
        }
      };

      // Poll every 2 seconds
      pollingRef.current = setInterval(pollQuizStatus, 2000);
      pollQuizStatus(); // immediate first check

    } catch (error) {
      console.error(error);
      setGenerateStatus('error');
      setIsGenerating(false);
      const errMsg = error.response?.data?.detail || 'Failed to generate quiz.';
      message.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    }
  };

  const handleGenerateEssay = async () => {
    setIsGenerating(true);
    setGenerateStatus('loading');
    try {
      await createEssay(documentId);
      setGenerateStatus('idle');
      message.success('Essay generated successfully! 🎉');
      navigate(`/generated-content?id=${documentId}`);
    } catch (error) {
      console.error(error);
      setGenerateStatus('error');
      const errMsg = error.response?.data?.detail || 'Failed to generate essay.';
      message.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    } finally {
      setIsGenerating(false);
    }
  };

  // Cleanup polling on unmount
  React.useEffect(() => {
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, []);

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
                    <span style={{ color: '#1890ff', fontWeight: 700, fontSize: 12, letterSpacing: 0.5 }}>{docInfo?.file_type?.toUpperCase() || 'DOCUMENT'}</span>
                  </div>
                  <span style={{ color: '#888', fontSize: '13px', fontWeight: 500 }}>
                    Uploaded: {docInfo?.upload_date ? new Date(docInfo.upload_date).toLocaleDateString() : '—'} • {docInfo?.size ? (docInfo.size >= 1024 ? (docInfo.size / 1024).toFixed(1) + ' MB' : docInfo.size.toFixed(0) + ' KB') : '—'}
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
                  <FilePdfOutlined style={{ color: '#1890ff', fontSize: 16 }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#555' }}>
                    {docInfo?.file_name || 'PDF Document'}
                  </span>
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
                borderRadius: 4,
                boxShadow: '0 1px 8px rgba(0,0,0,0.08)',
                height: 800,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {pdfLoading && (
                  <div style={{ textAlign: 'center' }}>
                    <Spin size="large" />
                    <div style={{ marginTop: 12, color: '#888', fontSize: 14 }}>Đang tải tài liệu...</div>
                  </div>
                )}
                {!pdfLoading && pdfError && (
                  <div style={{ textAlign: 'center', color: '#ff4d4f' }}>
                    <FilePdfOutlined style={{ fontSize: 48, marginBottom: 12 }} />
                    <div style={{ fontSize: 15, fontWeight: 600 }}>Không thể tải tài liệu PDF</div>
                    <div style={{ fontSize: 13, color: '#888', marginTop: 6 }}>Vui lòng thử lại hoặc kiểm tra kết nối.</div>
                  </div>
                )}
                {!pdfLoading && !pdfError && pdfBlobUrl && (
                  <iframe
                    src={pdfBlobUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 'none', display: 'block' }}
                    title="Document Viewer"
                  />
                )}
              </div>
            </div>
          </div>
        </Content>
      </Layout>
      <AIGeneratingModal open={isGenerating && generateStatus === 'loading'} onCancel={() => { setIsGenerating(false); setGenerateStatus('idle'); }} />

      {/* Polling + Success Modal */}
      <Modal
        open={generateStatus === 'polling' || generateStatus === 'success'}
        footer={null}
        closable={generateStatus === 'success'}
        onCancel={() => setGenerateStatus('idle')}
        centered
        width={420}
      >
        {generateStatus === 'polling' && (
          <div style={{ textAlign: 'center', padding: '32px 16px' }}>
            <Spin size="large" />
            <div style={{ marginTop: 20, fontSize: 16, fontWeight: 700, color: '#111' }}>Generating Quiz...</div>
            <div style={{ marginTop: 8, color: '#888', fontSize: 13 }}>AI is creating questions from your document. This usually takes 15–30 seconds.</div>
          </div>
        )}
        {generateStatus === 'success' && (
          <div style={{ textAlign: 'center', padding: '24px 16px' }}>
            <CheckCircleFilled style={{ fontSize: 56, color: '#52c41a' }} />
            <div style={{ marginTop: 16, fontSize: 20, fontWeight: 800, color: '#111' }}>Quiz Created Successfully! 🎉</div>
            <div style={{ marginTop: 8, color: '#666', fontSize: 13, lineHeight: 1.6 }}>Your quiz has been generated and is ready to take. Click below to view it now.</div>
            <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center' }}>
              <Button
                type="primary"
                size="large"
                style={{ borderRadius: 8, fontWeight: 700, padding: '0 28px' }}
                onClick={() => {
                  setGenerateStatus('idle');
                  navigate(generatedQuizId ? `/quiz?id=${generatedQuizId}` : `/generated-content?id=${documentId}`);
                }}
              >
                View Quiz
              </Button>
              <Button
                size="large"
                style={{ borderRadius: 8, fontWeight: 600 }}
                onClick={() => setGenerateStatus('idle')}
              >
                Stay Here
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default DocumentContent;
