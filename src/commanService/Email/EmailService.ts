import { mailTransporter } from "../../config/mail";
import { env } from "../../config/env";

export class EmailService {
  async sendWelcomeEmail(
    name: string,
    email: string,
    password: string
  ): Promise<void> {
    await mailTransporter.sendMail({
      from: env.MAIL_FROM,
      to: email,
      subject: "Welcome to AI Nursing Tool",
      html: `
        <h2>Welcome ${name},</h2>
        <p>Your admin account has been created successfully.</p>

        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Temporary Password:</strong> ${password}</p>

        <p>Please login and change your password immediately.</p>

        <br/>
        <p>— AI Nursing Tool Team</p>
      `
    });
  };

  async sendOtpEmail(
    email: string,
    otp: string
  ): Promise<void> {
    await mailTransporter.sendMail({
      from: env.MAIL_FROM,
      to: email,
      subject: "Your OTP Code - AI Nursing Tool",
      html: `
        <h2>OTP Verification</h2>

        <p>Your One-Time Password (OTP) is:</p>

        <h1 style="letter-spacing: 4px;">${otp}</h1>

        <p>This OTP is valid for <strong>10 minutes</strong>.</p>

        <p>If you did not request this, please ignore this email.</p>

        <br/>
        <p>— AI Nursing Tool Team</p>
      `
    });
  };

  async sendContactRequestEmail(params: {
    toEmail: string;
    subject: string;
    message: string;
    nurseName: string;
    nurseEmail: string;
  }): Promise<void> {
    const { toEmail, subject, message, nurseName, nurseEmail } = params;

    await mailTransporter.sendMail({
      from: env.MAIL_FROM,
      to: toEmail,
      subject,
      html: `
      <h2>New Contact Request from Nurse</h2>

      <p><strong>Name:</strong> ${nurseName}</p>
      <p><strong>Email:</strong> ${nurseEmail}</p>

      <hr/>

      <div>
        ${message}
      </div>

      <br/>
      <p>— AI Nursing Tool</p>
    `
    });
  };

}
