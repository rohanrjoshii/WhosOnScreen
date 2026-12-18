/**
 * WhosOnScreen – TMDB API Client
 *
 * Wraps The Movie Database API v3 for:
 *  - Searching titles (movie or TV) by name
 *  - Fetching credits (cast, guest stars, child actors)
 *  - Fetching episode-specific cast when season/episode is detected
 *  - Fetching detailed actor profiles (bio, age, birth place, filmography)
 *  - Fallback demo data with child actors & episode leads!
 */

import { Cache } from './cache.js';

const DEFAULT_KEY = '';
const BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p';
const persistentCache = new Cache();

// Curated demo cast database with real TMDB IDs, rich filmography, and child actors
const DEMO_TITLES = {
  'the night manager': {
    title: 'The Night Manager',
    id: 219000,
    type: 'tv',
    cast: [
      {
        id: 1083010,
        name: 'Aditya Roy Kapur',
        character: 'Shaan Sengupta / The Night Manager',
        profileUrl: 'https://image.tmdb.org/t/p/w185/8dKqL8e0kK5jW7L7kO5d8p8dK.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/8dKqL8e0kK5jW7L7kO5d8p8dK.jpg',
        knownFor: 'Aashiqui 2, Yeh Jawaani Hai Deewani, Malang, Ludo',
        birthday: '1985-11-16',
      },
      {
        id: 35730,
        name: 'Anil Kapoor',
        character: 'Shailendra Rungta / Shelly',
        profileUrl: 'https://image.tmdb.org/t/p/w185/7hBvj0H0jG8n8zV6sK2k3.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/7hBvj0H0jG8n8zV6sK2k3.jpg',
        knownFor: 'Slumdog Millionaire, 24, Dil Dhadakne Do, Animal',
        birthday: '1956-12-24',
      },
      {
        id: 1629858,
        name: 'Sobhita Dhulipala',
        character: 'Kaveri Dixit',
        profileUrl: 'https://image.tmdb.org/t/p/w185/rK2qL4e9kL5jW7L7kO5d.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/rK2qL4e9kL5jW7L7kO5d.jpg',
        knownFor: 'Made in Heaven, Monkey Man, Raman Raghav 2.0, Major',
        birthday: '1992-05-31',
      },
      {
        id: 1904712,
        name: 'Tirth Sharma',
        character: 'Taha / Young Shaan (Child)',
        profileUrl: null,
        knownFor: 'Secret Superstar, The Night Manager',
        birthday: '2004-03-12',
        isChildActor: true,
        tag: 'Child Actor',
      },
      {
        id: 114675,
        name: 'Tillotama Shome',
        character: 'Lipika Saikia Rao',
        profileUrl: 'https://image.tmdb.org/t/p/w185/tK2qL4e9kL5jW7L7kO5d.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/tK2qL4e9kL5jW7L7kO5d.jpg',
        birthday: '1978-11-20',
        knownFor: 'Sir, Monsoon Wedding, Lust Stories 2, Delhi Crime',
      },
      {
        id: 1045233,
        name: 'Saswata Chatterjee',
        character: 'Brij Pal / BJ',
        profileUrl: null,
        knownFor: 'Kahaani, Jagga Jasoos, Project K, Kalki 2898 AD',
        birthday: '1966-01-31',
      },
    ],
  },
  'shogun': {
    title: 'Shōgun',
    id: 126308,
    type: 'tv',
    cast: [
      {
        id: 9152,
        name: 'Hiroyuki Sanada',
        character: 'Lord Yoshii Toranaga',
        profileUrl: 'https://image.tmdb.org/t/p/w185/4Hj2w3p9L2s9w2x9.jpg',
        knownFor: 'The Last Samurai, John Wick: Chapter 4, Bullet Train, Avengers: Endgame',
        birthday: '1960-10-12',
      },
      {
        id: 1374241,
        name: 'Cosmo Jarvis',
        character: 'John Blackthorne / Anjin',
        profileUrl: null,
        knownFor: 'Lady Macbeth, Peaky Blinders, Persuasion, Calm with Horses',
        birthday: '1989-09-01',
      },
      {
        id: 2465910,
        name: 'Anna Sawai',
        character: 'Toda Mariko',
        profileUrl: null,
        knownFor: 'Monarch: Legacy of Monsters, F9, Giri/Haji, Pachinko',
        birthday: '1992-06-11',
      },
      {
        id: 2373024,
        name: 'Senan Jennings',
        character: 'Young John Blackthorne (Child)',
        profileUrl: null,
        knownFor: 'Vivarium, Shōgun',
        birthday: '2014-05-22',
        isChildActor: true,
        tag: 'Child Actor',
      },
      {
        id: 8180,
        name: 'Tadanobu Asano',
        character: 'Kashigi Yabushige',
        profileUrl: null,
        knownFor: 'Thor: Ragnarok, Mortal Kombat, Ichi the Killer, Silence',
        birthday: '1973-11-27',
      },
    ],
  },
  'aarya': {
    title: 'Aarya',
    id: 104374,
    type: 'tv',
    cast: [
      {
        id: 85034,
        name: 'Sushmita Sen',
        character: 'Aarya Sareen',
        profileUrl: null,
        knownFor: 'Main Hoon Na, Sam Bahadur, Aankhen, Taali',
        birthday: '1975-11-19',
      },
      {
        id: 2663989,
        name: 'Viren Vazirani',
        character: 'Veer Sareen (Son)',
        profileUrl: null,
        knownFor: 'Aarya, Super 30',
        birthday: '2007-04-15',
        isChildActor: true,
        tag: 'Teen / Child',
      },
      {
        id: 3335,
        name: 'Pratham Mehta',
        character: 'Adi Sareen (Youngest Son)',
        profileUrl: null,
        knownFor: 'Aarya',
        birthday: '2012-08-10',
        isChildActor: true,
        tag: 'Child Actor',
      },
      {
        id: 85039,
        name: 'Sikandar Kher',
        character: 'Daulat',
        profileUrl: null,
        knownFor: 'Monkey Man, Monica O My Darling, Tooth Pari',
        birthday: '1981-06-07',
      },
    ],
  },
  'brahmastra': {
    title: 'Brahmāstra: Part One – Shiva',
    id: 496331,
    type: 'movie',
    cast: [
      {
        id: 85035,
        name: 'Ranbir Kapoor',
        character: 'Shiva',
        profileUrl: 'https://image.tmdb.org/t/p/w185/d8thC0CgD3rJ10Yy.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/d8thC0CgD3rJ10Yy.jpg',
        knownFor: 'Animal, Barfi!, Sanju, Rockstar, Yeh Jawaani Hai Deewani',
        birthday: '1982-09-28',
      },
      {
        id: 1108847,
        name: 'Alia Bhatt',
        character: 'Isha',
        profileUrl: 'https://image.tmdb.org/t/p/w185/9xY5G.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/9xY5G.jpg',
        knownFor: 'Gangubai Kathiawadi, Raazi, Highway, Heart of Stone, Gully Boy',
        birthday: '1993-03-15',
      },
      {
        id: 4446,
        name: 'Stuti Dwivedi',
        character: 'Young Isha (Child)',
        profileUrl: null,
        knownFor: 'Brahmāstra: Part One – Shiva',
        birthday: '2010-07-18',
        isChildActor: true,
        tag: 'Child Actor',
      },
      {
        id: 34502,
        name: 'Amitabh Bachchan',
        character: 'Guru / Raghu',
        profileUrl: null,
        knownFor: 'Sholay, Piku, Black, Kalki 2898 AD, Pink',
        birthday: '1942-10-11',
      },
    ],
  },
  'panchayat': {
    title: 'Panchayat',
    id: 101314,
    type: 'tv',
    cast: [
      {
        id: 2124508,
        name: 'Jitendra Kumar',
        character: 'Abhishek Tripathi (Sachiv Ji)',
        profileUrl: 'https://image.tmdb.org/t/p/w185/u6q7q.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/u6q7q.jpg',
        knownFor: 'Panchayat, Kota Factory, Shubh Mangal Zyada Saavdhan, Jaadugar',
        birthday: '1990-09-01',
      },
      {
        id: 101901,
        name: 'Neena Gupta',
        character: 'Manju Devi (Pradhan)',
        profileUrl: 'https://image.tmdb.org/t/p/w185/7hBvj.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/7hBvj.jpg',
        knownFor: 'Badhaai Ho, Panchayat, Masaba Masaba, Woh Chokri',
        birthday: '1959-06-04',
      },
      {
        id: 52145,
        name: 'Raghubir Yadav',
        character: 'Brij Bhushan Dubey (Pradhan-Pati)',
        profileUrl: null,
        knownFor: 'Lagaan, Panchayat, Newton, Peepli Live, Salaam Bombay!',
        birthday: '1957-10-19',
      },
      {
        id: 1335029,
        name: 'Faisal Malik',
        character: 'Prahladcha Pandey (Upa-Pradhan)',
        profileUrl: null,
        knownFor: 'Gangs of Wasseypur, Panchayat, Sabka Sai',
        birthday: '1965-01-10',
      },
      {
        id: 5555,
        name: 'Chandan Roy',
        character: 'Vikas (Assistant)',
        profileUrl: null,
        knownFor: 'Panchayat, Gulabo Sitabo',
        birthday: '1985-03-12',
      },
      {
        id: 5556,
        name: 'Sanvikaa',
        character: 'Rinky',
        profileUrl: null,
        knownFor: 'Panchayat',
        birthday: '1997-08-22',
      },
    ],
  },
  'mirzapur': {
    title: 'Mirzapur',
    type: 'tv',
    cast: [
      {
        id: 6661,
        name: 'Pankaj Tripathi',
        character: 'Akhandanand Tripathi (Kaleen Bhaiya)',
        profileUrl: 'https://image.tmdb.org/t/p/w185/pankaj.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/pankaj.jpg',
        knownFor: 'Gangs of Wasseypur, Mirzapur, Sacred Games, Stree',
        birthday: '1976-09-05',
      },
      {
        id: 6662,
        name: 'Ali Fazal',
        character: 'Guddu Pandit',
        profileUrl: null,
        knownFor: 'Mirzapur, Victoria & Abdul, Death on the Nile',
        birthday: '1986-10-15',
      },
      {
        id: 6663,
        name: 'Divyenndu',
        character: 'Phoolchand "Munna" Tripathi',
        profileUrl: null,
        knownFor: 'Pyaar Ka Punchnama, Mirzapur, Toilet: Ek Prem Katha',
        birthday: '1986-10-02',
      },
      {
        id: 6664,
        name: 'Shweta Tripathi',
        character: 'Golu Gupta',
        profileUrl: null,
        knownFor: 'Masaan, Mirzapur, Yeh Kaali Kaali Ankhein',
        birthday: '1988-07-06',
      },
      {
        id: 6665,
        name: 'Rasika Dugal',
        character: 'Beena Tripathi',
        profileUrl: null,
        knownFor: 'Delhi Crime, Mirzapur, Manto',
        birthday: '1985-01-09',
      },
    ],
  },
};

