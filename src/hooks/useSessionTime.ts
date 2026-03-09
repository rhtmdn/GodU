'use client';

import { useState, useEffect, useCallback } from 'react';
import { getActiveSessions, getCurrentSessionLabel } from '@/lib/utils/sessions';
import type { SessionInfo } from '@/types/market';

/**
 * Hook that provides real-time session awareness — which market sessions
 * (Asia, London, New York) are currently active.
 */
export function useSessionTime() {
    const [activeSessions, setActiveSessions] = useState<SessionInfo[]>([]);
    const [sessionLabel, setSessionLabel] = useState('');
    const [utcTime, setUtcTime] = useState('');

    const update = useCallback(() => {
        const now = new Date();
        setActiveSessions(getActiveSessions());
        setSessionLabel(getCurrentSessionLabel());
        setUtcTime(
            now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
                timeZone: 'UTC',
            }) + ' UTC',
        );
    }, []);

    useEffect(() => {
        update();
        const interval = setInterval(update, 1000);
        return () => clearInterval(interval);
    }, [update]);

    return { activeSessions, sessionLabel, utcTime };
}
