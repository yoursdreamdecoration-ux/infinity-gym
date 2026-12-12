import { BufferJSON, initAuthCreds, proto } from 'baileys';

const TABLE = 'whatsapp_auth_state';

function serialize(obj) {
  return JSON.parse(JSON.stringify(obj, BufferJSON.replacer));
}

function deserialize(obj) {
  if (obj === null || obj === undefined) return null;
  return JSON.parse(JSON.stringify(obj), BufferJSON.reviver);
}

export async function isSupabaseAuthAvailable(supabase) {
  const { error } = await supabase.from(TABLE).select('id').limit(1);
  return !error;
}

export async function clearSupabaseAuthState(supabase) {
  const { error } = await supabase.from(TABLE).delete().neq('id', '');
  if (error) {
    console.warn('[WA-Auth] Could not clear Supabase auth state:', error.message);
  }
}

export async function useSupabaseAuthState(supabase) {
  const cache = new Map();

  const readData = async (id) => {
    if (cache.has(id)) return cache.get(id);
    const { data, error } = await supabase
      .from(TABLE)
      .select('value')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.warn(`[WA-Auth] Read error for ${id}:`, error.message);
      return null;
    }
    const parsed = data?.value ? deserialize(data.value) : null;
    if (parsed !== null) cache.set(id, parsed);
    return parsed;
  };

  const writeData = async (id, data) => {
    cache.set(id, data);
    const { error } = await supabase.from(TABLE).upsert(
      {
        id,
        value: serialize(data),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      console.error(`[WA-Auth] Write error for ${id}:`, error.message);
    }
  };

  const removeData = async (id) => {
    cache.delete(id);
    const { error } = await supabase.from(TABLE).delete().eq('id', id);
    if (error) {
      console.warn(`[WA-Auth] Delete error for ${id}:`, error.message);
    }
  };

  const creds = (await readData('creds')) || initAuthCreds();

  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const result = {};
          const missingIds = [];

          for (const id of ids) {
            const key = `${type}-${id}`;
            if (cache.has(key)) {
              let val = cache.get(key);
              if (type === 'app-state-sync-key' && val) {
                val = proto.Message.AppStateSyncKeyData.fromObject(val);
              }
              result[id] = val;
            } else {
              missingIds.push(id);
            }
          }

          if (missingIds.length > 0) {
            const dbKeys = missingIds.map((id) => `${type}-${id}`);
            const { data, error } = await supabase
              .from(TABLE)
              .select('id, value')
              .in('id', dbKeys);

            if (!error && data) {
              for (const row of data) {
                const rawId = row.id.slice(type.length + 1);
                let val = deserialize(row.value);
                cache.set(row.id, val);
                if (type === 'app-state-sync-key' && val) {
                  val = proto.Message.AppStateSyncKeyData.fromObject(val);
                }
                result[rawId] = val;
              }
            }
          }

          return result;
        },
        set: async (data) => {
          const upserts = [];
          const deletes = [];

          for (const category of Object.keys(data)) {
            for (const id of Object.keys(data[category])) {
              const value = data[category][id];
              const key = `${category}-${id}`;
              if (value) {
                cache.set(key, value);
                upserts.push({
                  id: key,
                  value: serialize(value),
                  updated_at: new Date().toISOString(),
                });
              } else {
                cache.delete(key);
                deletes.push(key);
              }
            }
          }

          if (upserts.length > 0) {
            const { error } = await supabase
              .from(TABLE)
              .upsert(upserts, { onConflict: 'id' });
            if (error) {
              console.error('[WA-Auth] Batch upsert error:', error.message);
            }
          }

          if (deletes.length > 0) {
            const { error } = await supabase.from(TABLE).delete().in('id', deletes);
            if (error) {
              console.warn('[WA-Auth] Batch delete error:', error.message);
            }
          }
        },
      },
    },
    saveCreds: async () => {
      await writeData('creds', creds);
    },
    clearAll: async () => {
      cache.clear();
      await clearSupabaseAuthState(supabase);
    },
  };
}
