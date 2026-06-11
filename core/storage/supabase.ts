import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!; // Usamos Service Role para saltarnos RLS en la subida manual de bucket, ya que la validación la haremos en nuestro API de Next.js. Si se quiere exponer al público, cambiar a ANON_KEY.

export const supabase = createClient(supabaseUrl, supabaseKey);

export const BUCKET_NAME = 'project-media';

/**
 * Sube un buffer de imagen a Supabase Storage con un nombre sanitizado.
 * @param fileBuffer Buffer del archivo recibido en el request.
 * @param originalName Nombre original del archivo.
 * @param mimeType Tipo MIME del archivo.
 * @returns { url: string, fileName: string, sizeBytes: number }
 */
export async function uploadImage(fileBuffer: Buffer, originalName: string, mimeType: string) {
  // Sanitizar el nombre del archivo (quitar espacios, caracteres raros y añadir timestamp)
  const cleanName = originalName.replace(/[^a-zA-Z0-9.\-_]/g, '').replace(/\s+/g, '-');
  const uniqueName = `images/${Date.now()}_${cleanName}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(uniqueName, fileBuffer, {
      contentType: mimeType,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(`Error al subir imagen a Supabase: ${error.message}`);
  }

  // Generar la URL pública
  const { data: publicUrlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(data.path);

  return {
    url: publicUrlData.publicUrl,
    fileName: uniqueName,
    sizeBytes: fileBuffer.byteLength,
  };
}

/**
 * Elimina una imagen de Supabase Storage.
 * @param fileName El nombre del archivo en Supabase (ej. images/12345_foto.jpg)
 */
export async function deleteImage(fileName: string) {
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([fileName]);
  if (error) {
    throw new Error(`Error al eliminar imagen de Supabase: ${error.message}`);
  }
  return true;
}
