"use client";

import { useEffect, useRef, useState } from "react";
import { adminRequest } from "./admin-api";
import styles from "./admin.module.css";

export function InterviewVoicePilot({ questions, minutes }: { questions: string[]; minutes: number }) {
  const cleanup = useRef<(() => void) | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<"idle" | "connecting" | "live">("idle");
  const [notice, setNotice] = useState("");
  useEffect(() => () => cleanup.current?.(), []);

  async function start() {
    if (cleanup.current) return;
    const abort = new AbortController();
    let peer: RTCPeerConnection | undefined;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      abort.abort();
      clearTimeout(timer);
      peer?.close();
      stream?.getTracks().forEach(track => track.stop());
      if (audio.current) audio.current.srcObject = null;
      cleanup.current = null;
    };
    const finish = (message: string) => {
      stop();
      setState("idle");
      setNotice(message);
    };
    cleanup.current = stop;
    setState("connecting");
    setNotice("");

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (abort.signal.aborted) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      peer = new RTCPeerConnection();
      for (const track of stream.getAudioTracks()) peer.addTrack(track, stream);
      peer.ontrack = event => {
        if (audio.current) audio.current.srcObject = event.streams[0] || new MediaStream([event.track]);
      };
      peer.onconnectionstatechange = () => {
        if (!abort.signal.aborted && peer?.connectionState === "failed") finish("Voice connection lost. Try again.");
      };
      const channel = peer.createDataChannel("oai-events");
      channel.onopen = () => {
        if (abort.signal.aborted) return;
        channel.send(JSON.stringify({ type: "response.create" }));
        clearTimeout(timer);
        timer = setTimeout(() => finish("Practice time ended."), minutes * 60000);
        setState("live");
      };
      timer = setTimeout(() => finish("Connection timed out. Try again."), 30000);
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      const answer = await adminRequest<{ sdp: string }>("interview/voice", "POST", { sdp: offer.sdp, questions }, abort.signal);
      await peer.setRemoteDescription({ type: "answer", sdp: answer.sdp });
    } catch (error) {
      if (!abort.signal.aborted) finish(error instanceof Error ? error.message : "Voice connection failed");
    }
  }

  return <section className={styles.panel} aria-label="Voice pilot">
    <h2>Practice the live interview</h2>
    <p>Starting lets the AI interviewer hear your microphone. Use sample answers.</p>
    <audio ref={audio} autoPlay />
    {state === "idle" ? <button type="button" className={styles.secondary} onClick={start}>Start voice pilot</button>
      : <button type="button" className={styles.secondary} onClick={() => {
        cleanup.current?.();
        setState("idle");
        setNotice("Practice ended.");
      }}>{state === "connecting" ? "Cancel connection" : "End voice pilot"}</button>}
    <p role="status">{notice || (state === "connecting" ? "Connecting…" : state === "live" ? "Interview in progress" : "")}</p>
  </section>;
}
