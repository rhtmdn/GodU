import type { EconomicEvent } from '@/types/market';

function getMockEvents(): EconomicEvent[] {
    const now = new Date();
    return [
        { id: '1', time: new Date(now.getTime() + 3600000).toISOString(), country: 'US', event: 'CPI m/m', impact: 'high', estimate: '0.3%', previous: '0.2%' },
        { id: '2', time: new Date(now.getTime() + 7200000).toISOString(), country: 'US', event: 'Core CPI m/m', impact: 'high', estimate: '0.3%', previous: '0.3%' },
        { id: '3', time: new Date(now.getTime() + 86400000).toISOString(), country: 'US', event: 'FOMC Statement', impact: 'high' },
        { id: '4', time: new Date(now.getTime() + 172800000).toISOString(), country: 'US', event: 'Initial Jobless Claims', impact: 'medium', estimate: '220K', previous: '217K' },
        { id: '5', time: new Date(now.getTime() + 259200000).toISOString(), country: 'US', event: 'Retail Sales m/m', impact: 'high', estimate: '0.4%', previous: '0.6%' },
        { id: '6', time: new Date(now.getTime() + 345600000).toISOString(), country: 'EU', event: 'ECB Rate Decision', impact: 'high', estimate: '3.75%', previous: '4.00%' },
    ];
}

/**
 * Fetches economic calendar events.
 * Falls back to mock data on static hosting.
 */
export async function fetchEconomicCalendar(): Promise<EconomicEvent[]> {
    try {
        const res = await fetch('/api/calendar');
        if (res.ok) {
            const data = await res.json();
            if (data.events && data.events.length > 0) return data.events;
        }
    } catch {
        // API route not available — fall through to mock
    }

    return getMockEvents();
}
