# Evaluator Extension

A Chrome and Edge Manifest V3 extension for filling rating choices on a faculty evaluation in the [PUP SIS student portal](https://sisstudents.pup.edu.ph/). Review the selected ratings and submit the form yourself.

## Install

1. Clone or download this repository and extract it if needed.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Enable **Developer mode**, choose **Load unpacked**, and select the extracted folder containing `manifest.json`.

To update an unpacked installation, replace its source files with the latest version and click **Reload** on the extension card.

## Use

1. Sign in to PUP SIS and open the faculty evaluation you want to complete. If SIS opens a separate PUP Survey tab, use the extension there after the questions appear. For an embedded survey on another origin, open the survey in its own tab.
2. Open the extension popup and choose a rating. **Random** chooses a rating independently for each supported question.
3. Click **Apply ratings**, check the count in the popup, and review all answers in the portal before submitting.

The extension recognizes five-option radio questions labeled Outstanding, Very Satisfactory, Satisfactory, Fair, and Poor, or O, VS, S, F, and P. It also supports the numbered 1–5 radio scale on the PUP Survey faculty evaluation route. If the popup finds no supported questions, wait for the form to appear and retry. If the message persists, the portal may use a different page layout.

The extension uses the active tab after a toolbar action. It stores no credentials, ratings, or evaluation data. It uses no background worker, remote requests, or automatic submission.

## Development and verification

There is no build step or package installation. Run `node --test` from the repository root with Node.js 20 or newer. Tests exercise the popup and injected function against simulated browser and page APIs. Confirm live compatibility on a signed-in PUP SIS evaluation.

Released under the [MIT license](LICENSE).
