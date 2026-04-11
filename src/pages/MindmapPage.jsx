import React, { useState } from 'react';
import {
  Layout,
  Menu,
  Button,
  Avatar,
  Badge,
  Input,
  Tooltip,
  Divider,
  Select,
  Tag,
  Dropdown,
  message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { TransformWrapper,
  TransformComponent } from 'react-zoom-pan-pinch';
import Mermaid from '../components/Mermaid';
import {
  AppstoreOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  EditOutlined,
  ShareAltOutlined,
  DownloadOutlined,
  PlusOutlined,
  MinusOutlined,
  BookOutlined,
  BellOutlined,
  SearchOutlined,
  NodeIndexOutlined,
  BuildOutlined,
  SettingOutlined,
  SyncOutlined,
  SendOutlined,
  UndoOutlined,
  RedoOutlined,
  DragOutlined,
  CompressOutlined,
  FilterOutlined,
  EyeOutlined,
  DeleteOutlined,
  DownOutlined,
  UpOutlined,
  FilePdfOutlined,
  ClockCircleOutlined,
  BranchesOutlined,
  CalendarOutlined
} from '@ant-design/icons';

const { Sider, Content } = Layout;

const sampleMindmap = `mindmap
  root(Neural Networks<br/>Central Topic)
    Learning
      (Backpropagation)
      (Gradient Descent)
    Architecture
      (Input Layer)
      (Hidden Layers)
      (Output Layer)
    Applications
      (Computer Vision)
      (NLP)
`;

const mockDocuments = [
    {
        id: 1,
        title: "Intro to Neural Networks.pdf",
        date: "Oct 24, 2023",
        mindmapCount: 1,
        mindmaps: [
            { id: 101, title: "Mindmap 1: Architecture & Learning", lastOpened: "Oct 24", nodes: 24, branches: 4, status: "Completed" }
        ]
    },
    {
        id: 2,
        title: "Advanced Data Structures.pdf",
        date: "Oct 25, 2023",
        mindmapCount: 2,
        mindmaps: [
            { id: 201, title: "Mindmap 1: Trees and Graphs", lastOpened: "Yesterday", nodes: 42, branches: 6, status: "Completed" },
            { id: 202, title: "Mindmap 2: Perception Theories", lastOpened: "Just now", nodes: 0, branches: 0, status: "Processing" }
        ]
    }
];

const MindmapPage = () => {
    const navigate = useNavigate();
    const [view, setView] = useState('all'); // 'all' or 'detail'
    const [expandedDocs, setExpandedDocs] = useState({ 2: true }); 
    const [activeMindmapTitle, setActiveMindmapTitle] = useState("");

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

    const toggleExpand = (id) => {
        setExpandedDocs(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const openMindmap = (title) => {
        setActiveMindmapTitle(title);
        setView('detail');
    };

    const handleExportPDF = () => {
        const hide = message.loading('Preparing PDF...', 0);
        try {
            const svg = document.querySelector('.mermaid svg');
            if (!svg) {
                message.error('Mindmap not found to export.');
                hide();
                return;
            }

            // Simple print-based export
            const printWindow = window.open('', '_blank');
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Export Mindmap - ${activeMindmapTitle || 'Documind'}</title>
                        <style>
                            body { margin: 0; display: flex; justify-content: center; align-items: center; height: 100vh; font-family: sans-serif; }
                            svg { max-width: 100%; height: auto; }
                            @media print {
                                @page { margin: 0; size: landscape; }
                                body { margin: 0; }
                            }
                        </style>
                    </head>
                    <body>
                        ${svg.outerHTML}
                    </body>
                </html>
            `);
            printWindow.document.close();
            
            // Wait for resources if any (usually not needed for SVG)
            setTimeout(() => {
                printWindow.print();
                // printWindow.close(); // Optional: user might want to keep it
            }, 500);

            hide();
            message.success('Mindmap sent to printer as PDF!');
        } catch (error) {
            console.error(error);
            hide();
            message.error('Failed to export PDF.');
        }
    };

    const exportMenuItems = [
        {
            key: 'pdf',
            label: 'Export as PDF',
            icon: <FilePdfOutlined />,
            onClick: handleExportPDF
        },
        {
            key: 'svg',
            label: 'Export as SVG',
            icon: <DownloadOutlined />,
            onClick: () => message.info('SVG Exporting...')
        }
    ];

    const renderAllMindmaps = () => (
        <div style={{ padding: '32px 40px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, margin: 0, color: '#111' }}>All mindmaps</h1>
                    <p style={{ color: '#888', fontSize: '15px', margin: '8px 0 0 0' }}>Browse and manage mindmaps generated from your documents.</p>
                </div>
                <Button type="primary" size="large" icon={<PlusOutlined />} style={{ borderRadius: '8px', fontWeight: 600 }}>
                    Create New Mindmap
                </Button>
            </div>

            <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '16px', display: 'flex', gap: '16px', marginBottom: '32px', border: '1px solid #f0f0f0', alignItems: 'center' }}>
                <Input prefix={<FilterOutlined style={{ color: '#bfbfbf' }} />} placeholder="Filter by name..." style={{ width: '280px', borderRadius: '8px', backgroundColor: '#f5f5f5', border: 'none' }} />
                
                <div style={{ display: 'flex', gap: '16px', marginLeft: 'auto', alignItems: 'center' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#888' }}>DOCUMENT TYPE</div>
                    <Select defaultValue="all" style={{ width: 140 }} bordered={false}>
                        <Select.Option value="all">All Document</Select.Option>
                        <Select.Option value="pdf">PDF</Select.Option>
                    </Select>

                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#888', marginLeft: '8px' }}>STATUS</div>
                    <Select defaultValue="all" style={{ width: 120 }} bordered={false}>
                        <Select.Option value="all">All Status</Select.Option>
                        <Select.Option value="completed">Completed</Select.Option>
                        <Select.Option value="processing">Processing</Select.Option>
                    </Select>

                    <Select defaultValue="newest" style={{ width: 130, backgroundColor: '#f5f5f5', borderRadius: '8px' }} bordered={false}>
                        <Select.Option value="newest">Newest first</Select.Option>
                        <Select.Option value="oldest">Oldest first</Select.Option>
                    </Select>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {mockDocuments.map(doc => (
                    <div key={doc.id} style={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f0f0f0', padding: '24px', transition: 'all 0.3s' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: '48px', height: '48px', backgroundColor: '#e6f7ff', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    <FilePdfOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '4px' }}>{doc.title}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#888' }}>
                                        <span><ClockCircleOutlined style={{ marginRight: '4px' }} /> {doc.date}</span>
                                        <Tag color="blue" style={{ borderRadius: '12px', fontWeight: 600, border: 'none', backgroundColor: '#e6f7ff', color: '#1890ff' }}>
                                            {doc.mindmapCount} MINDMAPS
                                        </Tag>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Button type="primary" style={{ borderRadius: '8px', fontWeight: 600 }}>Create New Mindmap</Button>
                                <Button shape="circle" icon={expandedDocs[doc.id] ? <UpOutlined /> : <DownOutlined />} onClick={() => toggleExpand(doc.id)} style={{ backgroundColor: expandedDocs[doc.id] ? '#1890ff' : '#f5f5f5', color: expandedDocs[doc.id] ? '#fff' : '#888', border: 'none' }} />
                            </div>
                        </div>

                        {expandedDocs[doc.id] && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '24px' }}>
                                {doc.mindmaps.map(mm => (
                                    <div key={mm.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', backgroundColor: '#fafbfc', borderRadius: '8px', border: '1px solid #f0f0f0', cursor: 'pointer', transition: 'background-color 0.2s' }} onClick={() => openMindmap(mm.title)}>
                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '24px' }}>
                                            <div>
                                                <div 
                                                    style={{ fontSize: '14px', fontWeight: 700, color: '#111', marginBottom: '4px' }}
                                                >
                                                    {mm.title}
                                                </div>
                                                <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#888' }}>
                                                    {mm.status === "Processing" ? (
                                                        <span><SyncOutlined spin style={{ marginRight: 4 }}/> Analysis in progress...</span>
                                                    ) : (
                                                        <>
                                                            <span><ClockCircleOutlined style={{ marginRight: 4 }}/> Last opened: {mm.lastOpened}</span>
                                                            <span><NodeIndexOutlined style={{ marginRight: 4 }}/> {mm.nodes} nodes</span>
                                                            <span><BranchesOutlined style={{ marginRight: 4 }}/> {mm.branches} branches</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                            {mm.status === "Completed" && (
                                                <Tag color="success" style={{ borderRadius: '12px', fontWeight: 600, border: 'none', backgroundColor: '#f6ffed', color: '#389e0d' }}>Completed</Tag>
                                            )}
                                            {mm.status === "Processing" && (
                                                <Tag color="processing" style={{ borderRadius: '12px', fontWeight: 600, border: 'none', backgroundColor: '#e6f7ff', color: '#1890ff' }}>Processing</Tag>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', gap: '16px' }}>
                                            <Tooltip title="View Mindmap">
                                                <EyeOutlined style={{ fontSize: '16px', color: '#888', cursor: 'pointer' }} />
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                                <EditOutlined style={{ fontSize: '16px', color: '#888', cursor: 'pointer' }} />
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <DeleteOutlined style={{ fontSize: '16px', color: '#888', cursor: 'pointer' }} />
                                            </Tooltip>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px' }}>
                 <div style={{ color: '#888', fontSize: '14px' }}>Showing <b>1-2</b> of <b>2</b> documents</div>
                 <div style={{ display: 'flex', gap: '8px' }}>
                     <Button size="small" style={{ borderRadius: '6px' }} disabled>&lt;</Button>
                     <Button size="small" type="primary" style={{ borderRadius: '6px' }}>1</Button>
                     <Button size="small" style={{ borderRadius: '6px' }}>2</Button>
                     <Button size="small" style={{ borderRadius: '6px' }}>&gt;</Button>
                 </div>
            </div>
        </div>
    );

    const renderDetailMindmap = () => (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', backgroundColor: '#fff', borderBottom: '1px solid #f0f0f0', zIndex: 2 }}>
                <div>
                    <div style={{ fontSize: '13px', color: '#888', marginBottom: '4px', cursor: 'pointer' }} onClick={() => setView('all')}>
                        <span style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#888'}>
                            All mindmaps
                        </span> &rsaquo; Introduction_to_AI.pdf
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: '#111' }}>
                        {activeMindmapTitle || "Trí Tuệ Nhân Tạo (AI)"}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <Button icon={<ShareAltOutlined />} style={{ borderRadius: '8px', fontWeight: 600 }}>Share</Button>
                    <Dropdown menu={{ items: exportMenuItems }} placement="bottomRight">
                        <Button icon={<DownloadOutlined />} style={{ borderRadius: '8px', fontWeight: 600 }}>Export</Button>
                    </Dropdown>
                    <Button type="primary" icon={<SyncOutlined />} style={{ borderRadius: '8px', fontWeight: 600 }}>Regenerate AI</Button>
                    <Button danger style={{ borderRadius: '8px', fontWeight: 600 }} onClick={() => setView('all')}>Close Mindmap</Button>
                </div>
            </div>

            <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                <TransformWrapper
                    initialScale={1}
                    minScale={0.1}
                    maxScale={5}
                    centerOnInit={true}
                    limitToBounds={false}
                >
                    {({ zoomIn, zoomOut, resetTransform, centerView }) => (
                        <>
                            <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
                                <TransformComponent wrapperStyle={{ width: '100%', height: '100%', cursor: 'grab' }} contentStyle={{ width: '2000px', height: '2000px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(#e0e0e0 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
                                    <div style={{ backgroundColor: 'rgba(255,255,255,0.7)', padding: '60px', borderRadius: '40px', boxShadow: '0 20px 50px rgba(0,0,0,0.05)' }}>
                                        <Mermaid chart={sampleMindmap} />
                                    </div>
                                </TransformComponent>
                            </div>

                            {/* Floating Toolbars */}
                            <div style={{ position: 'absolute', bottom: '32px', left: '32px', display: 'flex', gap: '8px', zIndex: 10, padding: '8px', backgroundColor: '#fff', borderRadius: '50px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' }}>
                                <Tooltip title="Pan Tool"><Button type="text" shape="circle" icon={<DragOutlined style={{ fontSize: '18px' }} />} /></Tooltip>
                                <Tooltip title="Select Tool"><Button type="primary" shape="circle" icon={<SendOutlined style={{ fontSize: '16px', transform: 'rotate(-45deg)' }} />} /></Tooltip>
                                <div style={{ width: '1px', backgroundColor: '#f0f0f0', margin: '4px 4px' }}></div>
                                <Tooltip title="Undo"><Button type="text" shape="circle" icon={<UndoOutlined style={{ fontSize: '16px' }} />} /></Tooltip>
                                <Tooltip title="Redo"><Button type="text" shape="circle" icon={<RedoOutlined style={{ fontSize: '16px' }} />} /></Tooltip>
                            </div>

                            <div style={{ position: 'absolute', bottom: '32px', right: '32px', display: 'flex', flexDirection: 'column', gap: '12px', zIndex: 10 }}>
                                <Button shape="circle" size="large" icon={<PlusOutlined />} onClick={() => zoomIn()} style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: 'none' }} />
                                <Button shape="circle" size="large" icon={<MinusOutlined />} onClick={() => zoomOut()} style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: 'none' }} />
                                <Button shape="circle" size="large" icon={<CompressOutlined />} onClick={() => centerView()} style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: 'none' }} />
                            </div>
                        </>
                    )}
                </TransformWrapper>
            </div>
        </div>
    );

    return (
        <Layout style={{ height: '100vh', overflow: 'hidden' }}>
            <Sider width={260} theme="light" style={{ borderRight: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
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
                        defaultSelectedKeys={['5']}
                        items={menuItems}
                        onClick={handleMenuClick}
                        style={{ borderRight: 0, padding: '0 16px', fontWeight: 500 }}
                    />
                </div>
            </Sider>

            <Layout style={{ backgroundColor: '#f9f9f9', display: 'flex', flexDirection: 'column' }}>
                {/* Global Top Navbar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', backgroundColor: '#fff', borderBottom: '1px solid #f0f0f0' }}>
                    <div style={{ fontSize: '14px', color: '#888' }}>
                         Mindmaps &rsaquo; {view === 'all' ? 'All mindmaps' : 'Preview'}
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
                        <Avatar size="default" style={{ backgroundColor: '#dce8fc', color: '#1890ff', fontWeight: 700, cursor: 'pointer' }}>
                            JD
                        </Avatar>
                    </div>
                </div>

                {/* Main Content Area */}
                <Content style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                    {view === 'all' ? renderAllMindmaps() : renderDetailMindmap()}
                </Content>
            </Layout>
        </Layout>
    );
};

export default MindmapPage;
