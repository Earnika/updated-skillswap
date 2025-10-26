import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

/**
 * Email configuration
 */
const emailConfig = {
  // SMTP settings - configure based on your email provider
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  },
  
  // Default from address
  from: {
    name: process.env.EMAIL_FROM_NAME || 'SkillSwap Network',
    address: process.env.EMAIL_FROM_ADDRESS || 'noreply@skillswap.com',
  },
  
  // Retry settings
  retry: {
    attempts: 3,
    delay: 1000, // 1 second
  },
};

/**
 * Create transporter
 */
const createTransporter = () => {
  try {
    return nodemailer.createTransport(emailConfig.smtp);
  } catch (error) {
    logger.logError(error, { context: 'createTransporter' });
    throw error;
  }
};

/**
 * Send email with retry logic
 */
export const sendEmail = async (options, attempt = 1) => {
  try {
    const transporter = createTransporter();

    // Verify connection
    if (attempt === 1) {
      await transporter.verify();
    }

    // Prepare email options
    const mailOptions = {
      from: `${emailConfig.from.name} <${emailConfig.from.address}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
      attachments: options.attachments,
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    logger.info({
      event: 'EMAIL_SENT',
      to: options.to,
      subject: options.subject,
      messageId: info.messageId,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    logger.logError(error, {
      context: 'sendEmail',
      to: options.to,
      subject: options.subject,
      attempt,
    });

    // Retry logic
    if (attempt < emailConfig.retry.attempts) {
      logger.warn({
        message: `Retrying email send (attempt ${attempt + 1}/${emailConfig.retry.attempts})`,
        to: options.to,
      });

      // Wait before retry
      await new Promise(resolve => 
        setTimeout(resolve, emailConfig.retry.delay * attempt)
      );

      return sendEmail(options, attempt + 1);
    }

    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Verify email configuration
 */
export const verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    logger.info('Email configuration verified successfully');
    return true;
  } catch (error) {
    logger.logError(error, { context: 'verifyEmailConfig' });
    return false;
  }
};

export default {
  sendEmail,
  verifyEmailConfig,
  config: emailConfig,
};
