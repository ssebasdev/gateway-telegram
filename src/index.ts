import { enviarDocumento, enviarMensaje } from "./services/telegram";

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url)

		try {
			if (request.method === "POST" && url.pathname === '/telegram/send-message') {
				const body = await request.json<{ chatId: string, message: string }>()
				if (!body.chatId || !body.message) {
					return Response.json({ ok: false, message: 'keys: [chatId, message]' }, { status: 400 })
				}
				const status = await enviarMensaje(body.chatId, body.message, env.TELEGRAM_BOT_TOKEN);

				if (status == null) {
					return Response.json({ ok: false }, { status: 400 })
				}

				return Response.json({ ok: true }, { status: 200 })
			}

			if (request.method === "POST" && url.pathname == "/telegram/send-document") {
				const form = await request.formData();
				if (!form.has("chatId") || !form.has("document")) {
					return Response.json({ ok: false, message: 'keys: [chatId, document]' }, { status: 400 })
				}

				const chatId = form.get("chatId") as string;
				const document = form.get("document") as File;

				const status = await enviarDocumento(chatId, document, env.TELEGRAM_BOT_TOKEN);

				if (status == null) {
					return Response.json({ ok: false }, { status: 400 })
				}

				return Response.json({ ok: true }, { status: 200 })
			}

			return new Response("HI!");

		} catch (error) {
			console.log(error)
			return new Response("Error");
		}

	},
} satisfies ExportedHandler<Env>;
