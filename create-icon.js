const pngToIco = require('png-to-ico');
const fs = require('fs');
const path = require('path');

// Use the logo from public/icons
const inputPath = path.join(__dirname, 'public', 'icons', 'logo.png');
const outputPath = path.join(__dirname, 'build', 'icon.ico');

// Create build directory if it doesn't exist
const buildDir = path.join(__dirname, 'build');
if (!fs.existsSync(buildDir)) {
    fs.mkdirSync(buildDir, { recursive: true });
}

pngToIco(inputPath)
    .then(buf => {
        fs.writeFileSync(outputPath, buf);
        console.log('Icon created successfully at:', outputPath);
    })
    .catch(err => {
        console.error('Error creating icon:', err);
    });
