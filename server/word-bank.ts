import type { Difficulty } from "@shared/schema";
import { PRESET_CATEGORIES } from "@shared/schema";

type CategoryWords = {
  easy: string[];
  medium: string[];
  hard: string[];
};

const wordBank: Record<string, CategoryWords> = {
  "Movies": {
    easy: ["JAWS", "CARS", "SHREK", "FROZEN", "AVATAR", "ALIEN", "BRAVE", "UP", "MOANA", "COCO"],
    medium: ["TITANIC", "INCEPTION", "GLADIATOR", "BRAVEHEART", "SKYFALL", "DEADPOOL", "GUARDIANS", "IRON MAN", "ANT-MAN", "THOR"],
    hard: ["INTERSTELLAR", "SCHINDLERS LIST", "PULP FICTION", "THE GODFATHER", "CASABLANCA", "CITIZEN KANE", "APOCALYPSE NOW", "BLADE RUNNER", "THE MATRIX", "FIGHT CLUB"],
  },
  "TV Shows": {
    easy: ["FRIENDS", "LOST", "HOUSE", "BONES", "SUITS", "FARGO", "HACKS", "LOUIE", "MONK", "TAXI"],
    medium: ["THE OFFICE", "BREAKING BAD", "STRANGER THINGS", "THE CROWN", "GAME OF THRONES", "BROOKLYN NINE-NINE", "PARKS AND REC", "THE WIRE", "MAD MEN", "DEXTER"],
    hard: ["SCHITTS CREEK", "PEAKY BLINDERS", "THE HANDMAIDS TALE", "WESTWORLD", "BLACK MIRROR", "TRUE DETECTIVE", "SUCCESSION", "SEVERANCE", "YELLOWJACKETS", "THE BEAR"],
  },
  "Animals": {
    easy: ["DOG", "CAT", "BIRD", "FISH", "FROG", "DUCK", "BEAR", "LION", "DEER", "WOLF"],
    medium: ["ELEPHANT", "GIRAFFE", "DOLPHIN", "PENGUIN", "KANGAROO", "CHEETAH", "LEOPARD", "BUFFALO", "GORILLA", "PANTHER"],
    hard: ["PLATYPUS", "CHAMELEON", "CHINCHILLA", "AXOLOTL", "CAPYBARA", "ARMADILLO", "PORCUPINE", "SALAMANDER", "WOLVERINE", "NARWHAL"],
  },
  "Countries": {
    easy: ["USA", "CHINA", "JAPAN", "SPAIN", "ITALY", "FRANCE", "EGYPT", "INDIA", "BRAZIL", "CANADA"],
    medium: ["GERMANY", "AUSTRALIA", "PORTUGAL", "THAILAND", "VIETNAM", "COLOMBIA", "ARGENTINA", "SWEDEN", "FINLAND", "DENMARK"],
    hard: ["AZERBAIJAN", "KAZAKHSTAN", "LIECHTENSTEIN", "MOZAMBIQUE", "KYRGYZSTAN", "MADAGASCAR", "SWITZERLAND", "NETHERLANDS", "PHILIPPINES", "BANGLADESH"],
  },
  "Food & Drinks": {
    easy: ["PIZZA", "PASTA", "BREAD", "SALAD", "SOUP", "RICE", "CAKE", "APPLE", "GRAPE", "JUICE"],
    medium: ["HAMBURGER", "SANDWICH", "PANCAKES", "OMELETTE", "SMOOTHIE", "TACOS", "SUSHI", "RAMEN", "CURRY", "NOODLES"],
    hard: ["BOUILLABAISSE", "RATATOUILLE", "CROISSANT", "BRUSCHETTA", "GUACAMOLE", "QUESADILLA", "TIRAMISU", "CAPPUCCINO", "PROSCIUTTO", "GNOCCHI"],
  },
  "Sports": {
    easy: ["GOLF", "TENNIS", "SOCCER", "HOCKEY", "BOXING", "RUGBY", "SKIING", "POLO", "JUDO", "YOGA"],
    medium: ["BASEBALL", "FOOTBALL", "BASKETBALL", "SWIMMING", "WRESTLING", "VOLLEYBALL", "LACROSSE", "FENCING", "ARCHERY", "CYCLING"],
    hard: ["BADMINTON", "GYMNASTICS", "WATER POLO", "DECATHLON", "TRIATHLON", "PENTATHLON", "BOBSLED", "LUGE", "SKELETON", "BIATHLON"],
  },
  "Music": {
    easy: ["JAZZ", "ROCK", "BLUES", "SOUL", "FUNK", "DISCO", "METAL", "PUNK", "FOLK", "OPERA"],
    medium: ["CLASSICAL", "COUNTRY", "REGGAE", "HIP-HOP", "TECHNO", "GRUNGE", "GOSPEL", "SALSA", "SAMBA", "TANGO"],
    hard: ["SYMPHONIC", "ORCHESTRA", "ELECTRONIC", "BLUEGRASS", "PROGRESSIVE", "ALTERNATIVE", "PSYCHEDELIC", "INDUSTRIAL", "BAROQUE", "RENAISSANCE"],
  },
  "Technology": {
    easy: ["PHONE", "TABLET", "LAPTOP", "MOUSE", "EMAIL", "WIFI", "CLOUD", "DATA", "CODE", "APPS"],
    medium: ["COMPUTER", "INTERNET", "SOFTWARE", "HARDWARE", "DATABASE", "NETWORK", "BROWSER", "SERVER", "DIGITAL", "ANDROID"],
    hard: ["BLOCKCHAIN", "ARTIFICIAL", "ALGORITHM", "ENCRYPTION", "CYBERSECURITY", "VIRTUALIZATION", "MICROPROCESSOR", "CRYPTOCURRENCY", "SEMICONDUCTOR", "NANOTECHNOLOGY"],
  },
  "Famous People": {
    easy: ["ELVIS", "MADONNA", "OPRAH", "BEYONCE", "DRAKE", "ADELE", "PRINCE", "CHER", "BONO", "SHAKIRA"],
    medium: ["EINSTEIN", "NEWTON", "DARWIN", "TESLA", "EDISON", "PICASSO", "GANDHI", "MANDELA", "LINCOLN", "NAPOLEON"],
    hard: ["MICHELANGELO", "SHAKESPEARE", "BEETHOVEN", "CLEOPATRA", "ALEXANDER", "ARISTOTLE", "ARCHIMEDES", "COPERNICUS", "GALILEO", "HIPPOCRATES"],
  },
  "Books": {
    easy: ["DUNE", "IT", "EMMA", "HOLES", "MATILDA", "SHILOH", "HOOT", "CARRIE", "CUJO", "MISERY"],
    medium: ["DRACULA", "FRANKENSTEIN", "HAMLET", "MACBETH", "OTHELLO", "BELOVED", "INFERNO", "LOLITA", "REBECCA", "ULYSSES"],
    hard: ["MOBY DICK", "GREAT EXPECTATIONS", "PRIDE AND PREJUDICE", "WUTHERING HEIGHTS", "CRIME AND PUNISHMENT", "WAR AND PEACE", "LES MISERABLES", "DON QUIXOTE", "THE ODYSSEY", "THE ILIAD"],
  },
};

