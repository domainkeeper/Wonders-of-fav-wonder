/**
 * wonders.js — the seven wonders along the road, in travel order.
 *
 * The first three reuse the repo's existing wonder images (Great Wall, Petra,
 * Rio). The other four come from the repo photo set (Colosseum, Chichén Itzá,
 * Taj Mahal) plus a CC BY-SA photograph of Machu Picchu (Diego Delso).
 *
 * Every wonder is drawn as a large photographic plate standing on the far
 * edge of the road — realism against the illustrated night world. `bh` is the
 * landmark's base height in vh; width follows the image's aspect ratio.
 * `flipImg` is shown on the back of the plate when it is tapped.
 */
import greatwall from '../assets/wonders/greatwall.webp';
import petra from '../assets/wonders/petra.webp';
import colosseum from '../assets/wonders/colosseum.webp';
import chichenItza from '../assets/wonders/chichen-itza.webp';
import machuPicchu from '../assets/wonders/machu-picchu.webp';
import tajMahal from '../assets/wonders/taj-mahal.webp';
import rio from '../assets/wonders/rio.webp';
import flip1 from '../assets/flipped_images/image_1.jpg';
import flip2 from '../assets/flipped_images/image_2.jpg';
import flip3 from '../assets/flipped_images/image_3.jpg';
import flip4 from '../assets/flipped_images/image_4.jpg';
import flip5 from '../assets/flipped_images/image_5.jpg';
import flip6 from '../assets/flipped_images/image_6.jpg';
import flip7 from '../assets/flipped_images/image_7.jpg';

export const wonders = [
  {
    id: 'greatwall',
    name: 'Great Wall of China',
    place: 'China',
    line: 'a wall that hugs the mountains',
    alt: 'The Great Wall of China winding over red mountains under a golden sun',
    src: greatwall,
    w: 736,
    h: 1327,
    bh: 66,
    shape: 'tall',
    pos: '50% 54%',
    accent: '#ffbd6b',
    flipImg: flip1,
  },
  {
    id: 'petra',
    name: 'Petra',
    place: 'Jordan',
    line: 'carved, not built.',
    alt: "Petra's rose-red Treasury carved into the cliffs of Jordan",
    src: petra,
    w: 736,
    h: 552,
    bh: 48,
    shape: 'arch',
    pos: '50% 50%',
    accent: '#ff9e7a',
    flipImg: flip2,
  },
  {
    id: 'colosseum',
    name: 'Colosseum',
    place: 'Rome · Italy',
    line: 'a thousand years, still standing.',
    alt: 'The Colosseum in Rome beneath a golden mosaic sun',
    src: colosseum,
    w: 576,
    h: 1024,
    bh: 60,
    shape: 'round',
    pos: '50% 42%',
    accent: '#ffc98a',
    flipImg: flip3,
  },
  {
    id: 'chichen',
    name: 'Chichén Itzá',
    place: 'Yucatán · Mexico',
    line: 'the sun climbs its stairs.',
    alt: 'El Castillo pyramid at Chichén Itzá under glowing sunset clouds',
    src: chichenItza,
    w: 736,
    h: 1104,
    bh: 62,
    shape: 'step',
    pos: '50% 48%',
    accent: '#ffd27a',
    flipImg: flip4,
  },
  {
    id: 'machu',
    name: 'Machu Picchu',
    place: 'Andes · Peru',
    line: 'a city breathing in the clouds.',
    alt: 'The stone terraces and Huayna Picchu rising above Machu Picchu in the Andes',
    src: machuPicchu,
    w: 1100,
    h: 731,
    bh: 44,
    shape: 'wide',
    pos: '50% 52%',
    accent: '#8fdcc8',
    flipImg: flip5,
  },
  {
    id: 'taj',
    name: 'Taj Mahal',
    place: 'Agra · India',
    line: 'marble turned to moonlight.',
    alt: 'The Taj Mahal and its reflecting garden at sunrise',
    src: tajMahal,
    w: 736,
    h: 1030,
    bh: 52,
    shape: 'dome',
    pos: '50% 44%',
    accent: '#ffe6bd',
    flipImg: flip6,
  },
  {
    id: 'rio',
    name: 'Christ the Redeemer',
    place: 'Rio de Janeiro · Brazil',
    line: 'arms wide open.',
    alt: 'Christ the Redeemer with arms outstretched above the bay and mountains of Rio de Janeiro',
    src: rio,
    w: 736,
    h: 1104,
    bh: 64,
    shape: 'arch',
    pos: '50% 46%',
    accent: '#8ee3e0',
    flipImg: flip7,
  },
];