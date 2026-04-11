import React, { useState, useEffect } from 'react';
import {
  Layout,
  Menu,
  Input,
  Button,
  Avatar,
  Badge,
  Dropdown,
  Select,
  Table,
  Modal,
  message,
  Spin,
  Empty
} from 'antd';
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
  UserOutlined,
  LogoutOutlined,
  DownOutlined,
  UpOutlined,
  EyeOutlined,
  DeleteOutlined,
  PlusOutlined,
  FilterOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  BulbOutlined,
  PlayCircleOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  WarningOutlined,
  BuildOutlined
} from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getEssaysOverview, getEssayDetail, submitEssay, createEssay } from '../api/axiosClient';
import ReactMarkdown from 'react-markdown';

const { Sider, Content } = Layout;

const EssayPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initId = searchParams.get('id');

  // views: 'all', 'overview', 'writing', 'result'
  const [view, setView] = useState('all');
  
  const [documents, setDocuments] = useState([]);
  const [expandedDocs, setExpandedDocs] = useState({});
  const [loading, setLoading] = useState(false);

  const [currentEssayId, setCurrentEssayId] = useState(null);
  const [essayDetail, setEssayDetail] = useState(null);
  const [draftAnswer, setDraftAnswer] = useState('');

  useEffect(() => {
    if (initId && view === 'all') {
      handleViewEssay(initId);
    } else if (view === 'all') {
      fetchOverview();
    }
  }, [view, initId]);

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const data = await getEssaysOverview();
      const docs = Array.isArray(data) ? data : (data?.documents || data?.data || []);
      setDocuments(docs);
      
      const newExpanded = {};
      docs.forEach((d, i) => {
        if (i === 0) newExpanded[d.document_id || d.id] = true;
      });
      setExpandedDocs(prev => ({ ...prev, ...newExpanded }));
    } catch (error) {
      console.error('Error fetching essays overview:', error);
      message.error('Failed to load essays overview.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateEssay = async (documentId) => {
    setLoading(true);
    try {
      await createEssay(documentId);
      message.success('Essay created successfully!');
      fetchOverview();
    } catch (e) {
      console.error(e);
      message.error('Failed to create essay. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewEssay = async (essayId) => {
    setCurrentEssayId(essayId);
    setLoading(true);
    try {
      const detail = await getEssayDetail(essayId);
      console.log('Essay API response:', detail); // For debugging
      setEssayDetail(detail);
      setView('overview');
    } catch (e) {
      console.error(e);
      message.error('Failed to load essay detail.');
    } finally {
      setLoading(false);
    }
  };

  const handleWriteEssay = async (essayId) => {
    setCurrentEssayId(essayId);
    setLoading(true);
    try {
      const detail = await getEssayDetail(essayId);
      setEssayDetail(detail);
      setDraftAnswer(detail.draft_answer || detail.text_answer || '');
      setView('writing');
    } catch (e) {
      console.error(e);
      message.error('Failed to load essay for writing.');
    } finally {
      setLoading(false);
    }
  };

  const submitEssayHandler = () => {
    Modal.confirm({
      title: 'Submit Essay',
      content: 'Are you sure you want to submit this essay? This action cannot be undone and will be evaluated.',
      okText: 'Yes, Submit',
      cancelText: 'Cancel',
      onOk: async () => {
        setLoading(true);
        try {
          const result = await submitEssay(currentEssayId, draftAnswer);
          message.success('Essay submitted successfully!');
          setEssayDetail(prev => ({ ...prev, evaluationResult: result }));
          setView('result');
        } catch (e) {
          console.error(e);
          message.error('Failed to submit essay.');
        } finally {
          setLoading(false);
        }
      }
    });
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

  // -------------------------------------------------------------
  // RENDER: VIEW: ALL ESSAYS
  // -------------------------------------------------------------
  const renderAllEssays = () => {
    return (
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#111', marginBottom: 8 }}>All Essays</h1>
            <div style={{ color: '#666', fontSize: 15 }}>
              Browse and manage essay outputs generated from your documents.
            </div>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/my-documents')} style={{ borderRadius: 8, fontWeight: 600, height: 40, padding: '0 20px', fontSize: 14 }}>
            Create Essay from Document
          </Button>
        </div>

        {/* Filter bar */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          backgroundColor: '#fff', padding: '16px 20px', borderRadius: 12, border: '1px solid #f0f0f0', marginBottom: 24
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Input
              prefix={<FilterOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Filter by name..."
              style={{ width: 240, borderRadius: 6, border: 'none', backgroundColor: '#f5f5f5', padding: '6px 12px' }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: '#555', letterSpacing: 0.5 }}>DOCUMENT TYPE</span>
              <Select defaultValue="All Document" bordered={false} style={{ width: 130 }}>
                <Select.Option value="All Document"><span style={{ fontWeight: 600 }}>All Document</span></Select.Option>
              </Select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: '#555', letterSpacing: 0.5 }}>STATUS</span>
              <Select defaultValue="All Status" bordered={false} style={{ width: 110 }}>
                <Select.Option value="All Status"><span style={{ fontWeight: 600 }}>All Status</span></Select.Option>
              </Select>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', padding: '8px 16px', backgroundColor: '#f5f5f5', borderRadius: 6, fontWeight: 600, fontSize: 13, color: '#222' }}>
            Newest first <DownOutlined style={{ fontSize: 10 }} />
          </div>
        </div>

        {/* List of documents */}
        <Spin spinning={loading}>
          {documents.length === 0 ? (
             <Empty description="No essays found" style={{ marginTop: 60 }} />
          ) : (
             <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
               {documents.map((doc) => {
                 const docId = doc.document_id || doc.id;
                 const docName = doc.file_name || doc.document?.file_name || doc.name || 'Untitled Document';
                 const isExpanded = !!expandedDocs[docId];
                 const essays = doc.essays || [doc]; // Fallback if API returns array of essays instead of grouped by doc
                 const uploadDate = doc.upload_date ? new Date(doc.upload_date).toLocaleDateString() : 'N/A';
                 
                 return (
                  <div key={docId} style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e8e8e8', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', cursor: 'pointer' }} onClick={() => setExpandedDocs({ ...expandedDocs, [docId]: !isExpanded })}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ width: 48, height: 48, backgroundColor: '#e6f4ff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <FilePdfOutlined style={{ color: '#1890ff', fontSize: 24 }} />
                        </div>
                        <div>
                          <h3 style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#111' }}>{docName}</h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                            <span style={{ color: '#888', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}><CalendarOutlined /> {uploadDate}</span>
                            <span style={{ backgroundColor: '#f0f5ff', color: '#1890ff', fontWeight: 700, fontSize: 11, padding: '2px 8px', borderRadius: 20 }}>{essays.length} ESSAYS</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Button type="primary" style={{ borderRadius: 8, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); handleGenerateEssay(docId); }}>Generate New Essay</Button>
                        <div style={{ width: 32, height: 32, backgroundColor: isExpanded ? '#1890ff' : '#f5f5f5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isExpanded ? '#fff' : '#666' }}>
                          {isExpanded ? <UpOutlined /> : <DownOutlined />}
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div style={{ borderTop: '1px solid #f0f0f0', padding: '16px 24px', backgroundColor: '#fafbfc' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          {essays.map((essay, index) => {
                            const essayId = essay.essay_id || essay.id;
                            const title = essay.essay_title || essay.title || (essay.prompt ? essay.prompt.substring(0, 40) + '...' : `Essay ${index + 1}`);
                            const status = essay.status || 'Pending';
                            const score = essay.score != null ? `${essay.score}/100` : '---';
                            const wordCount = essay.word_count || 0;

                            return (
                              <div key={essayId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '16px 20px', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                                <div>
                                  <h4 onClick={() => handleViewEssay(essayId)} style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#222', cursor: 'pointer' }}>{title}</h4>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 6, fontSize: 13, color: '#888' }}>
                                    <span><ClockCircleOutlined /> Last opened: Recent</span>
                                    <span>{wordCount} words</span>
                                    <span style={{ color: '#1890ff', fontWeight: 600 }}>Score: {score}</span>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                                  {status.toLowerCase() === 'completed' ? (
                                     <span style={{ backgroundColor: '#e6f7e6', color: '#52c41a', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Completed</span>
                                  ) : (
                                     <span style={{ backgroundColor: '#f0f2f5', color: '#595959', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Pending</span>
                                  )}
                                  <div style={{ display: 'flex', gap: 12, color: '#888' }}>
                                    <EyeOutlined style={{ cursor: 'pointer', fontSize: 16 }} onClick={() => handleViewEssay(essayId)} />
                                    <EditOutlined style={{ cursor: 'pointer', fontSize: 16 }} onClick={() => handleWriteEssay(essayId)} />
                                    <DeleteOutlined style={{ cursor: 'pointer', fontSize: 16 }} />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                 );
               })}
             </div>
          )}
        </Spin>

        {/* Pagination mock */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
          <span style={{ color: '#888', fontSize: 14 }}>Showing <strong style={{ color: '#333' }}>{documents.length > 0 ? 1 : 0}-{documents.length}</strong> of <strong style={{ color: '#333' }}>{documents.length}</strong> documents</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="small">{'<'}</Button>
            <Button size="small" type="primary">1</Button>
            <Button size="small">{'>'}</Button>
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // RENDER: VIEW: OVERVIEW
  // -------------------------------------------------------------
  const renderOverview = () => {
    if (!essayDetail) return <Spin style={{ display: 'block', margin: '100px auto' }} />;
    
    const attempts = essayDetail.attempts || [];
    const prompt = essayDetail.essay_content || essayDetail.content || essayDetail.question || essayDetail.prompt || 'Write an essay discussing the key concepts in this document.';
    const latestAnswer = essayDetail.text_answer || essayDetail.latest_answer || '';
    const wordCount = latestAnswer.split(/\s+/).filter(w => w.length > 0).length;
    const finalScore = essayDetail.score != null ? essayDetail.score : 'N/A';
    
    // Derived or mock data
    const evalResult = essayDetail.evaluationResult || essayDetail.evaluation || {};
    const strengths = evalResult.strengths || ["Strong conceptual understanding of the topic.", "Clear articulation of main points."];
    const weakness = evalResult.weaknesses || ["Could provide more specific examples.", "Elaborate further on minor themes."];

    const columns = [
      { title: <span style={{ fontSize: 11, fontWeight: 800, color: '#888', letterSpacing: 0.5 }}>ATTEMPT #</span>, dataIndex: 'attempt', key: 'attempt', render: text => <a style={{ fontWeight: 600 }}>{text}</a> },
      { title: <span style={{ fontSize: 11, fontWeight: 800, color: '#888', letterSpacing: 0.5 }}>SCORE</span>, dataIndex: 'score', key: 'score', render: text => <span style={{ fontWeight: 700, color: '#111' }}>{text}</span> },
      {
        title: <span style={{ fontSize: 11, fontWeight: 800, color: '#888', letterSpacing: 0.5 }}>STATUS</span>, dataIndex: 'status', key: 'status', render: status => (
          status === 'Completed' ? <span style={{ backgroundColor: '#e6f7e6', color: '#52c41a', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Completed</span> :
            <span style={{ backgroundColor: '#f0f2f5', color: '#595959', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Pending</span>
        )
      },
      { title: <span style={{ fontSize: 11, fontWeight: 800, color: '#888', letterSpacing: 0.5 }}>DATE</span>, dataIndex: 'date', key: 'date', render: text => <span style={{ color: '#666', fontWeight: 500 }}>{text}</span> },
      {
        title: <span style={{ fontSize: 11, fontWeight: 800, color: '#888', letterSpacing: 0.5 }}>ACTION</span>, dataIndex: 'action', key: 'action', render: (text, record) => (
          <span style={{ color: '#1890ff', fontWeight: 700, cursor: 'pointer' }} onClick={() => handleWriteEssay(currentEssayId)}>{record.status === 'Completed' ? 'Review' : 'Continue Writing'}</span>
        )
      }
    ];

    const data = attempts.length > 0 ? attempts.map((atm, i) => ({
      key: i,
      attempt: `#${attempts.length - i}`,
      score: atm.score != null ? `${atm.score}/100` : '--',
      status: atm.status || 'Completed',
      date: atm.date ? new Date(atm.date).toLocaleDateString() : new Date().toLocaleDateString()
    })) : [
      { key: '1', attempt: '#1', score: finalScore !== 'N/A' ? `${finalScore}/100` : '--', status: finalScore !== 'N/A' ? 'Completed' : 'Pending', date: new Date().toLocaleDateString() },
    ];

    return (
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#111', marginBottom: 8 }}>{essayDetail.title || 'Essay Assignment'}</h1>
            <div style={{ color: '#666', fontSize: 15 }}>
              Review previous attempts and writing progress.
            </div>
          </div>
          <Button type="primary" style={{ backgroundColor: '#e6f4ff', color: '#1890ff', border: 'none', borderRadius: 20, fontWeight: 700, padding: '0 24px', height: 40 }} onClick={() => handleWriteEssay(currentEssayId)}>
            + New Essay Attempt
          </Button>
        </div>

        <Table columns={columns} dataSource={data} pagination={false} style={{ marginBottom: 32, borderRadius: 12, overflow: 'hidden', border: '1px solid #f0f0f0' }} />

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Writing Prompt Card */}
            <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <QuestionCircleOutlined style={{ color: '#1890ff', fontSize: 20 }} />
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: '#111' }}>Writing Prompt</h3>
              </div>
              <p style={{ margin: 0, color: '#555', fontSize: 15, lineHeight: 1.6 }}>
                {prompt}
              </p>
            </div>

            {/* Submitted Answer Card */}
            <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileTextOutlined style={{ color: '#1890ff', fontSize: 20 }} />
                  <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: '#111' }}>Submitted Answer</h3>
                </div>
                <div style={{ backgroundColor: '#f0f0f0', color: '#555', padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>Word Count: {wordCount}</div>
              </div>
              <p style={{ color: '#444', fontSize: 15, lineHeight: 1.8, marginBottom: 16, whiteSpace: 'pre-wrap' }}>
                {latestAnswer || <span style={{ color: '#aaa', fontStyle: 'italic' }}>No answer submitted yet.</span>}
              </p>
            </div>

          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Final Evaluation Card */}
            {finalScore !== 'N/A' && (
              <div style={{ backgroundColor: '#1890ff', borderRadius: 16, padding: 32, color: '#fff', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, marginBottom: 8, color: 'rgba(255,255,255,0.8)' }}>FINAL SCORE</div>
                <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1 }}>{finalScore}<span style={{ fontSize: 24, fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>/100</span></div>
                <div style={{ width: '100%', height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2, margin: '20px 0', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${finalScore}%`, backgroundColor: '#fff', borderRadius: 2 }}></div>
                </div>
              </div>
            )}

            {/* Feedback Summary */}
            <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <BulbOutlined style={{ color: '#fa8c16', fontSize: 18 }} />
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: '#111' }}>Feedback Summary</h3>
              </div>
              <div style={{ backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 8, padding: 16, marginBottom: 16 }}>
                <div style={{ color: '#52c41a', fontSize: 11, fontWeight: 800, marginBottom: 4, letterSpacing: 0.5 }}>STRENGTHS</div>
                <div style={{ color: '#333', fontSize: 14, lineHeight: 1.6 }}>
                  {typeof strengths === 'string' ? (
                     <ReactMarkdown>{strengths || ''}</ReactMarkdown>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: 16 }}>
                      {Array.isArray(strengths) && strengths.map((s, i) => <li key={i}>{typeof s === 'string' ? <ReactMarkdown>{s}</ReactMarkdown> : String(s)}</li>)}
                    </ul>
                  )}
                </div>
              </div>
              <div style={{ backgroundColor: '#fff1f0', border: '1px solid #ffa39e', borderRadius: 8, padding: 16 }}>
                <div style={{ color: '#f5222d', fontSize: 11, fontWeight: 800, marginBottom: 4, letterSpacing: 0.5 }}>AREA FOR IMPROVEMENT</div>
                <div style={{ color: '#333', fontSize: 14, lineHeight: 1.6 }}>
                  {typeof weakness === 'string' ? (
                     <ReactMarkdown>{weakness || ''}</ReactMarkdown>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: 16 }}>
                      {Array.isArray(weakness) && weakness.map((s, i) => <li key={i}>{typeof s === 'string' ? <ReactMarkdown>{s}</ReactMarkdown> : String(s)}</li>)}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Suggested Next Steps */}
            <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 24 }}>
              <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: '#111', marginBottom: 16 }}>Suggested Next Steps</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <BookOutlined style={{ color: '#1890ff', fontSize: 16, marginTop: 2 }} />
                  <div style={{ fontSize: 13, color: '#555', lineHeight: 1.4 }}>Review relevant topics in the document</div>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <PlayCircleOutlined style={{ color: '#1890ff', fontSize: 16, marginTop: 2 }} />
                  <div style={{ fontSize: 13, color: '#555', lineHeight: 1.4 }}>Reconstruct the essay logic</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // RENDER: VIEW: WRITING
  // -------------------------------------------------------------
  const renderWriting = () => {
    const prompt = essayDetail?.essay_content || essayDetail?.content || essayDetail?.question || essayDetail?.prompt || 'Write your essay here based on the document.';
    const wordCount = draftAnswer.split(/\s+/).filter(w => w.length > 0).length;

    return (
      <Spin spinning={loading}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#111', marginBottom: 32 }}>{essayDetail?.title || 'Essay Draft'}</h1>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

              <div style={{ backgroundColor: '#f8f9fa', borderRadius: 16, padding: '24px 32px' }}>
                <div style={{ color: '#1890ff', fontSize: 11, fontWeight: 800, letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' }}>Assignment Prompt</div>
                <p style={{ margin: 0, fontSize: 16, color: '#222', lineHeight: 1.6, fontWeight: 500 }}>
                  {prompt}
                </p>
              </div>

              <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 32, minHeight: 400, display: 'flex', flexDirection: 'column' }}>
                <div style={{ color: '#888', fontSize: 11, fontWeight: 800, letterSpacing: 0.5, marginBottom: 24, textTransform: 'uppercase' }}>Your Response</div>
                <textarea
                  value={draftAnswer}
                  onChange={(e) => setDraftAnswer(e.target.value)}
                  placeholder="Start writing your essay here..."
                  style={{ flex: 1, border: 'none', resize: 'none', fontSize: 16, color: '#333', lineHeight: 1.8, outline: 'none', fontFamily: 'inherit' }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: 16, marginTop: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#111' }}>Word count: <span style={{ color: '#1890ff' }}>{wordCount}</span></span>
                  </div>
                  <span style={{ color: '#1890ff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }} onClick={() => message.info('Draft saved locally.')}>Save Draft</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

              <div style={{ backgroundColor: '#f5f5f5', borderRadius: 16, padding: 32, textAlign: 'center' }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#333', textAlign: 'left', marginBottom: 24 }}>Writing Progress</div>

                <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto 24px', borderRadius: '50%', background: `conic-gradient(#1890ff 0% ${Math.min(100, (wordCount / 200) * 100)}%, #e8e8e8 0% 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 110, height: 110, backgroundColor: '#f5f5f5', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#111', lineHeight: 1 }}>{Math.min(100, Math.round((wordCount / 200) * 100))}%</div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#888', marginTop: 4 }}>TARGET</div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e8e8e8', paddingTop: 16 }}>
                  <span style={{ fontSize: 13, color: '#555', fontWeight: 600 }}>Status</span>
                  <span style={{ backgroundColor: '#ffd591', color: '#d46b08', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 800 }}>DRAFT</span>
                </div>
              </div>

              <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 24 }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 0.5, color: '#888', marginBottom: 16, textTransform: 'uppercase' }}>Submission Checklist</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {wordCount > 0 ? <CheckCircleOutlined style={{ color: '#1890ff', fontSize: 16 }} /> : <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid #d9d9d9' }}></div>}
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>Answer started</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {wordCount > 100 ? <CheckCircleOutlined style={{ color: '#1890ff', fontSize: 16 }} /> : <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid #d9d9d9' }}></div>}
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>Significant content</span>
                  </div>
                </div>
              </div>

              <Button type="primary" style={{ width: '100%', height: 50, borderRadius: 12, fontSize: 16, fontWeight: 700 }} onClick={submitEssayHandler} disabled={wordCount < 10}>
                Submit Essay ➣
              </Button>

            </div>
          </div>
        </div>
      </Spin>
    );
  };

  // -------------------------------------------------------------
  // RENDER: VIEW: RESULT
  // -------------------------------------------------------------
  const renderResult = () => {
    const finalScore = essayDetail?.evaluationResult?.score || essayDetail?.score || 80;
    
    const feedbackObj = typeof essayDetail?.evaluationResult?.feedback === 'object' 
        ? essayDetail.evaluationResult.feedback 
        : (essayDetail?.evaluationResult || {});
    
    // In case the properties are nested under detailed_feedback or similar
    const strengths = feedbackObj.strengths || essayDetail?.strengths || '';
    const pointsForGrowth = feedbackObj.points_for_growth || essayDetail?.points_for_growth || '';
    const enhancement = feedbackObj.enhancement || essayDetail?.enhancement || '';
    const prompt = essayDetail?.essay_content || essayDetail?.content || essayDetail?.question || essayDetail?.prompt || 'No specific prompt was provided for this essay.';

    return (
      <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', paddingBottom: 60 }}>
        {/* Large Circular Score */}
        <div style={{ margin: '40px auto 32px', width: 140, height: 140, borderRadius: '50%', border: '8px solid #1890ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: '#111' }}>{finalScore}%</div>
        </div>

        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#111', marginBottom: 12 }}>Essay Evaluated!</h1>
        <p style={{ color: '#666', fontSize: 16, maxWidth: 600, margin: '0 auto 32px', lineHeight: 1.6 }}>
          Review the precise breakdown of your writing performance below. We've highlighted your core strengths and provided a detailed roadmap for growth.
        </p>

        {/* Content Cards */}
        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Prompt Card */}
          <div style={{ backgroundColor: '#fafbfc', border: '1px solid #f0f0f0', borderRadius: 16, padding: 24, borderLeft: '4px solid #1890ff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: '#1890ff', fontWeight: 800, fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase' }}>
              <QuestionCircleOutlined style={{ fontSize: 14 }} /> <span>THE PROMPT</span>
            </div>
            <p style={{ margin: 0, fontSize: 15, color: '#333', fontStyle: 'italic', lineHeight: 1.6 }}>
              {prompt}
            </p>
          </div>
          
          {/* Submitted Answer Card */}
          <div style={{ backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 16, padding: 32, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#666', fontWeight: 800, fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase' }}>
              <FileTextOutlined style={{ fontSize: 16 }} /> <span>YOUR SUBMITTED ANSWER</span>
            </div>
            <p style={{ margin: 0, fontSize: 15, color: '#333', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {draftAnswer}
            </p>
          </div>

          {/* 2-Column Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
             {/* Key Strengths */}
             <div style={{ backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 16, padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#52c41a', fontWeight: 800, fontSize: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                  <CheckCircleOutlined style={{ fontSize: 16 }}/> <span>KEY STRENGTHS</span>
                </div>
                <div style={{ color: '#333', fontSize: 14, lineHeight: 1.6 }}>
                  <ReactMarkdown>{strengths}</ReactMarkdown>
                </div>
             </div>

             {/* Points For Growth */}
             <div style={{ backgroundColor: '#fff7e6', border: '1px solid #ffe58f', borderRadius: 16, padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#fa8c16', fontWeight: 800, fontSize: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                  <WarningOutlined style={{ fontSize: 16 }}/> <span>POINTS FOR GROWTH</span>
                </div>
                <div style={{ color: '#333', fontSize: 14, lineHeight: 1.6 }}>
                  <ReactMarkdown>{pointsForGrowth}</ReactMarkdown>
                </div>
             </div>
          </div>

          {/* Suggested Enhancement */}
          <div style={{ backgroundColor: '#f9fbfd', border: '1px dashed #d9d9d9', borderRadius: 16, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#555', fontWeight: 800, fontSize: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>
              <BulbOutlined style={{ fontSize: 16 }}/> <span>SUGGESTED ENHANCEMENT</span>
            </div>
            <div style={{ color: '#444', fontSize: 14, lineHeight: 1.6, paddingBottom: 16 }}>
              <ReactMarkdown>{enhancement}</ReactMarkdown>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 40 }}>
          <Button type="primary" icon={<EditOutlined />} style={{ borderRadius: 8, fontWeight: 600, height: 40, padding: '0 24px' }} onClick={() => setView('writing')}>Edit Draft</Button>
          <Button style={{ backgroundColor: '#f0f0f0', border: 'none', borderRadius: 8, fontWeight: 600, height: 40, padding: '0 24px' }} onClick={() => setView('overview')}><ClockCircleOutlined /> View Overview</Button>
          <Button type="text" style={{ fontWeight: 600, height: 40, color: '#555' }} onClick={() => setView('all')}><AppstoreOutlined /> Back to Dashboard</Button>
        </div>
      </div>
    );
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sider width={260} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 24, marginBottom: 8 }}>
          <div style={{ backgroundColor: '#1890ff', color: 'white', padding: 8, borderRadius: 8, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <BookOutlined style={{ fontSize: 18 }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, color: '#111', lineHeight: 1.2 }}>Documind</div>
            <div style={{ fontSize: 12, color: '#888', fontWeight: 500 }}>AI Learning Partner</div>
          </div>
        </div>
        <Menu
          mode="inline"
          selectedKeys={['4']}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0, padding: '0 16px', fontWeight: 500 }}
        />
      </Sider>

      {/* Main Layout */}
      <Layout style={{ backgroundColor: '#fafbfc' }}>
        {/* Header Breadcrumb */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', backgroundColor: '#fff', borderBottom: '1px solid #f0f0f0'
        }}>
          <div style={{ color: '#888', fontSize: 14, fontWeight: 500 }}>
            {view === 'all' && (
              <>Essay <span style={{ margin: '0 8px' }}>&rsaquo;</span> <span style={{ color: '#555' }}>All essays</span></>
            )}
            {view !== 'all' && (
              <>
                <span onClick={() => { navigate('/essay'); setView('all'); }} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#888'}>Essay</span>
                <span style={{ margin: '0 8px' }}>&rsaquo;</span>
                <span style={{ color: '#555' }}>{essayDetail?.essay_title || essayDetail?.title || 'Essay Context'}</span>
              </>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Input
              prefix={<SearchOutlined style={{ color: '#bfbfbf', fontSize: 16 }} />}
              placeholder="Search in document..."
              style={{ width: 300, borderRadius: 8, backgroundColor: '#f5f5f5', border: 'none', padding: '8px 16px' }}
            />
            <Badge dot color="#1890ff" offset={[-2, 2]}>
              <BellOutlined style={{ fontSize: 20, color: '#555', cursor: 'pointer' }} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow trigger={['click']}>
              <Avatar size="default" style={{ backgroundColor: '#dce8fc', color: '#1890ff', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>JD</Avatar>
            </Dropdown>
          </div>
        </div>

        {/* Content */}
        <Content style={{ padding: 40, height: 'calc(100vh - 73px)', overflowY: 'auto' }}>
          {view === 'all' && renderAllEssays()}
          {view === 'overview' && renderOverview()}
          {view === 'writing' && renderWriting()}
          {view === 'result' && renderResult()}
        </Content>
      </Layout>
    </Layout>
  );
};

export default EssayPage;
