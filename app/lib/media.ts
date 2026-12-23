import "server-only";
import sharp from "sharp";
import type { SiteFile, SiteImage } from "@/app/lib/content/schema";
import { db } from "@/app/lib/db";

/** Vercel refuse les envois au-delà de 4,5 Mo. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 2200;
const FORMATS = ["jpeg", "png", "webp", "avif", "heif", "gif"];

export class InvalidFile extends Error {}

async function insert(media: { mime: string; name: string; data: Buffer }) {
  const [{ id }] = await db()<{ id: string }[]>`
    insert into media (mime, name, data) values (${media.mime}, ${media.name}, ${media.data}) returning id`;
  return `/media/${id}`;
}

/** L'image est toujours ré-encodée : ni métadonnées (position GPS…), ni contenu caché. */
export async function saveImage(input: Buffer): Promise<SiteImage> {
  let data: Buffer, width: number, height: number, blur: Buffer;
  try {
    const source = sharp(input, { limitInputPixels: 60_000_000 });
    const { format } = await source.metadata();
    if (!format || !FORMATS.includes(format)) throw new Error(`format ${format}`);
    const output = await source
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, alphaQuality: 90, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });
    data = output.data;
    ({ width, height } = output.info);
    blur = await sharp(data).resize(12, 12, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
  } catch (err) {
    throw new InvalidFile("Image illisible. Utilisez un fichier JPG, PNG ou WebP.", { cause: err });
  }
  const src = await insert({ mime: "image/webp", name: "image.webp", data });
  return { src, width, height, blur: `data:image/webp;base64,${blur.toString("base64")}`, x: 50, y: 50 };
}

export async function savePdf(input: Buffer, fileName: string): Promise<SiteFile> {
  if (input.subarray(0, 5).toString("latin1") !== "%PDF-") throw new InvalidFile("Ce fichier n'est pas un PDF.");
  const base = fileName.replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 100) || "document";
  const name = `${base}.pdf`;
  return { src: await insert({ mime: "application/pdf", name, data: input }), name };
}

export async function readMedia(id: string) {
  const [row] = await db()<{ mime: string; name: string; data: Buffer }[]>`
    select mime, name, data from media where id = ${id}`;
  return row ?? null;
}
