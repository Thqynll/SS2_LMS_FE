import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Input, Button, Table, Badge, Avatar, message, Dropdown, Select } from 'antd';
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
  DeleteOutlined
} from '@ant-design/icons';

import { getDocumentList } from '../api/axiosClient';

const { Sider, Content } = Layout;

const MyDocuments = () => {
  const navigate = useNavigate();
  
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
    '3': '/quiz',
  };

  const handleMenuClick = ({ key }) => {
    if (menuRoutes[key]) navigate(menuRoutes[key]);
  };

  const [data, setData] = React.useState([]);
  const [totalCount, setTotalCount] = React.useState(0);
  
  const [searchTerm, setSearchTerm] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('All Document');
  const [statusFilter, setStatusFilter] = React.useState('All Status');
  
  React.useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const params = {};
        if (searchTerm) params.name = searchTerm;
        if (typeFilter !== 'All Document') params.type = typeFilter;
        if (statusFilter !== 'All Status') params.status = statusFilter;

        const response = await getDocumentList(params);
        if (response && response.documents) {
            const formattedData = response.documents.map((doc) => ({
                key: doc.document_id.toString(),
                name: doc.file_name,
                type: doc.file_type.toLowerCase(),
                date: new Date(doc.upload_date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                }),
                size: (doc.size / 1024).toFixed(1) + ' MB',
                lastOpened: doc.last_opened ? new Date(doc.last_opened).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                }) : 'Yesterday',
                status: doc.status || 'Pending'
            }));
            
            setData(formattedData);
            setTotalCount(response.total_count || formattedData.length);
        }
      } catch (error) {
         console.error('Error fetching document list:', error);
         message.error('Failed to fetch documents.');
      }
    };
    
    // Add small debounce for real-time text searching (optional, but good practice)
    const timeoutId = setTimeout(() => {
        fetchDocuments();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, typeFilter, statusFilter]);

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

  const renderStatus = (status) => {
      const lowerStatus = status.toLowerCase();
      let color = '#555';
      let bgColor = '#f5f5f5';

      if (lowerStatus === 'completed') {
          color = '#52c41a';
          bgColor = '#f6ffed';
      } else if (lowerStatus === 'failed') {
          color = '#f5222d';
          bgColor = '#fff1f0';
      } else if (lowerStatus === 'processing') {
          color = '#1890ff';
          bgColor = '#e6f7ff';
      } else if (lowerStatus === 'pending') {
          color = '#595959';
          bgColor = '#f5f5f5';
      }

      return (
          <span style={{ 
              backgroundColor: bgColor, 
              color: color, 
              padding: '4px 12px', 
              borderRadius: '20px', 
              fontWeight: 700, 
              fontSize: '12px',
              textTransform: 'capitalize' 
          }}>
              {status}
          </span>
      );
  };

  const columns = [
    {
      title: <span style={{ fontSize: '11px', fontWeight: 800, color: '#888', letterSpacing: '0.5px' }}>DOCUMENT NAME</span>,
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div 
          onClick={() => navigate('/document-content')}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 700, color: '#222', cursor: 'pointer' }}
        >
          {record.type === 'pdf' && <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: '18px' }} />}
          {(record.type === 'docx' || record.type === 'doc') && <FileWordOutlined style={{ color: '#1890ff', fontSize: '18px' }} />}
          {record.type === 'txt' && <FileTextOutlined style={{ color: '#52c41a', fontSize: '18px' }} />}
          <span style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#1890ff'} onMouseLeave={(e) => e.target.style.color = '#222'}>{text}</span>
        </div>
      ),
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
        render: status => renderStatus(status),
    },
    {
      title: <span style={{ fontSize: '11px', fontWeight: 800, color: '#888', letterSpacing: '0.5px', paddingLeft: '8px' }}>ACTIONS</span>,
      key: 'action',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <EyeOutlined 
                onClick={() => navigate('/document-content')} 
                style={{ cursor: 'pointer', color: '#555', fontSize: '16px' }} 
            />
            <EditOutlined 
                style={{ cursor: 'pointer', color: '#555', fontSize: '16px' }} 
            />
            <DeleteOutlined 
                style={{ cursor: 'pointer', color: '#555', fontSize: '16px' }} 
            />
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
              <Button type="primary" icon={<PlusOutlined />} style={{ borderRadius: '8px', fontWeight: 600, height: '40px', padding: '0 20px', fontSize: '14px' }}>
                Upload Files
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
                     onChange={setTypeFilter}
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
                     onChange={setStatusFilter}
                     bordered={false}
                     options={[
                         { value: 'All Status', label: <span style={{fontWeight: 600}}>All Status</span> },
                         { value: 'COMPLETED', label: <span style={{fontWeight: 600}}>Completed</span> },
                         { value: 'PROCESSING', label: <span style={{fontWeight: 600}}>Processing</span> },
                         { value: 'PENDING', label: <span style={{fontWeight: 600}}>Pending</span> },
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

            {/* Table */}
            <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
              <Table 
                columns={columns} 
                dataSource={data} 
                pagination={{ 
                  position: ['bottomRight'],
                  showTotal: (total, range) => <span style={{ color: '#888', fontWeight: 500 }}>Showing {range[1]} of {total} documents</span>,
                  pageSize: 7,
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
