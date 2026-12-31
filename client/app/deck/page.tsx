"use client";
import Deck from "../Components/deck/Deck";
import Protected from "../Components/ui/Protected";

export default function Page() {
  return (
    <Protected>
      <Deck />
    </Protected>
  );
}
