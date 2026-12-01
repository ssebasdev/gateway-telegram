import { enviarDocumento, enviarMensaje } from "./services/telegram";

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url)
		const method = request.method.toUpperCase();
		const pathname = url.pathname.toLowerCase();
		const { success } = await env.RATE_LIMIT.limit({ key: request.headers.get('x-real-ip') || 'telegram' })
		if (!success) {
			return Response.json({ ok: false, message: 'Rate limit exceeded' }, { status: 429 })
		}
		if (pathname.includes('/telegram')) {
			if (method === 'POST') {
				if (pathname === '/telegram/send-message') {
					let body: { chatId: string, message: string };
					try {
						body = await request.json();
					} catch (error) {
						return Response.json({ ok: false, message: 'Invalid JSON body' }, { status: 400 })
					}
					const keys = ['chatId', 'message'];
					if (Object.keys(body).length === 0 || !keys.every(key => body.hasOwnProperty(key))) {
						return Response.json({ ok: false, message: 'keys: [chatId, message]' }, { status: 400 })
					}

					const status = await enviarMensaje(body.chatId, body.message);
					if (status == null) {
						return Response.json({ ok: false, message: 'Error sending message' }, { status: 400 })
					}
					return Response.json({ ok: true, message: 'Message sent successfully' }, { status: 200 })
				}
				if (pathname === '/telegram/send-document') {
					let form;
					try {
						form = await request.formData();
					} catch (error) {
						return Response.json({ ok: false, message: 'Error parsing form data' }, { status: 400 })
					}

					const keys = ['chatId', 'document'];
					if (!keys.every(key => form.has(key))) {
						return Response.json({ ok: false, message: 'keys: [chatId, document]' }, { status: 400 })
					}

					const chatId = form.get("chatId") as string;
					const document = form.get("document") as File;
					const types = ['application/pdf']

					if (!types.includes(document.type)) {
						return Response.json({ ok: false, message: 'Invalid document type. Only PDF is allowed.' }, { status: 400 })
					}

					if (document.size > 10 * 1024 * 1024) {
						return Response.json({ ok: false, message: 'Document size exceeds the limit of 10MB.' }, { status: 400 })
					}

					const status = await enviarDocumento(chatId, document);

					if (status == null) {
						return Response.json({ ok: false, message: 'Error sending message' }, { status: 400 })
					}
					return Response.json({ ok: true, message: 'Message sent successfully' }, { status: 200 })
				}
			}
		}

		return Response.json({ ok: false, message: 'Not Found' }, { status: 404 })
	},
} satisfies ExportedHandler<Env>;
