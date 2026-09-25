import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "localhost",
  port: Number(process.env.SMTP_PORT) || 1025,
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
});

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  // If SMTP credentials aren't configured yet, log to console for debugging
  if (!process.env.SMTP_USER || process.env.SMTP_USER === "your_smtp_username") {
    console.log("-----------------------------------------");
    console.log(`[SIMULATED EMAIL] To: ${to}`);
    console.log(`[SUBJECT]: ${subject}`);
    console.log(`[CONTENT]: ${html.replace(/<[^>]*>?/gm, " ").trim()}`);
    console.log("-----------------------------------------");
    return;
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      html,
    });
  } catch (error) {
    console.error("Failed to deliver email:", error);
  }
}