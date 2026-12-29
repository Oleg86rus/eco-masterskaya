import { api } from "./client";

export function submitContactForm(payload: {
  name: string;
  phone: string;
  email?: string;
  message?: string;
}) {
  return api<{ ok: boolean; notified?: boolean; message?: string }>("/contact", {
    method: "POST",
    body: payload,
  });
}
