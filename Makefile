.DEFAULT_GOAL := help

NODE_MODULES_STAMP := node_modules/.pnpm/lock.yaml

.PHONY: help
help: ## Show available targets
	@perl -ne 'if (/^##@[[:space:]]*(.*)/) { print "\n$$1\n" } elsif (/^([A-Za-z0-9_.\/-]+):.*##[[:space:]]*(.*)/) { printf "  %-24s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

##@ Development

.PHONY: install
install: $(NODE_MODULES_STAMP) ## Install locked dependencies

$(NODE_MODULES_STAMP): package.json pnpm-lock.yaml pnpm-workspace.yaml
	pnpm install --frozen-lockfile

.PHONY: build
build: $(NODE_MODULES_STAMP) ## Build the unpacked extension into build/
	pnpm run build

.PHONY: dist
dist: $(NODE_MODULES_STAMP) ## Build unpacked and ZIP distributions into dist/
	pnpm run dist

.PHONY: package
package: dist ## Build the Chrome Web Store upload package

##@ Quality

.PHONY: lint
lint: $(NODE_MODULES_STAMP) ## Run ESLint
	pnpm run lint

.PHONY: fmt
fmt: $(NODE_MODULES_STAMP) ## Format supported files
	pnpm run fmt

.PHONY: fmt-check
fmt-check: $(NODE_MODULES_STAMP) ## Check formatting
	pnpm run fmt-check

.PHONY: typecheck
typecheck: $(NODE_MODULES_STAMP) ## Run TypeScript static type checks
	pnpm run typecheck

.PHONY: quality-test
quality-test: $(NODE_MODULES_STAMP) ## Test the quality-gate implementation
	pnpm run quality:test

.PHONY: lint-quality
lint-quality: $(NODE_MODULES_STAMP) ## Reject new or worsened quality findings
	pnpm run quality:check

.PHONY: quality-baseline
quality-baseline: $(NODE_MODULES_STAMP) ## Update the quality baseline after improvements
	pnpm run quality:update-baseline

.PHONY: quality-ts
quality-ts: $(NODE_MODULES_STAMP) ## Report unused files, exports, and dependencies
	pnpm run quality:ts

.PHONY: test
test: $(NODE_MODULES_STAMP) ## Run unit and regression tests
	pnpm run test

.PHONY: test-coverage
test-coverage: $(NODE_MODULES_STAMP) ## Enforce per-file coverage thresholds
	pnpm run test:coverage

.PHONY: check
check: lint fmt-check typecheck quality-test lint-quality test-coverage ## Run the complete quality gate
