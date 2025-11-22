export const BUSINESS_OPEN_HOUR = 11;
export const BUSINESS_CLOSE_HOUR = 23;

export function isShopOpen(date = new Date()) {
    const hour = date.getHours();
    return hour >= BUSINESS_OPEN_HOUR && hour < BUSINESS_CLOSE_HOUR;
}
