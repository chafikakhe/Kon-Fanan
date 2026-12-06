import type { ReactElement, ReactNode } from "react";

type IslandItem = {
  label: string;
  icon: "user" | "book" | "layers" | "arrow";
} & ({ link: string } | { section: string });

export default function DynamicIslandNav(props: {
  items: IslandItem[];
  labels: { label: string; open: string; close: string; showAll: string };
  lang?: string;
  children: ReactNode;
}): ReactElement;
