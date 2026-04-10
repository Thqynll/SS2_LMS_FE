const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

const filesToUpdate = [
  'Dashboard.jsx',
  'DocumentContent.jsx',
  'DocumentHistory.jsx',
  'DocumentSummarize.jsx',
  'EssayPage.jsx',
  'GeneratedContent.jsx',
  'MyDocuments.jsx',
  'QuizPage.jsx',
  'MindmapPage.jsx'
];

const standardMenuItems = `[
    { key: '1', icon: <AppstoreOutlined />, label: 'Dashboard' },
    { key: '2', icon: <FileTextOutlined />, label: 'My Document' },
    { key: '3', icon: <QuestionCircleOutlined />, label: 'Quiz' },
    { key: '4', icon: <EditOutlined />, label: 'Essay' },
    { key: '5', icon: <NodeIndexOutlined />, label: 'Mindmaps' },
    { key: '6', icon: <BuildOutlined />, label: 'Study Plan' },
    { type: 'divider', style: { margin: '16px 0' } },
    { key: '7', icon: <SettingOutlined />, label: 'Settings' }
  ]`;

filesToUpdate.forEach(file => {
  const filePath = path.join(pagesDir, file);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 1. Ensure NodeIndexOutlined is in the imports
  if (!content.includes('NodeIndexOutlined')) {
    content = content.replace(/QuestionCircleOutlined,?\n?/g, 'QuestionCircleOutlined,\n  NodeIndexOutlined,\n');
  }
  
  // 2. Standardize menuItems variable (preserving the specific name if it's slightly different)
  // We search for the pattern "const menuItems = [ ... ]"
  const menuItemRegex = /const menuItems = \[[\s\S]*?\];/;
  content = content.replace(menuItemRegex, `const menuItems = ${standardMenuItems};`);
  
  // 3. Standardize handleMenuClick to use a consistent map
  const routeMap = `{
      '1': '/dashboard',
      '2': '/my-documents',
      '3': '/quiz',
      '4': '/essay',
      '5': '/mindmap'
    }`;
  
  // Replace handleMenuClick or the 'r' variable in EssayPage
  const handleMenuClickRegex = /const handleMenuClick = \(\{ key \}\) => \{[\s\S]*?\};/;
  const newHandleMenuClick = `const handleMenuClick = ({ key }) => {
    const routes = ${routeMap};
    if (routes[key]) navigate(routes[key]);
  };`;
  content = content.replace(handleMenuClickRegex, newHandleMenuClick);

  // 4. Standardize Logo Header in JSX
  const logoHeader = `<div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '24px', marginBottom: '8px' }}>
          <div style={{ backgroundColor: '#1890ff', color: 'white', padding: '8px', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <BookOutlined style={{ fontSize: '18px' }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '18px', color: '#111', lineHeight: '1.2' }}>Documind</div>
            <div style={{ fontSize: '12px', color: '#888', fontWeight: 500 }}>AI Learning Partner</div>
          </div>
        </div>`;
        
  // This is harder to replace via regex reliably due to different formatting, 
  // but most already follow this. I'll focus on the essential MenuItem consistency first.
  
  // 5. Specifically for MindmapPage, fix the 'PartitionOutlined' and sidebar height
  if (file === 'MindmapPage.jsx') {
    content = content.replace(/PartitionOutlined/g, 'NodeIndexOutlined');
  }

  fs.writeFileSync(filePath, content);
  console.log(`Updated consistency for ${file}`);
});
