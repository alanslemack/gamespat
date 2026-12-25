'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import {
  LOCAL_BROADCAST_CHANNEL_NAME,
  REALTIME_CHANNEL_NAME,
} from '@/lib/constants';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import type { BroadcastEventMap, BroadcastEventName } from '@/types/game';

export type BroadcastHandlerMap = {
  [K in BroadcastEventName]?: (payload: BroadcastEventMap[K]) => void;
};

export interface UseGameRealtimeResult {
  isConnected: boolean;
  isConfigured: boolean;
  isLocalReady: boolean;
  broadcast: <K extends BroadcastEventName>(
    event: K,
    payload: BroadcastEventMap[K]
  ) => Promise<void>;
}

const ALL_EVENTS: BroadcastEventName[] = [
  'STATE_SYNC',
  'REQUEST_SYNC',
  'BUZZER_ARM',
  'BUZZER_PRESS',
  'TRIGGER_JACKPOT_SPIN',
  'PLAY_SFX',
];

/**
 * Hook Hybrid Realtime Sync:
 * 1. Supabase Realtime Broadcast pada channel "lcc-arisan-room" (antar perangkat / HP).
 * 2. Native BroadcastChannel "lcc-arisan-local" (0ms antar tab di 1 perangkat).
 */
export function useGameRealtime(
  handlers: BroadcastHandlerMap
): UseGameRealtimeResult {
  const [isConnected, setIsConnected] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [isLocalReady, setIsLocalReady] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const isSubscribedRef = useRef(false);
  const localChannelRef = useRef<BroadcastChannel | null>(null);
  const handlersRef = useRef<BroadcastHandlerMap>(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const dispatchIncoming = useCallback(
    (eventName: BroadcastEventName, rawPayload: unknown) => {
      const handler = handlersRef.current[eventName] as
        | ((payload: BroadcastEventMap[typeof eventName]) => void)
        | undefined;
      if (!handler || !rawPayload) return;

      console.log('[REALTIME] RECV', eventName, rawPayload);
      handler(rawPayload as BroadcastEventMap[typeof eventName]);
    },
    []
  );

  // 1. Setup Hybrid Local BroadcastChannel (0ms multi-tab sync)
  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
      return;
    }

    const bc = new BroadcastChannel(LOCAL_BROADCAST_CHANNEL_NAME);
    localChannelRef.current = bc;
    setIsLocalReady(true);

    bc.onmessage = (ev: MessageEvent) => {
      const data = ev.data as {
        event?: BroadcastEventName;
        payload?: unknown;
      };
      if (data?.event && ALL_EVENTS.includes(data.event)) {
        dispatchIncoming(data.event, data.payload);
      }
    };

    return () => {
      setIsLocalReady(false);
      localChannelRef.current = null;
      bc.close();
    };
  }, [dispatchIncoming]);

  // 2. Setup Supabase Realtime Broadcast (1x per mount)
  useEffect(() => {
    const configured = isSupabaseConfigured();
    setIsConfigured(configured);

    if (!configured) {
      setIsConnected(false);
      isSubscribedRef.current = false;
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setIsConnected(false);
      isSubscribedRef.current = false;
      return;
    }

    const channel = supabase.channel(REALTIME_CHANNEL_NAME, {
      config: {
        broadcast: {
          self: false,
          ack: false,
        },
      },
    });

    for (const eventName of ALL_EVENTS) {
      channel.on('broadcast', { event: eventName }, (msg: unknown) => {
        const record = msg as { payload?: unknown } | null;
        const extracted = record?.payload ?? msg;
        dispatchIncoming(eventName, extracted);
      });
    }

    channel.subscribe((status) => {
      const subscribed = status === 'SUBSCRIBED';
      isSubscribedRef.current = subscribed;
      setIsConnected(subscribed);
      console.log('[REALTIME] STATUS', status);
    });

    channelRef.current = channel;

    return () => {
      isSubscribedRef.current = false;
      setIsConnected(false);
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [dispatchIncoming]);

  const broadcast = useCallback(
    async <K extends BroadcastEventName>(
      event: K,
      payload: BroadcastEventMap[K]
    ) => {
      console.log('[REALTIME] SEND', event, payload);

      // Kirim via BroadcastChannel lokal (instan antar tab)
      if (localChannelRef.current) {
        try {
          localChannelRef.current.postMessage({ event, payload });
        } catch {
          // Ignore local broadcast error
        }
      }

      // Kirim via Supabase hanya jika sudah SUBSCRIBED
      const channel = channelRef.current;
      if (channel && isSubscribedRef.current) {
        try {
          await channel.send({
            type: 'broadcast',
            event,
            payload,
          });
        } catch (err) {
          console.warn('[REALTIME] Supabase send error:', err);
        }
      }
    },
    []
  );

  return {
    isConnected,
    isConfigured,
    isLocalReady,
    broadcast,
  };
}
