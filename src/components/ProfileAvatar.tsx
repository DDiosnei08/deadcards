import { Card } from "./Card";
import { profilePlayer, type ProfileCard } from "../lib/profile";

/** Miniatura da carta completa, sem receber imagens novas. O recorte contém o brilho da carta na área do avatar. */
export function ProfileAvatar({ name, image, card, size = 32 }: { name: string; image: string | null; card?: ProfileCard | null; size?: number }) {
  if (card) {
    const scale = size / 430;
    return <span aria-hidden="true" className="relative inline-block shrink-0 overflow-hidden align-middle" style={{ width: size, height: size }}>
      <span className="pointer-events-none absolute top-0 block w-[295px] origin-top-left" style={{ left: (size - 295 * scale) / 2, transform: `scale(${scale})` }}><Card player={profilePlayer(card)} /></span>
    </span>;
  }
  return image ? <img src={image} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
    : <span aria-hidden="true" className="flex shrink-0 items-center justify-center rounded-full bg-zinc-700 text-sm font-bold text-white" style={{ width: size, height: size }}>{name.charAt(0).toUpperCase()}</span>;
}
