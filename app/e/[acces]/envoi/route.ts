import { getAdmin } from "@/app/lib/adminSession";
import { InvalidFile, MAX_UPLOAD_BYTES, saveImage, savePdf } from "@/app/lib/media";

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Reçoit une photo ou un PDF, corps brut : les actions serveur sont limitées à 1 Mo. */
export async function POST(request: Request) {
  // En plus du cookie SameSite=Strict : seule une page de ce site peut envoyer un fichier.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return fail("Envoi refusé.", 403);
  if (!(await getAdmin())) return fail("Votre session a expiré. Reconnectez-vous dans un autre onglet, puis réessayez.", 401);

  const tooBig = "Fichier trop lourd : 4 Mo au maximum.";
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES) return fail(tooBig, 413);
  const body = Buffer.from(await request.arrayBuffer());
  if (body.length > MAX_UPLOAD_BYTES) return fail(tooBig, 413);

  try {
    const isPdf = request.headers.get("content-type") === "application/pdf";
    const name = decodeURIComponent(request.headers.get("x-file-name") ?? "");
    return Response.json(isPdf ? await savePdf(body, name) : await saveImage(body));
  } catch (err) {
    if (err instanceof InvalidFile) return fail(err.message, 422);
    console.error("Envoi de fichier :", err);
    return fail("Le fichier n'a pas pu être enregistré. Réessayez.", 500);
  }
}
