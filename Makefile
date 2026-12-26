.PHONY: check check-app check-api check-terraform

# The one check command. It runs, on your machine, the steps of three of the
# four jobs in .github/workflows/verify.yml: app, api and terraform.
#
# Not run here: the android-startup job. It builds the release APK and starts
# it on an Android emulator, so it runs only in CI.
#
# Nothing here deploys or needs cloud credentials. It uses the network to
# download this project's dependencies from npm, PyPI and the Terraform
# registry. `expo install --check` also asks Expo's API for package versions.
check: check-app check-api check-terraform

# Expo CLI sends usage data unless this is set. It changes no check result.
export EXPO_NO_TELEMETRY := 1

# The app job. CI uses Node 20.
check-app:
	cd app && npm ci
	cd app && npm run verify
	cd app && node node_modules/expo-modules-autolinking/bin/expo-modules-autolinking.js resolve --platform android --json | grep -q 'expo-file-system'
	cd app && npx expo export --platform android

# The api job. CI uses Python 3.12. This target uses $(PYTHON), which may be
# another version. Set PYTHON to choose the interpreter.
#
# The tests run in a virtual environment in .venv. It is git-ignored and
# rebuilt on every run. It is made without pip and then filled by the pip of
# $(PYTHON). That also works where Python's ensurepip module is missing, as on
# Debian and Ubuntu without the python3-venv package. --no-warn-conflicts
# stops pip from comparing the new packages with unrelated ones outside .venv.
PYTHON ?= python3
VENV := .venv

check-api:
	$(PYTHON) -m venv --clear --without-pip $(VENV)
	site="$$($(VENV)/bin/python -c 'import sysconfig; print(sysconfig.get_path("purelib"))')" && \
		$(PYTHON) -m pip install --no-warn-conflicts --target "$$site" \
			-r api/requirements.txt -r api/requirements-dev.txt
	PYTHONPATH=api $(VENV)/bin/python -m pytest api/tests

# The terraform job. CI uses the latest Terraform. No backend, no credentials.
# `init` downloads the AWS provider, about 700 MB, into
# infrastructure/terraform/.terraform. That folder is git-ignored.
check-terraform:
	terraform -chdir=infrastructure/terraform fmt -check
	terraform -chdir=infrastructure/terraform init -backend=false
	terraform -chdir=infrastructure/terraform validate
