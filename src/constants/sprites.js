export const SPRITES = {
  capybara: {
    idle: [require('@/assets/images/pets/capybara.png')],
    great: [
      require('@/assets/images/pets/capybara/1.png'),
      require('@/assets/images/pets/capybara/2.png'),
      require('@/assets/images/pets/capybara/3.png')
    ],
  },
  screw: {
    idle: [require('@/assets/images/pets/screw/1.png')],
    great: [
      require('@/assets/images/pets/screw/1.png'),,
      require('@/assets/images/pets/screw/2.png'),
      require('@/assets/images/pets/screw/3.png'),
      require('@/assets/images/pets/screw/1.png'),
      require('@/assets/images/pets/screw/2.png'),
      require('@/assets/images/pets/screw/3.png')
    ]
  }
};

export const getFrames = (pet, anim) =>
  SPRITES[pet]?.[anim] ?? SPRITES[pet]?.idle ?? [];