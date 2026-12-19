export const CREAM = '#F3E9D8';

export const BOOK_URL = 'https://www.makemytrip.com/hotels/hotel-details/?hotelId=202503262128227849';

export const ADDRESS =
  '144, Bhatt Estate, Darima, 1.5 km walk to Chauli Ki Jali and Mukteshwar Mahadev Temple, Mukteshwar, Uttarakhand';

export type Room = {
  no: string;
  name: string;
  type: string;
  code: string;
  guests: string;
  price: number | null;
  priceLabel: string | null;
  img: string;
  pos: string;
  text: string;
};

export const ROOMS: Room[] = [
  {
    no: '01',
    name: 'Room 1',
    type: 'Double Bedroom',
    code: 'R1',
    guests: 'Up to 2 guests',
    price: 2200,
    priceLabel: '₹2,200 / night',
    img: '/img/room1.webp',
    pos: '50% 58%',
    text: 'A double bedroom with a valley view, wooden flooring and an attached bathroom. A calm stay for up to 2 guests.',
  },
  {
    no: '02',
    name: 'Room 2',
    type: 'Double Bedroom',
    code: 'R2',
    guests: 'Up to 2 guests',
    price: null,
    priceLabel: null,
    img: '/img/room2.webp',
    pos: '50% 60%',
    text: 'A double bedroom with a valley view, a wardrobe and a writing desk. A calm stay for up to 2 guests.',
  },
  {
    no: '03',
    name: 'Room 3',
    type: 'Double Bedroom',
    code: 'R3',
    guests: 'Up to 2 guests',
    price: null,
    priceLabel: null,
    img: '/img/room3.webp',
    pos: '60% 50%',
    text: 'A double bedroom with a valley view, a fireplace corner and a pair of armchairs. A calm stay for up to 2 guests.',
  },
  {
    no: '04',
    name: 'Room 4',
    type: 'Double + Single Bed',
    code: 'R4',
    guests: 'Up to 3 guests',
    price: 3500,
    priceLabel: 'From ₹3,500',
    img: '/img/room4.webp',
    pos: '50% 50%',
    text: 'A double bed and a single bed with a valley view and a fireplace. Room for families, up to 3 guests.',
  },
];

export const EXPERIENCES = [
  { label: 'Bonfire', title: 'Valley Bonfire', text: 'Evening fire with valley views.' },
  { label: 'Orchard', title: 'Orchard Walk', text: 'Walk among apple, apricot, peach and walnut trees.' },
  { label: 'Sunset', title: 'Sunset Deck', text: 'Watch the hills turn gold at dusk.' },
  { label: 'Work', title: 'Work Retreat', text: 'Free Wi-Fi, mountain views and unhurried days.' },
];

export const REVIEWS = [
  { quote: 'Fabulous place, fabulous location and outstanding services by the staff.', name: 'Subodh Baliya' },
  { quote: 'The in-house restaurant served delicious local and continental dishes.', name: 'Ashish Kumar Pal' },
  { quote: 'Absolutely fantastic stay. Waking up to uninterrupted mountain views was unforgettable.', name: 'Shibayan' },
];

export const GALLERY = [
  { src: '/img/porch.webp', alt: 'The cottage verandah and garden', cap: 'The verandah', pos: '38% 50%' },
  { src: '/img/snow.webp', alt: 'The cottage under winter snow', cap: 'Winter snow', pos: '50% 50%' },
  { src: '/img/lane.webp', alt: 'The lamp-lit garden lane at dusk', cap: 'The garden lane at dusk', pos: '50% 55%' },
  { src: '/img/valley.webp', alt: 'Valley view from the orchard', cap: 'Valley view at sunset', pos: '62% 50%' },
];
