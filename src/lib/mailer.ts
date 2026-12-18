import nodemailer from "nodemailer";

interface ContactEmailPayload {
    name: string;
    email: string;
    subject?: string | null;
    message: string;
    createdAt: Date;
}

function escapeHtml(text: string) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function stripHeaderNewlines(value: string) {
    return value.replace(/[\r\n]+/g, " ").trim();
}

export async function sendContactNotificationEmail({
    name,
    email,
    subject,
    message,
    createdAt,
}: ContactEmailPayload) {
    const user = process.env.GMAIL_USER?.trim();
    const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
    const receiver = process.env.CONTACT_RECEIVER_EMAIL?.trim() || user;

    if (!user || !pass || !receiver) {
        console.warn(
            "[mailer] GMAIL_USER or GMAIL_APP_PASSWORD missing — email skipped"
        );
        return { sent: false as const, reason: "missing_env" };
    }

    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user, pass },
    });

    const cleanName = stripHeaderNewlines(name);
    const cleanEmail = stripHeaderNewlines(email);
    const cleanSubject = stripHeaderNewlines(subject || "New Portfolio Inquiry");
    const formattedTime = new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
    }).format(createdAt);

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safeSubject = escapeHtml(cleanSubject);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    const info = await transporter.sendMail({
        from: `"Portfolio Contact" <${user}>`,
        to: receiver,
        replyTo: cleanEmail,
        subject: `[Portfolio] ${cleanSubject} — ${cleanName}`,
        text: [
            `New message from your portfolio`,
            `Name: ${cleanName}`,
            `Email: ${cleanEmail}`,
            `Subject: ${cleanSubject}`,
            `Time: ${formattedTime}`,
            ``,
            `Message:`,
            message,
        ].join("\n"),
        html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f8fafc; padding:24px; color:#0f172a;">
        <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:24px;">
          <p style="margin:0 0 8px; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#4f46e5;">
            New Portfolio Inquiry
          </p>
          <h2 style="margin:0 0 18px; font-size:20px; color:#0f172a;">
            ${safeSubject}
          </h2>
          <table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:20px;">
            <tr>
              <td style="padding:6px 0; color:#64748b; width:90px;">From</td>
              <td style="padding:6px 0; font-weight:600; color:#0f172a;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding:6px 0; color:#64748b;">Email</td>
              <td style="padding:6px 0;"><a href="mailto:${safeEmail}" style="color:#4f46e5; text-decoration:none;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding:6px 0; color:#64748b;">Received</td>
              <td style="padding:6px 0; color:#334155;">${escapeHtml(formattedTime)}</td>
            </tr>
          </table>
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px; font-size:14px; line-height:1.6; color:#1e293b;">
            ${safeMessage}
          </div>
          <p style="margin:18px 0 0; font-size:12px; color:#64748b;">
            Direct reply karne ke liye Gmail me <strong>Reply</strong> dabao — wo seedha ${safeName} ko jayega.
          </p>
        </div>
      </div>
    `,
    });

    return { sent: true as const, messageId: info.messageId };
}