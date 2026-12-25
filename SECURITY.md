# Security and privacy

Provider execution is off by default. Keep local credentials out of the site checkout and out of Git. Require explicit study permission and spending approval before enabling any live request. Inspect both prompts and masked answers for identities. Treat provider records and copied study inputs as separate retention obligations. See [organiser controls](docs/organiser.md).

The [hosted pilot](docs/hosted.md) stores readable submissions and drafts on the service. Keep viewer access restricted and use the trusted Sites identity boundary. Never make the local preview public. Remove access and delete assignments separately. See [portal maintenance](portal/README.md) for deployment constraints.

Read [browser file handling](docs/browser.md#privacy-and-recovery) before a pilot. Keep private keys, downloaded returns, intake files and reports outside the checkout. Only contributor envelopes are encrypted by the page. Never share a key, even when asking for support. If a key is exposed, stop using that invitation, inform the study organiser and follow the study incident plan.

For a vulnerability or exposed private data, use GitHub's private vulnerability reporting option if available. Otherwise contact the maintainer through a private channel listed on their GitHub profile. If none is available, open an issue requesting a private contact channel without including sensitive details.

Treat prompts, model responses and submitted files as untrusted data. Do not execute model-generated commands. Run practice cases without tools. Store real evaluation data outside the checkout. The ignore list is only a convenience.
