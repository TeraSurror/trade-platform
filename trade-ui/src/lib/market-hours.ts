import { zonedTimeToUtc, utcToZonedTime, format } from 'date-fns-tz';
import { isWeekend } from 'date-fns';

const MARKET_TIMEZONE = 'America/New_York';
const MARKET_OPEN_HOUR = 9;
const MARKET_OPEN_MINUTE = 30;
const MARKET_CLOSE_HOUR = 16;
const MARKET_CLOSE_MINUTE = 0;

export function isMarketOpen(): boolean {
  const now = new Date();
  const easternTime = utcToZonedTime(now, MARKET_TIMEZONE);
  
  // Check if it's weekend
  if (isWeekend(easternTime)) {
    return false;
  }
  
  const hour = easternTime.getHours();
  const minute = easternTime.getMinutes();
  
  // Market opens at 9:30 AM EST
  const marketOpenMinutes = MARKET_OPEN_HOUR * 60 + MARKET_OPEN_MINUTE;
  // Market closes at 4:00 PM EST
  const marketCloseMinutes = MARKET_CLOSE_HOUR * 60 + MARKET_CLOSE_MINUTE;
  const currentMinutes = hour * 60 + minute;
  
  return currentMinutes >= marketOpenMinutes && currentMinutes < marketCloseMinutes;
}

export function getMarketStatus() {
  const isOpen = isMarketOpen();
  const now = new Date();
  const easternTime = utcToZonedTime(now, MARKET_TIMEZONE);
  
  return {
    isOpen,
    currentTime: format(easternTime, 'HH:mm:ss zzz', { timeZone: MARKET_TIMEZONE }),
    timezone: MARKET_TIMEZONE,
  };
}