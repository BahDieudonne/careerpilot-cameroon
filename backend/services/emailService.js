const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

const getEmailTemplate = (template, data) => {
  const baseStyle = `
    font-family: 'Segoe UI', Arial, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    color: #1a1a2e;
  `;
  const btnStyle = `
    background: linear-gradient(135deg, #0ea5e9, #6366f1);
    color: white;
    padding: 14px 32px;
    text-decoration: none;
    border-radius: 8px;
    font-weight: 600;
    display: inline-block;
    margin: 16px 0;
  `;
  const headerHtml = `
    <div style="background: linear-gradient(135deg, #0f172a, #1e293b); padding: 32px; text-align: center; border-radius: 12px 12px 0 0;">
      <h1 style="color: #38bdf8; margin: 0; font-size: 28px; font-weight: 800;">CareerPilot Cameroon</h1>
      <p style="color: #94a3b8; margin: 8px 0 0; font-size: 14px;">Powering Careers Across Cameroon 🇨🇲</p>
    </div>
  `;
  const footerHtml = `
    <div style="background: #f8fafc; padding: 24px; text-align: center; border-radius: 0 0 12px 12px; border-top: 1px solid #e2e8f0;">
      <p style="color: #64748b; font-size: 13px; margin: 0;">© ${new Date().getFullYear()} CareerPilot Cameroon. All rights reserved.</p>
      <p style="color: #64748b; font-size: 12px; margin: 8px 0 0;">Buea, South West, Cameroon | support@careerpilot.cm</p>
    </div>
  `;

  const templates = {
    welcome: {
      html: `<div style="${baseStyle}">
        ${headerHtml}
        <div style="padding: 32px; background: white;">
          <h2 style="color: #0f172a; margin-top: 0;">Welcome, ${data.name}! 🎉</h2>
          <p style="color: #475569; line-height: 1.7;">Your CareerPilot Cameroon account has been created. You're now part of a growing community of professionals connecting with top opportunities across Cameroon.</p>
          <p style="color: #475569; line-height: 1.7;">As a <strong>${data.role}</strong>, you can:</p>
          <ul style="color: #475569; line-height: 2;">
            ${data.role === 'jobseeker' ? '<li>Browse hundreds of job opportunities</li><li>Use AI to optimize your resume</li><li>Get personalized job recommendations</li>' : '<li>Post unlimited job listings</li><li>Access our ATS system</li><li>Schedule interviews easily</li>'}
          </ul>
          <a href="${process.env.FRONTEND_URL}/dashboard" style="${btnStyle}">Go to Dashboard →</a>
        </div>
        ${footerHtml}
      </div>`,
    },
    applicationConfirmation: {
      html: `<div style="${baseStyle}">
        ${headerHtml}
        <div style="padding: 32px; background: white;">
          <h2 style="color: #0f172a; margin-top: 0;">Application Confirmed ✅</h2>
          <p style="color: #475569;">Hi ${data.name}, your application has been successfully submitted!</p>
          <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; border-radius: 0 8px 8px 0; margin: 20px 0;">
            <p style="margin: 0; font-weight: 600; color: #0f172a;">${data.jobTitle}</p>
            <p style="margin: 4px 0 0; color: #475569;">${data.company}</p>
          </div>
          <p style="color: #475569;">Application deadline: <strong>${new Date(data.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></p>
          <p style="color: #475569;">You'll be notified of any updates to your application status.</p>
          <a href="${process.env.FRONTEND_URL}/dashboard/applications" style="${btnStyle}">Track Application →</a>
        </div>
        ${footerHtml}
      </div>`,
    },
    applicationUpdate: {
      html: `<div style="${baseStyle}">
        ${headerHtml}
        <div style="padding: 32px; background: white;">
          <h2 style="color: #0f172a; margin-top: 0;">Application Update 📢</h2>
          <p style="color: #475569;">Hi ${data.name},</p>
          <p style="color: #475569;">Your application for <strong>${data.jobTitle}</strong> has been updated:</p>
          <div style="background: #f0fdf4; border: 2px solid #22c55e; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
            <p style="margin: 0; font-size: 20px; font-weight: 700; color: #16a34a;">${data.status}</p>
            ${data.message ? `<p style="margin: 8px 0 0; color: #475569;">${data.message}</p>` : ''}
          </div>
          ${data.note ? `<p style="color: #475569; background: #f8fafc; padding: 12px; border-radius: 8px;"><strong>Note:</strong> ${data.note}</p>` : ''}
          <a href="${process.env.FRONTEND_URL}/dashboard/applications" style="${btnStyle}">View Application →</a>
        </div>
        ${footerHtml}
      </div>`,
    },
    jobApproved: {
      html: `<div style="${baseStyle}">
        ${headerHtml}
        <div style="padding: 32px; background: white;">
          <h2 style="color: #0f172a; margin-top: 0;">Job Published! 🚀</h2>
          <p style="color: #475569;">Hi ${data.name}, great news!</p>
          <p style="color: #475569;">Your job posting <strong>"${data.jobTitle}"</strong> has been approved and is now live on CareerPilot Cameroon.</p>
          <a href="${process.env.FRONTEND_URL}/jobs/${data.jobId}" style="${btnStyle}">View Job Posting →</a>
        </div>
        ${footerHtml}
      </div>`,
    },
    jobRejected: {
      html: `<div style="${baseStyle}">
        ${headerHtml}
        <div style="padding: 32px; background: white;">
          <h2 style="color: #0f172a; margin-top: 0;">Job Posting Update</h2>
          <p style="color: #475569;">Hi ${data.name},</p>
          <p style="color: #475569;">Your job posting <strong>"${data.jobTitle}"</strong> was not approved.</p>
          ${data.reason ? `<div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 16px 0;"><p style="margin: 0; color: #991b1b;"><strong>Reason:</strong> ${data.reason}</p></div>` : ''}
          <p style="color: #475569;">Please review our posting guidelines and resubmit with the necessary changes.</p>
          <a href="${process.env.FRONTEND_URL}/employer/jobs" style="${btnStyle}">Edit & Resubmit →</a>
        </div>
        ${footerHtml}
      </div>`,
    },
    jobMatch: {
      html: `<div style="${baseStyle}">
        ${headerHtml}
        <div style="padding: 32px; background: white;">
          <h2 style="color: #0f172a; margin-top: 0;">New Job Match: ${data.matchScore}% 🎯</h2>
          <p style="color: #475569;">Hi ${data.name}, a new job matching your profile was just posted!</p>
          <div style="background: #f0f9ff; border: 1px solid #bae6fd; padding: 20px; border-radius: 8px; margin: 16px 0;">
            <h3 style="margin: 0; color: #0f172a;">${data.job?.title}</h3>
            <p style="margin: 8px 0 0; color: #0ea5e9; font-weight: 600;">${data.matchScore}% Match</p>
          </div>
          <a href="${process.env.FRONTEND_URL}/jobs/${data.job?._id}" style="${btnStyle}">View & Apply →</a>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 16px;">Manage your job alerts in your <a href="${process.env.FRONTEND_URL}/settings/notifications" style="color: #0ea5e9;">notification settings</a>.</p>
        </div>
        ${footerHtml}
      </div>`,
    },
    resetPassword: {
      html: `<div style="${baseStyle}">
        ${headerHtml}
        <div style="padding: 32px; background: white;">
          <h2 style="color: #0f172a; margin-top: 0;">Reset Your Password 🔐</h2>
          <p style="color: #475569;">Hi ${data.name}, we received a request to reset your password.</p>
          <p style="color: #475569;">Click the button below to reset it. This link expires in <strong>10 minutes</strong>.</p>
          <a href="${data.resetUrl}" style="${btnStyle}">Reset Password →</a>
          <p style="color: #94a3b8; font-size: 13px; margin-top: 24px;">If you didn't request this, ignore this email. Your password won't change.</p>
        </div>
        ${footerHtml}
      </div>`,
    },
    interviewInvitation: {
      html: `<div style="${baseStyle}">
        ${headerHtml}
        <div style="padding: 32px; background: white;">
          <h2 style="color: #0f172a; margin-top: 0;">Interview Invitation 📅</h2>
          <p style="color: #475569;">Hi ${data.name}, you have been invited to an interview!</p>
          <div style="background: #f0fdf4; border: 1px solid #86efac; padding: 20px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 0; font-weight: 700; color: #0f172a; font-size: 16px;">${data.jobTitle}</p>
            <p style="margin: 4px 0; color: #16a34a;">${data.company}</p>
            <hr style="border: 1px solid #86efac; margin: 12px 0;">
            <p style="margin: 4px 0; color: #374151;"><strong>📅 Date:</strong> ${data.date}</p>
            <p style="margin: 4px 0; color: #374151;"><strong>⏰ Time:</strong> ${data.time}</p>
            <p style="margin: 4px 0; color: #374151;"><strong>📍 Type:</strong> ${data.type}</p>
            ${data.location ? `<p style="margin: 4px 0; color: #374151;"><strong>📌 Location:</strong> ${data.location}</p>` : ''}
            ${data.meetingLink ? `<p style="margin: 4px 0; color: #374151;"><strong>🔗 Link:</strong> <a href="${data.meetingLink}">${data.meetingLink}</a></p>` : ''}
          </div>
          ${data.instructions ? `<p style="color: #475569; background: #fffbeb; padding: 12px; border-radius: 8px; border: 1px solid #fde68a;"><strong>📌 Instructions:</strong> ${data.instructions}</p>` : ''}
          <a href="${process.env.FRONTEND_URL}/dashboard/interviews" style="${btnStyle}">View Interview Details →</a>
        </div>
        ${footerHtml}
      </div>`,
    },
  };

  return templates[template] || { html: `<p>${data.message || ''}</p>` };
};

const sendEmail = async ({ to, subject, template, data, html: customHtml }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn('Email not configured. Skipping email send.');
      return;
    }

    const transport = getTransporter();
    const emailTemplate = template ? getEmailTemplate(template, data) : null;

    await transport.sendMail({
      from: process.env.EMAIL_FROM || `CareerPilot Cameroon <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: customHtml || emailTemplate?.html || '',
    });

    console.log(`✉️ Email sent to ${to}: ${subject}`);
  } catch (error) {
    console.error('Email send error:', error.message);
    // Don't throw - email is non-critical
  }
};

module.exports = { sendEmail };
