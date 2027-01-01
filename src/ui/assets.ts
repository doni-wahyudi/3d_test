import titleHeroImg from '../assets/title_hero.webp';
import introAirportImg from '../assets/intro_airport.webp';
import introRoomImg from '../assets/intro_room.webp';
import introKonbiniImg from '../assets/intro_konbini.webp';
import portraitRakaImg from '../assets/portrait_raka.webp';

export const GAME_ART = {
  titleHero: titleHeroImg,
  portraitRaka: portraitRakaImg,
  intro: {
    airport: introAirportImg,
    room: introRoomImg,
    konbini: introKonbiniImg,
  },
};

/**
 * Custom hand-drawn style SVG icons for the HUD (consistent across iOS, Android, Windows, Linux).
 */
export const HUD_SVG = {
  yen: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#4a2e20" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5" fill="#ffcf63"/><path d="M8.5 7.5 12 12l3.5-4.5M12 12v5.5M9 13.5h6M9 16h6"/></svg>`,
  hunger: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#4a2e20" stroke-width="2" stroke-linejoin="round"><path d="M12 4.5C9 4.5 5 12 5 16c0 2.2 1.8 3.5 7 3.5s7-1.3 7-3.5c0-4-4-11.5-7-11.5Z" fill="#fffdf6"/><rect x="8.8" y="13.5" width="6.4" height="5.5" rx="1.2" fill="#3a4a3a"/></svg>`,
  energy: `<svg viewBox="0 0 24 24" width="16" height="16" fill="#ffcf4d" stroke="#4a2e20" stroke-width="2" stroke-linejoin="round"><path d="M13.5 3 6.5 13h5l-1 8 7-10h-5l1-8Z"/></svg>`,
  mental: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#4a2e20" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5" fill="#cfe8c8"/><circle cx="9.2" cy="10.2" r="1" fill="#4a2e20"/><circle cx="14.8" cy="10.2" r="1" fill="#4a2e20"/><path d="M8.8 14c1 1.4 2 2 3.2 2s2.2-.6 3.2-2"/></svg>`,
  health: `<svg viewBox="0 0 24 24" width="16" height="16" fill="#e56b5a" stroke="#4a2e20" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-8.5-9C2.5 7.7 4.7 5 7.8 5c1.8 0 3.3 1 4.2 2.4C12.9 6 14.4 5 16.2 5c3.1 0 5.3 2.7 4.3 6-1.5 4.6-8.5 9-8.5 9Z"/></svg>`,
  language: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#4a2e20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4 3.5V16H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" fill="#cde8f0"/><path d="M9 8.5h6M12 7v5.5M9.8 12.2c1.4-.4 3.2-1.4 4.2-3"/></svg>`,
};
