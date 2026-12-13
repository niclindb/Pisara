import { permanentRedirect } from "next/navigation";

// My topics merged into Topics (/explore) on Dec 13, 2026. Old links land there.
export default function MyTopicsPage() {
  permanentRedirect("/explore");
}
