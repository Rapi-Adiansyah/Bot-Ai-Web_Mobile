import { Moon, Sun } from "lucide-react";
import useChatStore from "../store/useChatStore";

export default function ThemeToggle() {
  const { darkMode, toggleDarkMode } = useChatStore();

  return (
    <button
      onClick={toggleDarkMode}
      title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className="p-1.5 rounded-lg transition-colors
        hover:bg-gray-200 dark:hover:bg-gray-700
        text-gray-500 dark:text-gray-400
        hover:text-gray-800 dark:hover:text-gray-100"
    >
      {darkMode ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
