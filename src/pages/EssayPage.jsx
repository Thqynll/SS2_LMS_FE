import React, { useState } from 'react';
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
  Modal } from 'antd';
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
import { useNavigate } from 'react-router-dom';

const { Sider, Content } = Layout;

const EssayPage = () => {
  const navigate = useNavigate();
  // views: 'all', 'overview', 'writing', 'result'
  const [view, setView] = useState('all');

  // MOCK STATES
  const [expandedDocs, setExpandedDocs] = useState({ 'doc1': true });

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

  const submitEssayHandler = () => {
    Modal.confirm({
      title: 'Submit Essay',
      content: 'Are you sure you want to submit this essay? This action cannot be undone and will be evaluated.',
      okText: 'Yes, Submit',
      cancelText: 'Cancel',
      onOk: () => setView('result')
    });
  };

  // -------------------------------------------------------------
  // RENDER: VIEW: ALL ESSAYS (Image 1)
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
          <Button type="primary" icon={<PlusOutlined />} style={{ borderRadius: 8, fontWeight: 600, height: 40, padding: '0 20px', fontSize: 14 }}>
            Write New Essay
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Item 1 */}
          <div style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e8e8e8', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', cursor: 'pointer' }} onClick={() => setExpandedDocs({ ...expandedDocs, doc1: !expandedDocs.doc1 })}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, backgroundColor: '#e6f4ff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FilePdfOutlined style={{ color: '#1890ff', fontSize: 24 }} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#111' }}>Intro to Neural Networks.pdf</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                    <span style={{ color: '#888', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}><CalendarOutlined /> Oct 24, 2023</span>
                    <span style={{ backgroundColor: '#f0f5ff', color: '#1890ff', fontWeight: 700, fontSize: 11, padding: '2px 8px', borderRadius: 20 }}>2 ESSAYS</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Button type="primary" style={{ borderRadius: 8, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); setView('overview'); }}>Write New Essay</Button>
                <div style={{ width: 32, height: 32, backgroundColor: expandedDocs.doc1 ? '#1890ff' : '#f5f5f5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: expandedDocs.doc1 ? '#fff' : '#666' }}>
                  {expandedDocs.doc1 ? <UpOutlined /> : <DownOutlined />}
                </div>
              </div>
            </div>

            {expandedDocs.doc1 && (
              <div style={{ borderTop: '1px solid #f0f0f0', padding: '16px 24px', backgroundColor: '#fafbfc' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {/* Sub essay 1 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '16px 20px', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                    <div>
                      <h4 style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#222' }}>Essay 1: The Hard Problem of Consciousness</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 6, fontSize: 13, color: '#888' }}>
                        <span><ClockCircleOutlined /> Last opened: Yesterday</span>
                        <span>1,200 words</span>
                        <span style={{ color: '#1890ff', fontWeight: 600 }}>Score: 95/100</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                      <span style={{ backgroundColor: '#e6f7e6', color: '#52c41a', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Completed</span>
                      <div style={{ display: 'flex', gap: 12, color: '#888' }}>
                        <EyeOutlined style={{ cursor: 'pointer', fontSize: 16 }} onClick={() => setView('overview')} />
                        <EditOutlined style={{ cursor: 'pointer', fontSize: 16 }} onClick={() => setView('writing')} />
                        <DeleteOutlined style={{ cursor: 'pointer', fontSize: 16 }} />
                      </div>
                    </div>
                  </div>

                  {/* Sub essay 2 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '16px 20px', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                    <div>
                      <h4 style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#222' }}>Essay 2: Functionalism vs. Dualism</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 6, fontSize: 13, color: '#888' }}>
                        <span><ClockCircleOutlined /> Last opened: Yesterday</span>
                        <span>100 words</span>
                        <span style={{ color: '#1890ff', fontWeight: 600 }}>Score: ---</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                      <span style={{ backgroundColor: '#f0f2f5', color: '#595959', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Pending</span>
                      <div style={{ display: 'flex', gap: 12, color: '#888' }}>
                        <EyeOutlined style={{ cursor: 'pointer', fontSize: 16 }} onClick={() => setView('overview')} />
                        <EditOutlined style={{ cursor: 'pointer', fontSize: 16 }} onClick={() => setView('writing')} />
                        <DeleteOutlined style={{ cursor: 'pointer', fontSize: 16 }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Item 2 */}
          <div style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e8e8e8', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, backgroundColor: '#e6f4ff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileWordOutlined style={{ color: '#1890ff', fontSize: 24 }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#111' }}>Quantum_Ethics_Revised.docx</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                  <span style={{ color: '#888', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}><CalendarOutlined /> Nov 12, 2023</span>
                  <span style={{ color: '#1890ff', fontWeight: 700, fontSize: 12 }}><FileTextOutlined style={{ marginRight: 4 }} />1 Essay</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Button type="primary" style={{ borderRadius: 8, fontWeight: 600 }}>Write New Essay</Button>
              <div style={{ width: 32, height: 32, backgroundColor: '#f5f5f5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', cursor: 'pointer' }}>
                <DownOutlined />
              </div>
            </div>
          </div>

          {/* Item 3 */}
          <div style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e8e8e8', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, backgroundColor: '#e6f4ff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FilePdfOutlined style={{ color: '#1890ff', fontSize: 24 }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#111' }}>Economics_101_Lecture_Notes.pdf</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                  <span style={{ color: '#888', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}><CalendarOutlined /> Dec 02, 2023</span>
                  <span style={{ color: '#1890ff', fontWeight: 700, fontSize: 12 }}><FileTextOutlined style={{ marginRight: 4 }} />4 Essays</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Button type="primary" style={{ borderRadius: 8, fontWeight: 600 }}>Write New Essay</Button>
              <div style={{ width: 32, height: 32, backgroundColor: '#f5f5f5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', cursor: 'pointer' }}>
                <DownOutlined />
              </div>
            </div>
          </div>

        </div>

        {/* Pagination mock */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
          <span style={{ color: '#888', fontSize: 14 }}>Showing <strong style={{ color: '#333' }}>1-3</strong> of <strong style={{ color: '#333' }}>12</strong> documents</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="small">{'<'}</Button>
            <Button size="small" type="primary">1</Button>
            <Button size="small" type="text" style={{ fontWeight: 600 }}>2</Button>
            <Button size="small" type="text" style={{ fontWeight: 600 }}>3</Button>
            <span style={{ padding: '0 4px', color: '#aaa' }}>...</span>
            <Button size="small">{'>'}</Button>
          </div>
        </div>

      </div>
    );
  };

  // -------------------------------------------------------------
  // RENDER: VIEW: OVERVIEW (Image 2)
  // -------------------------------------------------------------
  const renderOverview = () => {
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
          <span style={{ color: '#1890ff', fontWeight: 700, cursor: 'pointer' }} onClick={() => setView('writing')}>{record.status === 'Completed' ? 'Review' : 'Continue Writing'}</span>
        )
      }
    ];

    const data = [
      { key: '1', attempt: '#2', score: '85/100', status: 'Completed', date: 'Oct 24, 2023' },
      { key: '2', attempt: '#1', score: '--', status: 'Pending', date: 'Oct 22, 2023' }
    ];

    return (
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#111', marginBottom: 8 }}>Essay 1: Neural Networks Deep Dive</h1>
            <div style={{ color: '#666', fontSize: 15 }}>
              Review previous attempts and writing progress.
            </div>
          </div>
          <Button type="primary" style={{ backgroundColor: '#e6f4ff', color: '#1890ff', border: 'none', borderRadius: 20, fontWeight: 700, padding: '0 24px', height: 40 }} onClick={() => setView('writing')}>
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
                Explain the backpropagation algorithm in the context of training a multi-layer perceptron. How do partial derivatives contribute to updating the weights, and why is the learning rate significant?
              </p>
            </div>

            {/* Submitted Answer Card */}
            <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileTextOutlined style={{ color: '#1890ff', fontSize: 20 }} />
                  <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: '#111' }}>Submitted Answer</h3>
                </div>
                <div style={{ backgroundColor: '#f0f0f0', color: '#555', padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>Word Count: 412</div>
              </div>
              <p style={{ color: '#444', fontSize: 15, lineHeight: 1.8, marginBottom: 16 }}>
                Backpropagation is the fundamental engine behind neural network training. It works by calculating the gradient of the loss function with respect to each weight in the network by using the chain rule. This process allows the network to "understand" how much each weight contributed to the final error.
              </p>
              <p style={{ color: '#444', fontSize: 15, lineHeight: 1.8, marginBottom: 16 }}>
                Partial derivatives are the mathematical tools used to navigate this error landscape. By calculating the partial derivative of the error function with respect to a specific weight, we determine the direction and magnitude of the change needed to minimize the error. We then apply these changes using a gradient descent approach.
              </p>
              <p style={{ color: '#444', fontSize: 15, lineHeight: 1.8, margin: 0 }}>
                The learning rate is a critical hyperparameter that controls the step size during this update. A high learning rate might overshoot the minimum, while a rate too low causes the training process to be prohibitively slow and potentially get stuck in local minima...
              </p>
            </div>

          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Final Evaluation Card */}
            <div style={{ backgroundColor: '#1890ff', borderRadius: 16, padding: 32, color: '#fff', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, marginBottom: 8, color: 'rgba(255,255,255,0.8)' }}>FINAL EVALUATION</div>
              <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1 }}>85<span style={{ fontSize: 24, fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>/100</span></div>
              <div style={{ width: '100%', height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2, margin: '20px 0', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: '85%', backgroundColor: '#fff', borderRadius: 2 }}></div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.9)' }}>
                Performance is above class average by 12%.
              </div>
            </div>

            {/* Feedback Summary */}
            <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <BulbOutlined style={{ color: '#fa8c16', fontSize: 18 }} />
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: '#111' }}>Feedback Summary</h3>
              </div>
              <div style={{ backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 8, padding: 16, marginBottom: 16 }}>
                <div style={{ color: '#52c41a', fontSize: 11, fontWeight: 800, marginBottom: 4, letterSpacing: 0.5 }}>STRENGTHS</div>
                <div style={{ color: '#333', fontSize: 13, lineHeight: 1.5 }}>Strong conceptual understanding of the chain rule and its application to error gradients.</div>
              </div>
              <div style={{ backgroundColor: '#fff1f0', border: '1px solid #ffa39e', borderRadius: 8, padding: 16 }}>
                <div style={{ color: '#f5222d', fontSize: 11, fontWeight: 800, marginBottom: 4, letterSpacing: 0.5 }}>AREA FOR IMPROVEMENT</div>
                <div style={{ color: '#333', fontSize: 13, lineHeight: 1.5 }}>Could provide more specific examples of common loss functions (e.g., MSE or Cross-Entropy).</div>
              </div>
            </div>

            {/* Suggested Next Steps */}
            <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 24 }}>
              <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: '#111', marginBottom: 16 }}>Suggested Next Steps</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <BookOutlined style={{ color: '#1890ff', fontSize: 16, marginTop: 2 }} />
                  <div style={{ fontSize: 13, color: '#555', lineHeight: 1.4 }}>Read: "Vanishing Gradients in Deep Networks"</div>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <PlayCircleOutlined style={{ color: '#1890ff', fontSize: 16, marginTop: 2 }} />
                  <div style={{ fontSize: 13, color: '#555', lineHeight: 1.4 }}>Watch: Visualizing the Chain Rule (12m)</div>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <QuestionCircleOutlined style={{ color: '#1890ff', fontSize: 16, marginTop: 2 }} />
                  <div style={{ fontSize: 13, color: '#555', lineHeight: 1.4 }}>Take: MLP Architecture Quiz</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // RENDER: VIEW: WRITING (Image 3)
  // -------------------------------------------------------------
  const renderWriting = () => {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#111', marginBottom: 32 }}>Intro to Neural Networks</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            <div style={{ backgroundColor: '#f8f9fa', borderRadius: 16, padding: '24px 32px' }}>
              <div style={{ color: '#1890ff', fontSize: 11, fontWeight: 800, letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' }}>Assignment Prompt</div>
              <p style={{ margin: 0, fontSize: 16, color: '#222', lineHeight: 1.6, fontWeight: 500 }}>
                Discuss the fundamental architecture of artificial neural networks, focusing on the roles of input, hidden, and output layers, as well as the basic concept of weights and activation functions.
              </p>
            </div>

            <div style={{ backgroundColor: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', padding: 32, minHeight: 400, display: 'flex', flexDirection: 'column' }}>
              <div style={{ color: '#888', fontSize: 11, fontWeight: 800, letterSpacing: 0.5, marginBottom: 24, textTransform: 'uppercase' }}>Essay 1: Neural Networks Deep Dive</div>
              <textarea
                style={{ flex: 1, border: 'none', resize: 'none', fontSize: 16, color: '#333', lineHeight: 1.8, outline: 'none', fontFamily: 'inherit' }}
                defaultValue={`The fundamental architecture of an Artificial Neural Network (ANN) is inspired by the biological structures of the human brain, specifically neurons. At its core, an ANN consists of three primary layers: the input layer, hidden layers, and the output layer.

The input layer serves as the initial entry point for raw data, where each node represents a feature of the input set. The information then flows into the hidden layers, which are the engine rooms of computation. Here, weights are applied to the inputs, and mathematical transformations occur through activation functions like ReLU or Sigmoid. These layers extract high-level patterns and features that are not immediately apparent.`}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: 16, marginTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111' }}>Word count: <span style={{ color: '#1890ff' }}>320/500</span></span>
                  <span style={{ fontSize: 13, color: '#888', display: 'flex', alignItems: 'center', gap: 4 }}><ClockCircleOutlined /> Autosave: 2 mins ago</span>
                </div>
                <span style={{ color: '#1890ff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Save Draft</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            <div style={{ backgroundColor: '#f5f5f5', borderRadius: 16, padding: 32, textAlign: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#333', textAlign: 'left', marginBottom: 24 }}>Writing Progress</div>

              {/* Circular Progress Mock */}
              <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto 24px', borderRadius: '50%', background: 'conic-gradient(#1890ff 0% 64%, #e8e8e8 64% 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 110, height: 110, backgroundColor: '#f5f5f5', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#111', lineHeight: 1 }}>64%</div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#888', marginTop: 4 }}>COMPLETE</div>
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
                  <CheckCircleOutlined style={{ color: '#1890ff', fontSize: 16 }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>Answer started</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CheckCircleOutlined style={{ color: '#1890ff', fontSize: 16 }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>Minimum word count reached</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid #d9d9d9' }}></div>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#999' }}>Ready to submit</span>
                </div>
              </div>
            </div>

            <Button type="primary" style={{ width: '100%', height: 50, borderRadius: 12, fontSize: 16, fontWeight: 700 }} onClick={submitEssayHandler}>
              Submit Essay ➣
            </Button>

            <div style={{ backgroundColor: '#f6fcff', border: '1px solid #bae0ff', borderRadius: 12, padding: 16, display: 'flex', gap: 12 }}>
              <BulbOutlined style={{ color: '#1890ff', fontSize: 18 }} />
              <div style={{ fontSize: 12, color: '#555', lineHeight: 1.5 }}>
                Don't forget to mention the backpropagation algorithm for a higher score in the "Hidden Layers" section.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // RENDER: VIEW: RESULT (Image 4)
  // -------------------------------------------------------------
  const renderResult = () => {
    return (
      <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', paddingBottom: 60 }}>

        {/* Large Circular Score */}
        <div style={{ margin: '40px auto 32px', width: 140, height: 140, borderRadius: '50%', border: '8px solid #1890ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: '#111' }}>80%</div>
        </div>

        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#111', marginBottom: 16 }}>Essay Review Complete!</h1>
        <p style={{ color: '#555', fontSize: 16, maxWidth: 500, margin: '0 auto 24px', lineHeight: 1.6 }}>
          Excellent synthesis of neural network layers. Your explanation of backpropagation is particularly strong.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 48 }}>
          <span style={{ backgroundColor: '#e6f7e6', color: '#52c41a', padding: '4px 16px', borderRadius: 20, fontSize: 11, fontWeight: 800, letterSpacing: 0.5 }}>STRENGTHS</span>
          <span style={{ backgroundColor: '#fff7e6', color: '#fa8c16', padding: '4px 16px', borderRadius: 20, fontSize: 11, fontWeight: 800, letterSpacing: 0.5 }}>NEEDS IMPROVEMENT</span>
        </div>

        {/* Content Cards */}
        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 24 }}>

          <div style={{ backgroundColor: '#fafbfc', border: '1px solid #f0f0f0', borderRadius: 16, padding: 24, borderLeft: '4px solid #1890ff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: '#1890ff', fontWeight: 800, fontSize: 11, letterSpacing: 0.5 }}>
              <QuestionCircleOutlined /> <span>THE PROMPT</span>
            </div>
            <p style={{ margin: 0, fontSize: 15, color: '#333', fontStyle: 'italic', lineHeight: 1.6 }}>
              "Describe the architectural components of a simple feed-forward neural network and explain the conceptual mechanism of weight adjustment during training."
            </p>
          </div>

          <div style={{ backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 16, padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#888', fontWeight: 800, fontSize: 11, letterSpacing: 0.5 }}>
              <FileTextOutlined /> <span>YOUR SUBMITTED ANSWER</span>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: '#444', lineHeight: 1.8 }}>
              A feed-forward neural network consists of three primary layers: the input layer, hidden layers, and the output layer. Information flows in one direction, from input to output. Each neuron in a layer is connected to neurons in the next layer via weights.<br /><br />
              During training, the network uses a process called backpropagation. By calculating the gradient of the loss function with respect to each weight using the chain rule, the network can adjust weights to minimize error. This is often done using an optimizer like Stochastic Gradient Descent.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div style={{ backgroundColor: '#fcfffa', border: '1px solid #d9f7be', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#52c41a', fontWeight: 800, fontSize: 11, letterSpacing: 0.5 }}>
                <CheckCircleOutlined /> <span>KEY STRENGTHS</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, color: '#333', fontSize: 13, lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <li>Accurate description of the three-layer architecture.</li>
                <li>Clear articulation of backpropagation as a chain-rule process.</li>
              </ul>
            </div>

            <div style={{ backgroundColor: '#fffdf9', border: '1px solid #ffe7ba', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#fa8c16', fontWeight: 800, fontSize: 11, letterSpacing: 0.5 }}>
                <WarningOutlined /> <span>POINTS FOR GROWTH</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, color: '#333', fontSize: 13, lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <li>Mention of activation functions (like ReLU) would add depth.</li>
                <li>Could clarify the role of the bias term in weight adjustment.</li>
              </ul>
            </div>
          </div>

          <div style={{ backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 16, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#888', fontWeight: 800, fontSize: 11, letterSpacing: 0.5 }}>
              <BulbOutlined /> <span>SUGGESTED ENHANCEMENT</span>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: '#555', lineHeight: 1.6, marginBottom: 16 }}>
              To push this essay from an 85 to a 95, consider adding a sentence about why non-linearity is crucial for neural networks. You might phrase it like this:
            </p>
            <div style={{ backgroundColor: '#fafbfc', border: '1px dashed #d9d9d9', borderRadius: 8, padding: 16, fontSize: 13, color: '#333', fontStyle: 'italic', lineHeight: 1.6 }}>
              "While the weights define the strength of connections, activation functions introduce non-linearity, allowing the network to learn complex patterns that a simple linear transformation could not capture."
            </div>
          </div>

        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 40 }}>
          <Button type="primary" icon={<EditOutlined />} style={{ borderRadius: 8, fontWeight: 600, height: 40, padding: '0 24px' }} onClick={() => setView('writing')}>Edit Draft</Button>
          <Button style={{ backgroundColor: '#f0f0f0', border: 'none', borderRadius: 8, fontWeight: 600, height: 40, padding: '0 24px' }} onClick={() => setView('overview')}><ClockCircleOutlined /> Create New Attempt</Button>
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
                <span onClick={() => setView('all')} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#888'}>Essay</span>
                <span style={{ margin: '0 8px' }}>&rsaquo;</span>
                <span style={{ color: '#555' }}>Intro to Deep Learning.pdf</span>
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
