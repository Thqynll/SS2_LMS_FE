const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');
const iconsNeeded = [
  'AppstoreOutlined', 'FileTextOutlined', 'QuestionCircleOutlined', 
  'EditOutlined', 'NodeIndexOutlined', 'BuildOutlined', 'CalendarOutlined', 'SettingOutlined'
];

const filesToUpdate = [
  'Dashboard.jsx', 'DocumentContent.jsx', 'DocumentHistory.jsx', 
  'DocumentSummarize.jsx', 'EssayPage.jsx', 'GeneratedContent.jsx', 
  'MyDocuments.jsx', 'QuizPage.jsx', 'MindmapPage.jsx'
];

filesToUpdate.forEach(file => {
  const filePath = path.join(pagesDir, file);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 1. Fix Imports
  // Find the @ant-design/icons import block
  const importRegex = /import \{([\s\S]*?)\} from '@ant-design\/icons';/;
  const match = content.match(importRegex);
  if (match) {
    let currentIcons = match[1].split(',').map(i => i.trim()).filter(i => i);
    iconsNeeded.forEach(icon => {
      if (!currentIcons.includes(icon)) {
        currentIcons.push(icon);
      }
    });
    // Specifically for consistency, let's use NodeIndexOutlined for Mindmaps
    // and remove PartitionOutlined if it was there (used in MindmapPage)
    if (currentIcons.includes('PartitionOutlined')) {
        currentIcons = currentIcons.filter(i => i !== 'PartitionOutlined');
    }
    
    const newImport = `import {\n  ${currentIcons.join(',\n  ')}\n} from '@ant-design/icons';`;
    content = content.replace(importRegex, newImport);
  }

  // 2. Fix variable 'menuItems'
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
  const menuItemRegex = /const menuItems = \[[\s\S]*?\];/;
  content = content.replace(menuItemRegex, `const menuItems = ${standardMenuItems};`);

  // 3. Fix 'handleMenuClick' logic
  const handleMenuClickRegex = /const handleMenuClick = \(\{ key \}\) => \{[\s\S]*?\};/;
  const newHandleMenuClick = `const handleMenuClick = ({ key }) => {
    const routes = {
      '1': '/dashboard',
      '2': '/my-documents',
      '3': '/quiz',
      '4': '/essay',
      '5': '/mindmap'
    };
    if (routes[key]) navigate(routes[key]);
  };`;
  content = content.replace(handleMenuClickRegex, newHandleMenuClick);

  // 4. Update the JSX for consistency (padding and logo)
  // We want to make sure the Sider/Menu parts are similar.
  // This is generic but will try to align the styles.
  content = content.replace(/padding:\s*'0 16px',?\s*fontWeight:\s*500/g, "padding: '0 16px', fontWeight: 500");

  fs.writeFileSync(filePath, content);
  console.log(`Fully standardized ${file}`);
});
