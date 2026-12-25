import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/messages/en.json";
import ar from "@/messages/ar.json";
import { AcceptInviteForm } from "./components/auth/accept-invite-form";
import { ForgotPasswordForm } from "./components/auth/forgot-password-form";
import { SignInForm } from "./components/auth/sign-in-form";
import { SignUp } from "./components/sign-up/sign-up";
import { TourHost } from "./components/tour/tour-host";
import { invite } from "./data/mock-data";
import { attempt, codeDigits, LOCK_MINUTES, noAttempts } from "./lib/auth";
import { useAuthStore } from "./lib/auth-store";
import {
  emptySignUp,
  landingPage,
  nextStep,
  previousStep,
  signUpSteps,
  toggle,
} from "./lib/sign-up";
import { useSignUp } from "./lib/sign-up-store";
import { useTourStore } from "./lib/tour-store";
import { dueTour, stepPage, tours } from "./lib/tours";

const push = vi.hoisted(() => vi.fn());
const at = vi.hoisted(() => ({ path: "/home" }));
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
  usePathname: () => at.path,
  useRouter: () => ({ push }),
}));

const show = (ui: ReactNode) =>
  render(
    <NextIntlClientProvider locale="en" messages={en} timeZone="Asia/Riyadh">
      {ui}
    </NextIntlClientProvider>,
  );
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  push.mockClear();
  at.path = "/home";
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  useAuthStore.setState({ email: "", notice: null });
  useSignUp.setState(emptySignUp);
  useTourStore.setState({ active: null, offered: false, seen: [] });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("wrong passwords", () => {
  it("locks on the third wrong try, even for the right password, then opens again", () => {
    const now = 1_000_000;
    const one = attempt(noAttempts, false, now);
    expect(one.result).toEqual({ state: "wrong", left: 2 });
    const two = attempt(one.after, false, now);
    expect(two.result).toEqual({ state: "wrong", left: 1 });
    const three = attempt(two.after, false, now);
    const until = now + LOCK_MINUTES * 60_000;
    expect(three.result).toEqual({ state: "locked", until });
    expect(attempt(three.after, true, until - 1).result.state).toBe("locked");
    expect(attempt(three.after, true, until).result.state).toBe("signedIn");
    expect(attempt(three.after, false, until).result).toEqual({ state: "wrong", left: 2 });
  });

  it("forgets the count after signing in", () => {
    const wrong = attempt(noAttempts, false, 0);
    expect(attempt(wrong.after, true, 0).after).toEqual(noAttempts);
  });
});

it("reads a code from Arabic digits and pasted text", () => {
  expect(codeDigits("٤٨٢ ٠١٣")).toBe("482013");
  expect(codeDigits("Code: 482-0139")).toBe("482013");
});

describe("sign in", () => {
  it("checks the fields first", () => {
    show(<SignInForm />);
    press("Sign in");
    expect(screen.getByText("Enter your password.")).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
  });

  it("counts wrong tries, then locks", async () => {
    show(<SignInForm />);
    type("Work email", "lock@northstar.sa");
    for (const left of ["2 attempts left", "1 attempt left"]) {
      type("Password", "short");
      press("Sign in");
      expect(await screen.findByText(new RegExp(left))).toBeTruthy();
    }
    type("Password", "short");
    press("Sign in");
    expect(await screen.findByText("Account locked for 15 minutes")).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
  });

  it("opens home and offers the tours", async () => {
    show(<SignInForm />);
    type("Work email", "ok@northstar.sa");
    type("Password", "Northstar2026");
    press("Sign in");
    await waitFor(() => expect(push).toHaveBeenCalledWith("/home"));
    expect(useTourStore.getState().offered).toBe(true);
  });
});

