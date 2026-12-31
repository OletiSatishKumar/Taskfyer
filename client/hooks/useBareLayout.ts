import { useUserContext } from "@/context/userContext";
import { isAuthRoute } from "@/utils/routes";
import { usePathname } from "next/navigation";

// full-screen pages without the app sidebar and header:
// signed-out pages, and the landing page shown at "/" to visitors
export default function useBareLayout() {
  const pathname = usePathname();
  const { user } = useUserContext();
  return isAuthRoute(pathname) || (pathname === "/" && !user._id);
}
