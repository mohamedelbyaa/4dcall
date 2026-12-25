"use client";

import { create } from "zustand";
import { emptySignUp, type SignUpDraft } from "./sign-up";

/** The answers so far. In a store, so switching the language keeps them. */
export const useSignUp = create<SignUpDraft>(() => emptySignUp);
