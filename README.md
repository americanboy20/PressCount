# PressCount

[**Open PressCount · ऐप खोलें**](https://americanboy20.github.io/PressCount/) · [Report a problem](https://github.com/americanboy20/PressCount/issues/new)

A Hindi and English, phone-friendly piece counter for repetitive press work. Use the manual buttons or watch a small patch of a fixed camera view for a moving press head or a status light. The app estimates throughput and earnings locally. One detected cycle counts as one piece.

**Prototype** • Tested on synthetic inputs. Accuracy on physical equipment has yet to be measured. Keep a separate tally during validation. This tool does not operate machinery or provide safety monitoring.

## Quick start

1. Choose **English** or **हिन्दी**. Set a daily goal and your rate per 1,000 pieces. For example, 375 pieces at ₹100 per 1,000 comes to ₹37.50.
2. Tap **+1** for manual counting. Pause for breaks. Use **−1** to undo an extra piece.
3. For camera counting, mount the phone clear of moving parts. Choose a spot that changes when the press moves and set the reference while the press is up. Only use the camera where permitted.
4. Run **Test 20 presses**. Count 20 independently and tap **End test**. Compare the displayed result with 20. The test time and pieces stay out of today's totals. Adjust the threshold or region and repeat if needed. Start the timer for production counting.
5. Export CSV before clearing your browser data. Records do not sync across devices or sites.

## शुरू कैसे करें

**आज का लक्ष्य** बदलकर अपनी प्रगति देखें। **20 प्रेस की जाँच** पर टैप करें और 20 प्रेस हाथ से गिनने के बाद **जाँच रोकें** दबाएँ। ये पीस और समय आपके रोज़ के हिसाब में नहीं जुड़ेंगे।

1. मैनुअल गिनती के लिए ब्राउज़र में `index.html` खोलें। कैमरे के लिए HTTPS या उसी डिवाइस पर localhost इस्तेमाल करें।
2. सुरक्षित दूरी पर फोन स्थिर रखें। काम की जगह पर कैमरा इस्तेमाल करने की अनुमति लें। कैमरे में लोगों या दूसरे काम की जगह को शामिल करने से बचें।
3. **कैमरा खोलें** दबाएँ। वीडियो में उस जगह पर टैप करें जहाँ प्रेस का किनारा नीचे आने पर साफ़ दिखे। अगर केवल संकेत वाली लाइट दिखती है तो **लाइट की चमक** चुनें।
4. जब प्रेस ऊपर हो और लाइट बंद हो तो **प्रेस ऊपर है • सेट करें** दबाएँ। सिग्नल देखें। सीमा को आराम की स्थिति में दिखने वाली संख्या के दोगुने से अधिक और प्रेस होने पर दिखने वाली संख्या से कम रखें।
5. जाँच में गिनती मिलने के बाद **शुरू करें** दबाएँ। गिनती छूटे तो निशान और सीमा जाँचें। दोहरी गिनती हो तो दबावों के बीच का न्यूनतम समय बढ़ाएँ, पर इसे सबसे तेज़ वास्तविक चक्र से कम रखें।
6. ब्रेक में **रोकें** दबाएँ। स्क्रीन बदलने पर टाइमर रुकता है और कैमरा बंद होता है। वापस आकर कैमरा दोबारा सेट करें। दिन के अंत में CSV डाउनलोड करें।

## Local development

No build or external libraries. From this directory run `python3 -m http.server 8000 --bind 127.0.0.1` and open http://localhost:8000 on the same device. For a separate phone use an HTTPS static host. Only the HTML file is required at runtime. Camera support depends on browser permissions.

Run `node --test test.cjs` with Node 20 or later. Tests exercise the exact embedded detection code and a simulated camera/DOM. They do not establish device compatibility.

## Counting model

- A tapped 16% by 16% region is sampled at 24 × 24 pixels. Motion uses mean absolute grayscale change from a rest frame. Flash uses positive change in mean brightness.
- At least 90 ms at or below half the threshold arms the detector. Two above-threshold frames (one for flash) trigger a count and disarm it. An event inside the minimum interval is discarded, even if the press stays down.
- A hand, vibration, exposure shift or repeated flash can resemble a cycle. A very short flash may fall between frames. Prefer motion when the press head is visible. Recalibrate if lighting or position changes.
- Speed uses accumulated active time for the local day. Manual additions start the timer. Corrections use −1. The default is ₹100 per 1,000 pieces. Changing the rate recalculates the full current day.
- Totals use browser local storage. Use one tab per device. Clearing browser data can erase records. Export CSV before changing devices. No uploads, analytics, or stored camera frames.

## Validation

The 14 automated tests include a 500-cycle synthetic sequence with short noise spikes, simulated camera frames, language switching, goal progress and CSV accounting. Field accuracy has not been measured. For a useful field report, compare three separate 20-press runs and record the observed count for each, including misses or double counts. Do not upload factory video.

## Contributing

To report a counting error, include browser version, mode, threshold, minimum interval, approximate cycle time, manual count and app count. Please omit workplace footage and personal details. Regression tests using synthetic signals are welcome.

MIT license. See LICENSE.
