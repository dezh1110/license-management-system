const { generateKeyPairSync } = require('crypto');
const fs = require('fs');

const
    {
        privateKey,
        publicKey,
    } = generateKeyPairSync(
        'ed25519',
        {
            privateKeyEncoding:
            {
                type: 'pkcs8',
                format: 'pem',
            },
            publicKeyEncoding:
            {
                type: 'spki',
                format: 'pem',
            },
        }
    );

fs.writeFileSync('private.pem', privateKey);
fs.writeFileSync('public.pem', publicKey);

console.log('Keys generated');