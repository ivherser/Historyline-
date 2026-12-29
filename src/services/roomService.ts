import type { EventCard, Filters } from '../types'
import catalog from '../data/catalog.json'

export const ALL_EVENTS = catalog as EventCard[]

/** Catálogo y códigos de sala. El multijugador real vive en
 *  services/supabaseRoom.ts; sin variables de Supabase, la app usa
 *  el modo demo local en el mismo dispositivo. */
export interface RoomService {
  createRoomCode(): string
  filterEvents(filters: Filters): EventCard[]
  counts(field: keyof Filters): { value: string; count: number }[]
}

export class LocalRoomService implements RoomService {
  createRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return Array.from({length:5}, () => chars[Math.floor(Math.random()*chars.length)]).join('')
  }
  filterEvents(f: Filters): EventCard[] {
    return ALL_EVENTS.filter(e =>
      (f.era==='Todas'||e.era===f.era) &&
      (f.theme==='Todos'||e.theme===f.theme) &&
      (f.scope==='Todos'||e.scope===f.scope))
  }
  counts(field: keyof Filters) {
    const map = new Map<string,number>()
    for (const e of ALL_EVENTS) map.set(e[field], (map.get(e[field])??0)+1)
    return [...map.entries()].map(([value,count])=>({value,count})).sort((a,b)=>a.value.localeCompare(b.value))
  }
}
export const roomService: RoomService = new LocalRoomService()