const DEMO_PERSONS = {
  // Aditya Roy Kapur
  '1083010': {
    id: 1083010,
    name: 'Aditya Roy Kapur',
    birthday: '1985-11-16',
    age: 38,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Aditya Roy Kapur is an acclaimed Indian actor who works in Hindi cinema. He made his film debut with London Dreams (2009) and rose to nationwide fame with the musical romance blockbuster Aashiqui 2 (2013) and Yeh Jawaani Hai Deewani (2013). In 2023, he received widespread praise for starring as the lead in the thriller series The Night Manager.',
    imdbId: 'nm3656133',
    knownForDepartment: 'Acting',
    credits: [
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Shaan Sengupta', year: '2023', rating: 7.6, posterUrl: null },
      { id: 184346, title: 'Aashiqui 2', mediaType: 'movie', role: 'Rahul Jaykar', year: '2013', rating: 7.2, posterUrl: null },
      { id: 177995, title: 'Yeh Jawaani Hai Deewani', mediaType: 'movie', role: 'Avinash "Avi" Yog', year: '2013', rating: 7.3, posterUrl: null },
      { id: 597890, title: 'Malang', mediaType: 'movie', role: 'Advait Thakur', year: '2020', rating: 6.8, posterUrl: null },
      { id: 625568, title: 'Ludo', mediaType: 'movie', role: 'Akash Chauhan', year: '2020', rating: 7.6, posterUrl: null },
    ],
  },
  '1111': {
    id: 1083010,
    name: 'Aditya Roy Kapur',
    birthday: '1985-11-16',
    age: 38,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Aditya Roy Kapur is an acclaimed Indian actor who works in Hindi cinema. He made his film debut with London Dreams (2009) and rose to nationwide fame with the musical romance blockbuster Aashiqui 2 (2013) and Yeh Jawaani Hai Deewani (2013). In 2023, he received widespread praise for starring as the lead in the thriller series The Night Manager.',
    imdbId: 'nm3656133',
    knownForDepartment: 'Acting',
    credits: [
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Shaan Sengupta', year: '2023', rating: 7.6, posterUrl: null },
      { id: 184346, title: 'Aashiqui 2', mediaType: 'movie', role: 'Rahul Jaykar', year: '2013', rating: 7.2, posterUrl: null },
      { id: 177995, title: 'Yeh Jawaani Hai Deewani', mediaType: 'movie', role: 'Avinash "Avi" Yog', year: '2013', rating: 7.3, posterUrl: null },
      { id: 597890, title: 'Malang', mediaType: 'movie', role: 'Advait Thakur', year: '2020', rating: 6.8, posterUrl: null },
      { id: 625568, title: 'Ludo', mediaType: 'movie', role: 'Akash Chauhan', year: '2020', rating: 7.6, posterUrl: null },
    ],
  },
  // Anil Kapoor
  '35730': {
    id: 35730,
    name: 'Anil Kapoor',
    birthday: '1956-12-24',
    age: 67,
    placeOfBirth: 'Chembur, Mumbai, Maharashtra, India',
    biography: 'Anil Kapoor is an iconic Indian actor and producer with an illustrious career spanning over four decades and more than 100 films. He has received numerous accolades, including two National Film Awards and six Filmfare Awards, starring in international sensations like Slumdog Millionaire and Mission: Impossible - Ghost Protocol.',
    imdbId: 'nm0438463',
    knownForDepartment: 'Acting',
    credits: [
      { id: 785753, title: 'Animal', mediaType: 'movie', role: 'Balbir Singh', year: '2023', rating: 6.8, posterUrl: null },
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Shailendra "Shelly" Rungta', year: '2023', rating: 7.6, posterUrl: null },
      { id: 12405, title: 'Slumdog Millionaire', mediaType: 'movie', role: 'Prem Kumar', year: '2008', rating: 8.0, posterUrl: null },
      { id: 297596, title: 'Dil Dhadakne Do', mediaType: 'movie', role: 'Kamal Mehra', year: '2015', rating: 7.0, posterUrl: null },
      { id: 56292, title: 'Mission: Impossible - Ghost Protocol', mediaType: 'movie', role: 'Brij Nath', year: '2011', rating: 7.4, posterUrl: null },
      { id: 49013, title: '24 (India)', mediaType: 'tv', role: 'Jai Singh Rathod', year: '2013', rating: 8.1, posterUrl: null },
    ],
  },
  '1112': {
    id: 35730,
    name: 'Anil Kapoor',
    birthday: '1956-12-24',
    age: 67,
    placeOfBirth: 'Chembur, Mumbai, Maharashtra, India',
    biography: 'Anil Kapoor is an iconic Indian actor and producer with an illustrious career spanning over four decades and more than 100 films. He has received numerous accolades, including two National Film Awards and six Filmfare Awards, starring in international sensations like Slumdog Millionaire and Mission: Impossible - Ghost Protocol.',
    imdbId: 'nm0438463',
    knownForDepartment: 'Acting',
    credits: [
      { id: 785753, title: 'Animal', mediaType: 'movie', role: 'Balbir Singh', year: '2023', rating: 6.8, posterUrl: null },
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Shailendra "Shelly" Rungta', year: '2023', rating: 7.6, posterUrl: null },
      { id: 12405, title: 'Slumdog Millionaire', mediaType: 'movie', role: 'Prem Kumar', year: '2008', rating: 8.0, posterUrl: null },
      { id: 297596, title: 'Dil Dhadakne Do', mediaType: 'movie', role: 'Kamal Mehra', year: '2015', rating: 7.0, posterUrl: null },
      { id: 56292, title: 'Mission: Impossible - Ghost Protocol', mediaType: 'movie', role: 'Brij Nath', year: '2011', rating: 7.4, posterUrl: null },
    ],
  },
  // Sobhita Dhulipala
  '1629858': {
    id: 1629858,
    name: 'Sobhita Dhulipala',
    birthday: '1992-05-31',
    age: 32,
    placeOfBirth: 'Tenali, Andhra Pradesh, India',
    biography: 'Sobhita Dhulipala is an Indian actress acclaimed for her performances in Hindi, Telugu, and international cinema. She rose to prominent stardom for her central performance as Tara Khanna in the critically acclaimed drama series Made in Heaven, and starred in Dev Patel\'s Monkey Man and Mani Ratnam\'s Ponniyin Selvan.',
    imdbId: 'nm7414983',
    knownForDepartment: 'Acting',
    credits: [
      { id: 86940, title: 'Made in Heaven', mediaType: 'tv', role: 'Tara Khanna', year: '2019', rating: 8.2, posterUrl: null },
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Kaveri Dixit', year: '2023', rating: 7.6, posterUrl: null },
      { id: 560016, title: 'Monkey Man', mediaType: 'movie', role: 'Sita', year: '2024', rating: 7.0, posterUrl: null },
      { id: 622082, title: 'Ponniyin Selvan: Part I', mediaType: 'movie', role: 'Vaanathi', year: '2022', rating: 7.6, posterUrl: null },
      { id: 395992, title: 'Raman Raghav 2.0', mediaType: 'movie', role: 'Smrutika Naidu', year: '2016', rating: 7.3, posterUrl: null },
    ],
  },
  '1113': {
    id: 1629858,
    name: 'Sobhita Dhulipala',
    birthday: '1992-05-31',
    age: 32,
    placeOfBirth: 'Tenali, Andhra Pradesh, India',
    biography: 'Sobhita Dhulipala is an Indian actress acclaimed for her performances in Hindi, Telugu, and international cinema. She rose to prominent stardom for her central performance as Tara Khanna in the critically acclaimed drama series Made in Heaven, and starred in Dev Patel\'s Monkey Man and Mani Ratnam\'s Ponniyin Selvan.',
    imdbId: 'nm7414983',
    knownForDepartment: 'Acting',
    credits: [
      { id: 86940, title: 'Made in Heaven', mediaType: 'tv', role: 'Tara Khanna', year: '2019', rating: 8.2, posterUrl: null },
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Kaveri Dixit', year: '2023', rating: 7.6, posterUrl: null },
      { id: 560016, title: 'Monkey Man', mediaType: 'movie', role: 'Sita', year: '2024', rating: 7.0, posterUrl: null },
      { id: 622082, title: 'Ponniyin Selvan: Part I', mediaType: 'movie', role: 'Vaanathi', year: '2022', rating: 7.6, posterUrl: null },
    ],
  },
  // Hiroyuki Sanada
  '9152': {
    id: 9152,
    name: 'Hiroyuki Sanada',
    birthday: '1960-10-12',
    age: 64,
    placeOfBirth: 'Tokyo, Japan',
    biography: 'Hiroyuki Sanada MBE is a world-renowned Japanese actor and martial artist. One of the most celebrated Japanese actors in world cinema, he won the Primetime Emmy Award for Outstanding Lead Actor in a Drama Series for starring as Lord Yoshii Toranaga in Shōgun (2024). His notable films include The Last Samurai, John Wick: Chapter 4, and Bullet Train.',
    imdbId: 'nm0760796',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'Lord Yoshii Toranaga', year: '2024', rating: 8.7, posterUrl: null },
      { id: 603692, title: 'John Wick: Chapter 4', mediaType: 'movie', role: 'Shimazu Koji', year: '2023', rating: 7.7, posterUrl: null },
      { id: 718930, title: 'Bullet Train', mediaType: 'movie', role: 'The Elder', year: '2022', rating: 7.5, posterUrl: null },
      { id: 616, title: 'The Last Samurai', mediaType: 'movie', role: 'Ujio', year: '2003', rating: 7.8, posterUrl: null },
      { id: 299534, title: 'Avengers: Endgame', mediaType: 'movie', role: 'Akihiko', year: '2019', rating: 8.2, posterUrl: null },
      { id: 460465, title: 'Mortal Kombat', mediaType: 'movie', role: 'Hanzo Hasashi / Scorpion', year: '2021', rating: 6.3, posterUrl: null },
    ],
  },
  '2221': {
    id: 9152,
    name: 'Hiroyuki Sanada',
    birthday: '1960-10-12',
    age: 64,
    placeOfBirth: 'Tokyo, Japan',
    biography: 'Hiroyuki Sanada MBE is a world-renowned Japanese actor and martial artist. One of the most celebrated Japanese actors in world cinema, he won the Primetime Emmy Award for Outstanding Lead Actor in a Drama Series for starring as Lord Yoshii Toranaga in Shōgun (2024). His notable films include The Last Samurai, John Wick: Chapter 4, and Bullet Train.',
    imdbId: 'nm0760796',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'Lord Yoshii Toranaga', year: '2024', rating: 8.7, posterUrl: null },
      { id: 603692, title: 'John Wick: Chapter 4', mediaType: 'movie', role: 'Shimazu Koji', year: '2023', rating: 7.7, posterUrl: null },
      { id: 718930, title: 'Bullet Train', mediaType: 'movie', role: 'The Elder', year: '2022', rating: 7.5, posterUrl: null },
      { id: 616, title: 'The Last Samurai', mediaType: 'movie', role: 'Ujio', year: '2003', rating: 7.8, posterUrl: null },
    ],
  },
  // Anna Sawai
  '2465910': {
    id: 2465910,
    name: 'Anna Sawai',
    birthday: '1992-06-11',
    age: 32,
    placeOfBirth: 'Wellington, New Zealand',
    biography: 'Anna Sawai is a Japanese-New Zealand actress, singer, and dancer. In 2024, she made television history by winning the Primetime Emmy Award for Outstanding Lead Actress in a Drama Series for Shōgun, becoming the first Asian actress to win the award. She also stars in Monarch: Legacy of Monsters and F9: The Fast Saga.',
    imdbId: 'nm9932486',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'Toda Mariko', year: '2024', rating: 8.7, posterUrl: null },
      { id: 124364, title: 'Monarch: Legacy of Monsters', mediaType: 'tv', role: 'Cate Randa', year: '2023', rating: 7.1, posterUrl: null },
      { id: 385128, title: 'F9: The Fast Saga', mediaType: 'movie', role: 'Elle', year: '2021', rating: 5.2, posterUrl: null },
      { id: 93533, title: 'Giri/Haji', mediaType: 'tv', role: 'Eiko Fukuhara', year: '2019', rating: 7.8, posterUrl: null },
      { id: 111803, title: 'Pachinko', mediaType: 'tv', role: 'Naomi', year: '2022', rating: 8.3, posterUrl: null },
    ],
  },
  '2223': {
    id: 2465910,
    name: 'Anna Sawai',
    birthday: '1992-06-11',
    age: 32,
    placeOfBirth: 'Wellington, New Zealand',
    biography: 'Anna Sawai is a Japanese-New Zealand actress, singer, and dancer. In 2024, she made television history by winning the Primetime Emmy Award for Outstanding Lead Actress in a Drama Series for Shōgun, becoming the first Asian actress to win the award. She also stars in Monarch: Legacy of Monsters and F9: The Fast Saga.',
    imdbId: 'nm9932486',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'Toda Mariko', year: '2024', rating: 8.7, posterUrl: null },
      { id: 124364, title: 'Monarch: Legacy of Monsters', mediaType: 'tv', role: 'Cate Randa', year: '2023', rating: 7.1, posterUrl: null },
      { id: 385128, title: 'F9: The Fast Saga', mediaType: 'movie', role: 'Elle', year: '2021', rating: 5.2, posterUrl: null },
      { id: 93533, title: 'Giri/Haji', mediaType: 'tv', role: 'Eiko Fukuhara', year: '2019', rating: 7.8, posterUrl: null },
    ],
  },
  // Cosmo Jarvis
  '1374241': {
    id: 1374241,
    name: 'Cosmo Jarvis',
    birthday: '1989-09-01',
    age: 35,
    placeOfBirth: 'Ridgewood, New Jersey, USA',
    biography: 'Cosmo Jarvis is a British actor and musician. He achieved worldwide acclaim for his breakout starring role as Pilot Major John Blackthorne in FX\'s Shōgun (2024). His film credits include Lady Macbeth, Calm with Horses (for which he was nominated for a BIFA), Persuasion, and Peaky Blinders.',
    imdbId: 'nm4430465',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'John Blackthorne / Anjin', year: '2024', rating: 8.7, posterUrl: null },
      { id: 605722, title: 'Peaky Blinders', mediaType: 'tv', role: 'Barney Fagan', year: '2019', rating: 8.8, posterUrl: null },
      { id: 411088, title: 'Lady Macbeth', mediaType: 'movie', role: 'Sebastian', year: '2016', rating: 6.9, posterUrl: null },
      { id: 825316, title: 'Persuasion', mediaType: 'movie', role: 'Captain Frederick Wentworth', year: '2022', rating: 5.8, posterUrl: null },
      { id: 569547, title: 'Calm with Horses', mediaType: 'movie', role: 'Douglas Armstrong', year: '2019', rating: 6.9, posterUrl: null },
    ],
  },
  '2222': {
    id: 1374241,
    name: 'Cosmo Jarvis',
    birthday: '1989-09-01',
    age: 35,
    placeOfBirth: 'Ridgewood, New Jersey, USA',
    biography: 'Cosmo Jarvis is a British actor and musician. He achieved worldwide acclaim for his breakout starring role as Pilot Major John Blackthorne in FX\'s Shōgun (2024). His film credits include Lady Macbeth, Calm with Horses, Persuasion, and Peaky Blinders.',
    imdbId: 'nm4430465',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'John Blackthorne / Anjin', year: '2024', rating: 8.7, posterUrl: null },
      { id: 605722, title: 'Peaky Blinders', mediaType: 'tv', role: 'Barney Fagan', year: '2019', rating: 8.8, posterUrl: null },
      { id: 411088, title: 'Lady Macbeth', mediaType: 'movie', role: 'Sebastian', year: '2016', rating: 6.9, posterUrl: null },
      { id: 825316, title: 'Persuasion', mediaType: 'movie', role: 'Captain Frederick Wentworth', year: '2022', rating: 5.8, posterUrl: null },
    ],
  },
  // Sushmita Sen
  '85034': {
    id: 85034,
    name: 'Sushmita Sen',
    birthday: '1975-11-19',
    age: 49,
    placeOfBirth: 'Hyderabad, Andhra Pradesh, India',
    biography: 'Sushmita Sen is an Indian actress, model, and the first Indian woman to win the Miss Universe title in 1994. She made her acting debut in Dastak (1996) and starred in blockbuster films such as Biwi No.1, Main Hoon Na, and Aankhen. She made a powerful OTT comeback as the lead in Disney+ Hotstar\'s acclaimed thriller series Aarya.',
    imdbId: 'nm0007113',
    knownForDepartment: 'Acting',
    credits: [
      { id: 104374, title: 'Aarya', mediaType: 'tv', role: 'Aarya Sareen', year: '2020', rating: 7.9, posterUrl: null },
      { id: 22894, title: 'Main Hoon Na', mediaType: 'movie', role: 'Chandni Chopra', year: '2004', rating: 7.1, posterUrl: null },
      { id: 216790, title: 'Taali', mediaType: 'tv', role: 'Shreegauri Sawant', year: '2023', rating: 8.4, posterUrl: null },
      { id: 21914, title: 'Aankhen', mediaType: 'movie', role: 'Neha Srivastav', year: '2002', rating: 7.4, posterUrl: null },
      { id: 10428, title: 'Biwi No.1', mediaType: 'movie', role: 'Rupali Walia', year: '1999', rating: 5.7, posterUrl: null },
    ],
  },
  '3331': {
    id: 85034,
    name: 'Sushmita Sen',
    birthday: '1975-11-19',
    age: 49,
    placeOfBirth: 'Hyderabad, Andhra Pradesh, India',
    biography: 'Sushmita Sen is an Indian actress, model, and the first Indian woman to win the Miss Universe title in 1994. She made her acting debut in Dastak (1996) and starred in blockbuster films such as Biwi No.1, Main Hoon Na, and Aankhen. She made a powerful OTT comeback as the lead in Disney+ Hotstar\'s acclaimed thriller series Aarya.',
    imdbId: 'nm0007113',
    knownForDepartment: 'Acting',
    credits: [
      { id: 104374, title: 'Aarya', mediaType: 'tv', role: 'Aarya Sareen', year: '2020', rating: 7.9, posterUrl: null },
      { id: 22894, title: 'Main Hoon Na', mediaType: 'movie', role: 'Chandni Chopra', year: '2004', rating: 7.1, posterUrl: null },
      { id: 216790, title: 'Taali', mediaType: 'tv', role: 'Shreegauri Sawant', year: '2023', rating: 8.4, posterUrl: null },
    ],
  },
  // Ranbir Kapoor
  '85035': {
    id: 85035,
    name: 'Ranbir Kapoor',
    birthday: '1982-09-28',
    age: 42,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Ranbir Kapoor is one of the leading Indian actors of his generation. Winner of six Filmfare Awards, he is celebrated for intense and versatile performances across genres. His highest-grossing and most acclaimed releases include Animal, Sanju, Barfi!, Rockstar, Yeh Jawaani Hai Deewani, and Brahmāstra: Part One – Shiva.',
    imdbId: 'nm2683584',
    knownForDepartment: 'Acting',
    credits: [
      { id: 785753, title: 'Animal', mediaType: 'movie', role: 'Ranvijay Singh / Aziz', year: '2023', rating: 6.8, posterUrl: null },
      { id: 496331, title: 'Brahmāstra: Part One – Shiva', mediaType: 'movie', role: 'Shiva', year: '2022', rating: 5.6, posterUrl: null },
      { id: 457136, title: 'Sanju', mediaType: 'movie', role: 'Sanjay Dutt', year: '2018', rating: 7.6, posterUrl: null },
      { id: 177995, title: 'Yeh Jawaani Hai Deewani', mediaType: 'movie', role: 'Kabir "Bunny" Thapar', year: '2013', rating: 7.3, posterUrl: null },
      { id: 121980, title: 'Barfi!', mediaType: 'movie', role: 'Murphy "Barfi" Johnson', year: '2012', rating: 8.1, posterUrl: null },
      { id: 75780, title: 'Rockstar', mediaType: 'movie', role: 'Janardhan Jakhar / Jordan', year: '2011', rating: 7.7, posterUrl: null },
    ],
  },
  '4441': {
    id: 85035,
    name: 'Ranbir Kapoor',
    birthday: '1982-09-28',
    age: 42,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Ranbir Kapoor is one of the leading Indian actors of his generation. Winner of six Filmfare Awards, he is celebrated for intense and versatile performances across genres. His highest-grossing and most acclaimed releases include Animal, Sanju, Barfi!, Rockstar, Yeh Jawaani Hai Deewani, and Brahmāstra: Part One – Shiva.',
    imdbId: 'nm2683584',
    knownForDepartment: 'Acting',
    credits: [
      { id: 785753, title: 'Animal', mediaType: 'movie', role: 'Ranvijay Singh', year: '2023', rating: 6.8, posterUrl: null },
      { id: 496331, title: 'Brahmāstra: Part One – Shiva', mediaType: 'movie', role: 'Shiva', year: '2022', rating: 5.6, posterUrl: null },
      { id: 457136, title: 'Sanju', mediaType: 'movie', role: 'Sanjay Dutt', year: '2018', rating: 7.6, posterUrl: null },
      { id: 75780, title: 'Rockstar', mediaType: 'movie', role: 'Jordan', year: '2011', rating: 7.7, posterUrl: null },
    ],
  },
  // Alia Bhatt
  '1108847': {
    id: 1108847,
    name: 'Alia Bhatt',
    birthday: '1993-03-15',
    age: 31,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Alia Bhatt is an Indian actress celebrated for her powerful portrayals of women in challenging circumstances. Recipient of a National Film Award and five Filmfare Awards, Time named her one of the 100 most influential people in the world in 2024. Her acclaimed films include Gangubai Kathiawadi, Raazi, Highway, Gully Boy, and Heart of Stone.',
    imdbId: 'nm4784407',
    knownForDepartment: 'Acting',
    credits: [
      { id: 592863, title: 'Gangubai Kathiawadi', mediaType: 'movie', role: 'Gangubai Harjivandas', year: '2022', rating: 7.8, posterUrl: null },
      { id: 496331, title: 'Brahmāstra: Part One – Shiva', mediaType: 'movie', role: 'Isha Chatterjee', year: '2022', rating: 5.6, posterUrl: null },
      { id: 485942, title: 'Raazi', mediaType: 'movie', role: 'Sehmat Khan', year: '2018', rating: 7.7, posterUrl: null },
      { id: 574475, title: 'RRR', mediaType: 'movie', role: 'Sita', year: '2022', rating: 7.8, posterUrl: null },
      { id: 569094, title: 'Gully Boy', mediaType: 'movie', role: 'Safeena Firdausi', year: '2019', rating: 7.9, posterUrl: null },
      { id: 897087, title: 'Heart of Stone', mediaType: 'movie', role: 'Keya Dhawan', year: '2023', rating: 5.7, posterUrl: null },
    ],
  },
  '4442': {
    id: 1108847,
    name: 'Alia Bhatt',
    birthday: '1993-03-15',
    age: 31,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Alia Bhatt is an Indian actress celebrated for her powerful portrayals of women in challenging circumstances. Recipient of a National Film Award and five Filmfare Awards, Time named her one of the 100 most influential people in the world in 2024. Her acclaimed films include Gangubai Kathiawadi, Raazi, Highway, Gully Boy, and Heart of Stone.',
    imdbId: 'nm4784407',
    knownForDepartment: 'Acting',
    credits: [
      { id: 592863, title: 'Gangubai Kathiawadi', mediaType: 'movie', role: 'Gangubai Harjivandas', year: '2022', rating: 7.8, posterUrl: null },
      { id: 496331, title: 'Brahmāstra: Part One – Shiva', mediaType: 'movie', role: 'Isha Chatterjee', year: '2022', rating: 5.6, posterUrl: null },
      { id: 485942, title: 'Raazi', mediaType: 'movie', role: 'Sehmat Khan', year: '2018', rating: 7.7, posterUrl: null },
      { id: 574475, title: 'RRR', mediaType: 'movie', role: 'Sita', year: '2022', rating: 7.8, posterUrl: null },
    ],
  },
  // Jitendra Kumar
  '2124508': {
    id: 2124508,
    name: 'Jitendra Kumar',
    birthday: '1990-09-01',
    age: 34,
    placeOfBirth: 'Khairthal, Alwar, Rajasthan, India',
    biography: 'Jitendra Kumar is an Indian actor best known for his leading roles in beloved Hindi web series and films. Famous as "Sachiv Ji" (Abhishek Tripathi) in Panchayat and "Jeetu Bhaiya" in Kota Factory, he is an alumnus of IIT Kharagpur who has become one of Indian digital storytelling\'s most celebrated and relatable figures.',
    imdbId: 'nm6925586',
    knownForDepartment: 'Acting',
    credits: [
      { id: 101314, title: 'Panchayat', mediaType: 'tv', role: 'Abhishek Tripathi', year: '2020', rating: 8.9, posterUrl: null },
      { id: 89045, title: 'Kota Factory', mediaType: 'tv', role: 'Jeetu Bhaiya', year: '2019', rating: 9.0, posterUrl: null },
      { id: 622437, title: 'Shubh Mangal Zyada Saavdhan', mediaType: 'movie', role: 'Aman Tripathi', year: '2020', rating: 6.0, posterUrl: null },
      { id: 832442, title: 'Jaadugar', mediaType: 'movie', role: 'Meenu Narang', year: '2022', rating: 6.9, posterUrl: null },
    ],
  },
  '5551': {
    id: 2124508,
    name: 'Jitendra Kumar',
    birthday: '1990-09-01',
    age: 34,
    placeOfBirth: 'Khairthal, Alwar, Rajasthan, India',
    biography: 'Jitendra Kumar is an Indian actor best known for his leading roles in beloved Hindi web series and films. Famous as "Sachiv Ji" (Abhishek Tripathi) in Panchayat and "Jeetu Bhaiya" in Kota Factory, he is an alumnus of IIT Kharagpur who has become one of Indian digital storytelling\'s most celebrated and relatable figures.',
    imdbId: 'nm6925586',
    knownForDepartment: 'Acting',
    credits: [
      { id: 101314, title: 'Panchayat', mediaType: 'tv', role: 'Abhishek Tripathi', year: '2020', rating: 8.9, posterUrl: null },
      { id: 89045, title: 'Kota Factory', mediaType: 'tv', role: 'Jeetu Bhaiya', year: '2019', rating: 9.0, posterUrl: null },
      { id: 622437, title: 'Shubh Mangal Zyada Saavdhan', mediaType: 'movie', role: 'Aman Tripathi', year: '2020', rating: 6.0, posterUrl: null },
    ],
  },
  // Neena Gupta
  '101901': {
    id: 101901,
    name: 'Neena Gupta',
    birthday: '1959-06-04',
    age: 65,
    placeOfBirth: 'Delhi, India',
    biography: 'Neena Gupta is a highly acclaimed Indian actress and television director. Primarily working in Hindi films and television, she has received three National Film Awards and a Filmfare Award. She is beloved for her roles in Badhaai Ho, Panchayat, Masaba Masaba, and Uunchai.',
    imdbId: 'nm0348366',
    knownForDepartment: 'Acting',
    credits: [
      { id: 101314, title: 'Panchayat', mediaType: 'tv', role: 'Manju Devi', year: '2020', rating: 8.9, posterUrl: null },
      { id: 531309, title: 'Badhaai Ho', mediaType: 'movie', role: 'Priyamvada Kaushik', year: '2018', rating: 7.9, posterUrl: null },
      { id: 108390, title: 'Masaba Masaba', mediaType: 'tv', role: 'Herself', year: '2020', rating: 6.7, posterUrl: null },
      { id: 878347, title: 'Uunchai', mediaType: 'movie', role: 'Shabina Siddiqui', year: '2022', rating: 7.0, posterUrl: null },
    ],
  },
  '5552': {
    id: 101901,
    name: 'Neena Gupta',
    birthday: '1959-06-04',
    age: 65,
    placeOfBirth: 'Delhi, India',
    biography: 'Neena Gupta is a highly acclaimed Indian actress and television director. Primarily working in Hindi films and television, she has received three National Film Awards and a Filmfare Award. She is beloved for her roles in Badhaai Ho, Panchayat, Masaba Masaba, and Uunchai.',
    imdbId: 'nm0348366',
    knownForDepartment: 'Acting',
    credits: [
      { id: 101314, title: 'Panchayat', mediaType: 'tv', role: 'Manju Devi', year: '2020', rating: 8.9, posterUrl: null },
      { id: 531309, title: 'Badhaai Ho', mediaType: 'movie', role: 'Priyamvada Kaushik', year: '2018', rating: 7.9, posterUrl: null },
      { id: 108390, title: 'Masaba Masaba', mediaType: 'tv', role: 'Herself', year: '2020', rating: 6.7, posterUrl: null },
    ],
  },
  // Pankaj Tripathi
  '1024340': {
    id: 1024340,
    name: 'Pankaj Tripathi',
    birthday: '1976-09-05',
    age: 48,
    placeOfBirth: 'Belsand, Gopalganj, Bihar, India',
    biography: 'Pankaj Tripathi is one of the most celebrated and naturalistic actors in Indian cinema. An alumnus of the National School of Drama, he rose to prominence with Gangs of Wasseypur and earned massive acclaim as Akhandanand "Kaleen Bhaiya" Tripathi in Mirzapur, Guruji in Sacred Games, Madhav Mishra in Criminal Justice, and Rudra in Stree.',
    imdbId: 'nm3503254',
    knownForDepartment: 'Acting',
    credits: [
      { id: 84080, title: 'Mirzapur', mediaType: 'tv', role: 'Akhandanand "Kaleen Bhaiya" Tripathi', year: '2018', rating: 8.5, posterUrl: null },
      { id: 535170, title: 'Stree', mediaType: 'movie', role: 'Rudra', year: '2018', rating: 7.5, posterUrl: null },
      { id: 79240, title: 'Sacred Games', mediaType: 'tv', role: 'Khanna Guruji', year: '2018', rating: 8.5, posterUrl: null },
      { id: 101851, title: 'Gangs of Wasseypur', mediaType: 'movie', role: 'Sultan Qureshi', year: '2012', rating: 8.2, posterUrl: null },
      { id: 89196, title: 'Criminal Justice', mediaType: 'tv', role: 'Madhav Mishra', year: '2019', rating: 8.1, posterUrl: null },
    ],
  },
  '6661': {
    id: 1024340,
    name: 'Pankaj Tripathi',
    birthday: '1976-09-05',
    age: 48,
    placeOfBirth: 'Belsand, Gopalganj, Bihar, India',
    biography: 'Pankaj Tripathi is one of the most celebrated and naturalistic actors in Indian cinema. An alumnus of the National School of Drama, he rose to prominence with Gangs of Wasseypur and earned massive acclaim as Akhandanand "Kaleen Bhaiya" Tripathi in Mirzapur, Guruji in Sacred Games, Madhav Mishra in Criminal Justice, and Rudra in Stree.',
    imdbId: 'nm3503254',
    knownForDepartment: 'Acting',
    credits: [
      { id: 84080, title: 'Mirzapur', mediaType: 'tv', role: 'Akhandanand "Kaleen Bhaiya" Tripathi', year: '2018', rating: 8.5, posterUrl: null },
      { id: 535170, title: 'Stree', mediaType: 'movie', role: 'Rudra', year: '2018', rating: 7.5, posterUrl: null },
      { id: 79240, title: 'Sacred Games', mediaType: 'tv', role: 'Khanna Guruji', year: '2018', rating: 8.5, posterUrl: null },
    ],
  },
};

