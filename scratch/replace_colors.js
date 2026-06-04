const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, '..', 'src');

const replacements = {
  '#8BA367': '#3B82F6',
  '#8ba367': '#3B82F6',
  '#A5D6A7': '#93C5FD',
  '#689F38': '#2563EB',
  '#34A853': '#3B82F6',
  '#4CAF50': '#3B82F6',
  '#1B5E20': '#1E3A8A',
  '#C8E6C9': '#DBEAFE',
  '#F0FDF4': '#EFF6FF',
  '#4A5D23': '#1E40AF',
  '#1B2A15': '#172554',
  '#6c854c': '#1D4ED8'
};

function processDirectory(directory) {
  const files = fs.readdirSync(directory);

  files.forEach(file => {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let original = content;

      for (const [key, value] of Object.entries(replacements)) {
        // case insensitive replace
        const regex = new RegExp(key, 'gi');
        content = content.replace(regex, value);
      }

      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  });
}

processDirectory(directoryPath);
console.log('Done replacing colors.');
