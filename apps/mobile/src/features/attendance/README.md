# features/attendance (MVP-0 step 3)

Punch-in: device registered? -> location permission "Allow all the time"? -> battery optimisation off? ->
take fix -> enqueue `attendance` event -> startTracking().

Punch-out: take fix -> enqueue -> stopTracking() -> flush location_buffer as `location_batch`.

On first launch per phone brand, show the OEM autostart / battery screen from field-guard.
