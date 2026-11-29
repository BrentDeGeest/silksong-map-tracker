# Testing checklist

## Offline
1. Install the APK.
2. Open it once.
3. Enable airplane mode.
4. Restart the app.
5. Confirm the map and tracker still work.
6. Add a marker and change a few checklist items.
7. Force-close/reopen the app and confirm the changes remain.

## Backup / restore
1. Create a backup code in the tracker.
2. Record it somewhere safe.
3. Reset/clear app data on the test phone.
4. Restore using the backup code.
5. Confirm progress and markers return.

## Update behavior
When a new APK is built with the same package ID (`com.silksong.maptracker`), install it over the old test build and verify that existing progress remains.