export class TMDBClient {
  constructor() {
    this._titleCache = new Map();
    this._personCache = new Map();
    this._cachedKey = null;
  }

  _normalizeApiKey(raw) {
    let key = String(raw || '').trim().replace(/^["']|["']$/g, '').trim();
    key = key.replace(/^Bearer\s+/i, '').trim();
    return key;
  }

  async getApiKey() {
    if (this._cachedKey) return this._cachedKey;
    try {
      const data = await chrome.storage.local.get(['tmdbApiKey']);
      if (data?.tmdbApiKey) {
        this._cachedKey = this._normalizeApiKey(data.tmdbApiKey);
        return this._cachedKey;
      }
    } catch (_) {}
    return DEFAULT_KEY;
  }

  invalidateMemory() {
    this._cachedKey = null;
    this._titleCache.clear();
    this._personCache.clear();
  }

  clearPersistentCache() {
    return persistentCache.clear();
  }

  async setApiKey(key) {
    const cleaned = this._normalizeApiKey(key);
    this._cachedKey = cleaned;
    this._titleCache.clear();
    this._personCache.clear();
    await persistentCache.clear();
    await chrome.storage.local.set({ tmdbApiKey: cleaned });
    return true;
  }

  async needsApiKey() {
    const key = await this.getApiKey();
    return !key || key === 'YOUR_TMDB_API_KEY';
  }

  /**
   * Search for a title and return its cast, including episode-specific and child actors.
   */
  async getCastForTitle(title, year, type, season = null, episode = null) {
    if (!title) return null;

    const normalized = title.trim();
    const cacheKey = `${normalized.toLowerCase()}|${year || ''}|${type || ''}|${season || ''}|${episode || ''}`;
    if (this._titleCache.has(cacheKey)) {
      return this._titleCache.get(cacheKey);
    }

    try {
      const persisted = await persistentCache.get('cast_' + cacheKey);
      if (persisted) {
        this._titleCache.set(cacheKey, persisted);
        return persisted;
      }
    } catch (_) {}

    const key = await this.getApiKey();
    const candidates = this._getQueryCandidates(normalized);

    if (!key || key === 'YOUR_TMDB_API_KEY') {
      return this._fallbackCast(normalized, candidates, year, type, season, episode, cacheKey);
    }

    try {
      let searchMatch = null;
      for (const candidate of candidates) {
        searchMatch = await this._searchTitle(candidate, year, type, key);
        if (searchMatch?.best) break;
      }
      if (!searchMatch?.best) {
        return this._fallbackCast(normalized, candidates, year, type, season, episode, cacheKey);
      }

      const data = await this._buildCastPayload(
        searchMatch.best,
        searchMatch.alternates || [],
        normalized,
        season,
        episode,
        key
      );
      if (!data || data.cast.length === 0) {
        return this._fallbackCast(normalized, candidates, year, type, season, episode, cacheKey);
      }

      this._titleCache.set(cacheKey, data);
      persistentCache.set('cast_' + cacheKey, data).catch(() => {});
      return data;
    } catch (err) {
      console.warn('[wos] TMDB API error, attempting fallback lookup:', err.message);
      return this._fallbackCast(normalized, candidates, year, type, season, episode, cacheKey);
    }
  }

  async getCastForTitleById(titleId, mediaType, titleHint = '', season = null, episode = null) {
    const idNum = Number(titleId);
    const type = mediaType === 'tv' ? 'tv' : 'movie';
    if (!idNum || Number.isNaN(idNum)) return null;

    const cacheKey = `id:${type}:${idNum}|${season || ''}|${episode || ''}`;
    if (this._titleCache.has(cacheKey)) {
      return this._titleCache.get(cacheKey);
    }

    const key = await this.getApiKey();
    if (!key || key === 'YOUR_TMDB_API_KEY') return null;

    try {
      const details = await this._get(`/${type}/${idNum}`, {}, key);
      const target = {
        id: idNum,
        media_type: type,
        title: details?.title || titleHint,
        name: details?.name || titleHint,
      };
      const data = await this._buildCastPayload(target, [], titleHint || target.title || target.name, season, episode, key);
      if (data?.cast?.length > 0) {
        this._titleCache.set(cacheKey, data);
        persistentCache.set('cast_' + cacheKey, data).catch(() => {});
      }
      return data;
    } catch (err) {
      console.warn('[wos] getCastForTitleById failed:', err.message);
      return null;
    }
  }

  async _buildCastPayload(result, alternates, fallbackTitle, season, episode, key) {
    let castList = [];

    // If TV show and specific season/episode detected, fetch episode credits!
    if (result.media_type === 'tv' && season && episode) {
      try {
        const epCredits = await this._get(
          `/tv/${result.id}/season/${season}/episode/${episode}/credits`,
          {},
          key
        );
        castList = [
          ...(epCredits.cast || []),
          ...(epCredits.guest_stars || []),
        ];
      } catch (err) {
        console.warn('[wos] Episode credits failed, falling back to show credits:', err);
      }
    }

    // Fallback to series/movie credits if episode credits empty
    if (castList.length === 0) {
      const credits = await this._fetchCredits(result.id, result.media_type, key);
      castList = credits.cast || [];
    }

    const cast = castList.slice(0, 35).map((person) => {
      const character = person.character || person.roles?.[0]?.character || '';
      const isChild = isChildRole(character);
      return {
        id: person.id,
        name: person.name,
        character,
        profilePath: person.profile_path,
        profileUrl: person.profile_path
          ? `${IMG_BASE}/w185${person.profile_path}`
          : null,
        profileUrlLarge: person.profile_path
          ? `${IMG_BASE}/h632${person.profile_path}`
          : null,
        order: person.order ?? 999,
        knownFor: '',
        isChildActor: isChild,
        tag: isChild ? (character.toLowerCase().includes('young') ? 'Young' : 'Child Actor') : null,
      };
    });

    return {
      title: result.title || result.name || fallbackTitle,
      id: result.id,
      type: result.media_type,
      alternates,
      cast,
    };
  }

  async _fallbackCast(normalized, candidates, year, type, season, episode, cacheKey) {
    const demo = this._matchDemoTitle(normalized);
    if (demo) {
      this._titleCache.set(cacheKey, demo);
      return demo;
    }
    const publicData = await this._fetchFreePublicCast(candidates, year, type, season, episode);
    if (publicData && publicData.cast?.length > 0) {
      this._titleCache.set(cacheKey, publicData);
      persistentCache.set('cast_' + cacheKey, publicData).catch(() => {});
      return publicData;
    }
    return null;
  }

  async getPersonDetails(personId, personName) {
    const idStr = String(personId || '');
    const cleanName = String(personName || '').trim();

    if (this._personCache.has(idStr)) {
      return this._personCache.get(idStr);
    }

    try {
      const persisted = await persistentCache.get('person_v2_' + idStr);
      if (persisted) {
        this._personCache.set(idStr, persisted);
        return persisted;
      }
    } catch (_) {}

    const key = await this.getApiKey();
    const hasValidKey = key && key !== 'YOUR_TMDB_API_KEY';

    // 1. If we have a TMDB API key, fetch real verified profile and credits
    if (hasValidKey) {
      try {
        let realPersonId = personId;

        // If ID is not a standard TMDB ID (> 10000) or if search by name is needed:
        if ((!realPersonId || Number(realPersonId) <= 10000) && cleanName) {
          const searchData = await this._get('/search/person', { query: cleanName }, key);
          const firstResult = searchData.results?.[0];
          if (firstResult && firstResult.id) {
            realPersonId = firstResult.id;
          }
        }

        if (realPersonId && Number(realPersonId) > 0) {
          const [person, creditsData, wikiHeight] = await Promise.all([
            this._get(`/person/${realPersonId}`, {}, key),
            this._get(`/person/${realPersonId}/combined_credits`, {}, key).catch(() => ({})),
            cleanName ? this._fetchWikipediaHeightCm(cleanName).catch(() => null) : Promise.resolve(null),
          ]);

          const birthDate = person.birthday ? new Date(person.birthday) : null;
          let age = null;
          if (birthDate && !isNaN(birthDate.getTime())) {
            const endDate = person.deathday ? new Date(person.deathday) : new Date();
            age = Math.floor((endDate - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
          }

          const allCastCredits = (creditsData.cast || []).filter(
            (c) => (c.title || c.name) && !c.character?.toLowerCase().includes('self')
          );

          const heightCm =
            wikiHeight ||
            extractHeightFromText(person.biography || '') ||
            (await this._fetchActorHeightCm(person.name, person.imdb_id || null));
          const stats = computeCareerStats(allCastCredits);

          // Filter and sort by popularity + vote count to surface truly famous works
          const rawCredits = [...allCastCredits]
            .sort((a, b) => {
              const scoreA = (b.popularity || 0) * 0.7 + (b.vote_count || 0) * 0.3;
              const scoreB = (a.popularity || 0) * 0.7 + (a.vote_count || 0) * 0.3;
              return scoreA - scoreB;
            })
            .slice(0, 12);

          const credits = rawCredits.map((c) => ({
            id: c.id,
            title: c.title || c.name,
            mediaType: c.media_type === 'tv' ? 'tv' : 'movie',
            role: c.character || 'Cast',
            year: c.release_date
              ? c.release_date.slice(0, 4)
              : c.first_air_date
              ? c.first_air_date.slice(0, 4)
              : '',
            rating: c.vote_average ? Math.round(c.vote_average * 10) / 10 : null,
            posterUrl: c.poster_path ? `${IMG_BASE}/w342${c.poster_path}` : null,
          }));

          const details = {
            id: person.id,
            name: person.name,
            biography: person.biography || '',
            birthday: person.birthday || null,
            deathday: person.deathday || null,
            age,
            heightCm,
            placeOfBirth: person.place_of_birth || null,
            imdbId: person.imdb_id || null,
            profileUrlLarge: person.profile_path
              ? `${IMG_BASE}/h632${person.profile_path}`
              : null,
            profileUrl: person.profile_path
              ? `${IMG_BASE}/w185${person.profile_path}`
              : null,
            knownForDepartment: person.known_for_department || 'Acting',
            stats,
            credits,
          };

          this._personCache.set(idStr, details);
          persistentCache.set('person_v2_' + idStr, details).catch(() => {});
          return details;
        }
      } catch (err) {
        console.warn('[wos] Failed to fetch live TMDB person details, falling back:', err.message);
      }
    }

    // 2. Demo data lookup by person ID
    if (DEMO_PERSONS[idStr]) {
      const demoPerson = JSON.parse(JSON.stringify(DEMO_PERSONS[idStr]));
      demoPerson.heightCm = await this._fetchActorHeightCm(
        demoPerson.name,
        demoPerson.imdbId || null,
        demoPerson.biography || ''
      );
      demoPerson.stats = computeCareerStats(demoPerson.credits || []);
      this._personCache.set(idStr, demoPerson);
      return demoPerson;
    }

    // 3. Keyless live person lookups (TVMaze / Wikidata + Wikipedia)
    if (idStr.startsWith('tvmaze:')) {
      const tvMazeDetails = await this._getTvMazePersonDetails(idStr.slice(7), cleanName);
      if (tvMazeDetails) {
        this._personCache.set(idStr, tvMazeDetails);
        persistentCache.set('person_v2_' + idStr, tvMazeDetails).catch(() => {});
        return tvMazeDetails;
      }
    }
    if (idStr.startsWith('wd:')) {
      const wdDetails = await this._getWikidataPersonDetails(idStr.slice(3), cleanName);
      if (wdDetails) {
        this._personCache.set(idStr, wdDetails);
        persistentCache.set('person_v2_' + idStr, wdDetails).catch(() => {});
        return wdDetails;
      }
    }

    // 4. Demo data lookup by actor name
    if (cleanName) {
      const lowerName = cleanName.toLowerCase();
      for (const p of Object.values(DEMO_PERSONS)) {
        if (p.name.toLowerCase() === lowerName || p.name.toLowerCase().includes(lowerName)) {
          const match = JSON.parse(JSON.stringify(p));
          match.heightCm = await this._fetchActorHeightCm(match.name, match.imdbId || null, match.biography || '');
          match.stats = computeCareerStats(match.credits || []);
          this._personCache.set(idStr, match);
          return match;
        }
      }

      // 5. Fallback TVMaze person search by name
      const byName = await this._searchTvMazePersonByName(cleanName);
      if (byName) {
        this._personCache.set(idStr, byName);
        persistentCache.set('person_v2_' + idStr, byName).catch(() => {});
        return byName;
      }
    }

    // 6. Clean fallback profile
    return this._createFallbackPerson(personId, personName);
  }

  async getKnownFor(personId, key) {
    try {
      const apiKey = key || (await this.getApiKey());
      if (!apiKey || apiKey === 'YOUR_TMDB_API_KEY') return '';

      const data = await this._get(`/person/${personId}/combined_credits`, {}, apiKey);
      const top = (data.cast || [])
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
        .slice(0, 3)
        .map((c) => c.title || c.name)
        .filter(Boolean);
      return top.join(', ');
    } catch {
      return '';
    }
  }

  _createFallbackPerson(personId, personName) {
    return {
      id: personId,
      name: personName || 'Actor',
      biography: `${personName || 'This actor'} appears in this production.`,
      birthday: null,
      deathday: null,
      age: null,
      placeOfBirth: null,
      imdbId: null,
      profileUrl: null,
      profileUrlLarge: null,
      knownForDepartment: 'Acting',
      credits: [],
    };
  }

  _normalizeMatchKey(raw) {
    return String(raw || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  _matchDemoTitle(rawTitle) {
    const normalized = this._normalizeMatchKey(rawTitle);
    if (normalized.length < 4) return null;
    for (const [k, v] of Object.entries(DEMO_TITLES)) {
      const normKey = this._normalizeMatchKey(k);
      if (normalized === normKey || normalized.includes(normKey) || (normalized.length >= 6 && normKey.includes(normalized))) {
        return JSON.parse(JSON.stringify(v));
      }
    }
    return null;
  }

  _scoreTitleResult(item, normalizedQuery, targetYear = null, targetType = null) {
    const itemTitle = this._normalizeMatchKey(item.title || item.name || '');
    const origTitle = this._normalizeMatchKey(item.original_title || item.original_name || '');
    let score = 0;

    if (itemTitle === normalizedQuery || origTitle === normalizedQuery) {
      score += 100;
    } else if (itemTitle.startsWith(normalizedQuery) || normalizedQuery.startsWith(itemTitle)) {
      score += 55;
    } else if (itemTitle.includes(normalizedQuery)) {
      score += 35;
    }

    const itemYearStr = (item.release_date || item.first_air_date || '').slice(0, 4);
    const itemYear = itemYearStr ? Number(itemYearStr) : null;
    if (targetYear && itemYear) {
      if (itemYear === Number(targetYear)) score += 45;
      else if (Math.abs(itemYear - Number(targetYear)) <= 1) score += 18;
    }
    if (targetType && item.media_type === targetType) {
      score += 15;
    }
    if (item.poster_path) score += 8;

    const votes = Number(item.vote_count || 0);
    const pop = Number(item.popularity || 0);
    score += Math.min(60, Math.log10(votes + 1) * 16) + Math.min(40, pop * 0.45);
    return score;
  }

  _rankSearchResults(results, query, year, type) {
    const normalizedQuery = this._normalizeMatchKey(query);
    const unique = new Map();
    for (const item of results) {
      if (!item?.id) continue;
      const mType = item.media_type === 'tv' || item.media_type === 'movie'
        ? item.media_type
        : (type === 'tv' || type === 'movie' ? type : (item.first_air_date && !item.release_date ? 'tv' : 'movie'));
      const key = `${mType}:${item.id}`;
      if (!unique.has(key)) {
        unique.set(key, { ...item, media_type: mType });
      }
    }

    const scored = Array.from(unique.values()).sort(
      (a, b) => this._scoreTitleResult(b, normalizedQuery, year, type) - this._scoreTitleResult(a, normalizedQuery, year, type)
    );
    if (scored.length === 0) return null;

    const best = scored[0];
    const alternates = scored.slice(1, 4).map((r) => ({
      id: r.id,
      title: r.title || r.name,
      type: r.media_type,
      year: (r.release_date || r.first_air_date || '').slice(0, 4) || null,
    }));
    return { best, alternates };
  }

  async _searchTitle(query, year, type, apiKey) {
    const collected = [];
    if (type === 'movie' || type === 'tv') {
      const data = await this._get(
        `/search/${type}`,
        { query, ...(year ? { year } : {}) },
        apiKey
      );
      if (data.results?.length) {
        collected.push(...data.results.map((r) => ({ ...r, media_type: type })));
      } else if (year) {
        const retryNoYear = await this._get(`/search/${type}`, { query }, apiKey);
        if (retryNoYear.results?.length) {
          collected.push(...retryNoYear.results.map((r) => ({ ...r, media_type: type })));
        }
      }
    }

    // Also pull /search/multi if typed search yielded < 2 candidates or none, so remakes / cross-media hits surface
    if (collected.length < 2) {
      const multi = await this._get('/search/multi', { query }, apiKey);
      const valid = (multi.results || []).filter((r) => r.media_type === 'movie' || r.media_type === 'tv');
      collected.push(...valid);
    }

    return this._rankSearchResults(collected, query, year, type);
  }

  async _fetchCredits(titleId, type, apiKey) {
    const endpoint =
      type === 'tv'
        ? `/tv/${titleId}/aggregate_credits`
        : `/movie/${titleId}/credits`;
    return this._get(endpoint, {}, apiKey);
  }

  async _get(path, params = {}, apiKey) {
    const url = new URL(`${BASE}${path}`);
    const isBearerToken = typeof apiKey === 'string' && apiKey.startsWith('eyJ');
    if (!isBearerToken) {
      url.searchParams.set('api_key', apiKey);
    }
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);
    let res;
    try {
      res = await fetch(url.toString(), {
        headers: isBearerToken ? { Authorization: `Bearer ${apiKey}` } : undefined,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }
    if (!res.ok) {
      throw new Error(`TMDB HTTP ${res.status}: ${res.statusText}`);
    }
    return res.json();
  }

  // ─── Keyless Live Fallbacks (TVMaze + Wikidata + Wikipedia) ──────────────

  _getQueryCandidates(rawTitle) {
    const full = String(rawTitle || '').trim();
    if (!full) return [];
    const seen = new Set([full]);
    const list = [full];

    const parts = full.split(/\s*(?:\||—|–| - |: )\s*/);
    if (parts.length > 1) {
      const prefix = parts[0].trim();
      if (prefix.length >= 2 && !seen.has(prefix)) {
        seen.add(prefix);
        list.push(prefix);
      }
    }
    return list;
  }

  async _fetchJson(url, timeoutMs = 6000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async _fetchFreePublicCast(candidates, year, type, season = null, episode = null) {
    for (const query of candidates) {
      if (type === 'movie') {
        const wd = await this._searchWikidataCast(query, 'movie');
        if (wd?.cast?.length) return wd;
        const tvm = await this._searchTvMazeCast(query, season, episode);
        if (tvm?.cast?.length) return tvm;
      } else {
        const tvm = await this._searchTvMazeCast(query, season, episode);
        if (tvm?.cast?.length) return tvm;
        const wd = await this._searchWikidataCast(query, type);
        if (wd?.cast?.length) return wd;
      }
    }
    return null;
  }

  async _searchTvMazeCast(query, season = null, episode = null) {
    let show = await this._fetchJson(
      `https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(query)}&embed=cast`
    );
    if (!show) {
      const results = await this._fetchJson(
        `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
      );
      const firstId = results?.[0]?.show?.id;
      if (firstId) {
        show = await this._fetchJson(`https://api.tvmaze.com/shows/${firstId}?embed=cast`);
      }
    }
    if (!show?.id) return null;

    let rawCast = Array.isArray(show._embedded?.cast) ? show._embedded.cast : [];

    // Include episode guest cast when specific season/episode are known
    if (season && episode) {
      const ep = await this._fetchJson(
        `https://api.tvmaze.com/shows/${show.id}/episodebynumber?season=${season}&number=${episode}`
      );
      if (ep?.id) {
        const guest = await this._fetchJson(`https://api.tvmaze.com/episodes/${ep.id}/guestcast`);
        if (Array.isArray(guest) && guest.length > 0) {
          const seenIds = new Set(rawCast.map((c) => c.person?.id).filter(Boolean));
          for (const g of guest) {
            if (g.person?.id && !seenIds.has(g.person.id)) {
              rawCast.push(g);
              seenIds.add(g.person.id);
            }
          }
        }
      }
    }

    const cast = rawCast
      .filter((entry) => entry?.person?.name)
      .slice(0, 35)
      .map((entry, idx) => {
        const p = entry.person;
        const character = entry.character?.name || '';
        const imgMedium = ensureHttps(p.image?.medium || entry.character?.image?.medium || null);
        const imgOrig = ensureHttps(p.image?.original || entry.character?.image?.original || imgMedium);
        const isChild = isChildRole(character);
        return {
          id: `tvmaze:${p.id}`,
          name: p.name,
          character,
          profilePath: null,
          profileUrl: imgMedium,
          profileUrlLarge: imgOrig,
          order: idx,
          knownFor: show.name || '',
          birthday: p.birthday || null,
          deathday: p.deathday || null,
          age: computeAge(p.birthday, p.deathday),
          placeOfBirth: p.country?.name || null,
          isChildActor: isChild,
          tag: isChild ? (character.toLowerCase().includes('young') ? 'Young' : 'Child Actor') : null,
        };
      });

    if (cast.length === 0) return null;

    return {
      title: show.name || query,
      id: `tvmaze-${show.id}`,
      type: 'tv',
      cast,
    };
  }

  async _getTvMazePersonDetails(personId, fallbackName) {
    const idNum = Number(personId);
    if (!idNum) return null;
    const [person, credits] = await Promise.all([
      this._fetchJson(`https://api.tvmaze.com/people/${idNum}`),
      this._fetchJson(`https://api.tvmaze.com/people/${idNum}/castcredits?embed[]=show&embed[]=character`),
    ]);
    if (!person?.name) return null;

    const seenShows = new Set();
    const allShowCredits = (Array.isArray(credits) ? credits : [])
      .map((c) => {
        const show = c._embedded?.show;
        if (!show?.id || seenShows.has(show.id)) return null;
        seenShows.add(show.id);
        return {
          id: show.id,
          title: show.name,
          mediaType: 'tv',
          role: c._embedded?.character?.name || 'Cast',
          year: show.premiered ? show.premiered.slice(0, 4) : '',
          rating: show.rating?.average ? Math.round(show.rating.average * 10) / 10 : null,
          posterUrl: ensureHttps(show.image?.medium || null),
          popularity: show.weight || 0,
        };
      })
      .filter(Boolean);

    const mappedCredits = [...allShowCredits]
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 12);

    const [wikiBio, heightCm] = await Promise.all([
      this._fetchWikipediaSummary(person.name),
      this._fetchActorHeightCm(person.name, null),
    ]);

    return {
      id: `tvmaze:${person.id}`,
      name: person.name || fallbackName || 'Actor',
      biography: wikiBio || `${person.name} is an actor featured in TV credits including ${mappedCredits.slice(0, 3).map((c) => c.title).join(', ') || 'this series'}.`,
      birthday: person.birthday || null,
      deathday: person.deathday || null,
      age: computeAge(person.birthday, person.deathday),
      heightCm,
      placeOfBirth: person.country?.name || null,
      imdbId: null,
      profileUrl: ensureHttps(person.image?.medium || null),
      profileUrlLarge: ensureHttps(person.image?.original || person.image?.medium || null),
      knownForDepartment: 'Acting',
      stats: computeCareerStats(allShowCredits),
      credits: mappedCredits,
    };
  }

  async _searchTvMazePersonByName(name) {
    const results = await this._fetchJson(
      `https://api.tvmaze.com/search/people?q=${encodeURIComponent(name)}`
    );
    const first = results?.[0]?.person;
    if (!first?.id) return null;
    return this._getTvMazePersonDetails(first.id, name);
  }

  async _searchWikidataCast(query, typeHint = null) {
    const search = await this._fetchJson(
      `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=en&limit=6&format=json&origin=*`
    );
    const ids = (search?.search || []).map((item) => item.id).filter(Boolean);
    if (ids.length === 0) return null;

    const entitiesResp = await this._fetchJson(
      `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.join('|')}&props=labels|descriptions|claims&languages=en&format=json&origin=*`
    );
    const entities = entitiesResp?.entities || {};

    const FILM_QIDS = new Set(['Q11424', 'Q24862', 'Q202866', 'Q506240']);
    const TV_QIDS = new Set(['Q5398426', 'Q1259759', 'Q117467246', 'Q21191270']);

    let chosen = null;
    for (const id of ids) {
      const ent = entities[id];
      if (!ent?.claims?.P161?.length) continue;
      const instanceIds = (ent.claims.P31 || [])
        .map((c) => c?.mainsnak?.datavalue?.value?.id)
        .filter(Boolean);
      const isFilm = instanceIds.some((q) => FILM_QIDS.has(q));
      const isTv = instanceIds.some((q) => TV_QIDS.has(q));
      if (typeHint === 'movie' && !isFilm) continue;
      if (typeHint === 'tv' && !isTv) continue;
      if (isFilm || isTv) {
        chosen = { ent, mediaType: isTv ? 'tv' : 'movie' };
        break;
      }
    }
    if (!chosen) {
      for (const id of ids) {
        const ent = entities[id];
        if (ent?.claims?.P161?.length) {
          chosen = { ent, mediaType: typeHint === 'tv' ? 'tv' : 'movie' };
          break;
        }
      }
    }
    if (!chosen) return null;

    const castClaims = (chosen.ent.claims.P161 || []).slice(0, 24);
    const actorIds = [];
    const roleIdByActor = new Map();
    const roleIds = new Set();

    for (const claim of castClaims) {
      const actorId = claim?.mainsnak?.datavalue?.value?.id;
      if (!actorId) continue;
      actorIds.push(actorId);
      const roleQid = claim?.qualifiers?.P453?.[0]?.datavalue?.value?.id;
      if (roleQid) {
        roleIdByActor.set(actorId, roleQid);
        roleIds.add(roleQid);
      }
    }
    if (actorIds.length === 0) return null;

    const allIdsToFetch = Array.from(new Set([...actorIds, ...Array.from(roleIds).slice(0, 24)]));
    const detailsResp = await this._fetchJson(
      `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${allIdsToFetch.slice(0, 48).join('|')}&props=labels|descriptions|claims&languages=en&format=json&origin=*`
    );
    const detailMap = detailsResp?.entities || {};

    const cast = actorIds
      .map((actorId, idx) => {
        const actor = detailMap[actorId];
        const actorName = actor?.labels?.en?.value;
        if (!actorName) return null;

        const roleQid = roleIdByActor.get(actorId);
        const character = roleQid ? detailMap[roleQid]?.labels?.en?.value || '' : '';
        const imageFile = actor?.claims?.P18?.[0]?.mainsnak?.datavalue?.value || null;
        const profileUrl = imageFile
          ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(imageFile.replace(/ /g, '_'))}?width=240`
          : null;
        const profileUrlLarge = imageFile
          ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(imageFile.replace(/ /g, '_'))}?width=500`
          : null;
        const rawDob = actor?.claims?.P569?.[0]?.mainsnak?.datavalue?.value?.time || null;
        const birthday = parseWikidataDate(rawDob);
        const imdbId = actor?.claims?.P345?.[0]?.mainsnak?.datavalue?.value || null;
        const isChild = isChildRole(character);

        return {
          id: `wd:${actorId}`,
          name: actorName,
          character,
          profilePath: null,
          profileUrl,
          profileUrlLarge,
          order: idx,
          knownFor: chosen.ent.labels?.en?.value || query,
          birthday,
          age: computeAge(birthday, null),
          imdbId,
          isChildActor: isChild,
          tag: isChild ? (character.toLowerCase().includes('young') ? 'Young' : 'Child Actor') : null,
        };
      })
      .filter(Boolean);

    if (cast.length === 0) return null;

    return {
      title: chosen.ent.labels?.en?.value || query,
      id: `wd-${chosen.ent.id}`,
      type: chosen.mediaType,
      cast,
    };
  }

  async _getWikidataPersonDetails(qid, fallbackName) {
    if (!/^Q\d+$/i.test(qid)) return null;
    const resp = await this._fetchJson(
      `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&props=labels|descriptions|claims|sitelinks&languages=en&format=json&origin=*`
    );
    const ent = resp?.entities?.[qid];
    if (!ent) return null;

    const name = ent.labels?.en?.value || fallbackName || 'Actor';
    const imageFile = ent.claims?.P18?.[0]?.mainsnak?.datavalue?.value || null;
    const birthday = parseWikidataDate(ent.claims?.P569?.[0]?.mainsnak?.datavalue?.value?.time || null);
    const deathday = parseWikidataDate(ent.claims?.P570?.[0]?.mainsnak?.datavalue?.value?.time || null);
    const imdbId = ent.claims?.P345?.[0]?.mainsnak?.datavalue?.value || null;
    const heightCm = parseWikidataHeightCm(ent.claims?.P2048?.[0]);
    const wikiTitle = ent.sitelinks?.enwiki?.title || name;
    const wikiBio = await this._fetchWikipediaSummary(wikiTitle);

    return {
      id: `wd:${qid}`,
      name,
      biography: wikiBio || ent.descriptions?.en?.value || `${name} is an actor.`,
      birthday,
      deathday,
      age: computeAge(birthday, deathday),
      heightCm,
      placeOfBirth: null,
      imdbId,
      profileUrl: imageFile
        ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(imageFile.replace(/ /g, '_'))}?width=240`
        : null,
      profileUrlLarge: imageFile
        ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(imageFile.replace(/ /g, '_'))}?width=500`
        : null,
      knownForDepartment: 'Acting',
      credits: [],
    };
  }

  async _fetchWikipediaHeightCm(actorName) {
    if (!actorName) return null;
    const data = await this._fetchJson(
      `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvsection=0&redirects=1&titles=${encodeURIComponent(actorName)}&format=json&origin=*`,
      2600
    );
    const pages = data?.query?.pages || {};
    const firstPage = Object.values(pages)[0];
    const wikitext = firstPage?.revisions?.[0]?.['*'] || firstPage?.revisions?.[0]?.slots?.main?.['*'] || '';
    return wikitext ? extractHeightFromWikitext(wikitext) : null;
  }

  async _fetchActorHeightCm(actorName, imdbId = null, biography = '') {
    const bioHeight = extractHeightFromText(biography);
    if (bioHeight) return bioHeight;

    // Run Wikidata SPARQL (by IMDb ID), Wikipedia section-0 infobox, and Wikidata entity search in parallel
    const tasks = [];

    if (imdbId && /^nm\d+$/.test(imdbId)) {
      const sparql = `SELECT ?m WHERE { ?item wdt:P345 "${imdbId}" . ?item p:P2048/psn:P2048/wikibase:quantityAmount ?m . } LIMIT 1`;
      tasks.push(
        this._fetchJson(
          `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`,
          2600
        ).then((data) => {
          const meters = Number(data?.results?.bindings?.[0]?.m?.value);
          const cm = Number.isFinite(meters) ? Math.round(meters * 100) : null;
          return cm && cm >= 100 && cm <= 240 ? cm : null;
        })
      );
    }

    if (actorName) {
      tasks.push(this._fetchWikipediaHeightCm(actorName));
      tasks.push(
        this._fetchJson(
          `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(actorName)}&language=en&limit=4&format=json&origin=*`,
          2600
        ).then(async (search) => {
          const ids = (search?.search || []).map((r) => r.id).filter(Boolean);
          if (ids.length === 0) return null;
          const entitiesResp = await this._fetchJson(
            `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.join('|')}&props=claims&format=json&origin=*`,
            2600
          );
          const entities = entitiesResp?.entities || {};
          for (const id of ids) {
            const claims = entities[id]?.claims;
            if (!claims?.P2048?.[0]) continue;
            const isHuman = (claims.P31 || []).some((c) => c?.mainsnak?.datavalue?.value?.id === 'Q5');
            if (!isHuman) continue;
            const cm = parseWikidataHeightCm(claims.P2048[0]);
            if (cm) return cm;
          }
          return null;
        })
      );
    }

    if (tasks.length === 0) return null;
    const results = await Promise.allSettled(tasks);
    for (const r of results) {
      if (r.status === 'fulfilled' && r.value) return r.value;
    }
    return null;
  }

  async _fetchWikipediaSummary(title) {
    if (!title) return '';
    const data = await this._fetchJson(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`,
      4500
    );
    return data?.extract || '';
  }
}

function ensureHttps(url) {
  if (!url) return null;
  return String(url).replace(/^http:\/\//i, 'https://');
}

function computeAge(birthday, deathday = null) {
  if (!birthday) return null;
  const birthDate = new Date(birthday);
  if (isNaN(birthDate.getTime())) return null;
  const endDate = deathday ? new Date(deathday) : new Date();
  if (isNaN(endDate.getTime())) return null;
  return Math.floor((endDate - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
}

function parseWikidataDate(timeStr) {
  if (!timeStr) return null;
  const match = String(timeStr).match(/\+?(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const month = match[2] === '00' ? '01' : match[2];
  const day = match[3] === '00' ? '01' : match[3];
  return `${match[1]}-${month}-${day}`;
}

function parseWikidataHeightCm(claim) {
  const val = claim?.mainsnak?.datavalue?.value;
  const amount = Number(String(val?.amount || '').replace(/^\+/, ''));
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unitUrl = String(val?.unit || '');
  let cm = null;
  if (unitUrl.endsWith('/Q174728')) cm = amount; // centimetre
  else if (unitUrl.endsWith('/Q11573')) cm = amount * 100; // metre
  else if (unitUrl.endsWith('/Q3710')) cm = amount * 30.48; // foot
  else if (unitUrl.endsWith('/Q218593')) cm = amount * 2.54; // inch
  else if (amount >= 100 && amount <= 240) cm = amount;
  else if (amount >= 1.0 && amount <= 2.4) cm = amount * 100;
  const rounded = cm ? Math.round(cm) : null;
  return rounded && rounded >= 100 && rounded <= 240 ? rounded : null;
}

const TMDB_GENRES = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10765: 'Sci-Fi & Fantasy',
};

function validateHumanHeightCm(cm) {
  const rounded = cm ? Math.round(cm) : null;
  return rounded && rounded >= 100 && rounded <= 240 ? rounded : null;
}

function extractHeightFromText(text) {
  if (!text) return null;
  const s = String(text);

  // e.g. 1.78 m or 1.78m
  const mMatch = s.match(/\b([12]\.\d{2})\s*m(?:eters?|etres?)?\b/i);
  if (mMatch) return validateHumanHeightCm(parseFloat(mMatch[1]) * 100);

  // e.g. 178 cm
  const cmMatch = s.match(/\b(1[4-9]\d|2[0-3]\d)\s*cm\b/i);
  if (cmMatch) return validateHumanHeightCm(parseInt(cmMatch[1], 10));

  // e.g. 5 ft 10 in, 5' 10", 5′10″, 5 feet 10 inches
  const ftInMatch = s.match(/\b([4-7])\s*(?:ft|feet|'|′)\s*(?:(\d{1,2})(?:\s*(?:in|inches|"|″))?)?\b/i);
  if (ftInMatch && (/ft|feet|'|′/i.test(ftInMatch[0]))) {
    const feet = parseInt(ftInMatch[1], 10);
    const inches = ftInMatch[2] ? parseInt(ftInMatch[2], 10) : 0;
    if (inches >= 0 && inches <= 11) {
      return validateHumanHeightCm((feet * 12 + inches) * 2.54);
    }
  }
  return null;
}

function extractHeightFromWikitext(wikitext) {
  if (!wikitext) return null;
  const heightLineMatch = String(wikitext).match(/\|\s*height\s*=\s*([^\n\r]+)/i);
  if (!heightLineMatch) return null;
  const line = heightLineMatch[1];

  // Template: {{height|ft=5|in=10}} or {{height|m=1.78}} or {{height|cm=178}}
  const tmplFtIn = line.match(/\{\{\s*height\b[^}]*?\|ft\s*=\s*(\d)(?:[^}]*?\|in\s*=\s*([\d.]+))?/i);
  if (tmplFtIn) {
    const ft = parseFloat(tmplFtIn[1]);
    const inc = tmplFtIn[2] ? parseFloat(tmplFtIn[2]) : 0;
    return validateHumanHeightCm((ft * 12 + inc) * 2.54);
  }
  const tmplCm = line.match(/\{\{\s*height\b[^}]*?\|cm\s*=\s*([\d.]+)/i);
  if (tmplCm) return validateHumanHeightCm(parseFloat(tmplCm[1]));
  const tmplM = line.match(/\{\{\s*height\b[^}]*?\|m\s*=\s*([\d.]+)/i);
  if (tmplM) return validateHumanHeightCm(parseFloat(tmplM[1]) * 100);

  // Template: {{convert|5|ft|10|in|cm}} or {{convert|1.78|m|ftin}}
  const convFtIn = line.match(/\{\{\s*convert\|(\d+)\|ft\|([\d.]+)\|in/i);
  if (convFtIn) return validateHumanHeightCm((parseInt(convFtIn[1], 10) * 12 + parseFloat(convFtIn[2])) * 2.54);
  const convM = line.match(/\{\{\s*convert\|([\d.]+)\|m\b/i);
  if (convM) return validateHumanHeightCm(parseFloat(convM[1]) * 100);
  const convCm = line.match(/\{\{\s*convert\|([\d.]+)\|cm\b/i);
  if (convCm) return validateHumanHeightCm(parseFloat(convCm[1]));

  return extractHeightFromText(line);
}

function computeCareerStats(rawCredits = []) {
  if (!Array.isArray(rawCredits) || rawCredits.length === 0) return null;
  const seen = new Set();
  let movieCount = 0;
  let tvCount = 0;
  let ratingSum = 0;
  let ratingCount = 0;
  const years = [];
  const genreCounts = new Map();

  for (const item of rawCredits) {
    const type = item.media_type === 'tv' || item.mediaType === 'tv' ? 'tv' : 'movie';
    const key = `${type}:${item.id || item.title || item.name}`;
    if (seen.has(key)) continue;
    seen.add(key);

    if (type === 'tv') tvCount++;
    else movieCount++;

    const score = Number(item.vote_average ?? item.rating);
    if (Number.isFinite(score) && score > 0) {
      ratingSum += score;
      ratingCount++;
    }

    if (Array.isArray(item.genre_ids)) {
      for (const gid of item.genre_ids) {
        const gName = TMDB_GENRES[gid];
        if (gName) genreCounts.set(gName, (genreCounts.get(gName) || 0) + 1);
      }
    }

    const yStr = String(item.release_date || item.first_air_date || item.year || '').slice(0, 4);
    const yNum = Number(yStr);
    if (Number.isInteger(yNum) && yNum >= 1920 && yNum <= 2035) {
      years.push(yNum);
    }
  }

  const totalCredits = movieCount + tvCount;
  if (totalCredits === 0) return null;

  const moviePct = Math.round((movieCount / totalCredits) * 100);
  const tvPct = 100 - moviePct;
  const avgRating = ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : null;
  const topGenres = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);

  let firstYear = null;
  let latestYear = null;
  let timeline = [];
  if (years.length > 0) {
    firstYear = Math.min(...years);
    latestYear = Math.max(...years);
    const buckets = 6;
    const span = Math.max(1, latestYear - firstYear + 1);
    const counts = new Array(buckets).fill(0);
    for (const y of years) {
      const idx = Math.min(buckets - 1, Math.floor(((y - firstYear) / span) * buckets));
      counts[idx]++;
    }
    const maxCount = Math.max(1, ...counts);
    timeline = counts.map((count, idx) => {
      const startY = Math.round(firstYear + (idx * span) / buckets);
      const endY = Math.round(firstYear + ((idx + 1) * span) / buckets - (idx < buckets - 1 ? 1 : 0));
      return {
        label: startY === endY ? String(startY) : `${startY}–${endY}`,
        count,
        pct: Math.round((count / maxCount) * 100),
      };
    });
  }

  return {
    totalCredits,
    movieCount,
    tvCount,
    moviePct,
    tvPct,
    avgRating,
    topGenres,
    firstYear,
    latestYear,
    timeline,
  };
}

function isChildRole(character) {
  if (!character) return false;
  return /(?:young|child|kid|baby|boy|girl|\(age|\bteen\b|junior|jr\.)/i.test(character);
}
