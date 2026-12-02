import type { Metadata } from "next";
import { Jornada } from "@/components/jornada/Jornada";

export const metadata: Metadata = { title: "Plano de patrocínio da sua entidade" };

export default function Detentor() {
  return <Jornada />;
}
