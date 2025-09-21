import axios from "axios";
import { config } from "../../config";

export async function sendHtmlEmail(subject: string, html: string, extraTo?: string[]) {
  if (!config.EMAIL_ENDPOINT || !config.EMAIL_KEY) {
    throw new Error("EMAIL_ENDPOINT/EMAIL_KEY no configurados (.env).");
  }

  // destinatarios: los de .env + extra
  const toList = [config.EMAIL_TO, ...(extraTo ?? [])].filter(Boolean);
  const para = toList.join(",");

  const jsonBody = {
    key: "NOTIFICACIONESQA",          // si quieres, también puedes sacarlo a .env
    para,
    conCopia: [],
    adjuntos: [],
    copiaOculta: "",
    asunto: subject,
    body: html,
    isHtml: true,
  };

  // Log email details before sending (do not log sensitive keys)
  console.log('[email] Sending HTML email', { para, subject });
  const res = await axios.post(config.EMAIL_ENDPOINT, jsonBody, {
    headers: {
      "accept": "*/*",
      "ApiKeyApp": config.EMAIL_KEY,
      "Content-Type": "application/json",
    },
    timeout: 20000,
  });

  return res.data;
}
