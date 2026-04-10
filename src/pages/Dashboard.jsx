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
  Upload,
  message,
  Dropdown,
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
  CloudUploadOutlined,
  BookOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  UserOutlined,
  LogoutOutlined,
  BuildOutlined
} from '@ant-design/icons';
const { Sider, Content } = Layout;
import { getDocumentList, uploadDocument } from '../api/axiosClient';

const Dashboard = () => {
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

  const menuRoutes = {
    '1': '/dashboard',
    '2': '/my-documents',
    '3': '/quiz',
    '4': '/essay',
    '5': '/mindmap',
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

  const [uploading, setUploading] = React.useState(false);
  const [data, setData] = React.useState([]);
  const [totalCount, setTotalCount] = React.useState(0);

  const fetchDocuments = React.useCallback(async () => {
    try {
      const response = await getDocumentList({ page: 1, page_size: 5 });
      // Support both { documents: [] } and direct array responses
      const docsArray = response?.documents || (Array.isArray(response) ? response : []);
      
      const formattedData = docsArray.map((doc) => ({
        key: (doc.document_id || doc.id || Math.random()).toString(),
        document_id: doc.document_id || doc.id,
        name: doc.file_name || doc.name || 'Untitled Document',
        type: (doc.file_type || doc.type || 'pdf').toLowerCase(),
        date: doc.upload_date 
          ? new Date(doc.upload_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : 'N/A',
        size: doc.size 
          ? (doc.size >= 1024 ? (doc.size / 1024).toFixed(1) + ' MB' : doc.size.toFixed(0) + ' KB')
          : '0 KB'
      }));
      setData(formattedData);
      setTotalCount(response?.total_count || formattedData.length);
    } catch (error) {
      console.error('Error fetching document list:', error);
      message.error('Failed to fetch recent documents.');
    }
  }, []);

  React.useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleUpload = async (options) => {
    const { file, onSuccess, onError } = options;
    setUploading(true);
    try {
      await uploadDocument(file);
      message.success(`${file.name} file uploaded successfully.`);
      onSuccess('ok');
      fetchDocuments();
    } catch (error) {
      console.error('Upload Error:', error);
      message.error(`${file.name} file upload failed.`);
      onError({ error });
    } finally {
      setUploading(false);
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

  const columns = [
    {
      title: <span style={{ fontSize: '12px', fontWeight: 700, color: '#888' }}>DOCUMENT NAME</span>,
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => {
        const docId = record.document_id || record.id || record.key;
        return (
          <div
            onClick={() => navigate(`/document-content?id=${docId}`)}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 600, color: '#222', cursor: 'pointer' }}
          >
            {record.type === 'pdf' && <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: '20px' }} />}
            {record.type === 'docx' && <FileWordOutlined style={{ color: '#1890ff', fontSize: '20px' }} />}
            {record.type === 'txt' && <FileTextOutlined style={{ color: '#52c41a', fontSize: '20px' }} />}
            <span style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#222'}>{text}</span>
          </div>
        );
      },
    },
    {
      title: <span style={{ fontSize: '12px', fontWeight: 700, color: '#888' }}>UPLOAD DATE</span>,
      dataIndex: 'date',
      key: 'date',
      render: text => <span style={{ color: '#666', fontWeight: 500 }}>{text}</span>,
    },
    {
      title: <span style={{ fontSize: '12px', fontWeight: 700, color: '#888' }}>FILE SIZE</span>,
      dataIndex: 'size',
      key: 'size',
      render: text => <span style={{ color: '#666', fontWeight: 500 }}>{text}</span>,
    },
    {
      title: <span style={{ fontSize: '12px', fontWeight: 700, color: '#888', paddingLeft: '8px' }}>ACTIONS</span>,
      key: 'action',
      render: (_, record) => {
        const docId = record.document_id || record.id || record.key;
        return (
          <Button 
            size="small" 
            onClick={(e) => { e.stopPropagation(); navigate(`/document-content?id=${docId}`); }} 
            style={{ borderRadius: '6px', fontWeight: 600, color: '#1890ff', borderColor: '#dce8fc', backgroundColor: '#edf4ff', padding: '4px 16px', height: 'auto' }}
          >
            View
          </Button>
        );
      },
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
          defaultSelectedKeys={['1']}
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
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#111' }}>
            Welcome back, Scholar
          </h2>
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

            {/* Upload Document Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#111' }}>Upload Document</h3>
              <span style={{ color: '#888', fontSize: '13px', fontWeight: 600 }}>Supported: PDF, DOCX, TXT</span>
            </div>

            <Upload.Dragger
              name="file"
              customRequest={handleUpload}
              showUploadList={false}
              multiple={false}
              style={{
                border: '2px dashed #d9d9d9',
                borderRadius: '12px',
                padding: '60px 24px',
                textAlign: 'center',
                backgroundColor: '#fff',
                marginBottom: '48px',
              }}
            >
              <div style={{ marginBottom: '20px' }}>
                <div style={{
                  display: 'inline-flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: '72px', height: '72px',
                  backgroundColor: '#e6f7ff',
                  borderRadius: '50%',
                  color: '#1890ff',
                  fontSize: '32px'
                }}>
                  <CloudUploadOutlined />
                </div>
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: 800, color: '#111', marginBottom: '12px' }}>
                Drag & drop your files here
              </h4>
              <p style={{ color: '#777', marginBottom: '28px', fontSize: '14px', lineHeight: '1.6' }}>
                Enhance your learning by uploading study<br />
                materials, research papers, or essays.
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#aaa', fontWeight: 700 }}>MAX 50MB</div>
              </p>
              <Button loading={uploading} type="primary" size="large" icon={<CloudUploadOutlined />} style={{ borderRadius: '8px', fontWeight: 600, padding: '0 28px', height: '46px', boxShadow: '0 4px 10px rgba(24, 144, 255, 0.25)' }}>
                Upload Files
              </Button>
            </Upload.Dragger>

            {/* Recent Documents Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#111' }}>Recent Documents</h3>
              <Button type="link" onClick={() => navigate('/my-documents')} style={{ fontWeight: 600, padding: 0, fontSize: '14px' }}>View all</Button>
            </div>

            <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
              <Table
                columns={columns}
                dataSource={data}
                pagination={{
                  position: ['bottomRight'],
                  showTotal: (total, range) => <span style={{ color: '#888', fontWeight: 500 }}>Showing {range[1]} of {totalCount} documents</span>,
                  pageSize: 4,
                  size: 'small',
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

export default Dashboard;
