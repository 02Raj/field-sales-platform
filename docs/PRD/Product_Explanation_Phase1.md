# Product Explanation Document

> Source of truth for Phase 1 (added 24 Dec 2026, from the product owner's document "Salesmen Tracking
> App - Product Explanation"). It overrides [Visit_Tracking_Core_Features.md](Visit_Tracking_Core_Features.md)
> and the single-app part of [ADR 0011](../adr/0011-mobile-only-visit-tracking.md). Architecture:
> [ADR 0012](../adr/0012-two-apps-and-background-tracking.md). Engineering decisions where this text is
> ambiguous (minimum radius, road distance, the marketing website) are tracked as D11–D13 in
> [OPEN_DECISIONS.md](../OPEN_DECISIONS.md).

## Field Sales Force Automation (SFA) – Phase 1

**Product Focus: Salesman Tracking, Shop Visit Verification & Field Activity Monitoring**

# 1. Product Overview

We are building a mobile-based Field Sales Force Automation (SFA) system for distributors who manage field salesmen and supply products to retail shops.

The main problem we want to solve is the lack of visibility into salesman activities.

For example, a distributor has two salesmen who visit different retail shops to collect orders. The distributor assigns 10 shops to a salesman, but the salesman may visit only 5 shops and claim that the remaining shops were closed or did not give orders.

The distributor has no reliable way to verify these claims.

Our product will solve this problem by tracking and verifying the complete field activities of salesmen.

The distributor should be able to know:

- Where the salesman went.
- Which shops the salesman actually visited.
- What time the salesman reached each shop.
- What time the salesman left each shop.
- How much time the salesman spent at each shop.
- Whether the salesman followed the assigned route.
- How many shops were visited and skipped.
- How many kilometres the salesman travelled.
- Whether the salesman provided genuine visit evidence.
- Whether the salesman attempted to manipulate location or visit timings.

**Primary Objective:**

The distributor should not have to blindly trust the salesman. The system should maintain a reliable digital record of every field activity.

# 2. Application Structure

We will develop only mobile applications. There will be no web application.

There will be two types of applications.

## A. Admin / Distributor Mobile App

The distributor will use this application to manage and monitor the entire field team.

Main functionalities:

1. Distributor account management.
2. Salesman management.
3. Retail shop management.
4. Shop GPS coordinate management.
5. Territory and beat management.
6. Daily shop assignment.
7. Live salesman location tracking.
8. Actual route tracking.
9. Distance calculation.
10. Shop visit monitoring.
11. Check-in and check-out verification.
12. Visit photo inspection.
13. New shop approval.
14. Unvisited shop monitoring.
15. Suspicious activity alerts.
16. Daily and historical activity reports.

## B. Salesman Mobile App

The salesman will use this application to perform daily field activities.

Main functionalities:

1. Login and authentication.
2. Daily attendance.
3. Start Day and End Day.
4. GPS tracking.
5. Assigned shop list.
6. Route and shop navigation.
7. Shop check-in.
8. Mandatory check-in photo.
9. Shop visit activity selection.
10. Shop check-out.
11. Mandatory check-out photo.
12. New shop registration.
13. Daily activity summary.
14. Offline activity recording and synchronization.

Both applications will use the same backend and database.

# 3. Distributor Setup and Management

The distributor will first configure the organization.

### 3.1 Salesman Management

The distributor can:

- Add new salesmen.
- Edit salesman details.
- Activate or deactivate salesmen.
- Assign territories.
- Assign beats.
- View salesman activity history.

Each salesman will have an individual login account and registered mobile device.

### 3.2 Retail Shop Management

The distributor can manually add retail shops.

Each shop should have:

- Shop name.
- Owner name.
- Contact number.
- Full address.
- Area / territory.
- Exact latitude and longitude.
- Shop photograph.
- Geofence radius.
- Active or inactive status.

The latitude and longitude of every shop are important because these coordinates will be used for check-in and check-out verification.

### 3.3 Shop GPS Location Registration

When a shop is created, its exact geographical coordinates must be registered.

Example:

Shop Name: Sharma Kirana

- Latitude: 23.234567
- Longitude: 77.456789
- Allowed Radius: 5 metres

The registered coordinates will become the reference location for all future visits.

The distributor can configure the allowed radius for each shop.

For example:

- Sharma Kirana: 5 metres.
- Gupta Stores: 10 metres.
- City Mart: 15 metres.

The radius should be configurable because GPS accuracy can vary depending on the location and surroundings.

# 4. Territory and Beat Management

The distributor will organize retail shops into territories and beats.

A beat is a predefined group of retail shops that a salesman must visit.

Example:

**Rahul – MP Nagar Beat**

1. Sharma Kirana.
2. Gupta Stores.
3. Patel General Store.
4. Verma Kirana.
5. City Mart.
6. Krishna Stores.
7. New Market Kirana.
8. Om General Store.
9. Raj Traders.
10. Singh Departmental Store.

The distributor can assign these shops to Rahul for a particular date.

The salesman will see the assigned shops in his mobile application.

The salesman should not be able to remove or modify assigned shops without authorization.

# 5. Daily Attendance and GPS Tracking

At the beginning of the day, the salesman will open the application and press Start Day.

The system will:

1. Record attendance time.
2. Capture the current GPS location.
3. Verify location permissions.
4. Start the field tracking session.
5. Start recording the salesman's movement.
6. Send location updates to the backend.

The distributor should be able to see the salesman's current location on a live map.

The system should maintain:

- Location coordinates.
- Location timestamps.
- Location accuracy.
- Movement history.
- Tracking interruptions.
- Battery information where available.
- Network synchronization status.

Location tracking should continue in the background during authorized field duty hours.

If the internet is unavailable, the application should temporarily store location records locally and synchronize them when the internet connection returns.

# 6. Shop Visit and Geofence Verification

This is one of the most important features of the product.

Every registered shop will have its own GPS coordinates and allowed geographical radius.

The salesman must physically reach the permitted radius to perform check-in and check-out.

### Example

Registered Shop: Sharma Kirana

Shop Coordinates:

- Latitude: 23.234567
- Longitude: 77.456789

Allowed Radius: 5 metres.

The system will compare the salesman's current GPS coordinates with the registered shop coordinates.

**Check-in rules:**

- If the salesman is within the permitted radius, check-in can proceed.
- If the salesman is outside the permitted radius, check-in must be blocked.
- The application should display the distance from the registered shop.
- The salesman should receive a clear message explaining why check-in is unavailable.

Example messages:

Inside radius:\
"Location verified. You can check in."

Outside radius:\
"You are outside the allowed shop radius. Move closer to the registered shop location to check in."

The backend must independently validate the location. The mobile application should not be trusted to make the final verification decision.

# 7. Mandatory Check-in Photo

Every shop visit must have a mandatory check-in photograph.

The salesman cannot complete check-in without capturing a photograph using the application camera.

The photograph should be captured directly through the application, not selected from the phone gallery.

At check-in, the system should record:

- Shop ID.
- Salesman ID.
- Photograph.
- Check-in timestamp.
- GPS latitude and longitude.
- Distance from registered shop coordinates.
- GPS accuracy.
- Device information.
- Visit session ID.

The photograph and location evidence should be associated with the same visit session.

The distributor should be able to open a visit record and inspect the photograph, check-in time and location information.

# 8. Mandatory Check-out Photo and Location Verification

This is another critical requirement.

We must prevent salesmen from manipulating their visit duration.

### The Problem We Want to Prevent

Suppose Rahul reaches Sharma Kirana at 10:00 AM.

He performs check-in and captures a photograph.

He spends only two minutes at the shop.

After that, he leaves and goes somewhere else.

At 10:30 AM, he captures a check-out photograph or tries to complete the visit from another location.

He wants the distributor to believe that he spent 30 minutes at the shop.

We must prevent this behaviour.

### Required System Workflow

When the salesman presses the Check-out button:

**Step 1: Capture a fresh GPS location**

The application requests a fresh location reading at the time of check-out.

**Step 2: Verify the shop radius**

The backend compares the current location with the original registered shop coordinates.

**Step 3: Check the permitted radius**

If the salesman is outside the allowed radius, the check-out must be blocked.

**Step 4: Display an error**

Example:

"You are outside the allowed shop radius. You cannot check out from your current location. Please return to the shop location."

**Step 5: Capture check-out photograph**

Only after successful location verification, the application allows the salesman to capture the mandatory check-out photograph.

**Step 6: Final verification**

The system records:

- Check-out photograph.
- Check-out timestamp.
- Current GPS coordinates.
- Distance from registered shop coordinates.
- GPS accuracy.
- Visit duration.
- Device information.

The backend performs the final validation and closes the visit session only after all mandatory checks pass.

### Important Security Requirement

The system must not allow the salesman to capture a check-out photograph while inside the radius, leave the shop and submit the check-out later from another location.

The location verification must happen at the actual check-out submission, not only when the camera is opened.

The location reading must be fresh, timestamped and linked to the check-out event.

The photo should also be uploaded as part of the same authenticated visit transaction, with appropriate server-side validation.

**Expected Result:**

A salesman cannot legitimately complete a shop visit from a location outside that shop's permitted radius.

# 9. Visit Outcomes

After check-in, the salesman must select the outcome of the visit before completing the visit.

Possible outcomes:

1. Order Not Given.
2. Shop Closed.
3. Owner Not Available.
4. Customer Refused.
5. Stock Already Available.
6. Visit Rescheduled.
7. Other Reason.

Actual order booking and payment collection will not be included in Phase 1.

However, visit outcomes will be recorded because they are necessary to understand field activity.

# 10. New Shop Registration by Salesman

A salesman may discover a new retail shop while working in his assigned territory.

We must provide an option to register that shop directly from the Salesman App.

### New Shop Registration Workflow

Step 1: Salesman opens the New Shop option.

Step 2: Salesman enters:

- Shop name.
- Owner name.
- Contact number.
- Shop address.
- Area.
- Shop photograph.

Step 3: The application captures the current GPS coordinates.

Step 4: The salesman submits the new shop registration request.

Step 5: The system saves the shop as Pending Approval.

Step 6: The distributor receives a notification.

Step 7: The distributor reviews the information, photograph and GPS coordinates.

Step 8: The distributor can:

- Approve the shop.
- Reject the shop.
- Edit the shop details.
- Correct the GPS location.
- Assign the shop to a territory or beat.

After approval, the shop becomes an official customer record.

The system should also detect possible duplicate shops using shop name, phone number and geographical proximity.

**Important:** Salesmen must not be allowed to modify the GPS coordinates of existing approved shops directly.

# 11. Unvisited Shop Management

The distributor assigns 10 shops to Rahul.

At the end of the day, Rahul has visited only 5 shops.

The system must clearly distinguish between:

- Visited and completed.
- Visited but no order.
- Visited but shop closed.
- Visit attempted but not verified.
- Not visited.
- Pending.

The salesman must provide a reason for every assigned shop that remains unvisited.

The distributor can review these reasons and accept or reject them.

The system must never automatically mark an unvisited shop as visited simply because the salesman selected a reason.

# 12. Actual Route and Distance Tracking

The system must maintain the complete movement history of the salesman during field duty.

The distributor should be able to:

- See live salesman location.
- View the actual route on a map.
- Replay historical routes.
- See the total distance travelled.
- See locations where the salesman stopped.
- Identify unnecessary route deviations.
- Compare actual movement with assigned shops.
- Identify tracking gaps.

Distance calculations should use GPS movement data with suitable filtering and road-map matching where appropriate.

The system should not treat straight-line distance between two GPS points as actual road distance.

# 13. Fraud Detection and Suspicious Activity Monitoring

The system should identify unusual activities and notify the distributor.

Examples:

- Salesman disables GPS.
- Salesman disables location permissions.
- Mock location is detected.
- Salesman attempts check-in outside the shop radius.
- Salesman attempts check-out outside the shop radius.
- GPS location suddenly jumps.
- Salesman travels at an impossible speed.
- Salesman stops sending location updates.
- Salesman repeatedly makes very short visits.
- Salesman spends unusually long periods at a location.
- Salesman attempts to manipulate visit timestamps.
- Salesman leaves the application during an active tracking session.

These events should be recorded in an activity and exception log.

The system should distinguish between a confirmed validation failure and a suspicious signal. For example, poor GPS accuracy should not automatically be treated as employee fraud.

# 14. Admin Dashboard and Reports

The Admin App should provide a complete overview of the field team.

### Daily Overview

- Total salesmen.
- Salesmen currently working.
- Salesmen currently in the field.
- Assigned shops.
- Completed visits.
- Pending visits.
- Unvisited shops.
- Total distance travelled.
- Tracking interruptions.
- New shop registration requests.

### Salesman-wise Details

The distributor can select any salesman and see:

- Attendance details.
- Start Day and End Day.
- Live location.
- Actual route.
- Total distance.
- Assigned shops.
- Visited shops.
- Unvisited shops.
- Check-in photographs.
- Check-out photographs.
- Visit timings.
- Visit durations.
- GPS verification results.
- Suspicious activity history.

### Historical Reports

The distributor should be able to select a date and inspect the complete activity history of any salesman.

Daily, weekly and monthly reports should be available.

# 15. Phase 1 Scope

The first development phase will focus exclusively on salesman tracking and field activity verification.

Included modules:

1. Organization and Admin Management.
2. Salesman Management.
3. Customer / Retail Shop Management.
4. Shop GPS Coordinate Management.
5. Territory Management.
6. Beat Management.
7. Daily Shop Assignment.
8. Attendance Management.
9. Background GPS Tracking.
10. Live Location Monitoring.
11. Route Tracking and Distance Calculation.
12. Geofence Management.
13. Shop Check-in and Check-out.
14. Mandatory Check-in Photograph.
15. Mandatory Check-out Photograph.
16. Visit Outcome Management.
17. New Shop Registration.
18. Shop Approval Workflow.
19. Unvisited Shop Management.
20. Visit Verification Engine.
21. Suspicious Activity Monitoring.
22. Dashboard and Reports.
23. Offline Data Synchronization.
24. Activity and Audit Logs.

# 16. Phase 2 Scope

The following functionalities are intentionally excluded from Phase 1.

They will be developed in Phase 2.

1. Product Catalogue.
2. Order Booking.
3. Order Management.
4. Pricing and Discounts.
5. Payment Collection.
6. Outstanding Payment Management.
7. Sales Targets.
8. Sales Performance Reports.
9. Product Availability Tracking.
10. Customer Sales History.

The Phase 1 architecture should be designed to support these future modules without requiring major changes to the existing tracking system.

# 17. Important Technical and Operational Constraints

The product must account for the following limitations:

**GPS Accuracy:** A 5-metre radius is a configurable business requirement, but ordinary mobile GPS cannot guarantee 5-metre accuracy in every environment. The system should inspect reported location accuracy and reject or flag unreliable readings rather than claiming false precision.

**Location Security:** Location validation must happen on the backend, not only inside the mobile application.

**Photo Security:** Photos must be captured through the app camera and linked to the relevant visit event. The system should record server-side timestamps and supporting location evidence.

**Offline Support:** Activities should be stored securely on the device and synchronized when connectivity returns. Offline events must remain distinguishable from real-time verified events.

**Background Tracking:** GPS tracking must work reliably during authorized field hours, including when the app is in the background, subject to operating system permissions and device restrictions.

**Auditability:** Important activities, changes and verification failures must have historical records that cannot be silently overwritten by a salesman.

**Privacy:** Location tracking must be transparent and limited to authorized working hours.

# 18. Final Product Vision

Our objective is to create a reliable Field Sales Force Automation system that gives distributors complete visibility into their field employees.

The distributor should not have to depend only on the salesman's verbal explanation.

Every important field activity should have a corresponding digital record supported by location data, timestamps and photographic evidence.

The three core pillars of Phase 1 are:

1. **Location Tracking:** Where did the salesman go?
2. **Visit Verification:** Did the salesman actually visit the assigned shop?
3. **Activity Monitoring:** What did the salesman do during the visit?

**Product Positioning:**

"Track every movement. Verify every shop visit. Monitor every field activity."

This is the foundation of our product. Phase 2 will extend this foundation into complete sales and payment management.
