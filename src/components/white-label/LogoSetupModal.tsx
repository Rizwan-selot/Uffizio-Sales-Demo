import { useRef, type ChangeEvent, type FormEvent } from "react";
import {
  Globe,
  Loader2,
  Upload,
  AlertCircle,
  Sparkles,
  X,
  CheckCircle2,
} from "lucide-react";
import type { WhiteLabelLogo } from "./mock-logo-extractor";

const ACCEPTED_MIME = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function sanitizeClientSvg(rawSvg: string): string | null {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, "image/svg+xml");
  const svg = doc.querySelector("svg");
  if (!svg) return null;

  const blockedTags = ["script", "iframe", "object", "embed", "foreignObject", "link", "meta"];
  blockedTags.forEach((tag) => {
    svg.querySelectorAll(tag).forEach((el) => el.remove());
  });

  svg.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith("on") || val.startsWith("javascript:") || val.startsWith("vbscript:")) {
        el.removeAttribute(attr.name);
      }
    }
  });

  if (!svg.getAttribute("xmlns")) {
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }
  return new XMLSerializer().serializeToString(svg);
}

interface LogoSetupModalProps {
  open: boolean;
  canClose: boolean;
  onClose: () => void;
  urlInput: string;
  setUrlInput: (val: string) => void;
  onExtract: (url: string) => void;
  loading: boolean;
  error: string;
  logos: WhiteLabelLogo[];
  selectedLogoId: string | null;
  onSelectLogo: (id: string) => void;
  onUploadLogo: (logo: WhiteLabelLogo) => void;
}

