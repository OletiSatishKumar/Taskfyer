"use client";
import React from "react";
import { MotionConfig } from "framer-motion";
import { UserContextProvider } from "../context/userContext";
import { TasksProvider } from "../context/taskContext";
import { EventsProvider } from "../context/eventsContext";

interface Props {
  children: React.ReactNode;
}

function UserProvider({ children }: Props) {
  return (
    <MotionConfig reducedMotion="user">
      <UserContextProvider>
        <EventsProvider>
          <TasksProvider>{children}</TasksProvider>
        </EventsProvider>
      </UserContextProvider>
    </MotionConfig>
  );
}

export default UserProvider;
