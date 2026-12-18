"use client";

import { Loader2, Music, X } from "lucide-react";
import { type ChangeEvent, useRef, useState } from "react";
import { toast } from "sonner";

import {
  BuilderShell,
  type BuilderTab,
} from "@/features/dashboard/components/builder-shell";
import { MoreOptions } from "@/features/dashboard/components/more-options";
import {
  FLOWERS,
  gardenFlower,
  letterPages,
  PAPER_LOOKS,
} from "@/features/garden-letter/config";
import { useBuilderStore } from "@/features/garden-letter/store/builder.store";
import type { GardenLetterSync } from "@/hooks/use-garden-letter-sync";
import { fileService } from "@/services/files/file.service";

export function BuilderPanel({
  sync,
  className,
}: {
  sync: GardenLetterSync;
  className?: string;
}) {
  const doc = useBuilderStore((s) => s.doc);
  const setMeta = useBuilderStore((s) => s.setMeta);
  const setMessages = useBuilderStore((s) => s.setMessages);
  const setMusic = useBuilderStore((s) => s.setMusic);
  const pages = doc.messages?.length ? doc.messages : letterPages(doc);

  const tabs: BuilderTab[] = [
    {
      key: "letter",
      label: "Letter",
      content: (
        <div className="space-y-7">
          <p className="-mt-2 text-xs text-[#92786c]">
            A word opens the garden. Inside, the notes turn one by one.
          </p>

          <Section title="Who it's for">
            <Field label="Their name">
              <input
                className={inputCls}
                value={doc.recipientName}
                onChange={(e) => setMeta({ recipientName: e.target.value })}
                placeholder="you"
                maxLength={80}
              />
            </Field>
            <Field label="Your name">
              <input
                className={inputCls}
                value={doc.senderName}
                onChange={(e) => setMeta({ senderName: e.target.value })}
                placeholder="me"
                maxLength={80}
              />
            </Field>
            <Field label="The word they press">
              <input
                className={inputCls}
                value={doc.sealCue}
                onChange={(e) => setMeta({ sealCue: e.target.value })}
                placeholder="come closer"
                maxLength={80}
              />
            </Field>
          </Section>

          <Section title="The bloom">
            <div className="flex flex-wrap gap-2">
              {FLOWERS.map((flower) => {
                const selected = gardenFlower(doc.flower) === flower.key;
                return (
                  <button
                    key={flower.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setMeta({ flower: flower.key })}
                    className={[
                      "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                      selected
                        ? "border-[#ff7a59] bg-[#fbeee6] text-[#c75b39]"
                        : "border-[#f2dace] bg-white text-[#7a6258] hover:border-[#ff7a59]/50",
                    ].join(" ")}
                  >
                    <span
                      className="size-2.5 rounded-full"
                      style={{ background: flower.swatch }}
                      aria-hidden
                    />
                    {flower.label}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section title="Notes inside">
            {pages.map((page, index) => (
              <div
                key={index}
                className="space-y-3 rounded-lg border border-[#f2dace] bg-white/60 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium tracking-wide text-[#92786c] uppercase">
                    Note {index + 1}
                  </span>
                  {pages.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setMessages(pages.filter((_, i) => i !== index))
                      }
                      className="text-xs text-[#b29a89] hover:text-[#c75b39]"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <Field label="Title">
                  <input
                    className={inputCls}
                    value={page.title}
                    onChange={(e) =>
                      setMessages(
                        pages.map((item, i) =>
                          i === index
                            ? { ...item, title: e.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="Come closer"
                    maxLength={200}
                  />
                </Field>
                <Field label="Words">
                  <textarea
                    className={`${inputCls} min-h-[96px] resize-y`}
                    value={page.body}
                    onChange={(e) =>
                      setMessages(
                        pages.map((item, i) =>
                          i === index
                            ? { ...item, body: e.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="What you kept meaning to say…"
                    maxLength={4000}
                  />
                </Field>
              </div>
            ))}
            {pages.length < 8 && (
              <button
                type="button"
                onClick={() => setMessages([...pages, { title: "", body: "" }])}
                className="w-full rounded-lg border border-dashed border-[#e3d2c5] px-3 py-2 text-sm text-[#92786c] hover:border-[#ff7a59]/60 hover:text-[#c75b39]"
              >
                Add another note
              </button>
            )}
            <Field label="Sign-off">
              <input
                className={inputCls}
                value={doc.signoff}
                onChange={(e) => setMeta({ signoff: e.target.value })}
                placeholder="always"
                maxLength={120}
              />
            </Field>
          </Section>

          <MoreOptions
            label="Paper & music"
            hint="Cream or night parchment, optional track"
          >
            <Field label="Paper look">
              <div className="flex gap-2">
                {PAPER_LOOKS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setMeta({ paper: p.key })}
                    className={[
                      "flex-1 rounded-lg border px-3 py-2 text-sm transition-colors",
                      doc.paper === p.key
                        ? "border-[#ff7a59] bg-[#fbeee6] text-[#c75b39]"
                        : "border-[#f2dace] bg-white text-[#7a6258] hover:border-[#ff7a59]/50",
                    ].join(" ")}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Background music">
              <MusicPicker
                fileId={doc.music?.fileId}
                onChange={(fileId) => setMusic(fileId ? { fileId } : undefined)}
              />
            </Field>
          </MoreOptions>
        </div>
      ),
    },
  ];

  return (
    <BuilderShell
      sync={sync}
      tabs={tabs}
      className={className}
      title="Garden Letter"
    />
  );
}

function MusicPicker({
  fileId,
  onChange,
}: {
  fileId?: string;
  onChange: (fileId: string | undefined) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  const onPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const id = await fileService.upload(file, "garden-letter");
      setPreviewUrl(URL.createObjectURL(file));
      onChange(id);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload that track.",
      );
    } finally {
      setUploading(false);
    }
  };

  if (fileId) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-[#e3d2c5] bg-white px-3 py-2">
        <Music className="size-4 shrink-0 text-[#c75b39]" />
        {previewUrl ? (
          <audio src={previewUrl} controls className="h-8 min-w-0 flex-1" />
        ) : (
          <span className="min-w-0 flex-1 truncate text-xs text-[#92786c]">
            Track attached
          </span>
        )}
        <button
          type="button"
          aria-label="Remove music"
          onClick={() => {
            setPreviewUrl(null);
            onChange(undefined);
          }}
          className="grid size-7 shrink-0 place-items-center rounded-md text-[#b29a89] hover:bg-[#fbe1d8] hover:text-[#c75b39]"
        >
          <X className="size-3.5" />
        </button>
      </div>
    );
  }

  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={onPick}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={uploading}
        className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#e3d2c5] bg-white px-3 py-3 text-sm font-medium text-[#92786c] transition-colors hover:border-[#ff7a59]/60 hover:text-[#c75b39] disabled:opacity-60"
      >
        {uploading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Music className="size-4" />
        )}
        {uploading ? "Uploading…" : "Add a track"}
      </button>
    </>
  );
}

const inputCls =
  "w-full rounded-lg border border-[#e3d2c5] bg-white px-3 py-2 text-sm text-[#3a2a25] outline-none transition-colors focus:border-[#ff7a59] focus:ring-2 focus:ring-[#ff7a59]/20";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium tracking-wide text-[#92786c]">
        {label}
      </span>
      {children}
    </label>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-[#5a433a]">{title}</h3>
      {children}
    </section>
  );
}
