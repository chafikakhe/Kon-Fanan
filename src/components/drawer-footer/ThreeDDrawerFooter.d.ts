import type { ReactElement } from "react";

interface Destination {
  label: string;
  link: string;
  lang?: string;
}

type Group = "studio" | "library" | "social";

interface DrawerFooterProps {
  word: string;
  letterText: string;
  introduction: string;
  actionLabel: string;
  contact: string;
  brandLink: Destination;
  artworkLink: Destination;
  links: (Destination & { group: Group })[];
  headings: Partial<Record<Group, string>>;
  location: { detail: string };
  bottomLinks: Destination[];
  copyright: string;
  labels: { drawer: string; open: string; closed: string; help: string };
}

export default function ThreeDDrawerFooter(
  props: DrawerFooterProps,
): ReactElement;
