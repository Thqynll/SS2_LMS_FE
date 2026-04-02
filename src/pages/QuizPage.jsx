import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Input, Button, Table, Badge, Avatar, Dropdown, Progress, Modal, Radio, Space } from 'antd';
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
    FlagOutlined,
    FlagFilled,
    CheckCircleFilled,
    CloseCircleFilled,
    DownloadOutlined,
    ShareAltOutlined,
    InfoCircleOutlined,
    CheckOutlined,
    CloseOutlined,
    RedoOutlined
} from '@ant-design/icons';

const { Sider, Content } = Layout;

const dummyQuestions = [
    {
        id: 1,
        question: "Which activation function is most commonly used in the hidden layers of a deep neural network to mitigate the vanishing gradient problem?",
        options: [
            { text: "A. Sigmoid Function", id: "A" },
            { text: "B. Rectified Linear Unit (ReLU)", id: "B" },
            { text: "C. Hyperbolic Tangent (tanh)", id: "C" },
            { text: "D. Softmax Function", id: "D" }
        ],
        correctAnswer: "B",
        explanation: "The core reason this is correct is that ReLU provides a constant gradient for all positive inputs, which prevents the gradient from becoming too small (vanishing) during backpropagation in deep networks. Unlike Sigmoid or tanh, which saturate at 0 or 1, ReLU remains active for any positive value, allowing for faster and more effective training."
    },
    {
        id: 2,
        question: "What is the primary purpose of a 'dropout' layer in a neural network?",
        options: [
            { text: "A. To prevent overfitting by randomly setting neurons to zero during training.", id: "A" },
            { text: "B. To increase the learning rate dynamically.", id: "B" },
            { text: "C. To add more parameters to the model.", id: "C" },
            { text: "D. To act as a loss function.", id: "D" }
        ],
        correctAnswer: "A",
        explanation: "Dropout is a regularization technique. It randomly sets a fraction of input units to 0 at each update during training time, which helps prevent overfitting."
    }
];

