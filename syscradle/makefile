.PHONY: dev build clean appimage

dev:
	wails dev -tags webkit2_41

build:
	wails build -tags webkit2_41

clean:
	rm -rf build/bin/*
	rm -f syscradle
	go clean

appimage:
	bash ./scripts/build_appimage.sh