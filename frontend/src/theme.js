import { useEffect, useState } from "react";

// Tema claro/escuro: lembra a escolha e, na primeira vez, segue o sistema
export function useTema() {
  const [tema, setTema] = useState(
    () =>
      localStorage.getItem("tema") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "escuro"
        : "claro"),
  );
  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    localStorage.setItem("tema", tema);
  }, [tema]);
  return [tema, setTema];
}
