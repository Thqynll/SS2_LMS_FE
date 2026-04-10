const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

const filesToUpdate = fs.readdirSync(pagesDir).filter(f => f.endsWith('.jsx'));

filesToUpdate.forEach(file => {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  const importRegex = /import \{([\s\S]*?)\} from '@ant-design\/icons';/;
  const match = content.match(importRegex);
  if (match) {
    const icons = match[1].split(',').map(i => i.trim()).filter(i => i);
    const uniqueIcons = [...new Set(icons)];
    
    if (icons.length !== uniqueIcons.length) {
        const newImport = `import {\n  ${uniqueIcons.join(',\n  ')}\n} from '@ant-design/icons';`;
        content = content.replace(importRegex, newImport);
        fs.writeFileSync(filePath, content);
        console.log(`Deduplicated icons in ${file}`);
    }
  }
});
