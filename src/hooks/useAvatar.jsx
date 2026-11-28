import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useCamera } from "./useCamera";

export const useAvatar = (user) => {
  const { takePhoto } = useCamera();
  const [version, setVersion] = useState(Date.now());
  const [existe, setExiste] = useState(true);

  const ruta = user ? `${user.id}/avatar.jpg` : null;

  const avatarUrl = ruta
    ? `${supabase.storage.from("avatars").getPublicUrl(ruta).data.publicUrl}?t=${version}`
    : null;

  const subirAvatar = async () => {
    const webPath = await takePhoto();
    const file = await (await fetch(webPath)).blob();

    const { error } = await supabase.storage
      .from("avatars")
      .upload(ruta, file, { upsert: true, contentType: "image/jpeg" });

    if (error) return alert(error.message);

    setExiste(true);
    setVersion(Date.now()); // evita que el navegador muestre la foto anterior
  };

  return { avatarUrl, existe, setExiste, subirAvatar };
};