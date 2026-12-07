// Icônes au trait (24×24), cohérentes sur toute la boutique
const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

const make = (paths) => function Icon({ size = 20, ...rest }) {
  return <svg width={size} height={size} {...base} {...rest}>{paths}</svg>;
};

export const IconBag = make(<><path d="M5.5 8h13l-1 11.2a1.8 1.8 0 0 1-1.8 1.6H8.3a1.8 1.8 0 0 1-1.8-1.6L5.5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>);
export const IconUser = make(<><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6" /></>);
export const IconMenu = make(<><path d="M4 7h16M4 12h16M4 17h10" /></>);
export const IconClose = make(<><path d="M6 6l12 12M18 6 6 18" /></>);
export const IconArrow = make(<><path d="M5 12h14M13 6l6 6-6 6" /></>);
export const IconPlus = make(<><path d="M12 5v14M5 12h14" /></>);
export const IconCash = make(<><rect x="3" y="6.5" width="18" height="11" rx="2" /><circle cx="12" cy="12" r="2.4" /><path d="M6.5 9.5v.01M17.5 14.5v.01" /></>);
export const IconTruck = make(<><path d="M3 6.5h11v9H3zM14 9.5h3.6l3.4 3.4v2.6h-7" /><circle cx="7" cy="17.5" r="1.7" /><circle cx="17" cy="17.5" r="1.7" /></>);
export const IconReturn = make(<><path d="M4 9h11a5 5 0 0 1 0 10H8" /><path d="M8 5 4 9l4 4" /></>);
export const IconBolt = make(<><path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" /></>);
export const IconLock = make(<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>);
export const IconCard = make(<><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h3" /></>);
export const IconCheck = make(<><path d="m5 12.5 4.5 4.5L19 7.5" /></>);
export const IconPhone = make(<><path d="M6.5 3.5h3l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" /></>);
export const IconBox = make(<><path d="M20 7.5 12 3.5l-8 4v9l8 4 8-4v-9Z" /><path d="m4 7.5 8 4 8-4M12 11.5v9" /></>);
