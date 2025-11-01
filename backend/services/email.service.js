const nodemailer = require('nodemailer');

async function createTransporter() {
  const host = process.env.EMAIL_HOST;
  const port = process.env.EMAIL_PORT;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!host || !user || !pass) {
    // fallback: use Ethereal test account
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: { user: testAccount.user, pass: testAccount.pass }
    });
  }

  return nodemailer.createTransport({
    host,
    port: port ? Number(port) : 587,
    secure: false,
    auth: { user, pass }
  });
}

async function sendEmail({ to, subject, html, text }) {
  const transporter = await createTransporter();
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || `FocusFlick <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
    html
  });
  // If using ethereal, show preview URL in console
  if (nodemailer.getTestMessageUrl) {
    const url = nodemailer.getTestMessageUrl(info);
    if (url) console.log('Preview URL:', url);
  }
  return info;
}

module.exports = { sendEmail };