const QuizPage = () => {
    const navigate = useNavigate();
    const [view, setView] = useState('overview'); // 'overview', 'taking', 'result'
    const [answers, setAnswers] = useState({});
    const [flags, setFlags] = useState({});

    // Layout variables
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

    const menuRoutes = {
        '1': '/dashboard',
        '2': '/my-documents',
        '3': '/quiz'
    };

    const handleMenuClick = ({ key }) => {
        if (menuRoutes[key]) navigate(menuRoutes[key]);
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

    const handleSubmitConfirm = () => {
        Modal.confirm({
            title: 'Submit Quiz',
            content: 'Are you sure you want to submit your answers? You cannot change them after submitting.',
            onOk: () => setView('result'),
            okText: 'Submit',
            cancelText: 'Cancel',
            centered: true
        });
    };

    const renderReviewCard = (q, index, showFull) => {
        // dummy previous incorrect answer for testing UI fidelity
        const userAnswer = view === 'result' ? answers[q.id] : (index === 0 ? "A" : "A");

        return (
            <div key={q.id} style={{
                backgroundColor: '#fff',
                borderRadius: '12px',
                border: '1px solid #f0f0f0',
                padding: '24px',
                marginBottom: '20px'
            }}>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                    <div style={{
                        width: '32px', height: '32px', borderRadius: '8px',
                        backgroundColor: '#1890ff', color: '#fff', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                    }}>
                        {index + 1}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: '#111', paddingTop: '6px', lineHeight: '1.4' }}>
                        {q.question}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '48px', marginBottom: '24px' }}>
                    {q.options.map(opt => {
                        let isSelected = opt.id === userAnswer;
                        let isCorrect = opt.id === q.correctAnswer;

                        let bdColor = '#e8e8e8';
                        let bgColor = '#fff';
                        let textColor = '#444';
                        let icon = null;

                        if (isCorrect) {
                            bdColor = '#52c41a';
                            bgColor = '#f6ffed';
                            textColor = '#52c41a';
                            icon = <CheckCircleFilled style={{ color: '#52c41a', fontSize: '18px' }} />;
                        } else if (isSelected && !isCorrect) {
                            bdColor = '#f5222d';
                            bgColor = '#fff1f0';
                            textColor = '#f5222d';
                            icon = <CloseCircleFilled style={{ color: '#f5222d', fontSize: '18px' }} />;
                        }

                        return (
                            <div key={opt.id} style={{
                                padding: '12px 16px',
                                border: `1px solid ${bdColor}`,
                                borderRadius: '8px',
                                backgroundColor: bgColor,
                                color: textColor,
                                fontWeight: (isCorrect || isSelected) ? 700 : 500,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <span>{opt.text}</span>
                                {icon}
                            </div>
                        )
                    })}
                </div>

                {(showFull || index === 0) && (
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
                                {q.explanation}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const renderOverview = () => {
        const attemptData = [
            { key: '1', attempt: '1', score: <span style={{ padding: '4px 12px', backgroundColor: '#f6ffed', color: '#52c41a', borderRadius: '20px', fontWeight: 600, fontSize: '13px' }}>85%</span>, date: 'Oct 01, 2023', action: <Button type="link" style={{ fontWeight: 600 }}>Review</Button> },
            { key: '2', attempt: '2', score: <span style={{ padding: '4px 12px', backgroundColor: '#f6ffed', color: '#52c41a', borderRadius: '20px', fontWeight: 600, fontSize: '13px' }}>80%</span>, date: 'Oct 15, 2023', action: <Button type="link" style={{ fontWeight: 600 }}>Viewing</Button> },
            { key: '3', attempt: '3', score: <span style={{ padding: '4px 12px', backgroundColor: '#fff7e6', color: '#faad14', borderRadius: '20px', fontWeight: 600, fontSize: '13px' }}>78%</span>, date: 'Nov 05, 2023', action: <Button type="link" style={{ fontWeight: 600 }}>Review</Button> }
        ];

        return (
            <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: '#111', marginBottom: '8px' }}>
                            Quiz 1: Neural Network Architecture
                        </h1>
                        <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>
                            Detailed performance review and historical attempts for this module.
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Button type="primary" size="large" onClick={() => setView('taking')} style={{ borderRadius: '8px', fontWeight: 600 }}>Take Quiz</Button>
                        <Button size="large" icon={<DownloadOutlined />} style={{ borderRadius: '8px' }}>Download</Button>
                        <Button size="large" icon={<ShareAltOutlined />} style={{ borderRadius: '8px' }}>Share</Button>
                    </div>
                </div>

                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Attempt List</h3>
                <Table
                    dataSource={attemptData}
                    pagination={false}
                    style={{ marginBottom: '40px', border: '1px solid #f0f0f0', borderRadius: '12px', overflow: 'hidden' }}
                    columns={[
                        { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>ATTEMPT #</span>, dataIndex: 'attempt', key: 'attempt', render: t => <span style={{ fontWeight: 600, color: '#444' }}>{t}</span> },
                        { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>SCORE (%)</span>, dataIndex: 'score', key: 'score' },
                        { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>DATE</span>, dataIndex: 'date', key: 'date', render: t => <span style={{ color: '#666' }}>{t}</span> },
                        { title: <span style={{ fontSize: '12px', color: '#888', fontWeight: 700 }}>ACTION</span>, dataIndex: 'action', key: 'action', align: 'right' }
                    ]}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Attempt 2 Detail</h3>
                    <span style={{ fontSize: '12px', color: '#888', fontWeight: 600 }}>12/15 Correct</span>
                </div>

                <div>
                    {dummyQuestions.map((q, i) => renderReviewCard(q, i, false))}
                </div>
            </div>
        );
    };

    const renderTaking = () => {
        const answeredCount = Object.keys(answers).length;
        const percent = Math.round((answeredCount / dummyQuestions.length) * 100);

        return (
            <div style={{ display: 'flex', padding: '32px 40px', gap: '32px', maxWidth: '1200px', margin: '0 auto', background: '#fafbfc', minHeight: '100%' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ marginBottom: '16px' }}>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, marginBottom: '8px' }}>Quiz 1: Machine Learning Fundamentals Quiz</h2>
                        <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>Select the most appropriate answer for each question below.</p>
                    </div>

                    {dummyQuestions.map((q, i) => (
                        <div key={q.id} style={{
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
                                        style={{ color: flags[q.id] ? '#faad14' : '#d9d9d9', cursor: 'pointer', fontSize: '16px' }}
                                        onClick={() => setFlags(prev => ({ ...prev, [q.id]: !prev[q.id] }))}
                                    >
                                        <FlagFilled />
                                    </div>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '15px', color: '#111', paddingTop: '6px', lineHeight: '1.4' }}>
                                    {q.question}
                                </div>
                            </div>

                            <Radio.Group
                                onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                value={answers[q.id]}
                                style={{ width: '100%', paddingLeft: '48px' }}
                            >
                                <Space direction="vertical" style={{ width: '100%', gap: '12px' }}>
                                    {q.options.map(opt => (
                                        <div key={opt.id} onClick={() => setAnswers(prev => ({ ...prev, [q.id]: opt.id }))} style={{
                                            padding: '12px 16px',
                                            border: answers[q.id] === opt.id ? '1px solid #1890ff' : '1px solid #e8e8e8',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}>
                                            <Radio value={opt.id} style={{ fontWeight: 500, color: '#444' }}>{opt.text}</Radio>
                                        </div>
                                    ))}
                                </Space>
                            </Radio.Group>
                        </div>
                    ))}
                </div>

                <div style={{ width: '320px', flexShrink: 0 }}>
                    <div style={{
                        position: 'sticky',
                        top: '24px',
                        backgroundColor: '#fff',
                        borderRadius: '12px',
                        border: '1px solid #f0f0f0',
                        padding: '24px'
                    }}>
                        <h3 style={{ fontSize: '13px', color: '#888', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '24px', textTransform: 'uppercase' }}>Quiz Progress</h3>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                            <div>
                                <div style={{ fontSize: '12px', color: '#888', fontWeight: 600, marginBottom: '4px' }}>Answered</div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#111' }}>{String(answeredCount).padStart(2, '0')} <span style={{ color: '#ccc', fontSize: '16px' }}>/ {dummyQuestions.length.toString().padStart(2, '0')}</span></div>
                            </div>
                            <div>
                                <div style={{ fontSize: '12px', color: '#888', fontWeight: 600, marginBottom: '4px' }}>Unanswered</div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#1890ff' }}>{String(dummyQuestions.length - answeredCount).padStart(2, '0')}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, color: '#888', marginBottom: '4px' }}>
                            <span>Completion</span>
                            <span style={{ color: '#1890ff' }}>{percent}%</span>
                        </div>
                        <Progress percent={percent} showInfo={false} strokeColor="#1890ff" style={{ marginBottom: '32px' }} />

                        <div style={{ fontSize: '13px', fontWeight: 800, color: '#111', marginBottom: '16px' }}>Question Navigator</div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', marginBottom: '32px' }}>
                            {dummyQuestions.map((q, i) => (
                                <div key={q.id} style={{ position: 'relative' }}>
                                    <div style={{
                                        aspectRatio: '1',
                                        borderRadius: '6px',
                                        backgroundColor: answers[q.id] ? '#1890ff' : '#fff',
                                        border: answers[q.id] ? '1px solid #1890ff' : '1px solid #d9d9d9',
                                        color: answers[q.id] ? '#fff' : '#888',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: 700, fontSize: '14px'
                                    }}>
                                        {i + 1}
                                    </div>
                                    {flags[q.id] && (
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

    const renderResult = () => {
        let correctCount = 0;
        dummyQuestions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) correctCount++;
        });
        const percent = Math.round((correctCount / dummyQuestions.length) * 100);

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
                                <div style={{ fontSize: '12px', fontWeight: 600, color: '#888', marginTop: '4px' }}>{correctCount}/{dummyQuestions.length} Correct</div>
                            </div>
                        )}
                    />

                    <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#111', marginTop: '24px', marginBottom: '12px' }}>
                        Quiz Completed!
                    </h2>
                    <p style={{ color: '#666', textAlign: 'center', maxWidth: '420px', lineHeight: '1.6', margin: 0 }}>
                        Great job! You've shown a strong understanding of the material. Review your answers below to strengthen your knowledge.
                    </p>

                    <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
                        <div style={{ padding: '6px 16px', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', color: '#52c41a', borderRadius: '20px', fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <CheckOutlined /> {correctCount} Correct
                        </div>
                        <div style={{ padding: '6px 16px', backgroundColor: '#fff1f0', border: '1px solid #ffa39e', color: '#f5222d', borderRadius: '20px', fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <CloseOutlined /> {dummyQuestions.length - correctCount} Incorrect
                        </div>
                    </div>
                </div>

                <div style={{ marginBottom: '40px' }}>
                    <h3 style={{ borderLeft: '4px solid #1890ff', paddingLeft: '12px', fontSize: '18px', fontWeight: 800, marginBottom: '24px' }}>
                        Question Review
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {dummyQuestions.map((q, i) => renderReviewCard(q, i, true))}
                    </div>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <Button type="link" icon={<DownOutlined />} style={{ fontWeight: 600 }}>Review {Math.max(0, dummyQuestions.length - 2)} More Questions</Button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '40px' }}>
                    <Button type="primary" size="large" icon={<RedoOutlined />} onClick={() => { setAnswers({}); setFlags({}); setView('taking'); }} style={{ borderRadius: '8px', fontWeight: 600, padding: '0 32px' }}>
                        Retake Quiz
                    </Button>
                    <Button size="large" icon={<AppstoreOutlined />} onClick={() => navigate('/dashboard')} style={{ borderRadius: '8px', fontWeight: 600, padding: '0 32px', backgroundColor: '#f0f2f5', border: 'none' }}>
                        Back to Dashboard
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <Layout style={{ minHeight: '100vh' }}>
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
                    defaultSelectedKeys={['3']}
                    items={menuItems}
                    onClick={handleMenuClick}
                    style={{ borderRight: 0, padding: '0 16px', fontWeight: 500 }}
                />
            </Sider>
            <Layout style={{ backgroundColor: '#fff' }}>
                {/* Dynamic Top Bar */}
                {view === 'taking' ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '1px solid #f0f0f0' }}>
                        <div style={{ fontSize: '14px', color: '#888' }}>
                            <span onClick={() => navigate('/my-documents')} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#888'}>Quiz</span> &rsaquo; Intro to Deep Learning.pdf
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '15px' }}>
                                <ClockCircleOutlined style={{ color: '#888', fontSize: '18px' }} /> 12:45
                            </div>
                            <Button danger style={{ borderRadius: '6px', fontWeight: 600, color: '#f5222d', borderColor: '#ffa39e', backgroundColor: '#fff1f0' }} onClick={() => setView('overview')}>
                                Quit Quiz
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '1px solid #f0f0f0' }}>
                        <div style={{ fontSize: '14px', color: '#888' }}>
                            <span onClick={() => navigate('/my-documents')} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#888'}>Quiz</span> &rsaquo; Intro to Deep Learning.pdf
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
                <Content style={{ overflowY: 'auto' }}>
                    {view === 'overview' && renderOverview()}
                    {view === 'taking' && renderTaking()}
                    {view === 'result' && renderResult()}
                </Content>
            </Layout>
        </Layout>
    );
};

export default QuizPage;