const usedWords = new Map<string, Set<string>>();

export function getRandomWord(category: string, difficulty: Difficulty, roomId: string): { word: string; category: string } {
  const normalizedCategory = PRESET_CATEGORIES.find(
    c => c.toLowerCase() === category.toLowerCase()
  ) || category;
  
  const categoryWords = wordBank[normalizedCategory];
  if (!categoryWords) {
    const randomCategory = PRESET_CATEGORIES[Math.floor(Math.random() * PRESET_CATEGORIES.length)];
    return getRandomWord(randomCategory, difficulty, roomId);
  }

  const words = categoryWords[difficulty];
  if (!words || words.length === 0) {
    return getRandomWord(normalizedCategory, "medium", roomId);
  }

  const roomUsedKey = `${roomId}-${normalizedCategory}-${difficulty}`;
  if (!usedWords.has(roomUsedKey)) {
    usedWords.set(roomUsedKey, new Set());
  }
  const used = usedWords.get(roomUsedKey)!;

  const availableWords = words.filter(w => !used.has(w));
  
  if (availableWords.length === 0) {
    used.clear();
    const word = words[Math.floor(Math.random() * words.length)];
    used.add(word);
    return { word, category: normalizedCategory };
  }

  const word = availableWords[Math.floor(Math.random() * availableWords.length)];
  used.add(word);
  
  return { word, category: normalizedCategory };
}

export function clearRoomWordHistory(roomId: string): void {
  for (const key of usedWords.keys()) {
    if (key.startsWith(`${roomId}-`)) {
      usedWords.delete(key);
    }
  }
}
