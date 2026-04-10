const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

const filesToUpdate = fs.readdirSync(pagesDir).filter(f => f.endsWith('.jsx'));

filesToUpdate.forEach(file => {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Robust search for any @ant-design/icons import
  const importRegex = /import\s+\{([\s\S]*?)\}\s+from\s+'@ant-design\/icons';/g;
  
  let newContent = content.replace(importRegex, (match, p1) => {
    const icons = p1.split(',').map(i => i.trim()).filter(i => i);
    const uniqueIcons = [...new Set(icons)];
    return `import {\n  ${uniqueIcons.join(',\n  ')}\n} from '@ant-design/icons';`;
  });
  
  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent);
    console.log(`Successfully deduplicated icons in ${file}`);
  }
});
