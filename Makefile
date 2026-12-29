current-dir := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
SHELL = /bin/sh

# fastlane runs on the Homebrew Ruby (the system one is too old), gems live in vendor/bundle
export PATH := /opt/homebrew/opt/ruby/bin:$(PATH)
FASTLANE = bundle exec fastlane

help: ## show make targets
	@awk 'BEGIN {FS = ":.*?## "} /[a-zA-Z_-]+:.*?## / {sub("\\\\n",sprintf("\n%22c"," "), $$2);printf " \033[36m%-20s\033[0m  %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## install deps
	@pnpm i
	@bundle install

run: ## build package
	@pnpm run dev

build: ## build to dist folder
	@pnpm run build

test: ## execute tests
	@pnpm run test

local-breviarium: ## link local breviarium
	@./scripts/local-breviarium-link.sh

remote-breviarium: ## link remote (npm) breviarium
	pnpm i breviarium


android-project: ## install android folder
	@npx cap add android

ios-project: ## install ios folder
	@npx cap add ios

ios-project-update: ## update ios dependencies
	@ionic cap update ios

ios-project-open-ide: ## open ios IDE - xcode
	@npx cap open ios

sync-android: ## sync current data to android folder
	@npx cap sync android

sync-ios: ## sync current data to ios folder
	@npx cap sync ios

sync-all: build
	npx cap sync

bump-version: ## bump Android versionCode and iOS build number (no commit)
	./scripts/bump-version.sh

doctor: ## check release credentials and files (uploads nothing)
	@$(FASTLANE) doctor

release: ## build and upload iOS (TestFlight) and Android (Play internal)
	@$(FASTLANE) beta

release-ios: ## build and upload iOS to TestFlight
	@$(FASTLANE) ios_beta

release-android: ## build and upload Android to the Play internal track
	@$(FASTLANE) android_beta

promote: ## submit iOS for review (auto release) and promote Android to production
	@$(FASTLANE) promote

promote-ios: ## submit the TestFlight build for App Review
	@$(FASTLANE) ios_promote

promote-android: ## promote the Play internal release to production
	@$(FASTLANE) android_promote


# React Native app (app-rn/)
rn-%: ## rn-<target> runs a target of app-rn/Makefile, e.g. rn-web, rn-ios, rn-test
	@$(MAKE) -C app-rn $*
