"use client";

import { useState } from "react";

export function CopyCurrentUrl() {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href.split("?")[0]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy your registration link:", window.location.href.split("?")[0]);
    }
  }
  return (
    <button type="button" onClick={copy} className="btn-navy mt-3 px-5 py-2.5 text-sm">
      {copied ? "Link copied ✓" : "Copy my registration link"}
    </button>
  );
}
