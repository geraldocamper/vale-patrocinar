import type { Metadata } from "next";
import { JornadaEmpresa } from "@/components/empresa/JornadaEmpresa";

export const metadata: Metadata = { title: "Para empresas" };

export default function Empresa() {
  return <JornadaEmpresa />;
}
