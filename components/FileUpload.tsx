"use client";

import { useRef } from "react";

type FileUploadProps = {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
};

export default function FileUpload({
  selectedFile,
  onFileSelect,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a PDF or DOCX file.");
      return;
    }

    onFileSelect(file);
  }

  return (
    <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center">

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold"
      >
        Choose CV
      </button>

      {!selectedFile && (
        <p className="mt-4 text-slate-500">
          No file selected.
        </p>
      )}

      {selectedFile && (
        <div className="mt-6 rounded-xl bg-green-50 border border-green-200 p-4 text-left">
          <p className="font-semibold text-green-700">
            ✅ {selectedFile.name}
          </p>

          <p className="text-sm text-slate-600 mt-1">
            Size: {(selectedFile.size / 1024).toFixed(1)} KB
          </p>

          <p className="text-sm text-green-700 mt-2">
            Ready for AI analysis 🚀
          </p>
        </div>
      )}

    </div>
  );
}