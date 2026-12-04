"use server";

import { CONTACT_EMAIL } from "@/lib/site";

export type InquiryFields = {
  name: string;
  email: string;
  reason: string;
  message: string;
};

export type InquiryFormState = {
  // "unsent": the inquiry was valid but email delivery isn't available, so
  // the visitor is handed a pre-filled email to send it themselves.
  status: "idle" | "success" | "error" | "unsent";
  message?: string;
  // Echoed back so the form keeps what the visitor typed after a failed
  // attempt (React resets uncontrolled fields after every form action).
  fields?: InquiryFields;
  mailtoHref?: string;
};

const REASONS = ["Brand Partnership", "Modeling", "Creative or Local Project"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Inquiries are delivered with Resend (https://resend.com) over its REST API.
// Configure in Vercel → Project → Settings → Environment Variables:
//   RESEND_API_KEY      required; without it the form falls back to mailto
//   INQUIRY_FROM_EMAIL  optional; must be on a domain verified in Resend
//   INQUIRY_TO_EMAIL    optional; defaults to CONTACT_EMAIL
const DEFAULT_FROM = "Isaiah Ball Website <inquiries@isaiahball.com>";

export async function submitInquiry(
  _prevState: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  const fields: InquiryFields = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    reason: String(formData.get("reason") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  // Honeypot: hidden from people, often filled in by bots. Pretend it worked.
  if (String(formData.get("website") ?? "").trim()) {
    return { status: "success" };
  }

  const invalid = validate(fields);
  if (invalid) {
    return { status: "error", message: invalid, fields };
  }

  const delivered = await deliver(fields);
  if (delivered) {
    return { status: "success" };
  }

  return { status: "unsent", fields, mailtoHref: mailtoFor(fields) };
}

function validate({ name, email, reason, message }: InquiryFields) {
  if (!name || !email || !reason || !message) {
    return "Please fill in every field.";
  }
  if (!EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email address.";
  }
  if (!REASONS.includes(reason)) {
    return "Please choose a reason for contact.";
  }
  if (message.length < 10) {
    return "Please add a little more detail to your message.";
  }
  if (name.length > 200 || email.length > 320 || message.length > 5000) {
    return "That message is too long. Please shorten it and try again.";
  }
  return null;
}

async function deliver(fields: InquiryFields): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(
      "Inquiry not emailed: RESEND_API_KEY is not set. Visitor was offered a mailto fallback.",
      fields,
    );
    return false;
  }

  const from = process.env.INQUIRY_FROM_EMAIL || DEFAULT_FROM;
  const to = process.env.INQUIRY_TO_EMAIL || CONTACT_EMAIL;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: fields.email,
        subject: subjectFor(fields),
        text: bodyFor(fields),
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error(
        "Inquiry not emailed: Resend responded",
        response.status,
        await response.text(),
        fields,
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      "Inquiry not emailed: request to Resend failed",
      error,
      fields,
    );
    return false;
  }
}

function subjectFor({ name, reason }: InquiryFields) {
  return `New inquiry: ${reason} from ${name}`.replace(/[\r\n]+/g, " ");
}

function bodyFor({ name, email, reason, message }: InquiryFields) {
  return [
    `Name: ${name}`,
    `Email: ${email}`,
    `Reason: ${reason}`,
    "",
    message,
    "",
    "Sent from the inquiry form on isaiahball.com. Reply to this email to answer them directly.",
  ].join("\n");
}

function mailtoFor({ name, reason, message }: InquiryFields) {
  const subject = `${reason} inquiry from ${name}`;
  const body = `${message}\r\n\r\n${name}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}
