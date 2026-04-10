import React from 'react';
import {
  useNavigate } from 'react-router-dom';
import { Layout,
  Menu,
  Input,
  Button,
  Table,
  Badge,
  Avatar,
  message,
  Dropdown,
  Select,
  Modal,
  Progress,
  Popconfirm,
  Upload } from 'antd';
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
  FileWordOutlined,
  UserOutlined,
  LogoutOutlined,
  PlusOutlined,
  FilterOutlined,
  DownOutlined,
  EyeOutlined,
  DeleteOutlined,
  SyncOutlined,
  LoadingOutlined,
  BuildOutlined
} from '@ant-design/icons';

import { getDocumentList, getDocumentStatus, deleteDocument, uploadDocument } from '../api/axiosClient';

const { Sider, Content } = Layout;

const MyDocuments = () => {
  const navigate = useNavigate();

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

  const [data, setData] = React.useState([]);
  const [totalCount, setTotalCount] = React.useState(0);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('All Document');
  const [statusFilter, setStatusFilter] = React.useState('All Status');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize] = React.useState(10);
  const [processingStatuses, setProcessingStatuses] = React.useState({});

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

  const pollingIdsRef = React.useRef(new Set());

  const fetchDocuments = React.useCallback(async () => {
    try {
      const params = { page: currentPage, page_size: pageSize };
      if (searchTerm) params.search = searchTerm;
      if (typeFilter !== 'All Document') params.file_type = typeFilter;
      if (statusFilter !== 'All Status') params.status = statusFilter;

      const response = await getDocumentList(params);
      const docsArray = response?.documents || (Array.isArray(response) ? response : []);
      
      const formattedData = docsArray.map((doc) => ({
        key: (doc.document_id || doc.id || Math.random()).toString(),
        document_id: doc.document_id || doc.id,
        name: doc.file_name || doc.name || 'Untitled Document',
        type: (doc.file_type || doc.type || 'pdf').toLowerCase(),
        date: doc.upload_date ? new Date(doc.upload_date).toLocaleDateString() : 'N/A',
        size: doc.size 
          ? (doc.size >= 1024 ? (doc.size / 1024).toFixed(1) + ' MB' : doc.size.toFixed(0) + ' KB')
          : '0 KB',
        status: doc.status || 'PENDING'
      }));
      setData(formattedData);
      setTotalCount(response?.total_count || formattedData.length);

      // Start polling for items that are not already being polled
      docsArray.forEach(doc => {
        const id = doc.document_id || doc.id;
        const status = (doc.status || '').toUpperCase();
        if ((status === 'PROCESSING' || status === 'PENDING') && !pollingIdsRef.current.has(id)) {
          pollStatus(id);
        }
      });
    } catch (error) {
      console.error('Error fetching document list:', error);
    }
  }, [currentPage, pageSize, searchTerm, typeFilter, statusFilter]);

  const pollStatus = async (documentId) => {
    if (pollingIdsRef.current.has(documentId)) return;
    pollingIdsRef.current.add(documentId);

    const poll = async () => {
      try {
        const statusRes = await getDocumentStatus(documentId);
        setProcessingStatuses(prev => ({ ...prev, [documentId]: statusRes }));
        
        const currentStatus = (statusRes.status || '').toUpperCase();
        if (currentStatus === 'COMPLETED' || currentStatus === 'FAILED' || currentStatus === 'SUCCESS' || currentStatus === 'ERROR') {
          pollingIdsRef.current.delete(documentId);
          fetchDocuments();
        } else {
          setTimeout(poll, 3000);
        }
      } catch (error) {
        console.error('Poll status error:', error);
        pollingIdsRef.current.delete(documentId);
      }
    };
    poll();
  };

  React.useEffect(() => {
    fetchDocuments();
    return () => {
      // Cleanup polling on unmount (actually just clearing the set so it can restart if needed, 
      // but the timeouts might still run. In a real app we'd track timeouts too)
      pollingIdsRef.current.clear();
    };
  }, [fetchDocuments]);

  const handleUpload = async (options) => {
    const { file, onSuccess, onError } = options;
    try {
      await uploadDocument(file);
      message.success(`${file.name} uploaded successfully.`);
      onSuccess('ok');
      fetchDocuments();
    } catch (error) {
      message.error(`${file.name} upload failed.`);
      onError({ error });
    }
  };

  const handleDeleteDocument = async (documentId) => {
    try {
      await deleteDocument(documentId);
      message.success('Document deleted successfully.');
      fetchDocuments();
    } catch (error) {
      message.error('Failed to delete document.');
    }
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


  const renderStatus = (status, record) => {
    const upperStatus = status.toUpperCase();
    let color = '#555';
    let bgColor = '#f5f5f5';
    let icon = null;

    if (upperStatus === 'COMPLETED') {
      color = '#52c41a';
      bgColor = '#f6ffed';
    } else if (upperStatus === 'FAILED') {
      color = '#f5222d';
      bgColor = '#fff1f0';
    } else if (upperStatus === 'PROCESSING') {
      color = '#1890ff';
      bgColor = '#e6f7ff';
      icon = <LoadingOutlined style={{ marginRight: 4, fontSize: 11 }} />;
    } else if (upperStatus === 'PENDING') {
      color = '#595959';
      bgColor = '#f5f5f5';
    }

    // Show progress for processing docs
    const procStatus = processingStatuses[record?.document_id];
    const showProgress = upperStatus === 'PROCESSING' && procStatus && typeof procStatus.progress === 'number';

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{
          backgroundColor: bgColor,
          color: color,
          padding: '4px 12px',
          borderRadius: '20px',
          fontWeight: 700,
          fontSize: '12px',
          textTransform: 'uppercase',
          display: 'inline-flex',
          alignItems: 'center',
          width: 'fit-content',
        }}>
          {icon}{status}
        </span>
        {showProgress && (
          <Progress
            percent={Math.round(procStatus.progress)}
            size="small"
            strokeColor="#1890ff"
            style={{ width: 100, marginTop: 2 }}
            format={p => <span style={{ fontSize: 10 }}>{p}%</span>}
          />
        )}
      </div>
    );
  };

  const showDocumentLink = (record) => {
    Modal.info({
      icon: null,
      title: 'Document Link',
      content: (
        <div style={{ marginTop: 10 }}>
          <p>Here is the direct link to the document:</p>
          <a
            href={`http://139.59.99.212:8000/documents/${record.document_id}/view`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ wordBreak: 'break-all', color: '#1890ff', fontSize: '14px', fontWeight: 500 }}
          >
            http://139.59.99.212:8000/documents/{record.document_id}/view
          </a>
        </div>
      ),
      okText: 'Close',
    });
  };

  const columns = [
    {
      title: <span style={{ fontSize: '11px', fontWeight: 800, color: '#888', letterSpacing: '0.5px' }}>DOCUMENT NAME</span>,
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => {
        const docId = record.document_id || record.id || record.key;
        return (
          <div
            onClick={(e) => { e.stopPropagation(); navigate(`/document-content?id=${docId}`); }}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 700, color: '#222', cursor: 'pointer' }}
          >
            {record.type === 'pdf' && <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: '18px' }} />}
            {(record.type === 'docx' || record.type === 'doc') && <FileWordOutlined style={{ color: '#1890ff', fontSize: '18px' }} />}
            {record.type === 'txt' && <FileTextOutlined style={{ color: '#52c41a', fontSize: '18px' }} />}
            <span style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#222'}>{text}</span>
          </div>
        );
      },
    },
    {
      title: <span style={{ fontSize: '11px', fontWeight: 800, color: '#888', letterSpacing: '0.5px' }}>UPLOAD DATE</span>,
      dataIndex: 'date',
      key: 'date',
      render: text => <span style={{ color: '#666', fontWeight: 500, fontSize: '13px' }}>{text}</span>,
    },
    {
      title: <span style={{ fontSize: '11px', fontWeight: 800, color: '#888', letterSpacing: '0.5px' }}>FILE SIZE</span>,
      dataIndex: 'size',
      key: 'size',
      render: text => <span style={{ color: '#666', fontWeight: 500, fontSize: '13px' }}>{text}</span>,
    },
    {
      title: <span style={{ fontSize: '11px', fontWeight: 800, color: '#888', letterSpacing: '0.5px' }}>LAST OPENED</span>,
      dataIndex: 'lastOpened',
      key: 'lastOpened',
      render: text => <span style={{ color: '#666', fontWeight: 500, fontSize: '13px' }}>{text}</span>,
    },
    {
      title: <span style={{ fontSize: '11px', fontWeight: 800, color: '#888', letterSpacing: '0.5px' }}>STATUS</span>,
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => renderStatus(status, record),
    },
    {
      title: <span style={{ fontSize: '11px', fontWeight: 800, color: '#888', letterSpacing: '0.5px', paddingLeft: '8px' }}>ACTIONS</span>,
      key: 'action',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <EyeOutlined
            onClick={() => showDocumentLink(record)}
            style={{ cursor: 'pointer', color: '#555', fontSize: '16px' }}
          />
          <EditOutlined
            style={{ cursor: 'pointer', color: '#555', fontSize: '16px' }}
          />
          <Popconfirm
            title="Delete this document?"
            description="This will permanently delete the document and all its AI data."
            onConfirm={() => handleDeleteDocument(record.document_id)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <DeleteOutlined
              style={{ cursor: 'pointer', color: '#555', fontSize: '16px' }}
            />
          </Popconfirm>
        </div>
      ),
    },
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
        {/* Header content inline */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 40px',
          backgroundColor: '#fff',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <div style={{ color: '#888', fontSize: '14px', fontWeight: 500 }}>
            My Documents <span style={{ margin: '0 8px' }}>&rsaquo;</span> <span style={{ color: '#555' }}>All Documents</span>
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
        <Content style={{ padding: '40px' }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div>
                <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, color: '#111', marginBottom: '8px' }}>
                  All Documents
                </h1>
                <div style={{ color: '#666', fontSize: '15px' }}>
                  Manage and access your complete library of academic materials. Showing <span style={{ color: '#1890ff', fontWeight: 600 }}>{totalCount} documents</span>.
                </div>
              </div>
              <Upload customRequest={handleUpload} showUploadList={false}>
                <Button type="primary" icon={<PlusOutlined />} style={{ borderRadius: '8px', fontWeight: 600, height: '40px', padding: '0 20px', fontSize: '14px' }}>
                  Upload Files
                </Button>
              </Upload>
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
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#555', letterSpacing: '0.5px' }}>DOCUMENT TYPE</span>
                  <Select
                    value={typeFilter}
                    onChange={(v) => { setTypeFilter(v); setCurrentPage(1); }}
                    bordered={false}
                    options={[
                      { value: 'All Document', label: <span style={{ fontWeight: 600 }}>All Document</span> },
                      { value: 'pdf', label: <span style={{ fontWeight: 600 }}>PDF</span> },
                      { value: 'docx', label: <span style={{ fontWeight: 600 }}>DOCX</span> },
                      { value: 'txt', label: <span style={{ fontWeight: 600 }}>TXT</span> },
                    ]}
                    style={{ minWidth: 120, marginLeft: '-8px' }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#555', letterSpacing: '0.5px' }}>STATUS</span>
                  <Select
                    value={statusFilter}
                    onChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}
                    bordered={false}
                    options={[
                      { value: 'All Status', label: <span style={{ fontWeight: 600 }}>All Status</span> },
                      { value: 'COMPLETED', label: <span style={{ fontWeight: 600 }}>Completed</span> },
                      { value: 'PROCESSING', label: <span style={{ fontWeight: 600 }}>Processing</span> },
                      { value: 'PENDING', label: <span style={{ fontWeight: 600 }}>Pending</span> },
                      { value: 'FAILED', label: <span style={{ fontWeight: 600 }}>Failed</span> },
                    ]}
                    style={{ minWidth: 120, marginLeft: '-8px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', padding: '8px 16px', backgroundColor: '#f5f5f5', borderRadius: '6px', fontWeight: 600, fontSize: '13px', color: '#222' }}>
                Newest first <DownOutlined style={{ fontSize: '10px' }} />
              </div>
            </div>

            {/* Table */}
            <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
              <Table
                columns={columns}
                dataSource={data}
                pagination={{
                  position: ['bottomRight'],
                  showTotal: (total, range) => <span style={{ color: '#888', fontWeight: 500 }}>Showing {range[1]} of {total} documents</span>,
                  pageSize: pageSize,
                  current: currentPage,
                  onChange: (page) => setCurrentPage(page),
                  size: 'middle',
                  style: { padding: '16px 24px', margin: 0, borderTop: '1px solid #f0f0f0', backgroundColor: '#fafbfc' },
                  total: totalCount
                }}
              />
            </div>

          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default MyDocuments;
