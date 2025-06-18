const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const Jimp = require('jimp'); // ✅ compatible avec jimp@0.16.1
const express = require('express');

const data = require('./data.json');
const app = express();
const PORT = 3000;


app.use(express.static('public'));

if (!fs.existsSync('./qrcodes')) fs.mkdirSync('./qrcodes');
if (!fs.existsSync('./public')) fs.mkdirSync('./public');

const generateHTML = (member) => {
    const fileName = member.name.replace(/\s/g, '_');
    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Badge de ${member.name}</title>
        <style>
          body {
            font-family: 'Segoe UI', sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
          }
          .badge {
            width: 350px;
            background: linear-gradient(180deg, #ff512f, #dd2476);
            border-radius: 20px;
            margin: 40px auto;
            color: #fff;
            padding: 20px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.2);
            position: relative;
            text-align: center;
          }
          .badge .logo {
            margin-bottom: 10px;
          }
          .badge img.profile {
            width: 100px;
            height: 100px;
            border-radius: 50%;
            border: 3px solid #fff;
            object-fit: cover;
          }
          .badge h1 {
            font-size: 22px;
            margin: 10px 0 5px;
          }
          .badge .role {
            font-size: 16px;
            font-weight: bold;
            color: #ffe;
          }
          .badge .info {
            margin-top: 15px;
            text-align: left;
            color: #fefefe;
            font-size: 14px;
          }
          .badge .info p {
            margin: 5px 0;
          }
          .badge .qr {
            margin-top: 20px;
          }
          .badge .footer {
            font-size: 12px;
            margin-top: 10px;
            color: #ffdddd;
          }
        </style>
      </head>
      <body>
        <div class="badge">
          <div class="logo"><strong>COMPANY LOGO</strong></div>
          <img class="profile" src="${member.photo || 'https://via.placeholder.com/100'}" alt="${member.name}" />
          <h1>${member.name}</h1>
          <div class="role">${member.position || 'Job Position'}</div>
  
          <div class="info">
            <p><strong>ID :</strong> ${member.id || '000000'}</p>
            <p><strong>Join Date :</strong> ${member.joinDate || 'MM/DD/YYYY'}</p>
            <p><strong>Phone :</strong> ${member.phone}</p>
          </div>
  
          <div class="qr">
            <img src="../qrcodes/${fileName}.png" width="100" />
          </div>
  
          <div class="footer">www.company.com</div>
        </div>
      </body>
      </html>
    `;
  
    const filename = path.join(__dirname, 'public', `${fileName}.html`);
    fs.writeFileSync(filename, html);
  };
  

// ⚠️ Encapsule dans une fonction async pour utiliser "await import()"
const generateQRCodes = async () => {
  const Jimp = (await import('jimp')).default;

  for (const member of data) {
    const fileName = `${member.name.replace(/\s/g, '_')}`;
    const profileURL = `http://localhost:${PORT}/${fileName}.html`;

    generateHTML(member);

    const tempQR = `./qrcodes/${fileName}_temp.png`;
    await QRCode.toFile(tempQR, profileURL);

    const qr = await Jimp.read(tempQR);
    const logo = await Jimp.read('./logo.png');

    logo.resize(qr.bitmap.width / 4, Jimp.AUTO);
    qr.composite(
      logo,
      qr.bitmap.width / 2 - logo.bitmap.width / 2,
      qr.bitmap.height / 2 - logo.bitmap.height / 2
    );

    await qr.writeAsync(`./qrcodes/${fileName}.png`);
    fs.unlinkSync(tempQR);

    console.log(`✅ QR code avec logo généré pour ${member.name}`);
  }
};

// Exécute la génération
generateQRCodes();

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});
