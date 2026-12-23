import type { SiteFile, SiteImage } from "@/app/lib/content/schema";
import { ADMIN_PATH } from "@/app/lib/adminPath";

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 2200;

/** Une photo de téléphone dépasse souvent 4 Mo : elle est réduite avant l'envoi. */
async function shrink(file: File): Promise<Blob> {
  if (file.size <= MAX_BYTES * 0.7) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob ?? file), "image/webp", 0.92));
}

export async function upload(file: File, kind: "image"): Promise<SiteImage>;
export async function upload(file: File, kind: "file"): Promise<SiteFile>;
export async function upload(file: File, kind: "image" | "file"): Promise<SiteImage | SiteFile> {
  if (kind === "file" && file.type !== "application/pdf") throw new Error("Choisissez un fichier PDF.");
  if (kind === "image" && !file.type.startsWith("image/")) throw new Error("Choisissez une image JPG, PNG ou WebP.");
  const body = kind === "image" ? await shrink(file) : file;
  if (body.size > MAX_BYTES) throw new Error("Fichier trop lourd : 4 Mo au maximum.");

  const response = await fetch(`${ADMIN_PATH}/envoi`, {
    method: "POST",
    headers: { "Content-Type": body.type, "X-File-Name": encodeURIComponent(file.name) },
    body,
  }).catch(() => {
    throw new Error("Connexion impossible. Vérifiez votre réseau, puis réessayez.");
  });
  // Session expirée : la réponse est la page de connexion, pas du JSON.
  const result = await response.json().catch(() => ({ error: "Votre session a expiré. Rechargez la page pour vous reconnecter." }));
  if (!response.ok || result.error) throw new Error(result.error ?? "L'envoi a échoué. Réessayez.");
  return result;
}
