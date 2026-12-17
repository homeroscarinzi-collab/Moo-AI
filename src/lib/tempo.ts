import { FESTIVAL } from "../dados/festival";

/** 780 -> "13h", 870 -> "14h30" */
export function hora(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

/** Quanto falta até o festival abrir, em dias, horas e minutos. */
export function faltaParaFestival(agora: Date) {
  const ms = Math.max(0, FESTIVAL.inicio.getTime() - agora.getTime());
  const totalMin = Math.floor(ms / 60000);
  return {
    dias: Math.floor(totalMin / 1440),
    horas: Math.floor((totalMin % 1440) / 60),
    minutos: totalMin % 60,
    comecou: ms === 0,
  };
}

/** Minuto do dia no festival (horário de Brasília), ou null se não é o dia do festival. */
export function minutoDoFestival(agora: Date): number | null {
  if (agora < FESTIVAL.inicio || agora > FESTIVAL.fim) return null;
  return 780 + Math.floor((agora.getTime() - FESTIVAL.inicio.getTime()) / 60000);
}
