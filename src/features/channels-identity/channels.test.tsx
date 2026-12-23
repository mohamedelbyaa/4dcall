import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { AddChannel } from "./components/add-channel";
import { ChannelHub } from "./components/channel-hub";
import { channelHub } from "./data/mock-data";
import { useConnections } from "./lib/connections-store";
import type { ChannelHubData } from "./lib/types";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  useRouter: () => ({ push: vi.fn() }),
}));

const show = (ui: React.ReactNode, locale: "en" | "ar" = "en") =>
  render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "en" ? en : ar}
      onError={(e) => {
        throw e;
      }}
    >
      {ui}
    </NextIntlClientProvider>,
  );

const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const submit = async (token: string) => {
  fill("Channel name", "Northstar");
  fill("Page ID", "1048");
  fill("Page access token", token);
  await act(async () => click("Connect"));
};

beforeEach(() => {
  vi.useFakeTimers();
  useConnections.setState({ connected: {} });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("channel pages", () => {
  it("renders both languages with no missing or broken message", () => {
    show(<ChannelHub data={channelHub} />, "ar");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("القنوات");
    cleanup();
    show(<ChannelHub data={channelHub} />);
    expect(screen.getByText(/8 numbers · 6 call flows · .*99\.9%.* uptime/)).toBeInTheDocument();
  });

  it("hides every connect action from view-only users, and the pages from the rest", () => {
    const view = { ...channelHub, access: "view" } as ChannelHubData;
    show(<ChannelHub data={view} />);
    expect(screen.queryByRole("button", { name: /connect/i })).toBeNull();
    expect(screen.queryByRole("link", { name: "Add channel" })).toBeNull();
    cleanup();
    show(<AddChannel data={view} />);
    expect(screen.getByText("You don't have access to this")).toBeInTheDocument();
    cleanup();
    show(<ChannelHub data={{ access: "none" }} />);
    expect(screen.getByText("You don't have access to this")).toBeInTheDocument();
  });
});

describe("connect dialog", () => {
  it("connects, hides the token, and moves the channel to Connected", async () => {
    show(<ChannelHub data={channelHub} />);
    click("Connect Messenger");
    expect(screen.getByRole("button", { name: "Connect" })).toBeDisabled();
    await submit("EAAGsecretsecretZx9");
    expect(screen.getByRole("button", { name: "Connecting…" })).toBeDisabled();
    await act(() => vi.runAllTimersAsync());

    expect(screen.getByText("Northstar Services page is connected")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("EAAGsecretsecretZx9")).toBeNull();
    expect(JSON.stringify(useConnections.getState().connected)).not.toContain("secret");
    click("Back to channels");
    expect(screen.getByText(/Connected as/)).toHaveTextContent("Connected as Northstar");
  });

  it("keeps the details after a rejected token", async () => {
    show(<ChannelHub data={channelHub} />);
    click("Connect Messenger");
    await submit("wrong-token");
    await act(() => vi.runAllTimersAsync());

    expect(screen.getByRole("alert")).toHaveTextContent("Could not connect");
    expect(screen.getByLabelText("Page ID")).toHaveValue("1048");
    expect(screen.getByLabelText("Page access token")).toHaveValue("wrong-token");
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
  });

  it("does not connect when cancelled while connecting", async () => {
    show(<ChannelHub data={channelHub} />);
    click("Connect Messenger");
    await submit("EAAGsecretsecretZx9");
    click("Cancel");
    await act(() => vi.runAllTimersAsync());
    expect(useConnections.getState().connected).toEqual({});
  });
});
