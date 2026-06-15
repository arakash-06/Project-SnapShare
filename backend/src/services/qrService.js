const QRCode = require("qrcode");

const generateQRCode = async (url) => {
  try {
    return await QRCode.toDataURL(url);
  } catch (error) {
    throw error;
  }
};

module.exports = generateQRCode;