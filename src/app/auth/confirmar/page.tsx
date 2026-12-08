"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Convites enviados pela administração chegam com o token no fragmento (#) da URL.
export default function Confirmar() {
  const [msg, setMsg] = useState("Confirmando seu acesso…");
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const next = new URLSearchParams(window.location.search).get("next") ?? "/painel";
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (!access_token || !refresh_token) {
      Promise.resolve().then(() => setMsg("Link inválido ou expirado. Peça um novo convite à liderança."));
      return;
    }
    createClient()
      .auth.setSession({ access_token, refresh_token })
      .then(({ error }) => {
        if (error) setMsg("Link inválido ou expirado. Peça um novo convite à liderança.");
        else window.location.replace(next.startsWith("/") ? `${next}?boas-vindas=1` : "/painel");
      });
  }, []);
  return <p role="status" className="p-10 text-center text-lg">{msg}</p>;
}
