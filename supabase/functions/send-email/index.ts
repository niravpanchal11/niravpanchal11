// POST /functions/v1/send-email  { name, email, subject, message }  ->  { success, message }
// Sends via SMTP over port 465 (SSL). Supabase blocks outbound ports 25 and 587.
import nodemailer from "npm:nodemailer@6.9.16";
import { guard, json } from "../_shared/http.ts";

const SENDER_EMAIL = Deno.env.get("SENDER_EMAIL") ?? "";
const SENDER_PASSWORD = Deno.env.get("SENDER_PASSWORD") ?? "";
const RECIPIENT_EMAIL = Deno.env.get("RECIPIENT_EMAIL") ?? "niravpanchal9980@gmail.com";
const SMTP_SERVER = Deno.env.get("SMTP_SERVER") ?? "smtp.gmail.com";
const SMTP_PORT = Number(Deno.env.get("SMTP_PORT") ?? "465");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function buildHtml(name: string, email: string, subject: string, message: string): string {
  return `
  <html><body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
    <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
      <h2 style="color: #4f46e5; border-bottom: 3px solid #4f46e5; padding-bottom: 10px;">New Message from Portfolio</h2>
      <div style="margin: 20px 0;">
        <p><strong>From:</strong> ${esc(name)}</p>
        <p><strong>Email:</strong> ${esc(email)}</p>
        <p><strong>Subject:</strong> ${esc(subject)}</p>
      </div>
      <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #4f46e5; margin: 20px 0;">
        <h3 style="color: #4f46e5; margin-top: 0;">Message:</h3>
        <p style="white-space: pre-wrap; color: #555;">${esc(message)}</p>
      </div>
      <p style="color: #999; font-size: 0.9em; margin-top: 30px; border-top: 1px solid #eee; padding-top: 15px;">
        This email was sent from your portfolio contact form.
      </p>
    </div>
  </body></html>`;
}

Deno.serve(async (req) => {
  const blocked = guard(req);
  if (blocked) return blocked;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json(req, { success: false, message: "Invalid JSON body", status: 400 }, 400);
  }

  const name = String(body.name ?? "").trim().slice(0, 200);
  const email = String(body.email ?? "").trim().slice(0, 320);
  const subject = String(body.subject ?? "").trim().slice(0, 300);
  const message = String(body.message ?? "").trim().slice(0, 10000);

  if (!name || !subject || !message || !EMAIL_RE.test(email)) {
    return json(req, { success: false, message: "Please fill in all fields with a valid email.", status: 422 }, 422);
  }
  if (!SENDER_EMAIL || !SENDER_PASSWORD) {
    console.error("SENDER_EMAIL / SENDER_PASSWORD secrets are not set");
    return json(req, { success: false, message: "Email service is not configured.", status: 500 }, 500);
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_SERVER,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SENDER_EMAIL, pass: SENDER_PASSWORD },
    });

    await transporter.sendMail({
      from: SENDER_EMAIL,
      to: RECIPIENT_EMAIL,
      replyTo: `${name.replace(/["<>\r\n]/g, "")} <${email}>`,
      subject: `Portfolio Contact: ${subject.replace(/[\r\n]+/g, " ")}`,
      html: buildHtml(name, email, subject, message),
    });

    return json(req, { success: true, message: "Email sent successfully!", status: 200 });
  } catch (err) {
    console.error("Error sending email:", err);
    return json(req, { success: false, message: "Failed to send email.", status: 500 }, 500);
  }
});
