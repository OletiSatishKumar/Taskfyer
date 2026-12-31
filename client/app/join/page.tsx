"use client";
import { useEvents } from "@/context/eventsContext";
import { useUserContext } from "@/context/userContext";
import useRedirect from "@/hooks/useUserRedirect";
import { API, errorMessage } from "@/utils/api";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useCallback, useEffect, useState } from "react";

interface Invite {
  projectId: string;
  name: string;
  description: string;
  invitedBy: string;
  alreadyMember: boolean;
  pending: boolean;
}

function JoinPage() {
  const token = useSearchParams().get("token") ?? "";
  const userId = useUserContext().user._id;
  const router = useRouter();
  const listen = useEvents();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [error, setError] = useState("");

  // remember the link, so logging in brings the visitor back here
  useEffect(() => {
    sessionStorage.setItem("afterLogin", `/join?token=${token}`);
  }, [token]);
  useRedirect("/login");

  const load = useCallback(() => {
    axios
      .get(`${API}/invites/${token}`)
      .then((res) => setInvite(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [token]);

  useEffect(() => {
    if (!userId) return;
    sessionStorage.removeItem("afterLogin");
    load();
    // the owner's approval arrives as a notification
    return listen((event) => {
      if (event.type === "notification" || event.type === "connected") load();
    });
  }, [userId, load, listen]);

  const accept = async () => {
    try {
      const res = await axios.post(`${API}/invites/${token}/accept`);
      if (res.data.status === "member") router.push(`/projects/view?id=${res.data.projectId}`);
      else load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <div className="card w-full max-w-md p-8 text-center">
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {!error && !invite && <p className="text-sm text-slate-500">Loading invitation…</p>}
        {!error && invite && (
          <>
            <p className="text-sm text-slate-500">
              {invite.alreadyMember ? "You're already a member of" : `${invite.invitedBy} invited you to join`}
            </p>
            <h1 className="my-2 break-words text-2xl font-bold">{invite.name}</h1>
            <p className="break-words text-sm text-slate-500">{invite.description}</p>
            {invite.pending && !invite.alreadyMember ? (
              <p className="mt-6 rounded-sm bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                Request sent. Waiting for {invite.invitedBy} to approve it.
              </p>
            ) : (
              <button
                type="button"
                className="btn-primary mt-6"
                onClick={invite.alreadyMember ? () => router.push(`/projects/view?id=${invite.projectId}`) : accept}
              >
                {invite.alreadyMember ? "Open project" : "Ask to join"}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <JoinPage />
    </Suspense>
  );
}
