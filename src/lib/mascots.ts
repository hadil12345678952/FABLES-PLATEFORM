// Mascot image resolver - returns the appropriate image for each avatar type
export const MASCOT_IMAGES: Record<string, string> = {
  fox: "/images/mascots/fox.png",
  lion: "/images/mascots/lion.png",
  owl: "/images/mascots/owl.png",
  rabbit: "/images/mascots/rabbit.svg",
  bear: "/images/mascots/bear.svg",
  cat: "/images/mascots/cat.svg",
  dog: "/images/mascots/dog.svg",
  bird: "/images/mascots/bird.svg",
  panda: "/images/mascots/panda.svg",
  tiger: "/images/mascots/tiger.svg",
  teacher: "/images/mascots/teacher.svg",
};

export const MASCOT_EMOJI: Record<string, string> = {
  fox: "🦊",
  lion: "🦁",
  owl: "🦉",
  rabbit: "🐰",
  bear: "🐻",
  cat: "🐱",
  dog: "🐶",
  bird: "🐦",
  panda: "🐼",
  tiger: "🐯",
  teacher: "👩‍🏫",
};

export function getMascotImage(avatar: string | null | undefined): string | null {
  if (!avatar) return null;
  return MASCOT_IMAGES[avatar] || null;
}

export function getMascotEmoji(avatar: string | null | undefined): string {
  if (!avatar) return "📖";
  return MASCOT_EMOJI[avatar] || "📖";
}
