"use client";

import { useState, useRef, useCallback } from "react";

interface GuestData {
  id: string;
  full_name: string;
  invite_code: string;
  companions: string[] | null;
  rsvp_status: string;
}

export function InviteClient({ guest }: { guest: GuestData }) {
  const [phase, setPhase] = useState<"video" | "invite" | "submitting">(
    guest.rsvp_status !== "pending" ? "invite" : "video"
  );
  const [videoStarted, setVideoStarted] = useState(false);
  const [videoEnded, setVideoEnded] = useState(guest.rsvp_status !== "pending");
  const [rsvpDone, setRsvpDone] = useState(guest.rsvp_status !== "pending");
  const [rsvpResult, setRsvpResult] = useState<"accepted" | "declined" | null>(
    guest.rsvp_status === "accepted"
      ? "accepted"
      : guest.rsvp_status === "declined"
        ? "declined"
        : null
  );
  const videoRef = useRef<HTMLVideoElement>(null);

  const firstName = guest.full_name.split(/\s+/)[0];
  const hasCompanions =
    guest.companions && guest.companions.length > 0;
  const greeting = hasCompanions
    ? `Hey ${firstName} & ${guest.companions!.join(", ")}`
    : `Hey ${firstName}`;

  const handleVideoTap = useCallback(() => {
    if (videoRef.current && !videoStarted) {
      videoRef.current.play();
      setVideoStarted(true);
    }
  }, [videoStarted]);

  const handleVideoEnd = useCallback(() => {
    setVideoEnded(true);
    setTimeout(() => setPhase("invite"), 500);
  }, []);

  const handleRsvp = useCallback(
    async (response: "accepted" | "declined") => {
      setPhase("submitting");
      try {
        const res = await fetch("/api/rsvp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            invite_code: guest.invite_code,
            response,
          }),
        });
        if (!res.ok) throw new Error("Failed to submit RSVP");
        setRsvpResult(response);
        setRsvpDone(true);
        setPhase("invite");
      } catch {
        alert("Something went wrong. Please try again.");
        setPhase("invite");
      }
    },
    [guest.invite_code]
  );

  // Video phase
  if (phase === "video" && !videoEnded) {
    return (
      <div
        className="fixed inset-0 bg-black flex items-center justify-center cursor-pointer"
        onClick={handleVideoTap}
      >
        <video
          ref={videoRef}
          src="/invite-video.mp4"
          playsInline
          onEnded={handleVideoEnd}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            videoStarted ? "opacity-100" : "opacity-0"
          }`}
        />
        {!videoStarted && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-full border-2 border-white/40 flex items-center justify-center mb-4 animate-pulse">
              <svg
                className="w-8 h-8 text-white/80 ml-1"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <p className="text-white/60 text-sm tracking-widest uppercase">
              Tap to play
            </p>
          </div>
        )}
      </div>
    );
  }

  // Accepted result
  if (rsvpDone && rsvpResult === "accepted") {
    return (
      <div className="min-h-dvh bg-[#fdf8f0] flex flex-col items-center justify-center px-6 relative overflow-hidden">
        <Confetti />
        <div className="text-center max-w-sm mx-auto relative z-10">
          <div className="text-6xl mb-6 animate-float">🎉</div>
          <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#2c2c2c] animate-fade-in">
            We Can&apos;t Wait!
          </h1>
          <p className="mt-4 text-[#2c2c2c]/70 leading-relaxed animate-fade-in animation-delay-200 opacity-0">
            Thank you for accepting, {firstName}! We&apos;re so excited to
            celebrate with you in Athens.
          </p>
          <div className="mt-8 p-4 rounded-2xl bg-white/60 backdrop-blur-sm border border-[#daa520]/20 animate-fade-in-up animation-delay-400 opacity-0">
            <p className="text-sm text-[#2c2c2c]/60 mb-3">
              Download the app for all the details
            </p>
            <a
              href="https://apps.apple.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#2c2c2c] text-white rounded-full text-sm font-medium hover:bg-[#2c2c2c]/90 transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
              </svg>
              Download iOS App
            </a>
          </div>
          <div className="mt-6 animate-fade-in animation-delay-600 opacity-0">
            <p className="text-xs text-[#2c2c2c]/40">
              02–04 September 2026 · Athens, Greece
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Declined result
  if (rsvpDone && rsvpResult === "declined") {
    return (
      <div className="min-h-dvh bg-[#fdf8f0] flex flex-col items-center justify-center px-6">
        <div className="text-center max-w-sm mx-auto">
          <div className="text-5xl mb-6">💌</div>
          <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#2c2c2c] animate-fade-in">
            We&apos;ll Miss You
          </h1>
          <p className="mt-4 text-[#2c2c2c]/70 leading-relaxed animate-fade-in animation-delay-200 opacity-0">
            We&apos;re sorry you can&apos;t make it, {firstName}. We completely
            understand.
          </p>
          <p className="mt-3 text-[#2c2c2c]/50 text-sm animate-fade-in animation-delay-400 opacity-0">
            If anything changes, please let us know — we&apos;d love to have you
            there!
          </p>
          <button
            onClick={() => {
              setRsvpDone(false);
              setRsvpResult(null);
            }}
            className="mt-8 px-6 py-3 border border-[#daa520]/40 text-[#2c2c2c] rounded-full text-sm font-medium hover:bg-[#daa520]/10 transition-colors animate-fade-in-up animation-delay-600 opacity-0"
          >
            Changed Your Mind?
          </button>
        </div>
      </div>
    );
  }

  // Main invitation
  return (
    <div
      className={`min-h-dvh bg-[#fdf8f0] flex flex-col items-center justify-center px-6 py-12 transition-opacity duration-700 ${
        videoEnded ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="text-center max-w-sm mx-auto">
        <p className="text-sm tracking-[0.3em] uppercase text-[#b8860b] animate-fade-in opacity-0">
          {greeting}
        </p>

        <div className="my-8 animate-fade-in animation-delay-200 opacity-0">
          <div className="w-16 h-px bg-[#daa520]/40 mx-auto" />
        </div>

        <h2 className="text-xs tracking-[0.5em] uppercase text-[#2c2c2c]/50 animate-fade-in animation-delay-200 opacity-0">
          We&apos;re Getting Married
        </h2>

        <h1 className="font-[family-name:var(--font-serif)] text-5xl md:text-6xl font-light text-[#2c2c2c] mt-4 animate-fade-in animation-delay-400 opacity-0">
          Romi &amp; Nir
        </h1>

        <div className="mt-8 space-y-2 animate-fade-in animation-delay-600 opacity-0">
          <p className="font-[family-name:var(--font-serif)] text-xl text-[#2c2c2c]/80">
            02–04 September 2026
          </p>
          <p className="text-sm tracking-[0.2em] uppercase text-[#2c2c2c]/50">
            Athens, Greece
          </p>
        </div>

        <div className="my-8 animate-fade-in animation-delay-600 opacity-0">
          <div className="w-16 h-px bg-[#daa520]/40 mx-auto" />
        </div>

        {phase === "submitting" ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-2 border-[#daa520] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3 animate-fade-in-up animation-delay-800 opacity-0">
            <button
              onClick={() => handleRsvp("accepted")}
              className="w-full px-8 py-4 bg-[#2c2c2c] text-white rounded-full text-sm font-medium tracking-wide hover:bg-[#2c2c2c]/90 active:scale-[0.98] transition-all"
            >
              Accept Invitation
            </button>
            <button
              onClick={() => handleRsvp("declined")}
              className="w-full px-8 py-4 border border-[#2c2c2c]/20 text-[#2c2c2c]/60 rounded-full text-sm font-medium tracking-wide hover:border-[#2c2c2c]/40 hover:text-[#2c2c2c]/80 active:scale-[0.98] transition-all"
            >
              Decline with Love
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Confetti() {
  const colors = ["#daa520", "#b8860b", "#f5ead6", "#8fbc8f", "#e8d5b7", "#c4a35a"];
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 3}s`,
    duration: `${2 + Math.random() * 3}s`,
    color: colors[i % colors.length],
    size: 4 + Math.random() * 8,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute top-0"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            animation: `confetti-fall ${p.duration} ${p.delay} linear infinite`,
          }}
        />
      ))}
    </div>
  );
}
