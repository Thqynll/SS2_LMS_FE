import React, { useState, useEffect, useCallback } from 'react';
import {
  useNavigate,
  useSearchParams } from 'react-router-dom';
import { Layout,
  Menu,
  Input,
  Button,
  Table,
  Badge,
  Avatar,
  Dropdown,
  Progress,
  Modal,
  Radio,
  Space,
  Select,
  Popconfirm,
  message,
  Skeleton } from 'antd';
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
  ClockCircleOutlined,
  FlagFilled,
  CheckCircleFilled,
  CloseCircleFilled,
  DownloadOutlined,
  ShareAltOutlined,
  InfoCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  RedoOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FilterOutlined,
  PlusOutlined,
  EyeOutlined,
  DeleteOutlined,
  DownOutlined,
  UpOutlined,
  LeftOutlined,
  BuildOutlined
} from '@ant-design/icons';

import { getQuizzes, getQuizById, deleteQuiz, submitQuiz, getQuizAttempts, generateQuiz, getDocumentList } from '../api/axiosClient';

const { Sider, Content } = Layout;

// Define default document-level color schemes mapping
const getDocIcon = (type) => {
    switch (type?.toLowerCase()) {
        case 'pdf': return <FilePdfOutlined style={{ color: '#1890ff', fontSize: '20px' }} />;
        case 'docx':
        case 'doc': return <FileWordOutlined style={{ color: '#fa8c16', fontSize: '20px' }} />;
        case 'txt': return <FileTextOutlined style={{ color: '#52c41a', fontSize: '20px' }} />;
        default: return <FileTextOutlined style={{ color: '#1890ff', fontSize: '20px' }} />;
    }
};

const QuizPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const urlQuizId = searchParams.get('id');
    const [view, setView] = useState(urlQuizId ? 'overview' : 'all'); // 'all', 'overview', 'taking', 'result'
    
    // Data list states
    const [documentsWithQuizzes, setDocumentsWithQuizzes] = useState([]);
    const [loadingList, setLoadingList] = useState(true);
    const [expandedDocs, setExpandedDocs] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('All Document');
    const [statusFilter, setStatusFilter] = useState('All Status');

    // Single quiz active state
    const [activeQuizId, setActiveQuizId] = useState(null);
    
    // Quiz View States
    const [quizDetail, setQuizDetail] = useState(null);
    const [quizAttempts, setQuizAttempts] = useState([]);
    
    // Take Quiz States
    const [answers, setAnswers] = useState({});
    const [flags, setFlags] = useState({});
    const [resultData, setResultData] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);

    // Sidebar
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

    // ============================================
    // FETCH LIST
    // ============================================
    const fetchQuizzesList = useCallback(async () => {
        setLoadingList(true);
        try {
            const params = { page: 1, page_size: 50 };
            if (searchTerm) params.search = searchTerm;
            if (typeFilter !== 'All Document') params.file_type = typeFilter;
            if (statusFilter !== 'All Status') params.status = statusFilter;

            // Fetch both documents and quizzes to ensure we show documents that have no quizzes yet
            const [docsData, quizzesData] = await Promise.all([
                getDocumentList(params).catch(() => ({ documents: [] })),
                getQuizzes(params).catch(() => ({ documents: [] }))
            ]);
            
            const documents = docsData?.documents || (Array.isArray(docsData) ? docsData : []);
            let quizzesArray = Array.isArray(quizzesData) ? quizzesData : (quizzesData?.quizzes || quizzesData?.documents || quizzesData?.items || []);
            
            const groupedQuizzes = {};
            quizzesArray.forEach(q => {
               const docId = q.document_id;
               if (!groupedQuizzes[docId]) groupedQuizzes[docId] = [];
               
               // In case API returns grouped items
               if (q.quizzes && Array.isArray(q.quizzes)) {
                   groupedQuizzes[docId] = q.quizzes;
               } else {
                   // In case API returns flat quizzes
                   groupedQuizzes[docId].push(q);
               }
            });

            const merged = documents.map(doc => ({
                document_id: doc.document_id,
                document_name: doc.file_name || doc.document_name || "Document",
                file_type: doc.file_type || "pdf",
                upload_date: doc.upload_date,
                quizzes: groupedQuizzes[doc.document_id] || []
            }));

            // Include quizzes whose documents were not returned in the first page of getDocumentList
            Object.keys(groupedQuizzes).forEach(dId => {
                const docIdInt = parseInt(dId, 10);
                if (docIdInt && !merged.find(m => m.document_id === docIdInt)) {
                    merged.push({
                        document_id: docIdInt,
                        document_name: `Document ${dId}`,
                        file_type: "pdf",
                        upload_date: new Date().toISOString(),
                        quizzes: groupedQuizzes[dId]
                    });
                }
            });

            // Filter out documents with no quizzes (Optional: only show generated quizzes, but we might want to let them generate new ones from existing docs, so keep them)
            setDocumentsWithQuizzes(merged);
            
            // Auto expand first doc if no expanded states exist
            if (merged.length > 0) {
                setExpandedDocs(prev => {
                    if (Object.keys(prev).length === 0) {
                        return { [merged[0].document_id]: true };
                    }
                    return prev;
                });
            }
        } catch (err) {
            console.error(err);
            message.error("Failed to load quizzes list.");
        } finally {
            setLoadingList(false);
        }
    }, [searchTerm, typeFilter, statusFilter]);

    useEffect(() => {
        if (view === 'all') {
            fetchQuizzesList();
        }
    }, [fetchQuizzesList, view]);

    // ============================================
    // HANDLERS
    // ============================================
    const handleToggleExpand = (docId) => {
        setExpandedDocs(prev => ({ ...prev, [docId]: !prev[docId] }));
    };

    const handleCreateQuiz = async (docId) => {
        if (!docId) {
            navigate('/my-documents');
            return;
        }
        try {
            message.loading({ content: 'Generating quiz...', key: 'genQuiz' });
            await generateQuiz(docId, 5, 'MEDIUM');
            message.success({ content: 'Quiz generated successfully!', key: 'genQuiz' });
            fetchQuizzesList();
        } catch (error) {
            console.error(error);
            message.error({ content: 'Failed to generate quiz.', key: 'genQuiz' });
        }
    };

    const handleDeleteQuiz = async (quizId) => {
        try {
            await deleteQuiz(quizId);
            message.success("Quiz deleted.");
            fetchQuizzesList();
        } catch(e) {
            message.error("Failed to delete quiz.");
        }
    };

    const handleViewQuiz = async (quizId) => {
        setActiveQuizId(quizId);
        try {
            // Load detail
            const qDetail = await getQuizById(quizId);
            setQuizDetail(qDetail);
            // Load attempts
            const atts = await getQuizAttempts(quizId);
            setQuizAttempts(atts?.attempts || []);
            setView('overview');
        } catch(e) {
            message.error("Failed to load quiz details.");
        }
    };

    // Auto-load quiz if provided in URL parameter directly
    useEffect(() => {
        if (urlQuizId && view === 'overview' && activeQuizId !== parseInt(urlQuizId, 10)) {
            handleViewQuiz(parseInt(urlQuizId, 10));
        } else if (!urlQuizId && view !== 'all' && view !== 'taking' && view !== 'result') {
            setView('all');
        }
    }, [urlQuizId]);

    const handleStartTakeQuiz = () => {
        if (!quizDetail) return;
        setAnswers({});
        setFlags({});
        setResultData(null);
        
        const estTime = quizDetail.estimated_time || 0; // in minutes
        setTimeLeft(estTime > 0 ? estTime * 60 : null);
        
        setView('taking');
    };

    const handleSubmitAutomatic = async () => {
        message.warning("Time is up! Submitting your answers automatically...");
        const submitPayload = Object.keys(answers).map(qId => ({
            question_id: parseInt(qId, 10),
            selected_option_id: answers[qId]
        }));
        try {
            const res = await submitQuiz(quizDetail.quiz_id, submitPayload);
            setResultData(res);
            setView('result');
        } catch(e) {
            message.error("Failed to submit answers automatically.");
        }
    };

    useEffect(() => {
        if (view === 'taking' && timeLeft !== null) {
            if (timeLeft > 0) {
                const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
                return () => clearTimeout(timerId);
            } else if (timeLeft === 0) {
                handleSubmitAutomatic();
            }
        }
    }, [view, timeLeft, answers]);

    const formatTime = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleSubmitConfirm = () => {
        Modal.confirm({
            title: 'Submit Quiz',
            content: 'Are you sure you want to submit your answers? You cannot change them after submitting.',
            onOk: async () => {
                const submitPayload = Object.keys(answers).map(qId => ({
                    question_id: parseInt(qId, 10),
                    selected_option_id: answers[qId]
                }));
                try {
                    const res = await submitQuiz(quizDetail.quiz_id, submitPayload);
                    setResultData(res);
                    setView('result');
                } catch(e) {
                    message.error("Failed to submit answers.");
                }
            },
            okText: 'Submit',
            cancelText: 'Cancel',
            centered: true
        });
    };

    // ============================================
    // RENDER: ALL QUIZZES
    // ============================================
    const renderAllQuizzes = () => {
        return (
            <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, color: '#111', marginBottom: '8px' }}>
                            All Quizzes
                        </h1>
                        <div style={{ color: '#666', fontSize: '15px' }}>
                            Browse and manage quizzes generated from your documents.
                        </div>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => handleCreateQuiz(null)} style={{ borderRadius: '8px', fontWeight: 600, height: '40px', padding: '0 20px', fontSize: '14px' }}>
                        Generate New Quiz
                    </Button>
                </div>

                {/* Filter toolbar */}
                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    backgroundColor: '#fff', 
                    padding: '16px 20px', 
                    borderRadius: '12px',
                    border: '1px solid #f0f0f0',
                    marginBottom: '24px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        <Input 
                            prefix={<FilterOutlined style={{ color: '#bfbfbf' }} />}
                            placeholder="Filter by name..."
                            style={{ width: '240px', borderRadius: '6px', border: 'none', backgroundColor: '#f5f5f5', padding: '6px 12px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 800, color: '#555', letterSpacing: '0.5px' }}>DOCUMENT TYPE</span>
                            <Select
                                value={typeFilter}
                                onChange={(v) => setTypeFilter(v)}
                                bordered={false}
                                options={[
                                    { value: 'All Document', label: <span style={{fontWeight: 600}}>All Document</span> },
                                    { value: 'pdf', label: <span style={{fontWeight: 600}}>PDF</span> },
                                    { value: 'docx', label: <span style={{fontWeight: 600}}>DOCX</span> },
                                    { value: 'txt', label: <span style={{fontWeight: 600}}>TXT</span> },
                                ]}
                                style={{ minWidth: 120, marginLeft: '-8px' }}
                            />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 800, color: '#555', letterSpacing: '0.5px' }}>STATUS</span>
                            <Select
                                value={statusFilter}
                                onChange={(v) => setStatusFilter(v)}
                                bordered={false}
                                options={[
                                    { value: 'All Status', label: <span style={{fontWeight: 600}}>All Status</span> },
                                    { value: 'COMPLETED', label: <span style={{fontWeight: 600}}>Completed</span> },
                                    { value: 'PROCESSING', label: <span style={{fontWeight: 600}}>Processing</span> },
                                    { value: 'FAILED', label: <span style={{fontWeight: 600}}>Failed</span> },
                                ]}
                                style={{ minWidth: 120, marginLeft: '-8px' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', padding: '8px 16px', backgroundColor: '#f5f5f5', borderRadius: '6px', fontWeight: 600, fontSize: '13px', color: '#222' }}>
                        Newest first <DownOutlined style={{ fontSize: '10px' }} />
                    </div>
                </div>

                {/* List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {loadingList && <Skeleton active />}
                    {!loadingList && documentsWithQuizzes.map(docGroup => {
                        const isExpanded = expandedDocs[docGroup.document_id];
                        // Get document details fallback
                        const docName = docGroup.document_name || "Document";
                        const docDate = docGroup.upload_date ? new Date(docGroup.upload_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown Date';
                        const quizzesCount = (docGroup.quizzes || []).length;
                        
                        return (
                            <div key={docGroup.document_id} style={{
                                backgroundColor: '#fff',
                                borderRadius: '12px',
                                border: '1px solid #f0f0f0',
                                padding: '24px'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                        <div style={{
                                            width: '48px', height: '48px', borderRadius: '12px',
                                            backgroundColor: '#f5f8ff', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            {getDocIcon(docGroup.file_type)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 800, fontSize: '16px', color: '#111', marginBottom: '4px' }}>
                                                {docName}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <span style={{ color: '#888', fontSize: '13px', fontWeight: 500 }}><CalendarOutlined style={{ marginRight: '4px' }} /> {docDate}</span>
                                                <span style={{ backgroundColor: '#e6f4ff', color: '#1890ff', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>
                                                    {quizzesCount} QUIZ{quizzesCount !== 1 ? 'ZES' : ''}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <Button type="primary" onClick={() => handleCreateQuiz(docGroup.document_id)} style={{ borderRadius: '6px', fontWeight: 600 }}>Generate New Quiz</Button>
                                        <Button 
                                            icon={isExpanded ? <UpOutlined style={{fontSize: '12px'}}/> : <DownOutlined style={{fontSize: '12px'}}/>} 
                                            onClick={() => handleToggleExpand(docGroup.document_id)}
                                            style={{ backgroundColor: isExpanded ? '#1890ff' : '#f5f5f5', color: isExpanded ? '#fff' : '#555', border: 'none', borderRadius: '50%', width: '32px', height: '32px', padding: 0 }}
                                        />
                                    </div>
                                </div>

                                {isExpanded && quizzesCount > 0 && (
                                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {docGroup.quizzes.map((quiz, qIdx) => {
                                            const status = (quiz.status || 'COMPLETED').toUpperCase();
                                            const questionsStr = quiz.estimated_time || quiz.questions_count || '...';
                                            
                                            // Fallback logic for scores (if backend returns attempts history embedded or separate field)
                                            // For dummy visual matching matching the provided image:
                                            const highestScore = quiz.highest_score;
                                            
                                            let badgeBg, badgeColor, badgeLabel;
                                            if (status === 'COMPLETED') { badgeBg = '#f6ffed'; badgeColor = '#52c41a'; badgeLabel = 'Completed'; }
                                            else if (status === 'PROCESSING') { badgeBg = '#e6f7ff'; badgeColor = '#1890ff'; badgeLabel = 'Processing'; }
                                            else { badgeBg = '#fff1f0'; badgeColor = '#f5222d'; badgeLabel = 'Failed'; }

                                            return (
                                                <div key={quiz.quiz_id || quiz.id || qIdx} style={{
                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                                                    padding: '16px 20px', backgroundColor: '#fafbfc', borderRadius: '8px', border: '1px solid #f0f0f0'
                                                }}>
                                                    <div>
                                                        <div style={{ fontWeight: 700, fontSize: '14px', color: '#222', marginBottom: '4px' }}>
                                                            {quiz.title || `Quiz ${qIdx + 1}`}
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#888', fontSize: '12px' }}>
                                                            <span><ClockCircleOutlined /> Last opened: {quiz.last_opened ? new Date(quiz.last_opened).toTimeString().substring(0,5) : 'N/A'}</span>
                                                            <span><BookOutlined /> {questionsStr} Questions</span>
                                                        </div>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <span style={{ backgroundColor: badgeBg, color: badgeColor, padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                                                                {badgeLabel}
                                                            </span>
                                                            {status === 'FAILED' && (
                                                                <Button type="link" danger icon={<RedoOutlined />} style={{ padding: 0, fontWeight: 700, fontSize: '12px' }} onClick={() => handleCreateQuiz(docGroup.document_id)}>Retry</Button>
                                                            )}
                                                            {status === 'COMPLETED' && (
                                                                <span style={{ color: '#1890ff', fontWeight: 700, fontSize: '13px' }}>
                                                                    {typeof highestScore !== 'undefined' ? `${highestScore}% Score` : `-- Score`}
                                                                </span>
                                                            )}
                                                            {status === 'PROCESSING' && (
                                                                <span style={{ color: '#ccc', fontWeight: 700, fontSize: '13px' }}>-- Score</span>
                                                            )}
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#888' }}>
                                                            <EyeOutlined style={{ cursor: 'pointer', fontSize: '16px' }} onClick={() => handleViewQuiz(quiz.quiz_id || quiz.id)} />
                                                            <EditOutlined style={{ cursor: 'pointer', fontSize: '16px' }} />
                                                            <Popconfirm title="Delete quiz?" onConfirm={() => handleDeleteQuiz(quiz.quiz_id || quiz.id)} okText="Yes" cancelText="No">
                                                                <DeleteOutlined style={{ cursor: 'pointer', fontSize: '16px' }} />
                                                            </Popconfirm>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // ============================================
    // RENDER: OVERVIEW
    // ============================================
    const renderOverview = () => {
        if (!quizDetail) return null;
        
        const questionsCount = quizDetail.questions?.length || 0;
        const difficultyColors = { EASY: '#52c41a', MEDIUM: '#faad14', HARD: '#f5222d' };
        const diffColor = difficultyColors[(quizDetail.difficulty || 'MEDIUM').toUpperCase()] || '#1890ff';
        const bestScore = quizAttempts.length > 0 ? Math.max(...quizAttempts.map(a => a.score || 0)) : null;

        return (
            <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ marginBottom: '24px' }}>
                     <Button type="link" icon={<LeftOutlined />} onClick={() => { setSearchParams({}); setView('all'); }} style={{ padding: 0, color: '#888', fontWeight: 600 }}>Back to All Quizzes</Button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: '#111', marginBottom: '8px' }}>
                            {quizDetail.title}
                        </h1>
                        <p style={{ color: '#888', margin: 0, fontSize: '14px', maxWidth: '600px', lineHeight: 1.6 }}>
                            {quizDetail.description || 'Review your quiz performance and take another attempt.'}
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Button type="primary" size="large" onClick={handleStartTakeQuiz} style={{ borderRadius: '8px', fontWeight: 600 }}>Take Quiz</Button>
                    </div>
                </div>

                {/* Quiz Info Stats */}
                <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 140, backgroundColor: '#fff', borderRadius: 12, border: '1px solid #f0f0f0', padding: '20px' }}>
                        <div style={{ fontSize: 12, color: '#888', fontWeight: 700, marginBottom: 6 }}>QUESTIONS</div>
                        <div style={{ fontSize: 24, fontWeight: 800, color: '#111' }}>{questionsCount}</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 140, backgroundColor: '#fff', borderRadius: 12, border: '1px solid #f0f0f0', padding: '20px' }}>
                        <div style={{ fontSize: 12, color: '#888', fontWeight: 700, marginBottom: 6 }}>DIFFICULTY</div>
                        <span style={{ backgroundColor: diffColor + '18', color: diffColor, fontWeight: 800, fontSize: 14, padding: '4px 14px', borderRadius: 20 }}>
                            {(quizDetail.difficulty || 'MEDIUM').toUpperCase()}
                        </span>
                    </div>
                    <div style={{ flex: 1, minWidth: 140, backgroundColor: '#fff', borderRadius: 12, border: '1px solid #f0f0f0', padding: '20px' }}>
                        <div style={{ fontSize: 12, color: '#888', fontWeight: 700, marginBottom: 6 }}>EST. TIME</div>
                        <div style={{ fontSize: 24, fontWeight: 800, color: '#111' }}>{quizDetail.estimated_time ? `${quizDetail.estimated_time} min` : '—'}</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 140, backgroundColor: '#fff', borderRadius: 12, border: '1px solid #f0f0f0', padding: '20px' }}>
                        <div style={{ fontSize: 12, color: '#888', fontWeight: 700, marginBottom: 6 }}>BEST SCORE</div>
                        <div style={{ fontSize: 24, fontWeight: 800, color: bestScore !== null ? (bestScore >= 80 ? '#52c41a' : '#faad14') : '#ccc' }}>
                            {bestScore !== null ? `${bestScore}%` : '—'}
                        </div>
                    </div>
                </div>

                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
                    Attempt History ({quizAttempts.length} {quizAttempts.length === 1 ? 'attempt' : 'attempts'})
                </h3>
                {quizAttempts.length === 0 ? (
                    <div style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid #f0f0f0', padding: '40px', textAlign: 'center', color: '#999', marginBottom: '40px' }}>
                        No attempts yet. Click "Take Quiz" to start your first attempt!
                    </div>
                ) : (
                    <Table
                        dataSource={quizAttempts.map((a, i) => ({ ...a, key: a.attempt_id, attemptIdx: i + 1 }))}
                        pagination={false}
                        style={{ marginBottom: '40px', border: '1px solid #f0f0f0', borderRadius: '12px', overflow: 'hidden' }}
                        columns={[
                            { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>ATTEMPT #</span>, dataIndex: 'attemptIdx', key: 'attemptIdx', render: t => <span style={{ fontWeight: 600, color: '#444' }}>{t}</span> },
                            { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>SCORE (%)</span>, dataIndex: 'score', key: 'score', render: (s, record) => {
                                const calcedPct = (record.score !== undefined && record.score <= 10) ? Math.round((record.score / 10) * 100) : record.score;
                                return <span style={{ padding: '4px 12px', backgroundColor: calcedPct >= 80 ? '#f6ffed' : '#fff7e6', color: calcedPct >= 80 ? '#52c41a' : '#faad14', borderRadius: '20px', fontWeight: 600, fontSize: '13px' }}>{calcedPct}%</span>;
                            } },
                            { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>STATUS</span>, dataIndex: 'status', key: 'status', render: s => <span style={{ color: s === 'COMPLETED' ? '#52c41a' : '#888', fontWeight: 600, fontSize: '13px' }}>{s || 'COMPLETED'}</span> },
                            { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>DATE</span>, dataIndex: 'completed_at', key: 'completed_at', render: t => <span style={{ color: '#666' }}>{t ? new Date(t).toLocaleDateString() : '—'}</span> },
                            { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>ACTION</span>, key: 'action', align: 'right', render: () => <Button type="link" style={{ fontWeight: 600 }}>Review</Button> }
                        ]}
                    />
                )}
            </div>
        );
    };

    // ============================================
    // RENDER: TAKING QUIZ
    // ============================================
    const renderTaking = () => {
        if (!quizDetail || !quizDetail.questions) return null;
        const questions = quizDetail.questions;
        const answeredCount = Object.keys(answers).length;
        const percent = Math.round((answeredCount / questions.length) * 100);

        return (
            <div style={{ display: 'flex', padding: '32px 40px', gap: '32px', maxWidth: '1200px', margin: '0 auto', background: '#fafbfc', minHeight: '100%' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ marginBottom: '16px' }}>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, marginBottom: '8px' }}>{quizDetail.title}</h2>
                        <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>Select the most appropriate answer for each question below.</p>
                    </div>

                    {questions.map((q, i) => (
                        <div key={q.question_id} style={{
                            backgroundColor: '#fff',
                            borderRadius: '12px',
                            border: '1px solid #f0f0f0',
                            padding: '24px',
                        }}>
                            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                    <div style={{
                                        width: '32px', height: '32px', borderRadius: '8px',
                                        backgroundColor: '#1890ff', color: '#fff', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                                    }}>
                                        {i + 1}
                                    </div>
                                    <div
                                        style={{ color: flags[q.question_id] ? '#faad14' : '#d9d9d9', cursor: 'pointer', fontSize: '16px' }}
                                        onClick={() => setFlags(prev => ({ ...prev, [q.question_id]: !prev[q.question_id] }))}
                                    >
                                        <FlagFilled />
                                    </div>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '15px', color: '#111', paddingTop: '6px', lineHeight: '1.4' }}>
                                    {q.content}
                                </div>
                            </div>

                            <Radio.Group
                                onChange={(e) => setAnswers(prev => ({ ...prev, [q.question_id]: e.target.value }))}
                                value={answers[q.question_id]}
                                style={{ width: '100%', paddingLeft: '48px' }}
                            >
                                <Space direction="vertical" style={{ width: '100%', gap: '12px' }}>
                                    {q.options.map(opt => (
                                        <div key={opt.option_id} onClick={() => setAnswers(prev => ({ ...prev, [q.question_id]: opt.option_id }))} style={{
                                            padding: '12px 16px',
                                            border: answers[q.question_id] === opt.option_id ? '1px solid #1890ff' : '1px solid #e8e8e8',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}>
                                            <Radio value={opt.option_id} style={{ fontWeight: 500, color: '#444' }}>{opt.content}</Radio>
                                        </div>
                                    ))}
                                </Space>
                            </Radio.Group>
                        </div>
                    ))}
                </div>

                <div style={{ width: '320px', flexShrink: 0, position: 'sticky', top: '24px', alignSelf: 'flex-start' }}>
                    <div style={{
                        backgroundColor: '#fff',
                        borderRadius: '12px',
                        border: '1px solid #f0f0f0',
                        padding: '24px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '13px', color: '#888', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase', margin: 0 }}>Quiz Progress</h3>
                            {timeLeft !== null && (
                                <div style={{ 
                                    fontSize: '16px', fontWeight: 800, 
                                    color: timeLeft < 60 ? '#f5222d' : '#1890ff',
                                    backgroundColor: timeLeft < 60 ? '#fff1f0' : '#e6f7ff',
                                    padding: '4px 10px', borderRadius: '8px'
                                }}>
                                    {formatTime(timeLeft)}
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                            <div>
                                <div style={{ fontSize: '12px', color: '#888', fontWeight: 600, marginBottom: '4px' }}>Answered</div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#111' }}>{String(answeredCount).padStart(2, '0')} <span style={{ color: '#ccc', fontSize: '16px' }}>/ {questions.length.toString().padStart(2, '0')}</span></div>
                            </div>
                            <div>
                                <div style={{ fontSize: '12px', color: '#888', fontWeight: 600, marginBottom: '4px' }}>Unanswered</div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#1890ff' }}>{String(questions.length - answeredCount).padStart(2, '0')}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, color: '#888', marginBottom: '4px' }}>
                            <span>Completion</span>
                            <span style={{ color: '#1890ff' }}>{percent}%</span>
                        </div>
                        <Progress percent={percent} showInfo={false} strokeColor="#1890ff" style={{ marginBottom: '32px' }} />

                        <div style={{ fontSize: '13px', fontWeight: 800, color: '#111', marginBottom: '16px' }}>Question Navigator</div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', marginBottom: '32px' }}>
                            {questions.map((q, i) => (
                                <div key={q.question_id} style={{ position: 'relative' }}>
                                    <div style={{
                                        aspectRatio: '1',
                                        borderRadius: '6px',
                                        backgroundColor: answers[q.question_id] ? '#1890ff' : '#fff',
                                        border: answers[q.question_id] ? '1px solid #1890ff' : '1px solid #d9d9d9',
                                        color: answers[q.question_id] ? '#fff' : '#888',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: 700, fontSize: '14px'
                                    }}>
                                        {i + 1}
                                    </div>
                                    {flags[q.question_id] && (
                                        <div style={{ position: 'absolute', top: -5, right: -5, color: '#faad14', backgroundColor: '#fff', borderRadius: '50%', padding: '1px', display: 'flex' }}>
                                            <FlagFilled style={{ fontSize: '10px' }} />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <Button type="primary" size="large" block style={{ borderRadius: '8px', fontWeight: 700, height: '44px' }} onClick={handleSubmitConfirm}>
                            Submit Quiz
                        </Button>
                        <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '11px', color: '#bbb' }}>
                            🔒 Answers are automatically saved
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // ============================================
    // RENDER: RESULT
    // ============================================
    const renderResult = () => {
        if (!resultData || !quizDetail) return null;
        
        const correctCount = resultData.correct_answers || 0;
        const total = resultData.total_questions || 1;
        const percent = Math.round((correctCount / total) * 100);
        
        const resMap = {};
        resultData.result.forEach(r => resMap[r.question_id] = r);

        return (
            <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '40px' }}>
                    <Progress
                        type="circle"
                        percent={percent}
                        size={160}
                        strokeWidth={8}
                        strokeColor="#1890ff"
                        format={() => (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ fontSize: '32px', fontWeight: 800, color: '#111', lineHeight: 1 }}>{percent}%</div>
                                <div style={{ fontSize: '12px', fontWeight: 600, color: '#888', marginTop: '4px' }}>{correctCount}/{total} Correct</div>
                            </div>
                        )}
                    />

                    <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#111', marginTop: '24px', marginBottom: '12px' }}>
                        Quiz Completed!
                    </h2>
                    <p style={{ color: '#666', textAlign: 'center', maxWidth: '420px', lineHeight: '1.6', margin: 0 }}>
                        Great job! Review your answers below to strengthen your knowledge.
                    </p>
                </div>

                <div style={{ marginBottom: '40px' }}>
                    <h3 style={{ borderLeft: '4px solid #1890ff', paddingLeft: '12px', fontSize: '18px', fontWeight: 800, marginBottom: '24px' }}>
                        Question Review
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {quizDetail.questions.map((q, i) => {
                            const resObj = resMap[q.question_id] || {};
                            return (
                                <div key={q.question_id} style={{
                                    backgroundColor: '#fff',
                                    borderRadius: '12px',
                                    border: '1px solid #f0f0f0',
                                    padding: '24px'
                                }}>
                                    <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                                        <div style={{
                                            width: '32px', height: '32px', borderRadius: '8px',
                                            backgroundColor: '#1890ff', color: '#fff', display: 'flex',
                                            alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                                        }}>
                                            {i + 1}
                                        </div>
                                        <div style={{ fontWeight: 700, fontSize: '15px', color: '#111', paddingTop: '6px', lineHeight: '1.4' }}>
                                            {q.content}
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '48px', marginBottom: '24px' }}>
                                        {q.options.map(opt => {
                                            let isSelected = opt.option_id === resObj.user_selected_option_id;
                                            let isCorrectObj = opt.option_id === resObj.correct_option_id;

                                            let bdColor = '#e8e8e8';
                                            let bgColor = '#fff';
                                            let textColor = '#444';
                                            let icon = null;

                                            if (isCorrectObj) {
                                                bdColor = '#52c41a';
                                                bgColor = '#f6ffed';
                                                textColor = '#52c41a';
                                                icon = <CheckCircleFilled style={{ color: '#52c41a', fontSize: '18px' }} />;
                                            } else if (isSelected && !isCorrectObj) {
                                                bdColor = '#f5222d';
                                                bgColor = '#fff1f0';
                                                textColor = '#f5222d';
                                                icon = <CloseCircleFilled style={{ color: '#f5222d', fontSize: '18px' }} />;
                                            }

                                            return (
                                                <div key={opt.option_id} style={{
                                                    padding: '12px 16px',
                                                    border: `1px solid ${bdColor}`,
                                                    borderRadius: '8px',
                                                    backgroundColor: bgColor,
                                                    color: textColor,
                                                    fontWeight: (isCorrectObj || isSelected) ? 700 : 500,
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center'
                                                }}>
                                                    <span>{opt.content}</span>
                                                    {icon}
                                                </div>
                                            )
                                        })}
                                    </div>

                                    {resObj.explanation && (
                                        <div style={{ paddingLeft: '48px' }}>
                                            <div style={{
                                                backgroundColor: '#f9fafb',
                                                borderRadius: '8px',
                                                padding: '16px',
                                                border: '1px solid #f0f0f0'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1890ff', fontWeight: 700, fontSize: '12px', marginBottom: '8px' }}>
                                                    <InfoCircleOutlined /> EXPLANATION
                                                </div>
                                                <div style={{ color: '#555', fontSize: '13px', lineHeight: '1.6' }}>
                                                    {resObj.explanation}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '40px' }}>
                    <Button type="primary" size="large" icon={<RedoOutlined />} onClick={handleStartTakeQuiz} style={{ borderRadius: '8px', fontWeight: 600, padding: '0 32px' }}>
                        Retake Quiz
                    </Button>
                    <Button size="large" icon={<AppstoreOutlined />} onClick={() => { setSearchParams({}); setView('all'); }} style={{ borderRadius: '8px', fontWeight: 600, padding: '0 32px', backgroundColor: '#f0f2f5', border: 'none' }}>
                        Back to All Quizzes
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <Layout style={{ height: '100vh', overflow: 'hidden' }}>
            <Sider width={260} theme="light" style={{ borderRight: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '24px', marginBottom: '8px' }}>
                    <div style={{ backgroundColor: '#1890ff', color: 'white', padding: '8px', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <BookOutlined style={{ fontSize: '18px' }} />
                    </div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: '18px', color: '#111', lineHeight: '1.2' }}>Documind</div>
                        <div style={{ fontSize: '12px', color: '#888', fontWeight: 500 }}>AI Learning Partner</div>
                    </div>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    <Menu
                        mode="inline"
                        defaultSelectedKeys={['3']}
                        items={menuItems}
                        onClick={handleMenuClick}
                        style={{ borderRight: 0, padding: '0 16px', fontWeight: 500 }}
                    />
                </div>
            </Sider>
            <Layout style={{ backgroundColor: '#fff', display: 'flex', flexDirection: 'column' }}>
                {/* Dynamic Top Bar */}
                {view === 'taking' ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '1px solid #f0f0f0' }}>
                        <div style={{ fontSize: '14px', color: '#888' }}>
                            <span onClick={() => setView('all')} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#888'}>Quiz</span> &rsaquo; {quizDetail?.title || 'Taking Quiz'}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                            <Button danger style={{ borderRadius: '6px', fontWeight: 600, color: '#f5222d', borderColor: '#ffa39e', backgroundColor: '#fff1f0' }} onClick={() => setView('overview')}>
                                Quit Quiz
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '1px solid #f0f0f0' }}>
                        <div style={{ fontSize: '14px', color: '#888' }}>
                            <span onClick={() => setView('all')} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#888'}>Quiz</span> &rsaquo; {view === 'all' ? 'All Quizzes' : quizDetail?.title}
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
                )}

                {/* Scrollable Content Container */}
                <Content style={{ overflowY: 'auto', backgroundColor: '#fafbfc' }}>
                    {view === 'all' && renderAllQuizzes()}
                    {view === 'overview' && renderOverview()}
                    {view === 'taking' && renderTaking()}
                    {view === 'result' && renderResult()}
                </Content>
            </Layout>
        </Layout>
    );
};

export default QuizPage;
