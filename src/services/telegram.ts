import { env } from "cloudflare:workers";
const URL = 'https://api.telegram.org/bot'

export async function enviarMensaje(chatId: string, mensaje: string, mode: 'HTML' | 'MarkdownV2' = 'HTML') {
    const response = await fetch(`${URL}${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: {
            "content-type": "application/json"
        },
        body: JSON.stringify({
            chat_id: chatId,
            text: mensaje,
            parse_mode: mode
        })
    });

    const data = await response.json();

    if (!response.ok) {
        return null;
    }

    return data;
}



export async function enviarDocumento(chatId: string, document: File) {
    const formData = new FormData();
    formData.append("chat_id", chatId);
    formData.append("document", document);
    formData.append("disable_notification", "true");

    const response = await fetch(`${URL}${env.TELEGRAM_BOT_TOKEN}/sendDocument`, {
        method: "POST",
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        return null;
    }

    return data;
}