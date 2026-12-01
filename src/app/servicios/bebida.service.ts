import { inject, Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class BebidaService {
  
  sb = inject(SupabaseService);

  constructor() {}

  /** Texto legible cuando fetch/Supabase rechaza con ProgressEvent u otros tipos raros. */
  private static describeUnknownError(err: unknown, contexto: string): string {
    if (err instanceof Error && err.message) {
      return err.message;
    }
    if (typeof err === 'object' && err !== null && 'message' in err) {
      const m = (err as { message?: unknown }).message;
      if (typeof m === 'string' && m.length > 0) {
        return m;
      }
    }
    if (typeof ProgressEvent !== 'undefined' && err instanceof ProgressEvent) {
      if (err.type === 'error') {
        return `Sin conexión o error de red al ${contexto}. Revisá Wi‑Fi/datos y que Supabase sea accesible.`;
      }
      return `Problema de red (${err.type}) al ${contexto}.`;
    }
    return `Error desconocido al ${contexto}.`;
  }

  async uploadFoto(file: File, prefix: string): Promise<string> 
  {
    const filePath = `bebidas/${prefix}_${Date.now()}_${file.name}`;
    try {
      const { error } = await this.sb.supabase
        .storage
        .from('bebidas-fotos')
        .upload(filePath, file, { upsert: false });

      if (error) {
        throw new Error(error.message || 'No se pudo subir la foto al almacenamiento.');
      }

      const { data } = this.sb.supabase
        .storage
        .from('bebidas-fotos')
        .getPublicUrl(filePath);

      if (!data?.publicUrl) {
        throw new Error('No se pudo obtener la URL pública de la foto.');
      }

      return data.publicUrl;
    } catch (e) {
      throw new Error(BebidaService.describeUnknownError(e, 'subir la foto'));
    }
  }


  async agregarBebida(bebida: {
    nombre: string;
    descripcion: string;
    tiempo_elaboracion: number;
    precio: number;
    imagenes: string[];
    tipo: string;
  }) {
    try {
      const { data, error } = await this.sb.supabase
        .from('productos')
        .insert([bebida]);

      if (error) {
        throw new Error(error.message || 'No se pudo guardar el producto.');
      }
      return data;
    } catch (e) {
      throw new Error(BebidaService.describeUnknownError(e, 'guardar la bebida'));
    }
  }

  async existeBebida(nombre: string): Promise<boolean> {
    const { data, error } = await this.sb.supabase
      .from('bebidas')
      .select('id')
      .eq('nombre', nombre)
      .maybeSingle();

    if (error) throw error;
    return !!data;
  }

}
