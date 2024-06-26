1. on single Tab , actions are being captured of multiple tab. // Resolved

2. check if the network is being captured of multiple tab if single tab Recording is active // Resolved

3. console is not being captured in both cases , check for validity in both // Resolved

//instant Reply

4. check on page refresh or page active for Instant Replay. // Resolved

5. if the Setting is Changed, then it must check for the Desired tab-url. <!-- //Resolved -->

6. start instant-Recording and receiving Instant Events From Content-script. <!-- //Resolved -->

7. events Should Be Stored if the time is not Passed, <!-- //Resolved -->

8. update the Record Devtools Function. <!-- //Resolved -->

9. make a check for should stop recording. <!-- //Resolved -->

10. start capturing Devtools Along with video Recording. <!-- //Resolved -->

11. instant replay on one Tab and start recording ong same tab. <!-- //Resolved -->

12. instant replay on one Tab and start recording on full screen check for the Other Tabs. dev tools, <!-- //Resolved -->

13. make a function for storing the devtools of limit duration if the recoding is not active. <!-- //Resolved -->

14. Giving Selective devTools for tab recording , FullScreen , instant replay <!-- //Resolved -->

15. Opening Related Model for instant Replay <!-- Resolved -->

16. Submit the Data Accordingly <!-- Resolved -->

17. Should we Delete devtools <!-- Resolved -->

<!-- //remaining -->

<!-- /\*\*

- isCapturingDevtools = false;
-
- shouldStopeCapturingDevtools (tabId) =>
-
- Should stop capturing if (instant replay is off OR OR instant Replay is on and current tab URL is not part of whitelisted domains) AND AND ( devtools capturing is off OR OR Devtools Capturing is On and no video recording is in progress )
- \*/

/\*\*

- devtools = {}
-
- start storing url of the originated website along with the timestamp in each item.
-
- getInstantReplayDevtools (tabId) =>
-
- Iterate all consoles, networks, actions of the given tab, get replay time from redux and filter only last 2/3/5 minutes devtools data based on timestamp, and check if url in these objects is one of the whitelisted domain.
- \*/

/\*\*

- devtools = {}
- store new data in devtools
-
- check if screen recording is in progress. If yes, then just push the new data.
- else if screen recording is not in progress. then it is coming from instant replay so, filter the previously stored data such that it should be in instant replay time ( 2/3/5 minutes ) and the URL of the event should be in our whitelisted domain.
-
- \*/

/\*\*

- Create Check Devtools
-
- if tabRecording then get devtools of the given Tab id and send it to the backend.
- else if fullScreenRecording then get all devtools and send it to the backend.
- else if instantReplay then get all devtools of the given Tab Id. then filter all consoles, networks, actions such that it timestamp is in instant replay time ( 2/3/5 minutes ) and URL is part of whitelisted Domains.
- \*/

/\*\*

- After create-check API is done.
- devtools = {}
-
- if instant replay is off. then clear devtools completely.
- else if instant replay is on. Then remove all devtools where consoles, networks, actions, does not include a URL from our whitelisted domains list and also if URL does exists then delete these consoles, networks, actions if timestamp difference is more than instant replay time ( 2/3/5 minutes )
- \*/ -->

//new todo

on remove error Removal ,
on remove instant replay remove from redux
