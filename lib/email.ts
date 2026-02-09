import sgMail from '@sendgrid/mail';

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_FROM_EMAIL) {
    throw new Error('SendGrid configuration is missing');
  }

  const msg = {
    to: options.to,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: options.subject,
    text: options.text,
    html: options.html,
  };

  try {
    await sgMail.send(msg);
  } catch (error: any) {
    console.error('Error sending email:', error);
    const status = error?.response?.body?.errors?.[0] || error?.response?.body || error;
    const hint =
      error?.response?.statusCode === 403
        ? ' SendGrid Forbidden usually means: verify your sender email (SENDGRID_FROM_EMAIL) in SendGrid → Settings → Sender Authentication → Single Sender Verification.'
        : '';
    throw new Error(
      (typeof status?.message === 'string' ? status.message : error?.message || 'Send failed') + hint
    );
  }
}

export async function sendPasswordEmail(
  email: string,
  password: string,
  openDate?: Date
): Promise<void> {
  const openDateText = openDate 
    ? `The store will open on ${openDate.toLocaleDateString()}.`
    : 'You will be notified when the store opens.';

  const subject = 'Welcome to Sazzón - Your Store Access';
  const text = `
Welcome to Sazzón!

Your password to access the store: ${password}

${openDateText}

Thank you for your interest in Sazzón.

Best regards,
The Sazzón Team
  `;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: #FF6B35;
      color: white;
      padding: 20px;
      text-align: center;
    }
    .content {
      padding: 20px;
      background-color: #f9f9f9;
    }
    .password-box {
      background-color: #fff;
      border: 2px solid #FF6B35;
      padding: 15px;
      margin: 20px 0;
      text-align: center;
      font-size: 24px;
      font-weight: bold;
      color: #FF6B35;
    }
    .footer {
      text-align: center;
      padding: 20px;
      color: #666;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Welcome to Sazzón</h1>
  </div>
  <div class="content">
    <p>Thank you for your interest in Sazzón!</p>
    <p>Your password to access the store:</p>
    <div class="password-box">${password}</div>
    <p>${openDateText}</p>
    <p>We look forward to sharing our collection with you.</p>
  </div>
  <div class="footer">
    <p>Best regards,<br>The Sazzón Team</p>
  </div>
</body>
</html>
  `;

  await sendEmail({
    to: email,
    subject,
    text,
    html,
  });
}
