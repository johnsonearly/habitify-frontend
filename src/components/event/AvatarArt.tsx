import { useMemo } from "react";

import Art from "./Art";
import { AVATAR_SIZE, SCENE_SIZE, avatar, avatarScene, type AvatarMood } from "./art/avatar";
import type { AvatarLook } from "../../types";

interface Props {
  look: AvatarLook;
  mood?: AvatarMood;
  /** In its place, instead of on its own. */
  scene?: boolean;
  still?: boolean;
  label?: string;
  className?: string;
}

/** Someone's character. All of them are the same size, so they can stand next to each other. */
export default function AvatarArt({ look, mood, scene = false, ...rest }: Props) {
  const key = JSON.stringify(look);
  const parts = useMemo(() => (scene ? avatarScene : avatar)(JSON.parse(key) as AvatarLook, mood), [key, mood, scene]);
  return <Art parts={parts} sizeOf={scene ? SCENE_SIZE : AVATAR_SIZE} {...rest} />;
}
