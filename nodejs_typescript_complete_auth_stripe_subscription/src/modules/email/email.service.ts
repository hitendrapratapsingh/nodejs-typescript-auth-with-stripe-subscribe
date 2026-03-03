import nodemailer from "nodemailer";
import { config } from "../../config/env";

const transporter = nodemailer.createTransport({
  service: "gmail", // ✅ safest for Gmail
  auth: {
    user: config.smtp.user,
    pass: config.smtp.pass,
  },
});

export class EmailService {

    static async sendVerificationEmail(
  to: string,
  data: { name: string; verificationUrl: string }
) {
  await transporter.sendMail({
    from: `"Central Alert" <${config.smtp.user}>`,
    to,
    subject: "Verify your email address",
    html: `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
          <tr>
            <td align="center">
              
              <table width="600" cellpadding="0" cellspacing="0" 
                     style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,0.05);">
                
                <!-- Header -->
                <tr>
                  <td style="background:#2563eb;padding:20px;text-align:center;">
                    <h1 style="color:#ffffff;margin:0;font-size:22px;">
                      Central Alert
                    </h1>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:30px;">
                    <h2 style="margin-top:0;color:#111827;">
                      Welcome ${data.name} 👋
                    </h2>

                    <p style="color:#4b5563;font-size:14px;line-height:22px;">
                      Thanks for signing up. Please verify your email address to activate your account.
                    </p>

                    <div style="text-align:center;margin:30px 0;">
                      <a href="${data.verificationUrl}" 
                         style="background:#2563eb;color:#ffffff;
                                padding:12px 24px;
                                text-decoration:none;
                                border-radius:6px;
                                font-size:14px;
                                display:inline-block;">
                        Verify Email
                      </a>
                    </div>

                    <p style="font-size:12px;color:#6b7280;">
                      This link will expire in 24 hours.
                    </p>

                    <p style="font-size:12px;color:#9ca3af;">
                      If you did not create this account, you can safely ignore this email.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#f9fafb;padding:20px;text-align:center;">
                    <p style="font-size:12px;color:#9ca3af;margin:0;">
                      © ${new Date().getFullYear()} Central Alert. All rights reserved.
                    </p>
                  </td>
                </tr>

              </table>

            </td>
          </tr>
        </table>
      </body>
    </html>
    `,
  });
}


static async sendWelcomeEmail(to: string, name: string) {
  await transporter.sendMail({
    from: `"Central Alert" <${config.smtp.user}>`,
    to,
    subject: "🎉 Welcome to Central Alert",
    html: `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
          <tr>
            <td align="center">

              <table width="600" cellpadding="0" cellspacing="0"
                     style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,0.05);">

                <!-- Header -->
                <tr>
                  <td style="background:#10b981;padding:20px;text-align:center;">
                    <h1 style="color:#ffffff;margin:0;font-size:22px;">
                      Welcome to Central Alert
                    </h1>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:30px;">
                    <h2 style="margin-top:0;color:#111827;">
                      Hi ${name} 👋
                    </h2>

                    <p style="color:#4b5563;font-size:14px;line-height:22px;">
                      Your email has been successfully verified.
                    </p>

                    <p style="color:#4b5563;font-size:14px;line-height:22px;">
                      You can now access your dashboard and start using all features of Central Alert.
                    </p>

                    <div style="text-align:center;margin:30px 0;">
                      <a href="${process.env.FRONTEND_URL || "#"}" 
                         style="background:#10b981;color:#ffffff;
                                padding:12px 24px;
                                text-decoration:none;
                                border-radius:6px;
                                font-size:14px;
                                display:inline-block;">
                        Go to Dashboard
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#f9fafb;padding:20px;text-align:center;">
                    <p style="font-size:12px;color:#9ca3af;margin:0;">
                      © ${new Date().getFullYear()} Central Alert. All rights reserved.
                    </p>
                  </td>
                </tr>

              </table>

            </td>
          </tr>
        </table>
      </body>
    </html>
    `,
  });
}


}