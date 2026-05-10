package main

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

type ThemeConfig struct {
	Name string `json:"name"`
	// Terminal core colors
	Background string `json:"background"`
	Foreground string `json:"foreground"`
	Cursor     string `json:"cursor"`
	// ANSI 16-color palette
	Black         string `json:"black"`
	Red           string `json:"red"`
	Green         string `json:"green"`
	Yellow        string `json:"yellow"`
	Blue          string `json:"blue"`
	Magenta       string `json:"magenta"`
	Cyan          string `json:"cyan"`
	White         string `json:"white"`
	BrightBlack   string `json:"brightBlack"`
	BrightRed     string `json:"brightRed"`
	BrightGreen   string `json:"brightGreen"`
	BrightYellow  string `json:"brightYellow"`
	BrightBlue    string `json:"brightBlue"`
	BrightMagenta string `json:"brightMagenta"`
	BrightCyan    string `json:"brightCyan"`
	BrightWhite   string `json:"brightWhite"`
	// UI chrome colors
	TopBarBackground string `json:"topBarBackground"`
	TopBarText       string `json:"topBarText"`
	AccentColor      string `json:"accentColor"`
	BorderColor      string `json:"borderColor"`
	LinkColor        string `json:"linkColor"`
	SelectionBg      string `json:"selectionBg"`
	SelectionFg      string `json:"selectionFg"`
}

type EffectsConfig struct {
	Scanlines      bool    `json:"scanlines"`
	ScanlinesAlpha float64 `json:"scanlinesAlpha"`
	Flicker        bool    `json:"flicker"`
	FlickerSpeed   float64 `json:"flickerSpeed"`
	Glow           bool    `json:"glow"`
	GlowIntensity  float64 `json:"glowIntensity"`
	Noise          bool    `json:"noise"`
	NoiseIntensity float64 `json:"noiseIntensity"`
}

type AppConfig struct {
	Theme      ThemeConfig   `json:"theme"`
	FontFamily string        `json:"fontFamily"`
	FontSize   int           `json:"fontSize"`
	FontUrl    string        `json:"fontUrl"`
	Scrollback int           `json:"scrollback"`
	Effects    EffectsConfig `json:"effects"`
}

var DefaultConfig = AppConfig{
	Theme: ThemeConfig{
		Name:       "Default Dark",
		Background: "#161b22",
		Foreground: "#c9d1d9",
		Cursor:     "#58a6ff",
		// ANSI palette
		Black:         "#484f58",
		Red:           "#ff7b72",
		Green:         "#3fb950",
		Yellow:        "#d29922",
		Blue:          "#58a6ff",
		Magenta:       "#bc8cff",
		Cyan:          "#39d353",
		White:         "#b1bac4",
		BrightBlack:   "#6e7681",
		BrightRed:     "#ffa198",
		BrightGreen:   "#56d364",
		BrightYellow:  "#e3b341",
		BrightBlue:    "#79c0ff",
		BrightMagenta: "#d2a8ff",
		BrightCyan:    "#56d364",
		BrightWhite:   "#f0f6fc",
		// UI chrome
		TopBarBackground: "#0d1117",
		TopBarText:       "#c9d1d9",
		AccentColor:      "#58a6ff",
		BorderColor:      "#30363d",
		LinkColor:        "#58a6ff",
		SelectionBg:      "#264f78",
		SelectionFg:      "#ffffff",
	},
	FontFamily: "monospace",
	FontSize:   14,
	FontUrl:    "",
	Scrollback: 50000,
	Effects: EffectsConfig{
		Scanlines:      false,
		ScanlinesAlpha: 0.1,
		Flicker:        false,
		FlickerSpeed:   0.03,
		Glow:           false,
		GlowIntensity:  0.5,
		Noise:          false,
		NoiseIntensity: 0.05,
	},
}

type App struct {
	ctx context.Context
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}



func (a *App) SelectFontFile() (string, error) {
	return runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Select Font File",
		Filters: []runtime.FileFilter{
			{DisplayName: "Fonts (*.ttf, *.otf, *.woff, *.woff2)", Pattern: "*.ttf;*.otf;*.woff;*.woff2"},
		},
	})
}

func (a *App) SelectPathDialog() (string, error) {
	return runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Select File",
	})
}

func (a *App) SelectDirectoryDialog() (string, error) {
	return runtime.OpenDirectoryDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Select Directory",
	})
}

