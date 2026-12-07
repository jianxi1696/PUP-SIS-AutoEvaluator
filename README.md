# Auto Evaluator for PUP SIS

Auto Evaluator fills in rating choices on a professor’s evaluation form. You can change any answer afterward. You submit the evaluation through PUP SIS yourself.

You’ll need a desktop browser that supports unpacked Chrome extensions, such as Chrome, Edge, or Brave.

## Install the extension

1. On GitHub, click **Code**, then **Download ZIP**. Extract the ZIP file first.
2. In your browser, open its extensions page.

   | Browser | Address |
   | --- | --- |
   | Chrome | `chrome://extensions` |
   | Edge | `edge://extensions` |
   | Brave | `brave://extensions` |

3. Turn on **Developer mode** and click **Load unpacked**.
4. Select the folder that directly contains `manifest.json`. **Auto Evaluator Extension** should appear in your extensions list.

## Fill out an evaluation

1. Sign in to the [PUP SIS student portal](https://sisstudents.pup.edu.ph/) and open the evaluation for your professor. If PUP Survey opens in a new tab, switch to that tab.
2. Once the questions are visible, open **Auto Evaluator Extension** from your browser’s **Extensions** menu.
3. Pick a rating. A fixed rating applies to every question the extension recognizes.

   | Rating | Score on numbered forms |
   | --- | --- |
   | Outstanding | 5 |
   | Very Satisfactory | 4 |
   | Satisfactory | 3 |
   | Fair | 2 |
   | Poor | 1 |

   **Random** picks a rating from 1 to 5 separately for each supported question.

4. Click **Apply ratings**. The popup shows how many questions it filled.
5. Double-check every answer, including any skipped questions. Change any rating that doesn’t reflect your feedback, then submit the form in the portal when you’re ready.

If the popup finds no questions, check that the professor’s form is open and fully loaded. If the survey is embedded in another page and the popup asks for a separate tab, open the survey in its own tab and try again.

## Issues and contributions

Use the repository’s **Issues** tab to report a problem. Include your browser, the steps to reproduce it, and the popup message. Leave out student details and evaluation answers. Pull requests are welcome.

## Disclaimer and license

This extension is provided for educational use and convenience. The author assumes no responsibility for problems caused by using the extension or for its misuse.

The project is available under the [MIT License](LICENSE).
