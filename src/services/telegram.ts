export async function enviarMensaje(chatId: string, mensaje: string, env: string) {
    const response = await fetch(`https://api.telegram.org/bot${env}/sendMessage`, {
        method: "POST",
        headers: {
            "content-type": "application/json"
        },
        body: JSON.stringify({
            chat_id: chatId,
            text: mensaje,
            parse_mode: "HTML"
        })
    });

    const data = await response.json();

    if (!response.ok) {
        return null;
    }

    console.log(data);

    return data;
}