func (a *App) GetManPage(command string) (string, error) {
	// Trim the command to prevent shell injection or multi-word issues
	command = strings.TrimSpace(command)
	if strings.ContainsAny(command, " ;|&><$") {
		return "", fmt.Errorf("invalid command format")
	}
	
	// Run man piped to col -bx to remove backspace characters and formatting
	cmdStr := fmt.Sprintf("man %s | col -bx", command)
	cmd := exec.Command("sh", "-c", cmdStr)
	cmd.Env = append(os.Environ(), "PAGER=cat", "MANPAGER=cat", "LANG=C")
	
	out, err := cmd.CombinedOutput()
	if err != nil {
		return "", err
	}
	
	return string(out), nil
}

func (a *App) LoadFontFileAsBase64(path string) (string, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	mime := "font/woff2"
	ext := strings.ToLower(filepath.Ext(path))
	switch ext {
	case ".ttf":
		mime = "font/ttf"
	case ".otf":
		mime = "font/otf"
	case ".woff":
		mime = "font/woff"
	}
	encoded := base64.StdEncoding.EncodeToString(data)
	return "data:" + mime + ";base64," + encoded, nil
}

// --- Config persistence ---

func (a *App) getConfigPath() (string, error) {
	homeDir, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}
	configDir := filepath.Join(homeDir, ".config", "syscradle")
	if err := os.MkdirAll(configDir, 0755); err != nil {
		return "", err
	}
	return filepath.Join(configDir, "config.json"), nil
}

func (a *App) LoadConfig() AppConfig {
	configPath, err := a.getConfigPath()
	if err != nil {
		return DefaultConfig
	}

	data, err := os.ReadFile(configPath)
	if err != nil {
		// File likely doesn't exist, save default config and return it
		a.SaveConfig(DefaultConfig)
		return DefaultConfig
	}

	var config AppConfig
	if err := json.Unmarshal(data, &config); err != nil {
		return DefaultConfig
	}
	return config
}

func (a *App) SaveConfig(config AppConfig) error {
	configPath, err := a.getConfigPath()
	if err != nil {
		return err
	}

	data, err := json.MarshalIndent(config, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(configPath, data, 0644)
}

// --- Theme file management (~/.config/syscradle/themes/) ---

func (a *App) getThemesDir() (string, error) {
	homeDir, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}
	themesDir := filepath.Join(homeDir, ".config", "syscradle", "themes")
	if err := os.MkdirAll(themesDir, 0755); err != nil {
		return "", err
	}
	return themesDir, nil
}

func themeFileName(name string) string {
	// Sanitize: lowercase, replace spaces with underscores, strip non-alphanumeric
	safe := strings.ToLower(name)
	safe = strings.ReplaceAll(safe, " ", "_")
	var result []byte
	for _, c := range []byte(safe) {
		if (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '_' || c == '-' {
			result = append(result, c)
		}
	}
	return string(result) + ".json"
}

func (a *App) SaveTheme(theme ThemeConfig) error {
	themesDir, err := a.getThemesDir()
	if err != nil {
		return err
	}

	data, err := json.MarshalIndent(theme, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(filepath.Join(themesDir, themeFileName(theme.Name)), data, 0644)
}

func (a *App) ListThemes() []ThemeConfig {
	themesDir, err := a.getThemesDir()
	if err != nil {
		return nil
	}

	entries, err := os.ReadDir(themesDir)
	if err != nil {
		return nil
	}

	var themes []ThemeConfig
	for _, entry := range entries {
		if entry.IsDir() || !strings.HasSuffix(entry.Name(), ".json") {
			continue
		}
		data, err := os.ReadFile(filepath.Join(themesDir, entry.Name()))
		if err != nil {
			continue
		}
		var theme ThemeConfig
		if err := json.Unmarshal(data, &theme); err != nil {
			continue
		}
		themes = append(themes, theme)
	}
	return themes
}

func (a *App) LoadTheme(name string) (ThemeConfig, error) {
	themesDir, err := a.getThemesDir()
	if err != nil {
		return ThemeConfig{}, err
	}

	data, err := os.ReadFile(filepath.Join(themesDir, themeFileName(name)))
	if err != nil {
		return ThemeConfig{}, err
	}

	var theme ThemeConfig
	if err := json.Unmarshal(data, &theme); err != nil {
		return ThemeConfig{}, err
	}
	return theme, nil
}

func (a *App) DeleteTheme(name string) error {
	themesDir, err := a.getThemesDir()
	if err != nil {
		return err
	}

	return os.Remove(filepath.Join(themesDir, themeFileName(name)))
}

func (a *App) ExportTheme(theme ThemeConfig) (string, error) {
	data, err := json.MarshalIndent(theme, "", "  ")
	if err != nil {
		return "", err
	}
	return string(data), nil
}

func (a *App) ImportTheme(jsonStr string) (ThemeConfig, error) {
	var theme ThemeConfig
	if err := json.Unmarshal([]byte(jsonStr), &theme); err != nil {
		return ThemeConfig{}, err
	}
	return theme, nil
}
