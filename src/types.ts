export interface EventCard { id:string; title:string; description:string; fact:string; year:number; era:string; theme:string; scope:string }
export interface Filters { era:string; theme:string; scope:string }
export interface Player { id:string; name:string; timeline:EventCard[] }
export type GameMode = 'clasico'|'competitivo'
export interface RoomConfig { hostName:string; filters:Filters; targetCards:number; mode:GameMode }
export type Phase = 'home'|'create'|'join'|'lobby'|'game'|'end'

/** Estado completo de una sala online, guardado como jsonb en Supabase.
 *  Limitación: viaja entero a todos los clientes, incluido el año de
 *  la carta actual; la interfaz no lo muestra hasta el revelado. */
export interface RoomState {
  version: number
  phase: 'lobby'|'game'|'end'
  hostId: string
  filters: Filters
  targetCards: number
  players: Player[]
  deck: EventCard[]
  current: EventCard | null
  turn: number
  /** Modo de juego; salas antiguas sin el campo se tratan como clásico. */
  mode?: GameMode
  /** Competitivo: línea de tiempo única compartida por toda la sala. */
  sharedTimeline?: EventCard[]
  /** Competitivo: aciertos por id de jugador. */
  scores?: Record<string, number>
  /** Competitivo: jugadores que ya fallaron la carta actual (bloqueados hasta la siguiente). */
  failedIds?: string[]
  reveal: { ok: boolean; event: EventCard; playerId: string } | null
}
