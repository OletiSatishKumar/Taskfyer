import { usePathname } from "next/navigation";

// the static build serves pages as /login/, so drop that last slash before comparing
export default function usePath() {
  return usePathname().replace(/(.)\/$/, "$1");
}
