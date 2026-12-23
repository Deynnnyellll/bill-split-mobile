// Single list of selectable pets. `id` is the value saved in storage and used by
// BuddySvgSprite / SPRITES. Pets with an SVG set are rendered from code; the rest
// still use PNG frames from SPRITES.
export const PETS = [
  { id: 'pika', label: 'Pika', svg: true },
  { id: 'capybara', label: 'Capybara', svg: true },
  { id: 'metal', label: 'Metal', svg: true },
];

export const DEFAULT_PET = 'capybara';

export const isValidPet = (id) => PETS.some((pet) => pet.id === id);