it("sends a reset link and makes the person wait before another", async () => {
  show(<ForgotPasswordForm />);
  type("Work email", "ok@northstar.sa");
  press("Send reset link");
  expect(await screen.findByText("Check your email")).toBeTruthy();
  expect(screen.getByText(/Resend in 0:4\d/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Resend" })).toBeNull();
});

it("joins from an invite with a strong password typed twice", async () => {
  show(<AcceptInviteForm token="t" invite={invite} />);
  type("New password", "Northstar2026");
  type("Confirm password", "Northstar2027");
  press("Join Northstar Services");
  expect(screen.getByText("The two passwords are not the same.")).toBeTruthy();
  type("Confirm password", "Northstar2026");
  press("Join Northstar Services");
  await waitFor(() => expect(push).toHaveBeenCalledWith("/sign-in"));
  expect(useAuthStore.getState()).toEqual({ email: invite.email, notice: "joined" });
});

describe("sign up", () => {
  it("goes forward and back, and does not ask for a used code again", () => {
    expect(nextStep("welcome")).toBe("identity");
    expect(nextStep("first")).toBe("first");
    expect(previousStep("password")).toBe("mobile");
    expect(previousStep("code")).toBe("mobile");
    expect(previousStep("welcome")).toBe("welcome");
    expect(signUpSteps).toHaveLength(8);
  });

  it("starts setup at the first pick", () => {
    const picked = toggle(toggle<"voice" | "whatsapp">([], "whatsapp"), "voice");
    expect(landingPage(picked)).toBe("/channels/add");
    expect(landingPage(toggle(picked, "whatsapp"))).toBe("/channels/numbers");
    expect(landingPage([])).toBe("/home");
  });

  it("refuses a wrong code and goes on with the right one", async () => {
    useSignUp.setState({ step: "code", mobile: "+966551234567" });
    show(<SignUp />);
    type("6-digit code", "12");
    press("Verify");
    expect(screen.getByText("Enter all 6 digits.")).toBeTruthy();
    type("6-digit code", "000000");
    press("Verify");
    expect(await screen.findByText(/This code is not right/)).toBeTruthy();
    type("6-digit code", "482013");
    press("Verify");
    expect(await screen.findByText("Add a password")).toBeTruthy();
  });

  it("saves the mobile as E.164", async () => {
    useSignUp.setState({ step: "mobile" });
    show(<SignUp />);
    type("Mobile number", "0551234567");
    press("Get code");
    await waitFor(() => expect(useSignUp.getState().step).toBe("code"));
    expect(useSignUp.getState().mobile).toBe("+966551234567");
  });

  it("opens the page of the first pick", async () => {
    useSignUp.setState({ step: "first" });
    show(<SignUp />);
    fireEvent.click(screen.getByRole("checkbox", { name: "AI automation" }));
    press("Continue");
    await waitFor(() => expect(push).toHaveBeenCalledWith("/automation"));
  });
});

describe("tours", () => {
  it("is due once, on its first page, for its own role", () => {
    expect(dueTour("owner", [], "/home")).toBe("admin");
    expect(dueTour("owner", ["admin"], "/home")).toBeUndefined();
    expect(dueTour("agent", [], "/chat")).toBe("agentChat");
    expect(dueTour("supervisor", [], "/home")).toBeUndefined();
  });

  it("keeps the previewed role in the address", () => {
    expect(stepPage("admin", 1, "admin")).toBe("/channels");
    expect(stepPage("agentHome", 0, "owner")).toBe("/home?as=agent");
  });

  it("has a title and text in both languages for every step", () => {
    for (const [id, steps] of Object.entries(tours)) {
      for (const { key } of steps) {
        for (const all of [en.Tours, ar.Tours] as unknown as Record<string, unknown>[]) {
          const text = (all[id] as Record<string, { title: string; body: string }>)[key];
          expect(text.title && text.body).toBeTruthy();
        }
      }
    }
  });

  it("waits for a sign-in, moves on, and never comes back after Skip", async () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(100, 100, 200, 50),
    );
    const page = (
      <>
        <div data-tour="setup" />
        <TourHost role="owner" />
      </>
    );
    const { unmount } = show(page);
    expect(useTourStore.getState().active).toBeNull();
    unmount();
    useTourStore.setState({ offered: true });
    show(page);
    expect(await screen.findByRole("dialog", { name: "Finish your setup" })).toBeTruthy();
    press("Next");
    expect(push).toHaveBeenCalledWith("/channels");
    useTourStore.setState({ active: { id: "admin", step: 0 } });
    fireEvent.click(await screen.findByRole("button", { name: "Skip tour" }));
    expect(useTourStore.getState()).toMatchObject({ active: null, seen: ["admin"] });
    expect(screen.queryByRole("dialog")).toBeNull();
    vi.restoreAllMocks();
  });
});
