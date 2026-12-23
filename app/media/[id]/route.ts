import { hasDatabase } from "@/app/lib/db";
import { readMedia } from "@/app/lib/media";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Photos et PDF envoyés depuis l'espace admin. Un fichier ne change jamais : il peut rester en cache. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const media = UUID.test(id) && hasDatabase() ? await readMedia(id) : null;
  if (!media) return new Response("Introuvable", { status: 404 });

  const isPdf = media.mime === "application/pdf";
  return new Response(new Uint8Array(media.data), {
    headers: {
      "Content-Type": media.mime,
      "Content-Length": String(media.data.length),
      "Content-Disposition": `${isPdf ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(media.name)}`,
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
