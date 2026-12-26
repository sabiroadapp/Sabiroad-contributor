import { supabase } from './supabase';

export type LevelRow = { level: number; name: string; from_points: number };

// Used when the phone is offline or the server has no levels yet
export const STARTER_LEVELS: LevelRow[] = [
  { level: 1, name: 'Newcomer', from_points: 0 },
  { level: 2, name: 'Navigator', from_points: 500 },
  { level: 3, name: 'Pathfinder', from_points: 1500 },
  { level: 4, name: 'Road Master', from_points: 4000 },
];

export async function getLevels(): Promise<LevelRow[]> {
  const { data, error } = await supabase.rpc('levels_list');
  if (error || !data || data.length === 0) return STARTER_LEVELS;
  return data as LevelRow[];
}