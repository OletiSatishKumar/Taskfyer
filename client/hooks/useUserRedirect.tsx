"use cleint";
import { useUserContext } from "@/context/userContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const useRedirect = (redirect: string) => {
  const { user, authChecked } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    if (authChecked && (!user || !user.email)) {
      router.push(redirect);
    }

    // watch for changes to user, redirect, router
  }, [user, authChecked, redirect, router]);
};

export default useRedirect;
