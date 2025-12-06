const PDFDocument = require("pdfkit");
const fs = require("fs");

const doc = new PDFDocument();
doc.pipe(fs.createWriteStream("sample.pdf"));
doc
  .fontSize(25)
  .text("This is a test PDF document for Dastavej-Mitra.", 100, 100);
doc.fontSize(12).text("Aadhaar: 1234-5678-9012");
doc.text("PAN: ABCDE1234F");
doc.end();
console.log("sample.pdf created");
