const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function hashFile(filePath) {
    return crypto
        .createHash('sha256')
        .update(fs.readFileSync(filePath))
        .digest('hex');
}

function generateManifest() {
    const filesToProtect =
        [
            'Main.js',
            'license.json',
        ];

    const manifestFiles = {};

    for (const relativePath of filesToProtect) {
        const absolutePath = path.join(
            __dirname,
            relativePath
        );

        manifestFiles[relativePath] =
            hashFile(absolutePath);
    }

    const manifestObject =
    {
        files: manifestFiles,
    };

    fs.writeFileSync(
        path.join(__dirname, 'IntegrityManifest.json'),
        JSON.stringify(manifestObject, null, 4)
    );

    console.log('Integrity manifest generated');
}

generateManifest();