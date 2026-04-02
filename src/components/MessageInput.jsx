import { useState, useRef } from "react";
import { Send, Paperclip, Image, X, File } from "lucide-react";

export default function MessageInput({ onSend, disabled }) {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const textareaRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleSend = () => {
    if ((!value.trim() && attachments.length === 0) || disabled) return;
    onSend({ text: value, attachments });
    setValue("");
    setAttachments([]);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e) => {
    const ta = textareaRef.current;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
    setValue(e.target.value);
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = await Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            if (file.type.startsWith("image/")) {
              // Kompres gambar sebelum kirim
              const img = new window.Image();
              const url = URL.createObjectURL(file);
              img.onload = () => {
                const canvas = document.createElement("canvas");
                const MAX = 800;
                let w = img.width,
                  h = img.height;
                if (w > MAX || h > MAX) {
                  if (w > h) {
                    h = Math.round((h * MAX) / w);
                    w = MAX;
                  } else {
                    w = Math.round((w * MAX) / h);
                    h = MAX;
                  }
                }
                canvas.width = w;
                canvas.height = h;
                canvas.getContext("2d").drawImage(img, 0, 0, w, h);
                const base64 = canvas.toDataURL("image/jpeg", 0.7);
                URL.revokeObjectURL(url);
                resolve({
                  name: file.name,
                  type: file.type,
                  size: file.size,
                  base64,
                  isImage: true
                });
              };
              img.src = url;
            } else {
              const reader = new FileReader();
              reader.onload = (ev) => {
                resolve({
                  name: file.name,
                  type: file.type,
                  size: file.size,
                  base64: ev.target.result,
                  isImage: false
                });
              };
              reader.readAsDataURL(file);
            }
          })
      )
    );
    setAttachments((prev) => [...prev, ...newAttachments]);
    setShowAttachMenu(false);
    e.target.value = "";
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="p-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      {/* Preview Attachments */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2 px-1">
          {attachments.map((file, i) => (
            <div key={i} className="relative group">
              {file.isImage ? (
                <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                  <img
                    src={file.base64}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => removeAttachment(i)}
                    className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={10} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 max-w-[180px]">
                  <File size={14} className="text-violet-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatSize(file.size)}
                    </p>
                  </div>
                  <button
                    onClick={() => removeAttachment(i)}
                    className="shrink-0 text-gray-400 hover:text-red-500"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="relative flex gap-2 items-end rounded-2xl px-3 py-2 border transition-colors bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus-within:border-violet-500 dark:focus-within:border-violet-500">
        {/* Attach Button */}
        <div className="relative self-end mb-1">
          <button
            onClick={() => setShowAttachMenu(!showAttachMenu)}
            disabled={disabled}
            className="p-1.5 rounded-xl transition-colors text-gray-400 hover:text-violet-500 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40"
          >
            <Paperclip size={18} />
          </button>

          {showAttachMenu && (
            <div className="absolute bottom-12 left-0 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-2 min-w-[160px] z-10">
              <button
                onClick={() => imageInputRef.current.click()}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center">
                  <Image size={16} className="text-pink-500" />
                </div>
                <span>Gambar</span>
              </button>
              <button
                onClick={() => fileInputRef.current.click()}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <File size={16} className="text-blue-500" />
                </div>
                <span>File</span>
              </button>
            </div>
          )}
        </div>

        <textarea
          ref={textareaRef}
          value={value}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ketik pesan..."
          rows={1}
          disabled={disabled}
          className="flex-1 resize-none bg-transparent text-sm outline-none leading-relaxed py-1 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 disabled:opacity-50"
          style={{ maxHeight: "200px" }}
        />

        <button
          onClick={handleSend}
          disabled={disabled || (!value.trim() && attachments.length === 0)}
          className="self-end mb-0.5 p-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all active:scale-95"
        >
          <Send size={15} />
        </button>
      </div>

      <p className="text-center text-xs mt-2 text-gray-400 dark:text-gray-600">
        AI bisa membuat kesalahan. Periksa info penting.
      </p>

      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.csv,.xlsx"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
