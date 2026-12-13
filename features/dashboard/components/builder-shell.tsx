"use client";

import { Loader2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";

import { ExperiencePrice } from "@/components/shared/experience-price";
import { ANALYTICS_EVENTS } from "@/constants/analytics-events";
import { EmailCodeSheet } from "@/features/auth/components/email-code-sheet";
import { CollaboratorsPanel } from "@/features/collaboration/components/collaborators-panel";
import { usePublishCreation } from "@/hooks/use-creations";
import { useExperienceCatalog } from "@/hooks/use-experience-catalog";
import { cn } from "@/lib/utils";
import { track } from "@/services/analytics/analytics.service";
import type { ApiError } from "@/types/api";

import { InteractionSettings } from "./interaction-settings";
import { OpenPublicViewButton } from "./open-public-view-button";

/**
 * The minimal, feature-agnostic view of a builder's persistence hook that the
 * shell needs to render the header. Every experience's `use…Sync` hook exposes
 * this shape (plus its own extras), so any of them satisfies it structurally.
 */
export interface BuilderSync {
  /** Whether saving to the cloud is possible (i.e. the user is signed in). */
  enabled: boolean;
  /** Coarse persistence state driving the save button + note copy. */
  status: "idle" | "saving" | "saved" | "error" | (string & {});
  /** Unsaved local edits pending a save. */
  dirty: boolean;
  /** Persist the current document. */
  save: () => void;
  /**
   * Flush guest media, create/update the creation, return its id. Required for
   * Save & send; older hooks without it fall back to `save`.
   */
  claimAndSave?: () => Promise<{
    creationId: string;
    publicToken: string | null;
  }>;
  /** Experience slug, used for price + analytics. */
  type?: string;
  /** The saved creation's id, or null before the first save. */
  creationId: string | null;
  /** Share token for `/v/<token>`, null before the first cloud save. */
  publicToken: string | null;
}

export interface BuilderTab {
  key: string;
  label: string;
  /** Optional count pill (e.g. number of items in a list tab). */
  badge?: number;
  content: ReactNode;
}

/**
 * The shared chrome for every experience builder: a sticky header carrying the
 * title, save state and a horizontal tab bar, over a scrolling body that swaps
 * per tab. Feature-specific tabs are passed in; the two cross-cutting tabs —
 * **People** (collaborators) and **Interaction** (comments / reviews / chat) —
 * are appended automatically so they appear identically in every builder.
 *
 * Modelled on the original memory-pages sidebar so the look is unchanged; the
 * feature just provides its own `title` and content tabs.
 */
export function BuilderShell({
  title,
  sync,
  tabs,
  className,
  defaultTab,
}: {
  title: string;
  sync: BuilderSync;
  tabs: BuilderTab[];
  className?: string;
  /** Tab key to open first; defaults to the first feature tab. */
  defaultTab?: string;
}) {
  const signedIn = sync.enabled;
  const allTabs: BuilderTab[] = [
    ...tabs,
    ...(signedIn
      ? [
          {
            key: "people",
            label: "People",
            content: (
              <CollaboratorsPanel
                targetType="creation"
                refId={sync.creationId}
              />
            ),
          },
          {
            key: "interaction",
            label: "Interaction",
            content: <InteractionSettings creationId={sync.creationId} />,
          },
        ]
      : []),
  ];

  const [tab, setTab] = useState<string>(defaultTab ?? allTabs[0]?.key ?? "");
  const active = allTabs.find((t) => t.key === tab) ?? allTabs[0];

  return (
    <aside
      className={cn(
        "flex h-full w-full flex-col overflow-hidden border-[#f2dace] bg-[#fffaf4]",
        className,
      )}
    >
      <div className="sticky top-0 z-10 border-b border-[#f2dace] bg-[#fffaf4]/95 px-5 pt-4 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-lg text-[#3a2a25]">{title}</h1>
            <PriceHint type={sync.type} />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <OpenPublicViewButton
              publicToken={sync.publicToken}
              dirty={sync.dirty}
            />
            <SaveSendControls sync={sync} />
          </div>
        </div>
        <SyncNote sync={sync} />

        <div
          role="tablist"
          aria-label="Builder sections"
          className="mt-3 flex items-center gap-1 overflow-x-auto scrollbar-hide"
        >
          {allTabs.map((t) => {
            const isActive = t.key === active?.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setTab(t.key)}
                className={cn(
                  "-mb-px flex items-center gap-1.5 border-b-2 px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "border-[#ff7a59] text-[#c75b39]"
                    : "border-transparent text-[#92786c] hover:text-[#3a2a25]",
                )}
              >
                {t.label}
                {t.badge != null && (
                  <span
                    className={cn(
                      "grid size-4.5 place-items-center rounded-full text-[11px] font-semibold",
                      isActive
                        ? "bg-[#ff7a59] text-white"
                        : "bg-[#f4e3d4] text-[#92786c]",
                    )}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">{active?.content}</div>
    </aside>
  );
}

function PriceHint({ type }: { type?: string }) {
  const { views } = useExperienceCatalog();
  if (!type) return null;
  const view = views.find((item) => item.slug === type);
  if (!view?.price) {
    return (
      <p className="mt-0.5 text-[11px] text-[#92786c]">
        Free to make · pay only when you send
      </p>
    );
  }
  if (view.price.isFree) {
    return (
      <p className="mt-0.5 text-[11px] font-medium text-[#2FB672]">
        Free to send
      </p>
    );
  }
  return (
    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#92786c]">
      <span>Pay when you send</span>
      <ExperiencePrice price={view.price} variant="tag" />
    </p>
  );
}

function SaveSendControls({ sync }: { sync: BuilderSync }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [working, setWorking] = useState(false);
  const publish = usePublishCreation();

  async function publishCreation(creationId: string) {
    track({
      name: ANALYTICS_EVENTS.CHECKOUT_STARTED,
      properties: { type: sync.type ?? null, creation_id: creationId },
    });
    await publish.mutateAsync({
      id: creationId,
      title: "",
    });
  }

  async function saveAndSendSignedIn() {
    setWorking(true);
    try {
      let creationId = sync.creationId;
      if (sync.claimAndSave) {
        const result = await sync.claimAndSave();
        creationId = result.creationId;
      } else {
        sync.save();
        if (!creationId) {
          toast.message("Saved on this device. Sign in again to send.");
          return;
        }
      }
      if (!creationId) throw new Error("Could not save your gift.");
      await publishCreation(creationId);
    } catch (error) {
      if ((error as Error)?.message === "payment_cancelled") return;
      toast.error(
        (error as ApiError)?.message ??
          (error instanceof Error ? error.message : "Could not send that."),
      );
    } finally {
      setWorking(false);
    }
  }

  if (!sync.enabled) {
    return (
      <>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#ff7a59] px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#f2596f]"
        >
          Save &amp; send
        </button>
        <EmailCodeSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          experienceType={sync.type}
          onSignedIn={async () => {
            if (!sync.claimAndSave) {
              throw new Error(
                "This builder can’t save yet. Refresh and try again.",
              );
            }
            const result = await sync.claimAndSave();
            await publishCreation(result.creationId);
          }}
        />
      </>
    );
  }

  const saving = sync.status === "saving" || working || publish.isPending;

  return (
    <>
      {sync.dirty ? (
        <button
          type="button"
          onClick={sync.save}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#F2DACE] bg-white px-3 py-1.5 text-sm font-medium text-[#3a2a25] transition-colors hover:border-[#ff7a59]/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sync.status === "saving" ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Saving…
            </>
          ) : (
            "Save"
          )}
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => void saveAndSendSignedIn()}
        disabled={saving}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#ff7a59] px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#f2596f] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
        {saving ? "Working…" : "Save & send"}
      </button>
    </>
  );
}

function SyncNote({ sync }: { sync: BuilderSync }) {
  let text = "";
  if (!sync.enabled)
    text = "Editing on this device — Save & send when you’re ready.";
  else if (sync.status === "error") text = "Couldn't save — try again.";
  else if (sync.status === "saved") text = "All changes saved.";
  else if (sync.dirty) text = "Unsaved changes.";
  if (!text) return null;
  return (
    <p
      className={cn(
        "mt-1.5 text-xs",
        sync.status === "error" ? "text-[#c0392b]" : "text-[#92786c]",
      )}
    >
      {text}
    </p>
  );
}
