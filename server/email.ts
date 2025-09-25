import sgMail from '@sendgrid/mail';

let isEmailServiceAvailable = false;

// Initialize SendGrid if API key is available
if (process.env.SENDGRID_API_KEY) {
  try {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    isEmailServiceAvailable = true;
    console.log('✅ SendGrid email service initialized successfully');
  } catch (error) {
    console.warn('❌ SendGrid initialization failed:', error);
    isEmailServiceAvailable = false;
  }
} else {
  console.warn('⚠️ SENDGRID_API_KEY not found - email functionality will be disabled');
}

export interface EmailParams {
  to: string;
  from?: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  if (!isEmailServiceAvailable) {
    console.log('📧 Email service not available - simulating email send');
    console.log(`Would send email to: ${params.to}`);
    console.log(`Subject: ${params.subject}`);

    // For development purposes, return true to simulate successful email sending
    return true;
  }

  try {
    const msg = {
      to: params.to,
      from: params.from || process.env.SENDGRID_FROM_EMAIL || 'admin@stylehub.com',
      subject: params.subject,
      text: params.text,
      html: params.html,
    };

    await sgMail.send(msg);
    console.log(`✅ Email sent successfully to: ${params.to}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return false;
  }
}

export function isEmailAvailable(): boolean {
  return isEmailServiceAvailable;
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generatePasswordResetEmail(email: string, otp: string): EmailParams {
  // Use a verified sender email from environment variable 
  const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'admin@yopmail.com';
  return {
    to: email,
    from: fromEmail,
    subject: 'Password Reset - StyleHub',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p>Hello,</p>
        <p>We received a request to reset your password for your StyleHub account.</p>
        <p>Your verification code is:</p>
        <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #333; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
        </div>
        <p>This code will expire in 10 minutes for security purposes.</p>
        <p>If you didn't request this password reset, please ignore this email.</p>
        <p>Best regards,<br>StyleHub Team</p>
      </div>
    `,
    text: `
      Password Reset Request
      
      Hello,
      
      We received a request to reset your password for your StyleHub account.
      
      Your verification code is: ${otp}
      
      This code will expire in 10 minutes for security purposes.
      
      If you didn't request this password reset, please ignore this email.
      
      Best regards,
      StyleHub Team
    `
  };
}