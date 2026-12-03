import "server-only";
import { isSupabaseConfigured } from "@/lib/env";
import type { Repository } from "./repository";
import { localRepository } from "./local-store";
import { supabaseRepository } from "./supabase-store";

/** The active data store: Supabase when configured, local JSON demo store otherwise. */
export const db: Repository = isSupabaseConfigured
  ? supabaseRepository
  : localRepository;

export type * from "./types";