export function LogoSetupModal({
  open,
  canClose,
  onClose,
  urlInput,
  setUrlInput,
  onExtract,
  loading,
  error,
  logos,
  selectedLogoId,
  onSelectLogo,
  onUploadLogo,
}: LogoSetupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onExtract(urlInput);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ACCEPTED_MIME.includes(file.type)) {
      alert("Unsupported file format. Please upload PNG, JPG, WebP, or SVG.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      alert("File is too large. Maximum allowed size is 5 MB.");
      return;
    }

    if (file.type === "image/svg+xml") {
      const reader = new FileReader();
      reader.onload = () => {
        const safeSvg = sanitizeClientSvg(String(reader.result || ""));
        if (!safeSvg) {
          alert("Invalid SVG file.");
          return;
        }
        const dataUrl = `data:image/svg+xml;base64,${btoa(
          unescape(encodeURIComponent(safeSvg))
        )}`;
        onUploadLogo({
          id: `custom-${Date.now()}`,
          dataUrl,
          format: "svg",
          sourceType: "manual-upload",
          width: 240,
          height: 80,
          hasAlpha: true,
          alt: file.name,
          detectionReason: "Manual upload",
        });
      };
      reader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new Image();
      img.onload = () => {
        onUploadLogo({
          id: `custom-${Date.now()}`,
          dataUrl,
          format: file.type.split("/")[1]?.replace("jpeg", "jpg") || "png",
          sourceType: "manual-upload",
          width: img.naturalWidth,
          height: img.naturalHeight,
          hasAlpha: file.type !== "image/jpeg",
          alt: file.name,
          detectionReason: "Manual upload",
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-[2000] bg-[#07163d]/70 backdrop-blur-[3px] flex items-center justify-center p-4"
      onClick={() => canClose && onClose()}
    >
      <div
        className="w-full max-w-[490px] bg-white border border-sb-cardBorder shadow-sb-popup overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Uffizio Modal Header (#234192) */}
        <div className="h-[44px] bg-sb-modal px-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#93b4ff]" />
            <h2 className="text-[14px] font-semibold">
              Dynamic White-Label Preview Generator
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 hover:bg-white/15 rounded-[3px] transition-colors cursor-pointer"
            title={canClose ? "Close" : "Skip for now"}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-[12px] text-sb-textSecondary leading-relaxed">
            Enter a company website URL to automatically capture its header logo, or upload a logo
            file directly to generate instant white-label previews.
          </p>

          {/* Website URL Extraction Form */}
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <label
              htmlFor="popup-website-url"
              className="block text-[12px] font-semibold text-sb-textDark"
            >
              Capture Logo from Website URL
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Globe className="w-4 h-4 text-sb-textMuted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="popup-website-url"
                  type="text"
                  autoFocus
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://uffizio.com or https://stripe.com"
                  disabled={loading}
                  className="w-full h-[36px] pl-8 pr-3 text-[12px] text-black bg-white border border-sb-inputBorder rounded-none focus:outline-none focus:border-sb-cobalt disabled:bg-sb-muted"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !urlInput.trim()}
                className="h-[36px] px-4 bg-sb-cobalt hover:bg-sb-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-[12px] font-semibold rounded-[4px] inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Extracting...
                  </>
                ) : (
                  "Generate"
                )}
              </button>
            </div>
          </form>

          {/* Loading State */}
          {loading && (
            <div className="p-3 bg-[#f0f4ff] border border-[#c7d6f7] flex items-center gap-2.5 text-[12px] text-sb-primary">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Rendering website header &amp; extracting official company logo...</span>
            </div>
          )}

          {/* Error Banner */}
          {error && !loading && (
            <div className="p-3 bg-[#fff5f5] border border-[#f5c2c2] flex items-start gap-2 text-[12px] text-[#b42318]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Automatic Extraction Failed</p>
                <p className="text-[#7a271a] mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="h-px bg-sb-divider flex-1" />
            <span className="text-[11px] font-semibold text-sb-textMuted uppercase">OR</span>
            <div className="h-px bg-sb-divider flex-1" />
          </div>

          {/* Manual Logo Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload Company Logo Manually"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-4 px-4 border-2 border-dashed border-sb-inputBorder hover:border-sb-cobalt hover:bg-[#f6f9ff] bg-[#fafafa] transition-colors flex flex-col items-center justify-center gap-1.5 text-center rounded-[4px] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-[#edf2ff] text-sb-primary flex items-center justify-center">
                <Upload className="w-4 h-4" />
              </div>
              <span className="text-[12px] font-semibold text-sb-textDark">
                Upload Company Logo Manually
              </span>
              <span className="text-[11px] text-sb-textMuted">
                Supports PNG, JPG, WebP, or sanitized SVG (max 5 MB)
              </span>
            </button>
          </div>

          {/* Switch Alternative Detected Logos */}
          {logos.length > 1 && !loading && (
            <div className="pt-2 border-t border-sb-divider">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sb-textSecondary mb-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-sb-running" />
                <span>Available Brand Logos ({logos.length}) — click to switch:</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {logos.map((candidate, idx) => {
                  const isSelected = candidate.id === selectedLogoId;
                  return (
                    <button
                      key={candidate.id}
                      type="button"
                      onClick={() => {
                        onSelectLogo(candidate.id);
                        onClose();
                      }}
                      className={`h-[44px] w-[88px] p-1.5 logo-checkerboard border flex items-center justify-center relative transition-all cursor-pointer ${
                        isSelected
                          ? "border-sb-cobalt ring-2 ring-sb-cobalt/30"
                          : "border-sb-inputBorder hover:border-sb-primary"
                      }`}
                    >
                      <img
                        src={candidate.dataUrl}
                        alt={`Logo option ${idx + 1}`}
                        className="max-w-full max-h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Close / Skip Option if User Does Not Want to Add a Logo */}
          <div className="pt-2 border-t border-sb-divider flex items-center justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-[32px] px-3.5 rounded-[4px] border border-sb-inputBorder bg-white hover:bg-sb-muted text-[12px] font-semibold text-sb-textSecondary transition-colors cursor-pointer"
            >
              Close / Skip
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
