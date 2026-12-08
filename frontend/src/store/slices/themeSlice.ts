import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeState {
  mode: ThemeMode;
  isDarkMode: boolean; // Computed actual mode after system preference is considered
}

// Get initial theme from localStorage or default to system
const getInitialTheme = (): ThemeMode => {
  if (typeof window !== "undefined") {
    const savedTheme = localStorage.getItem("theme") as ThemeMode;
    if (savedTheme && ["light", "dark", "system"].includes(savedTheme)) {
      return savedTheme;
    }
  }
  return "system";
};

// Determine if dark mode should be active
const getIsDarkMode = (mode: ThemeMode): boolean => {
  if (mode === "system") {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  }
  return mode === "dark";
};

const initialState: ThemeState = {
  mode: getInitialTheme(),
  isDarkMode: getIsDarkMode(getInitialTheme()),
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload;
      state.isDarkMode = getIsDarkMode(action.payload);

      // Save to localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("theme", action.payload);
      }

      // Update document class for dark mode
      if (typeof document !== "undefined") {
        if (state.isDarkMode) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    },
    toggleTheme: (state) => {
      const newMode = state.mode === "dark" ? "light" : "dark";
      state.mode = newMode;
      state.isDarkMode = newMode === "dark";

      // Save to localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("theme", newMode);
      }

      // Update document class for dark mode
      if (typeof document !== "undefined") {
        if (state.isDarkMode) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    },
    syncWithSystemTheme: (state) => {
      if (state.mode === "system") {
        const isDarkMode = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;
        state.isDarkMode = isDarkMode;

        // Update document class for dark mode
        if (typeof document !== "undefined") {
          if (isDarkMode) {
            document.documentElement.classList.add("dark");
          } else {
            document.documentElement.classList.remove("dark");
          }
        }
      }
    },
  },
});

// Initialize theme on app load
export const initializeTheme = () => {
  return (dispatch: any) => {
    const mode = getInitialTheme();
    dispatch(setTheme(mode));

    // Add listener for system theme changes
    if (typeof window !== "undefined") {
      window
        .matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", () => {
          dispatch(syncWithSystemTheme());
        });
    }
  };
};

export const { setTheme, toggleTheme, syncWithSystemTheme } =
  themeSlice.actions;
export default themeSlice.reducer;
