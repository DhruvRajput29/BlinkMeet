import nodemailer from "nodemailer";

let cachedTransporter = null;
let cachedMode = null; // "smtp" | "ethereal" | "console"

async function getTransporter() {
  if (cachedTransporter) {
    return { transporter: cachedTransporter, mode: cachedMode };
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

  if (smtpHost && smtpUser && smtpPass) {
    cachedTransporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: process.env.SMTP_SECURE === "true" || smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });
    cachedMode = "smtp";
    return { transporter: cachedTransporter, mode: cachedMode };
  }

  if (smtpUser && smtpPass) {
    cachedTransporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || "gmail",
      auth: { user: smtpUser, pass: smtpPass },
    });
    cachedMode = "smtp";
    return { transporter: cachedTransporter, mode: cachedMode };
  }

  // Fallback for local development when SMTP credentials are not configured
  try {
    const testAccount = await nodemailer.createTestAccount();
    cachedTransporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    cachedMode = "ethereal";
    return { transporter: cachedTransporter, mode: cachedMode };
  } catch {
    cachedMode = "console";
    return { transporter: null, mode: "console" };
  }
}

export async function sendMail({ to, subject, text, html }) {
  const from =
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    process.env.EMAIL_USER ||
    "BlinkMeet <no-reply@blinkmeet.app>";

  const { transporter, mode } = await getTransporter();

  if (!transporter) {
    console.log(`[BlinkMeet Mailer - Console Fallback] To: ${to} | Subject: ${subject}`);
    console.log(text);
    return { delivered: false, mode: "console", previewUrl: null };
  }

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });

    const previewUrl =
      mode === "ethereal" ? nodemailer.getTestMessageUrl(info) || null : null;

    if (mode === "ethereal") {
      console.log(`[BlinkMeet Mailer - Ethereal] To: ${to} | Preview: ${previewUrl}`);
    }

    return {
      delivered: mode === "smtp",
      mode,
      previewUrl,
    };
  } catch (error) {
    console.error("Email delivery failed:", error.message);
    console.log(`[BlinkMeet Mailer - Fallback Log] To: ${to} | ${text}`);
    return { delivered: false, mode: "console", previewUrl: null };
  }
}

export async function sendVerificationEmail({ to, name, code }) {
  const displayName = name || "there";
  const subject = "Your BlinkMeet Email Verification Code";
  const text = `Hi ${displayName},\n\nYour BlinkMeet verification code is: ${code}\n\nThis code expires in 15 minutes. If you did not request this, you can safely ignore this email.\n`;
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0f172a;color:#e2e8f0;border-radius:12px;">
      <h2 style="margin:0 0 12px;color:#ffffff;">Verify your BlinkMeet email</h2>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#cbd5e1;">
        Hi ${displayName}, enter the verification code below to complete your BlinkMeet registration:
      </p>
      <div style="margin:20px 0;padding:16px;text-align:center;background:#1e293b;border:1px solid #334155;border-radius:10px;">
        <span style="font-size:28px;font-weight:700;letter-spacing:6px;color:#a78bfa;">${code}</span>
      </div>
      <p style="margin:0;font-size:12px;color:#94a3b8;">
        This code expires in 15 minutes. If you didn't request an account, you can ignore this email.
      </p>
    </div>
  `;

  return sendMail({ to, subject, text, html });
}

export async function sendPasswordResetEmail({ to, name, code }) {
  const displayName = name || "there";
  const subject = "BlinkMeet Password Reset Code";
  const text = `Hi ${displayName},\n\nYour BlinkMeet password reset code is: ${code}\n\nThis code expires in 15 minutes.\n`;
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0f172a;color:#e2e8f0;border-radius:12px;">
      <h2 style="margin:0 0 12px;color:#ffffff;">Reset your BlinkMeet password</h2>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#cbd5e1;">
        Hi ${displayName}, use the code below to reset your BlinkMeet password:
      </p>
      <div style="margin:20px 0;padding:16px;text-align:center;background:#1e293b;border:1px solid #334155;border-radius:10px;">
        <span style="font-size:28px;font-weight:700;letter-spacing:6px;color:#a78bfa;">${code}</span>
      </div>
      <p style="margin:0;font-size:12px;color:#94a3b8;">
        This code expires in 15 minutes.
      </p>
    </div>
  `;

  return sendMail({ to, subject, text, html });
}
