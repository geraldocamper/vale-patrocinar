import type { Metadata } from "next";
import { Plano } from "@/components/plano/Plano";

export const metadata: Metadata = { title: "Plano de patrocínio" };

export default function PaginaPlano() {
  return <Plano />;
}
