"use client";

import { useEffect } from "react";
import { saveRegistration, type SavedRegistration } from "@/lib/saved-registrations";

/** Keeps this registration in the phone's list so the visitor can find it again. */
export function RememberRegistration(props: SavedRegistration) {
  const { token, code, name, category } = props;
  useEffect(() => {
    saveRegistration({ token, code, name, category });
  }, [token, code, name, category]);
  return null;
}
