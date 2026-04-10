const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

const filesToUpdate = fs.readdirSync(pagesDir).filter(f => f.endsWith('.jsx'));

filesToUpdate.forEach(file => {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (content.includes('const menuRoutes = {')) {
    if (!content.includes("'5': '/mindmap'")) {
       content = content.replace(/'4':\s*'\/essay',?/g, "'4': '/essay',\n    '5': '/mindmap',");
       content = content.replace(/'4':\s*'\/essay'\n\s*};/g, "'4': '/essay',\n    '5': '/mindmap'\n  };");
       
       // Handle the array structure for menuItems too!
       if (!content.includes("navigate('/mindmap')")) {
            content = content.replace(/label:\s*'Mindmaps'\s*}/g, "label: 'Mindmaps', onClick: () => navigate('/mindmap') }");
       }

       fs.writeFileSync(filePath, content);
       console.log(`Updated menuRoutes in ${file}`);
    } else {
        // Just make sure The Mindmap button triggers if missing
        if (!content.includes("navigate('/mindmap')")) {
            content = content.replace(/label:\s*'Mindmaps'\s*}/g, "label: 'Mindmaps', onClick: () => navigate('/mindmap') }");
            fs.writeFileSync(filePath, content);
            console.log(`Updated Mindmaps nav in ${file}`);
       }
    }
  }
});
