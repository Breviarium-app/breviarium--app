SHELL = /bin/sh

help: ## show make targets
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf " \033[36m%-20s\033[0m  %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## install deps
	@pnpm i

run: ## start the Expo dev server (press shift+i to pick an iOS simulator, a for Android, w for web)
	@pnpm exec expo start

web: ## run in the browser (react-native-web)
	@pnpm exec expo start --web

ios: ## build and run on an iOS simulator or device you pick (Liquid Glass tabs need iOS 26)
	@pnpm exec expo run:ios --device

android: ## run on the Android emulator or device
	@pnpm exec expo run:android

typecheck: ## typecheck with tsc
	@pnpm run typecheck

test: ## execute unit tests
	@pnpm exec vitest run

export-web: ## static web build to dist/
	@pnpm exec expo export --platform web

prebuild: ## generate the native ios/ and android/ projects
	@pnpm exec expo prebuild

prebuild-clean: ## regenerate the native projects from scratch
	@pnpm exec expo prebuild --clean

doctor: ## check the project dependencies
	@pnpm exec expo-doctor
