import { useCallback, useRef, useState } from "react";

interface Props {
  onSubmit: (projectName: string, files: File[]) => void;
  isAnalyzing: boolean;
  error: string | null;
}

export function UploadPanel({ onSubmit, isAnalyzing, error }: Props) {
  const [projectName, setProjectName] = useState("Untitled Project");
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((incoming: FileList | null) => {
    if (!incoming) return;
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name));
      const merged = [...prev];
      Array.from(incoming).forEach((f) => {
        if (!existingNames.has(f.name)) merged.push(f);
      });
      return merged;
    });
  }, []);

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="mb-6">
        <label
          className="block font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase mb-2"
          style={{ color: "var(--color-text-faint)" }}
        >
          Docket / Project Name
        </label>
        <input
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="w-full bg-transparent border-b px-1 py-2 text-lg font-[family-name:var(--font-display)]
                     focus:outline-none transition-colors"
          style={{ borderColor: "var(--color-hairline)", color: "var(--color-text-primary)" }}
          placeholder="e.g. KYC Module — Loan Origination"
        />
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-sm border border-dashed p-10 text-center transition-colors"
        style={{
          borderColor: isDragging ? "var(--color-brass)" : "var(--color-hairline-bright)",
          background: isDragging ? "rgba(201,161,92,0.05)" : "var(--color-panel)",
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
          accept=".sql,.ddl,.java,.py,.ts,.tsx,.js,.jsx,.json,.yaml,.yml,.properties,.xml,.txt,.md"
        />
        <p className="font-[family-name:var(--font-display)] text-lg" style={{ color: "var(--color-text-primary)" }}>
          Submit source files for review
        </p>
        <p className="text-sm mt-2" style={{ color: "var(--color-text-muted)" }}>
          Drop SQL schemas, Java/Python source, OpenAPI specs, or config files — or click to browse.
        </p>
        <p className="font-[family-name:var(--font-mono)] text-xs mt-3" style={{ color: "var(--color-text-faint)" }}>
          .sql · .java · .py · .ts/.js · .json (OpenAPI) · .yaml · .xml
        </p>
      </div>

      {files.length > 0 && (
        <ul className="mt-4 divide-y" style={{ borderColor: "var(--color-hairline)" }}>
          {files.map((f, i) => (
            <li
              key={f.name}
              className="flex items-center justify-between py-2 border-t first:border-t-0"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <span className="flex items-center gap-3 font-[family-name:var(--font-mono)] text-sm" style={{ color: "var(--color-text-primary)" }}>
                <span style={{ color: "var(--color-text-faint)" }}>{String(i + 1).padStart(2, "0")}</span>
                {f.name}
                <span style={{ color: "var(--color-text-faint)" }}>{(f.size / 1024).toFixed(1)} KB</span>
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(f.name); }}
                className="text-xs uppercase tracking-wide hover:opacity-70"
                style={{ color: "var(--color-risk-critical)" }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="mt-4 text-sm" style={{ color: "var(--color-risk-critical)" }}>
          {error}
        </p>
      )}

      <button
        disabled={files.length === 0 || isAnalyzing}
        onClick={() => onSubmit(projectName || "Untitled Project", files)}
        className="mt-6 w-full py-3 font-[family-name:var(--font-mono)] text-sm tracking-[0.15em] uppercase
                   transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        style={{
          background: files.length > 0 && !isAnalyzing ? "var(--color-brass)" : "var(--color-panel-raised)",
          color: files.length > 0 && !isAnalyzing ? "var(--color-ink)" : "var(--color-text-faint)",
        }}
      >
        {isAnalyzing ? "Reviewing submission…" : "Run compliance review"}
      </button>
    </div>
  );
}
