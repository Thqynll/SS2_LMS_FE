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
  getGeneratedContent,
  getQuizzes,
  createEssay,
  getEssaysOverview } from '../api/axiosClient';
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
  ThunderboltFilled,
  EyeOutlined,
  DownloadOutlined,
  UpOutlined,
  DownOutlined,
  UserOutlined,
  LogoutOutlined,
  BuildOutlined
} from '@ant-design/icons';
const { Sider, Content } = Layout;

const GeneratedContent = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const documentId = parseInt(searchParams.get('id'), 10) || 1;
  const [expandedSection, setExpandedSection] = useState('quizzes');
  const [isGenerating, setIsGenerating] = useState(false);
  const [docInfo, setDocInfo] = useState(null);
  const [generatedInfo, setGeneratedInfo] = useState({ quizzes: [], essays: [], mindmaps: [], studyPlans: [] });
  const [loading, setLoading] = useState(true);

  const fetchInfo = React.useCallback(async () => {
    setLoading(true);
    try {
      // 1. Load document metadata
      const listRes = await getDocumentList({ page: 1, page_size: 50 });
      const found = listRes?.documents?.find(d => d.document_id === documentId);
      if (found) setDocInfo(found);

      const safeData = { quizzes: [], essays: [], mindmaps: [], studyPlans: [] };

      // 2. Primary: get quizzes specific to this document via /quizzes/ API
      try {
        const qRes = await getQuizzes({ page: 1, page_size: 100 });
        let allQuizzes = [];
        const rawArray = Array.isArray(qRes) ? qRes : (qRes?.quizzes || qRes?.data || qRes?.documents || qRes?.items || []);
        
        rawArray.forEach(item => {
          if (!item) return;
          if (item.quizzes && Array.isArray(item.quizzes)) {
             allQuizzes.push(...item.quizzes);
          } else if (item.quiz_id || item.id || item.status) {
             allQuizzes.push(item);
          }
        });

        // Filter quizzes belonging to this document
        const docQuizzes = allQuizzes.filter(q => {
          if (!q) return false;
          const qDocId = q.document_id !== undefined ? parseInt(q.document_id, 10) : null;
          return qDocId === null || qDocId === documentId;
        });
        
        // Sort by newest first
        safeData.quizzes = docQuizzes.sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      } catch (e) {
        console.warn('[GeneratedContent] getQuizzes failed:', e.response?.status, e.message);
      }

      // 3. Secondary: get other generated content (essays, mindmaps, study plans)
      try {
        const genRes = await getGeneratedContent(documentId);
        // genRes may be an object like { quizzes: [], essays: [], mindmaps: [], study_plans: [] }
        // or an array of mixed items
        if (genRes && typeof genRes === 'object' && !Array.isArray(genRes)) {
          // Structured object response
          if (Array.isArray(genRes.essays)) safeData.essays = genRes.essays;
          if (Array.isArray(genRes.mindmaps)) safeData.mindmaps = genRes.mindmaps;
          if (Array.isArray(genRes.study_plans)) safeData.studyPlans = genRes.study_plans;
          else if (Array.isArray(genRes.studyPlans)) safeData.studyPlans = genRes.studyPlans;
          // Use quizzes from getQuizzes() if already have data, otherwise fallback
          if (safeData.quizzes.length === 0 && Array.isArray(genRes.quizzes)) {
            safeData.quizzes = genRes.quizzes;
          }
        } else if (Array.isArray(genRes)) {
          // Flat array response — classify by type field
          genRes.forEach(item => {
            if (!item) return;
            const t = (item.type || item.content_type || '').toLowerCase();
            if (t === 'essay') safeData.essays.push(item);
            else if (t === 'mindmap') safeData.mindmaps.push(item);
            else if (t === 'study_plan' || t === 'studyplan') safeData.studyPlans.push(item);
          });
        }
      } catch (e) {
        console.warn('[GeneratedContent] getGeneratedContent failed:', e.response?.status, e.message);
      }

      // 4. Fetch essays using the dedicated API (since essays might not be included in generic generated content)
      try {
        const overviewData = await getEssaysOverview();
        const docs = Array.isArray(overviewData) ? overviewData : (overviewData?.documents || overviewData?.data || []);
        let allEssays = [];
        docs.forEach(doc => {
          const docId = parseInt((doc.document_id || doc.id), 10);
          const docEssays = doc.essays || [doc];
          docEssays.forEach(e => {
            const eDocId = parseInt((e.document_id || docId), 10);
            if (e && e.essay_id && eDocId === documentId) {
              allEssays.push(e);
            }
          });
        });
        if (allEssays.length > 0) {
          safeData.essays = allEssays;
        }
      } catch (e) {
        console.warn('[GeneratedContent] getEssaysOverview failed:', e.message);
      }

      setGeneratedInfo(safeData);
    } catch (error) {
      console.error('[GeneratedContent] Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    fetchInfo();
  }, [fetchInfo]);

  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    try {
      const result = await generateQuiz(documentId, 5, 'MEDIUM');
      const newQuizId = result?.quiz_id || result?.id;

      // Poll every 2s until quiz is COMPLETED, SUCCESS, ERROR or FAILED. No timeout limit.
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
              message.success({ content: 'Quiz generated successfully! 🎉', duration: 3 });
              await fetchInfo();
              setExpandedSection('quizzes');
            } else if (status === 'FAILED' || status === 'ERROR') {
              clearInterval(pollInterval);
              setIsGenerating(false);
              message.error('Failed to generate quiz. Please try again.');
              await fetchInfo();
            }
          }
        } catch (e) {
          console.warn('Polling error:', e);
        }
      }, 2000);

      // First immediate check
      setTimeout(async () => {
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
              message.success({ content: 'Quiz generated successfully! 🎉', duration: 3 });
              await fetchInfo();
              setExpandedSection('quizzes');
            }
        }
      }, 500);

    } catch (error) {
      console.error(error);
      setIsGenerating(false);
      const errMsg = error.response?.data?.detail || 'Failed to generate quiz.';
      message.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    }
  };

  const handleGenerateEssay = async () => {
    setIsGenerating(true);
    try {
      await createEssay(documentId);
      message.success({ content: 'Essay generated successfully! 🎉', duration: 3 });
      await fetchInfo();
      setExpandedSection('essays');
      setIsGenerating(false);
    } catch (error) {
      console.error(error);
      setIsGenerating(false);
      const errMsg = error.response?.data?.detail || 'Failed to generate essay.';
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

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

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
              activeKey="generated"
              items={tabItems}
              onChange={handleTabChange}
              style={{ marginBottom: 24 }}
            />

            {/* Generated Content Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              <span style={{ fontSize: 20 }}>✨</span>
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: 20, color: '#111' }}>Generated Content</h2>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}><Spin size="large" /></div>
            ) : (
              <>
                {/* Quizzes Section */}
                <div style={{
                  backgroundColor: '#fff',
                  borderRadius: 12,
                  border: '1px solid #f0f0f0',
                  marginBottom: 16,
                  overflow: 'hidden'
                }}>
                  <div
                    onClick={() => toggleSection('quizzes')}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '18px 24px',
                      cursor: 'pointer',
                      userSelect: 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 10,
                        backgroundColor: '#e6f7ff', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, color: '#1890ff'
                      }}>
                        <QuestionCircleOutlined />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111' }}>Quizzes</div>
                        <div style={{ fontSize: 13, color: '#999' }}>{generatedInfo?.quizzes?.length || 0} items available</div>
                      </div>
                    </div>
                    {expandedSection === 'quizzes' ? <UpOutlined style={{ color: '#999' }} /> : <DownOutlined style={{ color: '#999' }} />}
                  </div>

                  {expandedSection === 'quizzes' && (
                    <div style={{ padding: '0 24px 20px' }}>
                      {(!generatedInfo?.quizzes || generatedInfo.quizzes.length === 0) ? (
                         <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No quizzes generated yet.</div>
                      ) : (
                        generatedInfo.quizzes.map((quiz, i) => {
                          const status = (quiz.status || 'COMPLETED').toUpperCase();
                          const quizId = quiz.quiz_id || quiz.id;
                          const questionCount = quiz.questions_count || quiz.num_questions || (quiz.questions ? quiz.questions.length : null);
                          const isCompleted = status === 'COMPLETED' || status === 'SUCCESS';
                          const isProcessing = status === 'PROCESSING';

                          return (
                            <div key={quizId || i} style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '16px 20px',
                              borderRadius: 10,
                              backgroundColor: '#fafbfc',
                              marginBottom: 10,
                              border: `1px solid ${isCompleted ? '#e8f5e9' : isProcessing ? '#e6f7ff' : '#f0f0f0'}`,
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                <div style={{
                                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                                  backgroundColor: isCompleted ? '#f6ffed' : isProcessing ? '#e6f7ff' : '#fff7e6',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
                                }}>
                                  {isCompleted
                                    ? <CheckCircleFilled style={{ color: '#52c41a' }} />
                                    : <ThunderboltFilled style={{ color: isProcessing ? '#1890ff' : '#faad14' }} />}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 700, fontSize: 14, color: '#222', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    {quiz.title || `Quiz ${i + 1}`}
                                    {!quiz.last_opened && <span style={{ backgroundColor: '#1890ff', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>NEW</span>}
                                  </div>
                                  <div style={{ fontSize: 12, color: '#999', marginTop: 3, display: 'flex', gap: 12 }}>
                                    <span>{isProcessing ? '⏳ Processing... ' : `✅ ${questionCount ? questionCount + ' questions' : 'Ready'}`}</span>
                                    <span>Created: {new Date(quiz.created_at || new Date()).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                                <span style={{
                                  backgroundColor: isCompleted ? '#f6ffed' : isProcessing ? '#e6f7ff' : '#fff7e6',
                                  color: isCompleted ? '#52c41a' : isProcessing ? '#1890ff' : '#faad14',
                                  fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 20
                                }}>
                                  {status}
                                </span>
                                {isCompleted && quizId && (
                                  <Button
                                    type="primary"
                                    size="small"
                                    style={{ borderRadius: 6, fontWeight: 700, fontSize: 12 }}
                                    onClick={() => navigate(`/quiz?id=${quizId}`)}
                                  >
                                    Take Quiz
                                  </Button>
                                )}
                                <EyeOutlined
                                  style={{ color: '#bbb', cursor: 'pointer', fontSize: 16 }}
                                  onClick={() => quizId && navigate(`/quiz?id=${quizId}`)}
                                />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>

                {/* Essays Section */}
                <div style={{
                  backgroundColor: '#fff',
                  borderRadius: 12,
                  border: '1px solid #f0f0f0',
                  marginBottom: 16
                }}>
                  <div
                    onClick={() => toggleSection('essays')}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '18px 24px',
                      cursor: 'pointer',
                      userSelect: 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 10,
                        backgroundColor: '#f0e6ff', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, color: '#722ed1'
                      }}>
                        <EditOutlined />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111' }}>Essays</div>
                        <div style={{ fontSize: 13, color: '#999' }}>{generatedInfo?.essays?.length || 0} items available</div>
                      </div>
                    </div>
                    {expandedSection === 'essays' ? <UpOutlined style={{ color: '#999' }} /> : <DownOutlined style={{ color: '#999' }} />}
                  </div>

                  {expandedSection === 'essays' && (
                    <div style={{ padding: '0 24px 20px' }}>
                      {(!generatedInfo?.essays || generatedInfo.essays.length === 0) ? (
                         <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No essays generated yet.</div>
                      ) : (
                        generatedInfo.essays.map((essay, i) => (
                           <div key={i} onClick={() => navigate('/essay')} style={{ cursor: 'pointer', padding: '14px 16px', borderRadius: 10, backgroundColor: '#fafbfc', marginBottom: 10, border: '1px solid #f0f0f0' }}>
                                <div style={{ fontWeight: 600, fontSize: 14, color: '#222' }}>
                                  {essay.essay_title || essay.title || `Essay ${i+1}`}
                                  {!essay.last_opened && <span style={{ marginLeft: '8px', backgroundColor: '#1890ff', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>NEW</span>}
                                </div>
                                <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>{new Date(essay.created_at || new Date()).toLocaleDateString()}</div>
                           </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Mindmaps Section */}
                <div style={{
                  backgroundColor: '#fff',
                  borderRadius: 12,
                  border: '1px solid #f0f0f0',
                  marginBottom: 16
                }}>
                  <div
                    onClick={() => toggleSection('mindmaps')}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '18px 24px',
                      cursor: 'pointer',
                      userSelect: 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 10,
                        backgroundColor: '#e6fff0', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, color: '#13c2c2'
                      }}>
                        <NodeIndexOutlined />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111' }}>Mindmaps</div>
                        <div style={{ fontSize: 13, color: '#999' }}>{generatedInfo?.mindmaps?.length || 0} items available</div>
                      </div>
                    </div>
                    {expandedSection === 'mindmaps' ? <UpOutlined style={{ color: '#999' }} /> : <DownOutlined style={{ color: '#999' }} />}
                  </div>

                  {expandedSection === 'mindmaps' && (
                    <div style={{ padding: '0 24px 20px' }}>
                      {(!generatedInfo?.mindmaps || generatedInfo.mindmaps.length === 0) ? (
                         <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No mindmaps generated yet.</div>
                      ) : (
                        generatedInfo.mindmaps.map((mm, i) => (
                           <div key={i} style={{ padding: '14px 16px', borderRadius: 10, backgroundColor: '#fafbfc', marginBottom: 10, border: '1px solid #f0f0f0' }}>
                              <div style={{ fontWeight: 600, fontSize: 14, color: '#222' }}>
                                {mm.title || `Mindmap ${i+1}`}
                                {!mm.last_opened && <span style={{ marginLeft: '8px', backgroundColor: '#1890ff', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>NEW</span>}
                              </div>
                           </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Study Plans Section */}
                <div style={{
                  backgroundColor: '#fff',
                  borderRadius: 12,
                  border: '1px solid #f0f0f0',
                  marginBottom: 32
                }}>
                  <div
                    onClick={() => toggleSection('studyPlans')}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '18px 24px',
                      cursor: 'pointer',
                      userSelect: 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 10,
                        backgroundColor: '#fff0e6', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, color: '#fa8c16'
                      }}>
                        <CalendarOutlined />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111' }}>Study Plans</div>
                        <div style={{ fontSize: 13, color: '#999' }}>{generatedInfo?.studyPlans?.length || 0} items available</div>
                      </div>
                    </div>
                    {expandedSection === 'studyPlans' ? <UpOutlined style={{ color: '#999' }} /> : <DownOutlined style={{ color: '#999' }} />}
                  </div>

                  {expandedSection === 'studyPlans' && (
                    <div style={{ padding: '0 24px 20px' }}>
                      {(!generatedInfo?.studyPlans || generatedInfo.studyPlans.length === 0) ? (
                         <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No study plans generated yet.</div>
                      ) : (
                        generatedInfo.studyPlans.map((sp, i) => (
                           <div key={i} style={{ padding: '14px 16px', borderRadius: 10, backgroundColor: '#fafbfc', marginBottom: 10, border: '1px solid #f0f0f0' }}>
                              <div style={{ fontWeight: 600, fontSize: 14, color: '#222' }}>
                                {sp.title || `Study Plan ${i+1}`}
                                {!sp.last_opened && <span style={{ marginLeft: '8px', backgroundColor: '#1890ff', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>NEW</span>}
                              </div>
                           </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

          </div>
        </Content>
      </Layout>
      <AIGeneratingModal open={isGenerating} onCancel={() => setIsGenerating(false)} />
    </Layout>
  );
};

export default GeneratedContent;
