const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

const filesToUpdate = fs.readdirSync(pagesDir).filter(f => f.endsWith('.jsx'));

filesToUpdate.forEach(file => {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 1. Ensure '5': '/mindmap' is in menuRoutes
  if (content.includes('const menuRoutes = {')) {
    if (!content.includes("'5': '/mindmap'")) {
       content = content.replace(/'4':\s*'\/essay',?/g, "'4': '/essay',\n    '5': '/mindmap',");
       content = content.replace(/'4':\s*'\/essay'\n\s*};/g, "'4': '/essay',\n    '5': '/mindmap'\n  };");
    }
  }

  // 2. Clean up menuItems: remove inline onClick if it exists and make sure Mindmaps is there
  if (content.includes('const menuItems = [')) {
    // Remove the onClick: () => navigate('/mindmap') if it exists
    content = content.replace(/label:\s*'Mindmaps',\s*onClick:\s*\(\)\s*=>\s*navigate\('\/mindmap'\)\s*}/g, "label: 'Mindmaps' }");
    
    // If Mindmaps (key 5) is missing entirely from menuItems (except in MindmapPage itself which I just rewrote)
    if (file !== 'MindmapPage.jsx' && !content.includes("key: '5'")) {
         content = content.replace(/{ key: '4', icon: <EditOutlined \/>, label: 'Essay' },/g, "{ key: '4', icon: <EditOutlined />, label: 'Essay' },\n    { key: '5', icon: <NodeIndexOutlined />, label: 'Mindmaps' },");
    }
  }

  fs.writeFileSync(filePath, content);
  console.log(`Verified/Updated ${file}`);
});
