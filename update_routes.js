const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

const filesToUpdate = fs.readdirSync(pagesDir).filter(f => f.endsWith('.jsx'));

filesToUpdate.forEach(file => {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (content.includes('const menuRoutes = {')) {
    // Check if '5' is already mapped.
    if (!content.includes("'5': '/mindmap'")) {
       // Using a simple regex to add the route '5': '/mindmap'
       // It replaces '4': '/essay', with '4': '/essay',\n    '5': '/mindmap',
       content = content.replace(/'4':\s*'\/essay',?/g, "'4': '/essay',\n    '5': '/mindmap',");
       // Also search for "    '4': '/essay'\n  };"
       content = content.replace(/'4':\s*'\/essay'\n\s*};/g, "'4': '/essay',\n    '5': '/mindmap'\n  };");

       fs.writeFileSync(filePath, content);
       console.log(`Updated menuRoutes in ${file}`);
    }
  }
});
